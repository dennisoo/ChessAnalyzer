package io.github.dennisoo.chessanalyzer.android;

import android.app.Activity;
import android.content.ClipData;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.database.Cursor;
import android.graphics.Color;
import android.graphics.Rect;
import android.net.Uri;
import android.os.Environment;
import android.os.Handler;
import android.os.Looper;
import android.provider.MediaStore;
import android.provider.OpenableColumns;
import android.util.Base64;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import androidx.activity.result.ActivityResult;
import androidx.core.content.FileProvider;
import androidx.core.graphics.ColorUtils;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.file.Files;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.regex.Pattern;
import org.json.JSONException;

/** Native side of assets/bridge.js, the counterpart of electron/main.cjs. */
@CapacitorPlugin(name = "ChessNative")
public class ChessNativePlugin extends Plugin {

    /** A short app switch keeps the engines running; after this they stop until the app is back. */
    private static final long BACKGROUND_LIMIT_MS = 3 * 60 * 1000;
    private static final Pattern BACKUP_NAME = Pattern.compile("^chess-analyzer-backup-[\\w-]+\\.json(\\.gz)?$");
    private static final String SAFETY_FOLDER = Environment.DIRECTORY_DOWNLOADS + "/Chess Analyzer/";

    private final Map<Integer, EngineProcess> engines = new ConcurrentHashMap<>();
    private final Handler handler = new Handler(Looper.getMainLooper());
    private volatile Integer barColor;
    /** Capacitor runs plugin methods on a thread pool: engine start, stop and suspend must not interleave. */
    private final Object engineLock = new Object();
    private final Runnable suspendEngines = () -> {
        synchronized (engineLock) {
            engines.values().forEach(EngineProcess::suspend);
        }
    };
    private final AtomicInteger nextEngineId = new AtomicInteger(1);

    // ---------- Engine ----------

    /** Android only runs binaries from the native library folder, hence the lib*.so name. */
    private String enginePath() {
        return getContext().getApplicationInfo().nativeLibraryDir + "/libstockfish.so";
    }

    @PluginMethod
    public void appVersion(PluginCall call) throws PackageManager.NameNotFoundException {
        JSObject ret = new JSObject();
        ret.put("version", getContext().getPackageManager().getPackageInfo(getContext().getPackageName(), 0).versionName);
        call.resolve(ret);
    }

    @PluginMethod
    public void engineStart(PluginCall call) {
        int id = nextEngineId.getAndIncrement();
        EngineProcess engine = new EngineProcess(id, enginePath(), (engineId, lines) -> {
            JSObject data = new JSObject();
            data.put("id", engineId);
            data.put("lines", new JSArray(lines));
            notifyListeners("engineOutput", data);
        });
        synchronized (engineLock) {
            try {
                engine.start();
            } catch (IOException e) {
                call.reject("Stockfish could not start: " + e.getMessage());
                return;
            }
            engines.put(id, engine);
        }
        JSObject result = new JSObject();
        result.put("id", id);
        call.resolve(result);
    }

    @PluginMethod(returnType = PluginMethod.RETURN_NONE)
    public void engineSend(PluginCall call) {
        EngineProcess engine = engines.get(call.getInt("id", 0));
        String command = call.getString("command", "");
        if (engine != null && !command.isEmpty() && command.indexOf('\n') < 0 && command.indexOf('\r') < 0) engine.send(command);
    }

    @PluginMethod(returnType = PluginMethod.RETURN_NONE)
    public void engineStop(PluginCall call) {
        synchronized (engineLock) {
            EngineProcess engine = engines.remove(call.getInt("id", 0));
            if (engine != null) engine.suspend();
        }
    }

    /** A freshly loaded page owns no engines yet: end those of the page before it. */
    @PluginMethod
    public void engineReset(PluginCall call) {
        stopAll();
        call.resolve(); // the page waits for this before it starts engines
    }

    private void stopAll() {
        synchronized (engineLock) {
            for (EngineProcess engine : engines.values()) engine.suspend();
            engines.clear();
        }
    }

    @Override
    protected void handleOnStart() {
        handler.removeCallbacks(suspendEngines);
        synchronized (engineLock) {
            for (EngineProcess engine : engines.values()) {
                try {
                    engine.start();
                } catch (IOException e) {
                    com.getcapacitor.Logger.error("Engine restart failed", e);
                }
            }
        }
    }

    @Override
    protected void handleOnStop() {
        handler.postDelayed(suspendEngines, BACKGROUND_LIMIT_MS);
    }

    @Override
    protected void handleOnDestroy() {
        handler.removeCallbacks(suspendEngines);
        stopAll();
    }

    // ---------- Window ----------

    @PluginMethod(returnType = PluginMethod.RETURN_NONE)
    public void setBarColor(PluginCall call) {
        try {
            barColor = Color.parseColor(call.getString("color", ""));
        } catch (IllegalArgumentException e) {
            return;
        }
        getActivity().runOnUiThread(this::applyBarColor);
    }

