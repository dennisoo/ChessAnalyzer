package io.github.dennisoo.chessanalyzer.android;

import android.content.Context;
import android.content.SharedPreferences;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.Iterator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Asset packs and coaches of the user, imported as ZIP files. Same folder format and rules as in electron/main.cjs.
 * They live in app-private storage that Android does not upload to the cloud backup.
 */
class UserFolders {

    static final String PACKS = "asset-packs";
    static final String COACHES = "coaches";

    private static final int MAX_ENTRIES = 5000;
    private static final long MAX_BYTES = 200L << 20;
    /** Only media is served from a pack, never pages or scripts. */
    private static final Map<String, String> MIME = Map.ofEntries(
        Map.entry("png", "image/png"),
        Map.entry("jpg", "image/jpeg"),
        Map.entry("jpeg", "image/jpeg"),
        Map.entry("webp", "image/webp"),
        Map.entry("gif", "image/gif"),
        Map.entry("svg", "image/svg+xml"),
        Map.entry("mp3", "audio/mpeg"),
        Map.entry("wav", "audio/wav"),
        Map.entry("ogg", "audio/ogg"),
        Map.entry("woff2", "font/woff2"),
        Map.entry("woff", "font/woff"),
        Map.entry("ttf", "font/ttf"),
        Map.entry("otf", "font/otf")
    );

    private static UserFolders instance;

    private final File root;
    private final SharedPreferences settings;
    private volatile Map<String, File> activeFiles = Map.of();

    static synchronized UserFolders get(Context context) {
        if (instance == null) instance = new UserFolders(context.getApplicationContext());
        return instance;
    }

    private UserFolders(Context context) {
        root = new File(context.getNoBackupFilesDir(), "user");
        settings = context.getSharedPreferences("asset-pack", Context.MODE_PRIVATE);
        loadActivePack();
    }

    // ---------- Delivery ----------

    /** File that replaces a built-in asset or shows a coach; null = use the app's own file. */
    File resolve(String path) {
        File file = activeFiles.get(path);
        if (file != null || !path.startsWith("/coaches/")) return file;
        String[] parts = path.split("/");
        if (parts.length != 4 || !parts[2].matches("[\\w-]+")) return null;
        File[] images = images(new File(new File(root, COACHES), parts[2]));
        for (String mood : new String[] { parts[3], "neutral", "happy" }) {
            for (File image : images) if (baseName(image.getName()).equalsIgnoreCase(mood)) return image;
        }
        return images.length > 0 ? images[0] : null;
    }

    static String mimeOf(File file) {
        return MIME.get(extension(file.getName()));
    }

    // ---------- Asset packs ----------

    synchronized JSONObject packStatus() throws JSONException {
        JSONArray packs = new JSONArray();
        for (File dir : folders(PACKS)) {
            try {
                JSONObject manifest = manifest(dir);
                if (packFiles(dir, manifest, false).isEmpty()) continue;
                packs.put(
                    new JSONObject()
                        .put("id", dir.getName())
                        .put("name", manifest.optString("name", dir.getName()))
                        .put("hasPartial", hasPartial(manifest))
                );
            } catch (IOException | JSONException e) {
                // not a valid pack
            }
        }
        String mode = settings.getString("mode", "off");
        return new JSONObject()
            .put("packs", packs)
            .put("active", activeFiles.isEmpty() ? JSONObject.NULL : new JSONObject().put("id", settings.getString("id", "")).put("mode", mode))
            .put("folder", "");
    }

    synchronized void setPack(String id, String mode) throws IOException {
        if (!Arrays.asList("off", "partial", "full").contains(mode)) throw new IOException("Unknown mode: " + mode);
        if (!"off".equals(mode) && folder(PACKS, id) == null) throw new IOException("Asset pack \"" + id + "\" not found");
        settings.edit().putString("id", id).putString("mode", mode).commit();
        loadActivePack();
    }

    private void loadActivePack() {
        activeFiles = Map.of();
        String mode = settings.getString("mode", "off");
        File dir = folder(PACKS, settings.getString("id", null));
        if (dir == null || "off".equals(mode)) return;
        try {
            activeFiles = packFiles(dir, manifest(dir), "partial".equals(mode));
        } catch (IOException | JSONException e) {
            com.getcapacitor.Logger.error("Asset pack not readable", e);
        }
    }

    private static JSONObject manifest(File dir) throws IOException, JSONException {
        String text = new String(Files.readAllBytes(new File(dir, "manifest.json").toPath()), StandardCharsets.UTF_8);
        return new JSONObject(text.startsWith("\uFEFF") ? text.substring(1) : text);
    }

    private static boolean hasPartial(JSONObject manifest) {
        JSONArray partial = manifest.optJSONArray("partial");
        return partial != null && partial.length() > 0;
    }

    private static Map<String, File> packFiles(File dir, JSONObject manifest, boolean partialOnly) throws IOException, JSONException {
        Map<String, File> found = new HashMap<>();
        JSONObject files = manifest.getJSONObject("files");
        JSONArray partial = manifest.optJSONArray("partial");
        for (Iterator<String> keys = files.keys(); keys.hasNext(); ) {
            String key = keys.next();
            boolean wanted = !partialOnly;
            for (int i = 0; !wanted && partial != null && i < partial.length(); i++) wanted = key.startsWith(partial.getString(i));
            File file = new File(dir, files.getString(key));
            if (wanted && key.startsWith("/") && isInside(dir, file) && file.isFile() && mimeOf(file) != null) found.put(key, file);
        }
        return found;
    }

    // ---------- Coaches ----------

