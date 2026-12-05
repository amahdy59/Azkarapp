package m.azkar.com;

import android.content.Context;
import android.util.Base64;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.security.MessageDigest;
import java.util.HashMap;
import java.util.UUID;

/** Derived, app-private playback files. Original WebView downloads are never
 * changed. A .part is not playable; only a matching SHA may be published. */
final class AudioPlaybackFiles {
    private static final class Transfer {
        final File file;
        final FileOutputStream output;
        final MessageDigest digest;
        final String sha;
        long size;
        Transfer(File file, String sha) throws Exception {
            this.file = file; this.sha = sha;
            output = new FileOutputStream(file);
            digest = MessageDigest.getInstance("SHA-256");
        }
    }
    private final File directory;
    private final HashMap<String, Transfer> transfers = new HashMap<>();
    AudioPlaybackFiles(Context context) throws IOException {
        directory = new File(context.getCacheDir(), "audio-playback");
        if (!directory.isDirectory() && !directory.mkdirs()) throw new IOException("Playback cache unavailable");
        File[] files = directory.listFiles();
        if (files != null) for (File file : files) {
            if (file.getName().endsWith(".part") || (file.lastModified() < System.currentTimeMillis() - 7L * 86400000 &&
                    !AzkarAudioService.usesChecksum(file.getName()))) file.delete();
        }
    }
    static void validateChecksum(String sha) {
        if (sha == null || !sha.matches("[a-f0-9]{64}")) throw new IllegalArgumentException("Invalid recording checksum");
    }
    static File find(Context context, String sha) {
        validateChecksum(sha);
        try {
            File persistent = PersistentAudioFiles.committed(new File(context.getFilesDir(), "audio-downloads"), sha);
            if (persistent != null) return persistent;
        } catch (IOException unavailable) { /* Retain older-host derived cache recovery. */ }
        File file = new File(new File(context.getCacheDir(), "audio-playback"), sha);
        return file.isFile() && file.length() > 0 ? file : null;
    }
    synchronized String begin(String sha) throws Exception {
        validateChecksum(sha);
        String token = UUID.randomUUID().toString();
        transfers.put(token, new Transfer(new File(directory, token + ".part"), sha));
        return token;
    }
    synchronized void append(String token, String data) throws Exception {
        Transfer transfer = transfers.get(token);
        if (transfer == null || data == null || data.length() > 65536) throw new IOException("Invalid playback transfer");
        byte[] bytes = Base64.decode(data, Base64.NO_WRAP);
        transfer.output.write(bytes);
        transfer.digest.update(bytes);
        transfer.size += bytes.length;
    }
    synchronized void finish(String token) throws Exception {
        Transfer transfer = transfers.remove(token);
        if (transfer == null) throw new IOException("Unknown playback transfer");
        try {
            transfer.output.close();
            StringBuilder actual = new StringBuilder();
            for (byte b : transfer.digest.digest()) actual.append(String.format(java.util.Locale.ROOT, "%02x", b & 255));
            if (transfer.size == 0 || !actual.toString().equals(transfer.sha))
                throw new IOException("Recording checksum mismatch");
            File target = new File(directory, transfer.sha);
            if (!target.isFile() && !transfer.file.renameTo(target)) throw new IOException("Playback file unavailable");
        } finally {
            transfer.file.delete();
        }
    }
    synchronized void cancel(String token) {
        Transfer transfer = transfers.remove(token);
        if (transfer == null) return;
        try { transfer.output.close(); } catch (IOException ignored) { }
        transfer.file.delete();
    }
    synchronized void close() {
        for (String token : new java.util.ArrayList<>(transfers.keySet())) cancel(token);
    }
}
