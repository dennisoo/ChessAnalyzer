// Android counterpart of electron/preload.cjs: runs before the page and offers the same
// window.chessAnalyzerDesktop bridge, backed by ChessNativePlugin.java. Asset packs and
// coaches are imported as ZIP files here, because Android has no folder next to the app.
(() => {
  // Capacitor's own script runs after this one, so look the plugin up on first use
  const native = () => window.Capacitor.Plugins.ChessNative;
  const outputs = new Set();
  let engineReady;
  const connectEngine = () =>
    (engineReady ??= Promise.resolve().then(async () => {
      await native().engineReset(); // else the reset can kill an engine started right after
      native().addListener("engineOutput", ({ id, lines }) => {
        for (const line of lines) for (const cb of outputs) cb(id, line);
      });
    }));

  const toBase64 = (bytes) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result.slice(reader.result.indexOf(",") + 1));
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(new Blob([bytes]));
    });
  const awake = new Set();

  // Updates: look for the newest GitHub release with an APK. Android installs it after a download in the browser.
  const REPO = "dennisoo/ChessAnalyzer";
  const UPDATES_OFF = "android-updates-off";
  const updateListeners = new Set();
  let update = { status: "idle" };
  let apkUrl;
  const updatesEnabled = () => localStorage.getItem(UPDATES_OFF) === null;
  const updateState = async () => ({ ...update, version: (await native().appVersion()).version, enabled: updatesEnabled() });
  const setUpdate = async (next) => {
    update = next;
    const state = await updateState();
    for (const cb of updateListeners) cb(state);
  };
  const isNewer = (a, b) => {
    const [x, y] = [a, b].map((v) => v.split(".").map(Number));
    for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0);
    return false;
  };
  const checkForUpdates = async () => {
    if (!updatesEnabled()) return setUpdate({ status: "disabled" });
    if (update.status === "checking") return;
    await setUpdate({ status: "checking" });
    try {
      const res = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=20`);
      if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
      const { version } = await native().appVersion();
      let newest = version;
      for (const r of await res.json()) {
        const v = /^v(\d+(?:\.\d+){1,2})$/.exec(r.tag_name)?.[1];
        const apk = r.assets.find((a) => a.name.endsWith(".apk"))?.browser_download_url;
        if (r.draft || r.prerelease || !v || !apk?.startsWith(`https://github.com/${REPO}/releases/download/`)) continue;
        if (isNewer(v, newest)) [newest, apkUrl] = [v, apk];
      }
      await setUpdate(newest === version ? { status: "none" } : { status: "available", newVersion: newest });
    } catch (e) {
      await setUpdate({ status: "error", error: e.message });
    }
  };

  window.chessAnalyzerDesktop = {
    platform: "android",
    titleBarHeight: 0,
    setTitleBarColors: (color) => native().setBarColor({ color }),
    setKeepAwake: (on, token) => {
      if (on) awake.add(token);
      else awake.delete(token);
      native().keepAwake({ on: awake.size > 0 });
    },
    setBoardArea: (top, bottom) => native().setBoardArea({ top, bottom }),
    updates: {
      state: updateState,
      check: checkForUpdates,
      setEnabled: (on) => {
        if (on) localStorage.removeItem(UPDATES_OFF);
        else localStorage.setItem(UPDATES_OFF, "1");
        return checkForUpdates();
      },
      // other hosts open in the browser
      install: async () => {
        if (update.status === "available") window.location.href = apkUrl;
      },
      onState: (callback) => {
        updateListeners.add(callback);
        return () => updateListeners.delete(callback);
      },
    },
    assetPack: {
      status: () => native().packStatus(),
      set: (id, mode) => native().packSet({ id, mode }),
      // the imported pack becomes active right away
      importZip: async () => {
        const id = (await native().folderImport({ kind: "asset-packs" }))?.ids?.[0];
        if (!id) return;
        const { packs } = await native().packStatus();
        await native().packSet({ id, mode: packs.find((p) => p.id === id)?.hasPartial ? "partial" : "full" });
      },
      remove: async (id) => {
        await native().folderRemove({ kind: "asset-packs", id });
        await native().reload();
      },
    },
    coaches: {
      list: async () => (await native().coachList()).coaches,
      importZip: async () => (await native().folderImport({ kind: "coaches" }))?.ids?.[0] ?? null,
      remove: (id) => native().folderRemove({ kind: "coaches", id }),
      reload: () => native().reload(),
    },
    backup: {
      save: async (bytes, name) => (await native().backupSave({ data: await toBase64(bytes), name })).path ?? null,
      open: () =>
        new Promise((resolve, reject) => {
          const input = document.createElement("input");
          input.type = "file";
          input.oncancel = () => resolve(null);
          input.onchange = () => {
            const file = input.files[0];
            if (!file) return resolve(null);
            if (file.size > 1024 * 1024 * 1024) return reject(new Error("File is too large for a backup."));
            file.arrayBuffer().then((b) => resolve({ name: file.name, bytes: new Uint8Array(b) }), reject);
          };
          input.click();
        }),
      auto: async (bytes, name) => (await native().backupAuto({ data: await toBase64(bytes), name })).path,
      // "Share" instead of "Show in folder"
      show: async () => native().backupShare(),
    },
    nativeEngine: {
      available: true,
      start: () => connectEngine().then(() => native().engineStart()).then(({ id }) => id),
      send: (id, command) => native().engineSend({ id, command }),
      stop: (id) => native().engineStop({ id }),
      onOutput: (callback) => {
        outputs.add(callback);
        return () => outputs.delete(callback);
      },
    },
  };
  // Engines of the page before a reload must not keep running
  window.addEventListener("DOMContentLoaded", () => {
    connectEngine();
    checkForUpdates();
  });
})();