    private void applyBarColor() {
        if (barColor == null) return;
        Window window = getActivity().getWindow();
        window.getDecorView().setBackgroundColor(barColor);
        boolean light = ColorUtils.calculateLuminance(barColor) > 0.5;
        WindowInsetsControllerCompat bars = WindowCompat.getInsetsController(window, window.getDecorView());
        bars.setAppearanceLightStatusBars(light);
        bars.setAppearanceLightNavigationBars(light);
    }

    /** Capacitor resets the icon colors to the system theme here (dark mode, font size); ours follow the app theme. */
    @Override
    protected void handleOnConfigurationChanged(Configuration newConfig) {
        super.handleOnConfigurationChanged(newConfig);
        handler.postDelayed(this::applyBarColor, 100);
    }

    @PluginMethod(returnType = PluginMethod.RETURN_NONE)
    public void keepAwake(PluginCall call) {
        boolean on = call.getBoolean("on", false);
        getActivity().runOnUiThread(() -> {
            Window window = getActivity().getWindow();
            if (on) window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            else window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        });
    }

    /**
     * Chess board in CSS pixels: here a swipe from the screen edge drags a piece instead of going back.
     * Android grants at most 200dp per edge and keeps the lowest part, which is where the own pieces stand.
     */
    @PluginMethod(returnType = PluginMethod.RETURN_NONE)
    public void setBoardArea(PluginCall call) {
        float density = getContext().getResources().getDisplayMetrics().density;
        int top = Math.round(call.getInt("top", 0) * density);
        int bottom = Math.round(call.getInt("bottom", 0) * density);
        getActivity().runOnUiThread(() -> {
            View view = getBridge().getWebView();
            view.setSystemGestureExclusionRects(
                bottom > top ? List.of(new Rect(0, top, view.getWidth(), bottom)) : List.of()
            );
        });
    }

    // ---------- Asset packs and coaches ----------

    @PluginMethod
    public void packStatus(PluginCall call) {
        try {
            call.resolve(JSObject.fromJSONObject(UserFolders.get(getContext()).packStatus()));
        } catch (JSONException e) {
            call.reject(e.getMessage());
        }
    }

    /** Like on Windows the page reloads, so that every image and sound comes from the new source. */
    @PluginMethod
    public void packSet(PluginCall call) {
        try {
            UserFolders.get(getContext()).setPack(call.getString("id"), call.getString("mode", ""));
        } catch (IOException e) {
            call.reject(e.getMessage());
            return;
        }
        call.resolve();
        reloadPage();
    }

    @PluginMethod
    public void coachList(PluginCall call) {
        try {
            call.resolve(new JSObject().put("coaches", UserFolders.get(getContext()).coaches()));
        } catch (JSONException e) {
            call.reject(e.getMessage());
        }
    }

