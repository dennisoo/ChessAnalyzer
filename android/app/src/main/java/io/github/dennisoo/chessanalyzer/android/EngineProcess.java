package io.github.dennisoo.chessanalyzer.android;

import android.util.Log;
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * One Stockfish process. Remembers options, position and the unanswered commands, so the process can be
 * stopped in the background (or killed by Android) and started again without the page noticing.
 */
class EngineProcess {

    interface Output {
        void lines(int id, List<String> lines);
    }

    private static final String TAG = "EngineProcess";

    private final int id;
    private final String path;
    private final Output output;

    private final Map<String, String> options = new LinkedHashMap<>();
    private String position;
    private String go;
    private boolean stopSent;
    private boolean uciPending;
    private int readyPending;

    private Process process;
    private long startedAt;
    private int quickDeaths;

    EngineProcess(int id, String path, Output output) {
        this.id = id;
        this.path = path;
        this.output = output;
    }

    /** Starts the process and repeats everything that was not answered before it went away. */
    synchronized void start() throws IOException {
        if (process != null) return;
        final Process p = new ProcessBuilder(path).redirectErrorStream(true).start();
        process = p;
        startedAt = System.currentTimeMillis();
        new Thread(() -> read(p), "stockfish-" + id).start();
        if (uciPending) write("uci");
        for (String option : options.values()) write(option);
        if (go != null) {
            if (position != null) write(position);
            write(go);
            if (stopSent) write("stop");
        }
        // after go/stop: readyok then really means the replayed search is over (its bestmove comes first)
        for (int i = 0; i < readyPending; i++) write("isready");
    }

    synchronized void send(String command) {
        if (command.startsWith("setoption name ")) {
            options.put(command.split(" value ", 2)[0], command);
        } else if (command.startsWith("position ")) {
            position = command;
        } else if (command.startsWith("go ")) {
            go = command;
            stopSent = false;
        } else if (command.equals("stop")) {
            stopSent = true;
        } else if (command.equals("uci")) {
            uciPending = true;
        } else if (command.equals("isready")) {
            readyPending++;
        }
        if (process != null) write(command);
    }

    /** Ends the process; start() brings it back in the same state. */
    synchronized void suspend() {
        Process p = process;
        process = null;
        if (p != null) p.destroyForcibly();
    }

    private void write(String command) {
        try {
            OutputStream in = process.getOutputStream();
            in.write((command + "\n").getBytes(StandardCharsets.UTF_8));
            in.flush();
        } catch (IOException e) {
            Log.w(TAG, "engine " + id + " is gone"); // read() sees the end of the stream and restarts it
        }
    }

    private void read(Process p) {
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(p.getInputStream(), StandardCharsets.UTF_8))) {
            String line;
            List<String> batch = new ArrayList<>();
            while ((line = reader.readLine()) != null) {
                if (!line.isEmpty()) batch.add(line);
                // one message to the page per burst of output, not per line
                if (reader.ready() && batch.size() < 200) continue;
                if (batch.isEmpty()) continue;
                synchronized (this) {
                    if (process != p) return;
                    for (String l : batch) answered(l);
                }
                output.lines(id, batch);
                batch = new ArrayList<>();
            }
        } catch (IOException e) {
            Log.w(TAG, "engine " + id + ": " + e.getMessage());
        }
        synchronized (this) {
            if (process != p) return; // suspended on purpose
            process = null;
            quickDeaths = System.currentTimeMillis() - startedAt < 2000 ? quickDeaths + 1 : 0;
            if (quickDeaths >= 3) {
                Log.e(TAG, "engine " + id + " keeps dying, giving up");
                return;
            }
            Log.w(TAG, "engine " + id + " died, restarting");
            try {
                start();
            } catch (IOException e) {
                Log.e(TAG, "engine " + id + " restart failed", e);
            }
        }
    }

    private void answered(String line) {
        if (line.startsWith("bestmove")) {
            go = null;
            stopSent = false;
        } else if (line.equals("readyok")) {
            readyPending = Math.max(0, readyPending - 1);
        } else if (line.equals("uciok")) {
            uciPending = false;
        }
    }
}
