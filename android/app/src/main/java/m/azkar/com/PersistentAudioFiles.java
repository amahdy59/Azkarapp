package m.azkar.com;

import java.io.*;
import java.security.MessageDigest;
import java.util.HashMap;
import java.util.Properties;
import java.util.UUID;

/** App-private user downloads. Not cacheDir; no timed eviction or broad permission.
 * Metadata is published last. An orphan/partial file is never reported ready. */
final class PersistentAudioFiles {
    static final class Record {
        final File file;
        final long size;
        final String mime;
        Record(File file, long size, String mime) { this.file = file; this.size = size; this.mime = mime; }
    }
    private static final class Transfer {
        final String sha, mime;
        final long expected;
        final File file;
        final FileOutputStream output;
        long size;
        Transfer(File directory, String token, String sha, long expected, String mime) throws IOException {
            this.sha = sha; this.expected = expected; this.mime = mime;
            file = new File(directory, token + ".part");
            output = new FileOutputStream(file);
        }
    }
    private final File directory;
    private final HashMap<String, Transfer> transfers = new HashMap<>();
    PersistentAudioFiles(File directory) throws IOException {
        this.directory = directory;
        if (!directory.isDirectory() && !directory.mkdirs()) throw new IOException("Download directory unavailable");
        File[] files = directory.listFiles();
        if (files != null) for (File file : files) if (file.getName().endsWith(".part")) file.delete();
    }
    /** Commits are private and already hash-verified. MediaPlayer needs only a
     * bounded metadata read here; full readiness checks run off the UI thread. */
    static File committed(File directory, String sha) throws IOException {
        identity(sha);
        File file = new File(directory, sha), metadata = new File(directory, sha + ".properties");
        if (!file.isFile() || !metadata.isFile()) return null;
        Properties properties = new Properties();
        try (InputStream input = new FileInputStream(metadata)) { properties.load(input); }
        try {
            long size = Long.parseLong(properties.getProperty("size", "0"));
            return size > 0 && file.length() == size ? file : null;
        } catch (NumberFormatException invalid) { return null; }
    }
    static boolean verified(File directory, String sha) throws Exception {
        File file = committed(directory, sha);
        return file != null && hash(file).equals(sha);
    }
    private static void identity(String sha) {
        if (sha == null || !sha.matches("[a-f0-9]{64}")) throw new IllegalArgumentException("Invalid checksum");
    }
    private static String hash(File file) throws Exception {
        MessageDigest digest = MessageDigest.getInstance("SHA-256");
        try (InputStream input = new FileInputStream(file)) {
            byte[] buffer = new byte[64 * 1024];
            int count;
            while ((count = input.read(buffer)) != -1) digest.update(buffer, 0, count);
        }
        StringBuilder result = new StringBuilder();
        for (byte b : digest.digest()) result.append(String.format(java.util.Locale.ROOT, "%02x", b & 255));
        return result.toString();
    }
    synchronized Record stat(String sha, long expected, String expectedMime) throws Exception {
        identity(sha);
        File file = new File(directory, sha), metadata = new File(directory, sha + ".properties");
        if (!file.isFile() || !metadata.isFile()) return null;
        Properties properties = new Properties();
        try (InputStream input = new FileInputStream(metadata)) { properties.load(input); }
        long size;
        try { size = Long.parseLong(properties.getProperty("size", "0")); }
        catch (NumberFormatException invalid) { return null; }
        String mime = properties.getProperty("mime", "");
        if (size <= 0 || file.length() != size || !mime.matches("audio/[a-zA-Z0-9.+-]+") ||
                (expected > 0 && size != expected) || (expectedMime != null && !expectedMime.equals(mime))) return null;
        if (!hash(file).equals(sha)) return null;
        return new Record(file, size, mime);
    }
    synchronized String begin(String sha, long size, String mime) throws IOException {
        identity(sha);
        if (size <= 0 || mime == null || !mime.matches("audio/[a-zA-Z0-9.+-]+")) throw new IOException("Invalid audio metadata");
        if (directory.getUsableSpace() < size) throw new IOException("Insufficient download storage");
        String token = UUID.randomUUID().toString();
        transfers.put(token, new Transfer(directory, token, sha, size, mime));
        return token;
    }
    synchronized void append(String token, byte[] bytes) throws IOException {
        Transfer transfer = transfers.get(token);
        if (transfer == null || bytes == null || bytes.length > 48 * 1024) throw new IOException("Invalid transfer chunk");
        if (transfer.size + bytes.length > transfer.expected) throw new IOException("Recording larger than expected");
        transfer.output.write(bytes);
        transfer.size += bytes.length;
    }
    synchronized void finish(String token) throws Exception {
        Transfer transfer = transfers.remove(token);
        if (transfer == null) throw new IOException("Unknown transfer");
        File metadataPart = new File(directory, token + ".metadata.part");
        try {
            transfer.output.getFD().sync();
            transfer.output.close();
            if (transfer.size != transfer.expected || !hash(transfer.file).equals(transfer.sha))
                throw new IOException("Recording integrity mismatch");
            Properties properties = new Properties();
            properties.setProperty("size", Long.toString(transfer.size));
            properties.setProperty("mime", transfer.mime);
            try (FileOutputStream output = new FileOutputStream(metadataPart)) {
                properties.store(output, null);
                output.getFD().sync();
            }
            File target = new File(directory, transfer.sha);
            // A verified existing file is already the desired immutable commit.
            if (stat(transfer.sha, transfer.expected, transfer.mime) != null) return;
            // A wrong-size/hash target was never ready. Remove only that invalid
            // target after the replacement is fully verified and synced.
            if (target.exists() && !target.delete()) throw new IOException("Invalid recording replacement failed");
            if (!transfer.file.renameTo(target)) throw new IOException("Recording commit failed");
            File metadata = new File(directory, transfer.sha + ".properties");
            if (metadata.exists() && !metadata.delete()) throw new IOException("Invalid metadata replacement failed");
            if (!metadataPart.renameTo(metadata))
                throw new IOException("Recording metadata commit failed");
        } finally {
            try { transfer.output.close(); } catch (IOException ignored) { }
            transfer.file.delete();
            metadataPart.delete();
        }
    }
    synchronized void cancel(String token) {
        Transfer transfer = transfers.remove(token);
        if (transfer == null) return;
        try { transfer.output.close(); } catch (IOException ignored) { }
        transfer.file.delete();
    }
    synchronized void remove(String sha) throws IOException {
        identity(sha);
        for (Transfer transfer : transfers.values()) if (transfer.sha.equals(sha))
            throw new IOException("Recording write in progress");
        File file = new File(directory, sha), metadata = new File(directory, sha + ".properties");
        if (file.exists() && !file.delete()) throw new IOException("Recording removal failed");
        if (metadata.exists() && !metadata.delete()) throw new IOException("Metadata removal failed");
    }
    synchronized void close() { for (String token : new java.util.ArrayList<>(transfers.keySet())) cancel(token); }
    synchronized void clear() throws IOException {
        close();
        File[] files = directory.listFiles();
        if (files == null) throw new IOException("Downloads unavailable");
        for (File file : files) if (!file.delete()) throw new IOException("Download removal failed: " + file.getName() + " directory=" + file.isDirectory());
    }
}