    /** kind = asset-packs or coaches; resolves without ids when the user cancels. */
    @PluginMethod
    public void folderImport(PluginCall call) {
        if (!isFolderKind(call)) return;
        Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT)
            .addCategory(Intent.CATEGORY_OPENABLE)
            .setType("*/*")
            .putExtra(Intent.EXTRA_MIME_TYPES, new String[] { "application/zip", "application/x-zip-compressed", "application/octet-stream" });
        startActivityForResult(call, intent, "folderPicked");
    }

    @ActivityCallback
    private void folderPicked(PluginCall call, ActivityResult result) {
        if (call == null) return;
        Uri uri = result.getData() == null ? null : result.getData().getData();
        if (result.getResultCode() != Activity.RESULT_OK || uri == null) {
            call.resolve();
            return;
        }
        getBridge().execute(() -> {
            try (InputStream in = getContext().getContentResolver().openInputStream(uri)) {
                List<String> ids = UserFolders.get(getContext()).importZip(call.getString("kind"), in, displayName(uri, "import.zip"));
                call.resolve(new JSObject().put("ids", new JSArray(ids)));
            } catch (Exception e) {
                call.reject(e.getMessage() == null ? "The ZIP file could not be read." : e.getMessage());
            }
        });
    }

    @PluginMethod
    public void folderRemove(PluginCall call) {
        if (!isFolderKind(call)) return;
        UserFolders.get(getContext()).remove(call.getString("kind"), call.getString("id"));
        call.resolve();
    }

    @PluginMethod
    public void reload(PluginCall call) {
        call.resolve();
        reloadPage();
    }

    private static boolean isFolderKind(PluginCall call) {
        String kind = call.getString("kind", "");
        if (UserFolders.PACKS.equals(kind) || UserFolders.COACHES.equals(kind)) return true;
        call.reject("Unknown folder: " + kind);
        return false;
    }

    private void reloadPage() {
        getActivity().runOnUiThread(() -> {
            getBridge().getWebView().clearCache(true);
            getBridge().getWebView().reload();
        });
    }

    private String displayName(Uri uri, String fallback) {
        try (Cursor c = getContext().getContentResolver().query(uri, new String[] { OpenableColumns.DISPLAY_NAME }, null, null, null)) {
            if (c != null && c.moveToFirst() && c.getString(0) != null) return c.getString(0);
        } catch (Exception e) {
            // the fallback is good enough
        }
        return fallback;
    }

    // ---------- Backup ----------

    /** Copy for the share sheet; also the source the save dialog writes from. */
    private File cachedBackup(PluginCall call) throws IOException {
        String name = call.getString("name", "");
        if (!BACKUP_NAME.matcher(name).matches()) throw new IOException("Invalid backup name");
        File dir = new File(getContext().getCacheDir(), "backup");
        dir.mkdirs();
        File[] old = dir.listFiles();
        if (old != null) for (File f : old) f.delete();
        File file = new File(dir, name);
        try (OutputStream out = new FileOutputStream(file)) {
            out.write(Base64.decode(call.getString("data", ""), Base64.DEFAULT));
        }
        return file;
    }

    private static String mimeOf(String name) {
        return name.endsWith(".gz") ? "application/gzip" : "application/json";
    }

    @PluginMethod
    public void backupSave(PluginCall call) {
        try {
            File file = cachedBackup(call);
            // Capacitor keeps the call in the saved instance state, which Android limits to 1 MB
            call.getData().remove("data");
            Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT)
                .addCategory(Intent.CATEGORY_OPENABLE)
                .setType(mimeOf(file.getName()))
                .putExtra(Intent.EXTRA_TITLE, file.getName());
            startActivityForResult(call, intent, "backupSaved");
        } catch (Exception e) {
            call.reject(e.getMessage());
        }
    }

    @ActivityCallback
    private void backupSaved(PluginCall call, ActivityResult result) {
        if (call == null) return;
        Uri uri = result.getData() == null ? null : result.getData().getData();
        if (result.getResultCode() != Activity.RESULT_OK || uri == null) {
            call.resolve();
            return;
        }
        ContentResolver resolver = getContext().getContentResolver();
        File file = new File(new File(getContext().getCacheDir(), "backup"), call.getString("name", ""));
        try (OutputStream out = resolver.openOutputStream(uri, "wt")) {
            Files.copy(file.toPath(), out);
        } catch (Exception e) {
            call.reject("Could not write the file: " + e.getMessage());
            return;
        }
        JSObject ret = new JSObject();
        ret.put("path", displayName(uri, file.getName()));
        call.resolve(ret);
    }

    /** Share sheet with the backup that was saved last. */
    @PluginMethod(returnType = PluginMethod.RETURN_NONE)
    public void backupShare(PluginCall call) {
        File[] files = new File(getContext().getCacheDir(), "backup").listFiles();
        if (files == null || files.length == 0) return;
        Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", files[0]);
        Intent intent = new Intent(Intent.ACTION_SEND)
            .setType(mimeOf(files[0].getName()))
            .putExtra(Intent.EXTRA_STREAM, uri)
            .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        intent.setClipData(ClipData.newRawUri("", uri));
        getActivity().startActivity(Intent.createChooser(intent, null));
    }

    /** Safety copy before an import, in Downloads/Chess Analyzer; the 5 newest stay. */
    @PluginMethod
    public void backupAuto(PluginCall call) {
        String name = call.getString("name", "");
        if (!BACKUP_NAME.matcher(name).matches()) {
            call.reject("Invalid backup name");
            return;
        }
        String target = name.replace(".json", "-before-import-" + System.currentTimeMillis() + ".json");
        ContentResolver resolver = getContext().getContentResolver();
        Uri downloads = MediaStore.Downloads.EXTERNAL_CONTENT_URI;
        ContentValues values = new ContentValues();
        values.put(MediaStore.Downloads.DISPLAY_NAME, target);
        values.put(MediaStore.Downloads.MIME_TYPE, mimeOf(name));
        values.put(MediaStore.Downloads.RELATIVE_PATH, SAFETY_FOLDER);
        try {
            Uri uri = resolver.insert(downloads, values);
            if (uri == null) throw new IOException("Downloads folder not available");
            try (OutputStream out = resolver.openOutputStream(uri)) {
                out.write(Base64.decode(call.getString("data", ""), Base64.DEFAULT));
            }
            removeOldSafetyCopies(resolver, downloads);
        } catch (Exception e) {
            call.reject("Could not save the safety copy: " + e.getMessage());
            return;
        }
        JSObject ret = new JSObject();
        ret.put("path", SAFETY_FOLDER + target);
        call.resolve(ret);
    }

    private void removeOldSafetyCopies(ContentResolver resolver, Uri downloads) {
        try (
            Cursor c = resolver.query(
                downloads,
                new String[] { MediaStore.Downloads._ID },
                MediaStore.Downloads.DISPLAY_NAME + " LIKE ?",
                new String[] { "chess-analyzer-backup-%-before-import-%" },
                MediaStore.Downloads._ID + " DESC"
            )
        ) {
            for (int i = 0; c != null && c.moveToNext(); i++) {
                if (i >= 5) resolver.delete(Uri.withAppendedPath(downloads, c.getString(0)), null, null);
            }
        }
    }
}
