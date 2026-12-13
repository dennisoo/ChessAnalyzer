package io.github.dennisoo.chessanalyzer.android;

import android.content.Intent;
import android.content.res.AssetManager;
import android.net.Uri;
import android.os.Bundle;
import android.util.Base64;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import androidx.activity.OnBackPressedCallback;
import androidx.webkit.WebViewCompat;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebViewClient;
import com.getcapacitor.Logger;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.Map;
import java.util.zip.Inflater;

public class MainActivity extends BridgeActivity {

    private static final String ORIGIN = "https://localhost";
    private static final int MAX_PGN_BYTES = 1 << 20;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(ChessNativePlugin.class);
        super.onCreate(savedInstanceState);
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                // The page closes dialogs or goes back; "false" = nothing left to close
                bridge.getWebView().evaluateJavascript("window.__androidBack?window.__androidBack():false", (handled) -> {
                    if (!"true".equals(handled)) moveTaskToBack(true);
                });
            }
        });
    }

    @Override
    protected void load() {
        WebView webView = findViewById(com.getcapacitor.android.R.id.webview);
        try (InputStream in = getAssets().open("bridge.js")) {
            WebViewCompat.addDocumentStartJavaScript(webView, readText(in, MAX_PGN_BYTES), Collections.singleton(ORIGIN));
        } catch (IOException e) {
            throw new IllegalStateException(e);
        }
        super.load();
        bridge.setWebViewClient(new BridgeWebViewClient(bridge) {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                WebResourceResponse page = userFile(request.getUrl());
                if (page == null) page = exportedPage(request.getUrl());
                return page != null ? page : super.shouldInterceptRequest(view, request);
            }
        });
        String url = gameUrl(getIntent());
        bridge.getWebView().loadUrl(url != null ? url : ORIGIN + "/home");
    }

    /** Image, sound or font of the active asset pack or of an imported coach. */
    private WebResourceResponse userFile(Uri url) {
        String path = url.getPath();
        if (path == null || !url.toString().startsWith(ORIGIN + "/")) return null;
        File file = UserFolders.get(this).resolve(path);
        if (file == null) return null;
        try {
            String mime = UserFolders.mimeOf(file);
            Map<String, String> headers = "image/svg+xml".equals(mime)
                // SVG can carry scripts: fine as an image, blocked as a document
                ? Map.of("Cache-Control", "no-cache", "Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'; img-src data:; sandbox")
                : Map.of("Cache-Control", "no-cache");
            return new WebResourceResponse(mime, null, 200, "OK", headers, new FileInputStream(file));
        } catch (IOException e) {
            return null;
        }
    }

    /** /play -> public/play.html, like the app:// protocol of the desktop app (Capacitor would serve index.html). */
    private WebResourceResponse exportedPage(Uri url) {
        String path = url.getPath();
        if (!url.toString().startsWith(ORIGIN + "/") || path == null || path.length() < 2 || path.contains(".")) return null;
        try {
            return new WebResourceResponse("text/html", "UTF-8", getAssets().open("public" + path + ".html", AssetManager.ACCESS_STREAMING));
        } catch (IOException e) {
            return null;
        }
    }

    // ---------- Games from other apps ----------

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        String url = bridge == null ? null : gameUrl(intent);
        if (url != null) bridge.getWebView().loadUrl(url);
    }

    /** chesskit://analyze?pgn=... (or pgnz=...) and shared text or .pgn files, as the page URL that opens the game. */
    private String gameUrl(Intent intent) {
        // Reopened from the recents list: the intent was already handled
        if (intent == null || (intent.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0) return null;
        try {
            Uri data = intent.getData();
            if (Intent.ACTION_VIEW.equals(intent.getAction()) && data != null && "chesskit".equals(data.getScheme())) {
                String packed = data.getQueryParameter("pgnz");
                String pgn = packed != null ? inflate(Base64.decode(packed, Base64.URL_SAFE)) : data.getQueryParameter("pgn");
                return pageUrl("pgn", pgn, "black".equals(data.getQueryParameter("orientation")) ? "black" : "white");
            }
            if (Intent.ACTION_SEND.equals(intent.getAction())) {
                String text = intent.getStringExtra(Intent.EXTRA_TEXT);
                Uri stream = intent.getParcelableExtra(Intent.EXTRA_STREAM);
                // Only files other apps share: never file:// or our own FileProvider (they open with our permissions)
                boolean foreign = stream != null
                    && "content".equals(stream.getScheme())
                    && !(getPackageName() + ".fileprovider").equals(stream.getAuthority());
                if (text == null && foreign) {
                    try (InputStream in = getContentResolver().openInputStream(stream)) {
                        if (in != null) text = readText(in, MAX_PGN_BYTES);
                    }
                }
                return pageUrl("shared", text, null);
            }
        } catch (Exception e) {
            Logger.error("Shared game not readable", e);
        }
        return null;
    }

    private static String pageUrl(String key, String value, String orientation) {
        if (value == null || value.trim().isEmpty()) return null;
        Uri.Builder url = Uri.parse(ORIGIN + "/").buildUpon().appendQueryParameter(key, value);
        if (orientation != null) url.appendQueryParameter("orientation", orientation);
        return url.build().toString();
    }

    private static String inflate(byte[] packed) throws Exception {
        Inflater inflater = new Inflater(true);
        try {
            inflater.setInput(packed);
            byte[] out = new byte[MAX_PGN_BYTES];
            int length = 0;
            int n;
            while (!inflater.finished() && length < out.length && (n = inflater.inflate(out, length, out.length - length)) > 0) length += n;
            return inflater.finished() ? new String(out, 0, length, StandardCharsets.UTF_8) : null;
        } finally {
            inflater.end();
        }
    }

    private static String readText(InputStream in, int limit) throws IOException {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] buffer = new byte[8192];
        int n;
        while ((n = in.read(buffer)) > 0) {
            if (out.size() + n > limit) throw new IOException("File is too large");
            out.write(buffer, 0, n);
        }
        return out.toString("UTF-8");
    }
}