    synchronized JSONArray coaches() throws JSONException {
        JSONArray list = new JSONArray();
        for (File dir : folders(COACHES)) {
            if (images(dir).length == 0) continue;
            String id = dir.getName();
            JSONObject meta = new JSONObject();
            try {
                meta = new JSONObject(new String(Files.readAllBytes(new File(dir, "coach.json").toPath()), StandardCharsets.UTF_8));
            } catch (IOException | JSONException e) {
                // optional
            }
            list.put(
                new JSONObject()
                    .put("id", id)
                    .put("name", meta.optString("name", id.substring(0, 1).toUpperCase(Locale.ROOT) + id.substring(1)))
                    .put("sub", meta.optString("sub", "custom coach"))
            );
        }
        return list;
    }

    private static File[] images(File dir) {
        File[] files = dir.listFiles((d, name) -> isImage(name));
        if (files == null) return new File[0];
        Arrays.sort(files);
        return files;
    }

    private static boolean isImage(String name) {
        String mime = MIME.get(extension(name));
        return mime != null && mime.startsWith("image/");
    }

    // ---------- Import and removal ----------

    /** Unpacks a ZIP and keeps every pack or coach in it; one with the same folder name is replaced. Returns the ids. */
    synchronized List<String> importZip(String kind, InputStream in, String zipName) throws IOException, JSONException {
        File temp = new File(root, "import");
        delete(temp);
        try {
            File content = new File(temp, "zip");
            content.mkdirs();
            unzip(in, content);
            List<File> packs = new ArrayList<>();
            List<File> coaches = new ArrayList<>();
            collect(content, packs, coaches);
            boolean wantPacks = PACKS.equals(kind);
            if (!wantPacks && !packs.isEmpty()) throw new IOException("This is an asset pack. Use \"Import asset pack\" instead.");
            List<File> found = wantPacks ? packs : coaches;
            if (wantPacks) for (File dir : packs) {
                if (packFiles(dir, manifest(dir), false).isEmpty()) throw new IOException("The manifest.json of this pack lists no files that exist in the ZIP.");
            }
            if (found.isEmpty()) {
                throw new IOException(wantPacks ? "No asset pack found: the ZIP needs a folder with a manifest.json." : "No coach found: the ZIP needs a folder with images.");
            }
            List<String> ids = new ArrayList<>();
            for (File dir : found) {
                String id = (dir.equals(content) ? baseName(zipName) : dir.getName()).trim().replaceAll("[^\\w-]+", "-");
                if (id.isEmpty() || ids.contains(id)) id = "import-" + (ids.size() + 1);
                File target = new File(new File(root, kind), id);
                File old = new File(temp, "old-" + ids.size());
                target.getParentFile().mkdirs();
                if (target.exists() && !target.renameTo(old)) throw new IOException("Could not replace \"" + id + "\".");
                if (!dir.renameTo(target)) {
                    old.renameTo(target);
                    throw new IOException("Could not save \"" + id + "\".");
                }
                ids.add(id);
            }
            return ids;
        } finally {
            delete(temp);
            loadActivePack();
        }
    }

    synchronized void remove(String kind, String id) {
        File dir = folder(kind, id);
        if (dir != null) delete(dir);
        loadActivePack();
    }

    private static void collect(File dir, List<File> packs, List<File> coaches) {
        if (new File(dir, "manifest.json").isFile()) {
            packs.add(dir);
            return;
        }
        if (images(dir).length > 0) {
            coaches.add(dir);
            return;
        }
        File[] children = dir.listFiles(File::isDirectory);
        if (children == null) return;
        Arrays.sort(children);
        for (File child : children) collect(child, packs, coaches);
    }

    private static void unzip(InputStream in, File target) throws IOException {
        byte[] buffer = new byte[1 << 16];
        long total = 0;
        int entries = 0;
        try (ZipInputStream zip = new ZipInputStream(in)) {
            for (ZipEntry entry; (entry = zip.getNextEntry()) != null; ) {
                if (++entries > MAX_ENTRIES) throw new IOException("The ZIP contains too many files.");
                // Windows PowerShell writes backslashes
                String name = entry.getName().replace('\\', '/');
                if (name.endsWith("/") || name.startsWith("__MACOSX/")) continue;
                File file = new File(target, name);
                if (!isInside(target, file)) throw new IOException("The ZIP contains an invalid path.");
                if (mimeOf(file) == null && !name.endsWith(".json")) continue;
                file.getParentFile().mkdirs();
                try (OutputStream out = new FileOutputStream(file)) {
                    for (int n; (n = zip.read(buffer)) > 0; ) {
                        if ((total += n) > MAX_BYTES) throw new IOException("The ZIP is too large (limit 200 MB).");
                        out.write(buffer, 0, n);
                    }
                }
            }
        }
        if (entries == 0) throw new IOException("This is not a ZIP file, or it is empty.");
    }

    // ---------- Files ----------

    private File[] folders(String kind) {
        File[] dirs = new File(root, kind).listFiles(File::isDirectory);
        if (dirs == null) return new File[0];
        Arrays.sort(dirs);
        return dirs;
    }

    private File folder(String kind, String id) {
        for (File dir : folders(kind)) if (dir.getName().equals(id)) return dir;
        return null;
    }

    private static boolean isInside(File dir, File file) throws IOException {
        return file.getCanonicalPath().startsWith(dir.getCanonicalPath() + File.separator);
    }

    private static void delete(File file) {
        File[] children = file.listFiles();
        if (children != null) for (File child : children) delete(child);
        file.delete();
    }

    private static String extension(String name) {
        int dot = name.lastIndexOf('.');
        return dot < 0 ? "" : name.substring(dot + 1).toLowerCase(Locale.ROOT);
    }

    private static String baseName(String name) {
        int dot = name.lastIndexOf('.');
        return dot > 0 ? name.substring(0, dot) : name;
    }
}
