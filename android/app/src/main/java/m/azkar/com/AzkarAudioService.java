package m.azkar.com;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.ServiceInfo;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.MediaMetadata;
import android.media.MediaPlayer;
import android.media.PlaybackParams;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.os.SystemClock;
import androidx.core.content.ContextCompat;
import org.json.JSONArray;
import org.json.JSONObject;
import java.io.File;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.Set;

/** The single installed-Android engine. Queue arithmetic, sleep expiry and OS
 * controls run here even when the Activity/WebView is not executing JavaScript. */
public class AzkarAudioService extends Service {
    static final int NOTIFICATION_ID = 7401;
    private static final String CHANNEL = "azkar_audio_playback";
    private static final String CONTROL = "m.azkar.com.AUDIO_CONTROL";
    interface Observer { void state(JSONObject value); }
    interface Result { void complete(JSONObject value, Exception error); }
    private static final Set<Observer> observers = new HashSet<>();
    private static final java.util.Map<String, PendingStart> starts = new java.util.HashMap<>();
    private static AzkarAudioService instance;
    private static volatile Set<String> activeChecksums = Collections.emptySet();
    private static final class PendingStart {
        final JSONObject data; final Result result;
        PendingStart(JSONObject data, Result result) { this.data = data; this.result = result; }
    }
    static boolean usesChecksum(String sha) { return activeChecksums.contains(sha); }
    static void observe(Observer observer) { observers.add(observer); }
    static void unobserve(Observer observer) { observers.remove(observer); }
    static JSONObject snapshot() {
        return instance == null ? idle() : instance.state();
    }
    private static JSONObject idle() {
        JSONObject result = new JSONObject();
        try { result.put("token", "").put("status", "idle").put("sequence", 0).put("completions", new JSONArray()); }
        catch (Exception ignored) { }
        return result;
    }
    static void start(Context context, JSONObject data, Result result) {
        String request = java.util.UUID.randomUUID().toString();
        starts.put(request, new PendingStart(data, result));
        try {
            ContextCompat.startForegroundService(context, new Intent(context, AzkarAudioService.class).putExtra("request", request));
        } catch (Exception error) { starts.remove(request); result.complete(null, error); }
    }
    static JSONObject command(String token, String action, double value) {
        AzkarAudioService service = instance;
        if (service == null || !service.token.equals(token)) return snapshot();
        service.control(action, value);
        return service.state();
    }

    private final Handler handler = new Handler(Looper.getMainLooper());
    private MediaPlayer player;
    private MediaSession session;
    private AudioManager audioManager;
    private AudioFocusRequest focus;
    private AudioQueue queue;
    private JSONObject bookmark;
    private String token = "", status = "idle", error = "";
    private String language = "ar";
    private long sequence, completionSequence, sleepDeadline;
    private double rate = 1, volume = 1, pendingSeek;
    private boolean prepared, wantsPlay, foreground, focusHeld, resumeAfterFocus, sleepExpired;
    private final ArrayList<JSONObject> completions = new ArrayList<>();
    private final BroadcastReceiver noisy = new BroadcastReceiver() {
        @Override public void onReceive(Context context, Intent intent) { pause(true); }
    };
    private final AudioManager.OnAudioFocusChangeListener focusListener = change -> {
        if (change == AudioManager.AUDIOFOCUS_GAIN) {
            boolean resume = resumeAfterFocus; resumeAfterFocus = false;
            if (resume) play();
        } else {
            boolean resume = change == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT && wantsPlay;
            pause(change == AudioManager.AUDIOFOCUS_LOSS);
            resumeAfterFocus = resume;
        }
    };
    private final Runnable tick = new Runnable() {
        @Override public void run() {
            if (expireSleep()) return;
            publish(false);
            if (wantsPlay) handler.postDelayed(this, 1000);
        }
    };
    private final Runnable metadataTimeout = () -> fail("metadata-timeout");
    private final Runnable sleep = this::expireSleep;

    @Override public void onCreate() {
        super.onCreate(); instance = this;
        audioManager = getSystemService(AudioManager.class);
        if (Build.VERSION.SDK_INT >= 26) {
            getSystemService(NotificationManager.class).createNotificationChannel(
                    new NotificationChannel(CHANNEL, getString(R.string.audio_channel), NotificationManager.IMPORTANCE_LOW));
            focus = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN)
                    .setAudioAttributes(attributes()).setWillPauseWhenDucked(true)
                    .setOnAudioFocusChangeListener(focusListener, handler).build();
        }
        session = new MediaSession(this, "Azkarapp");
        session.setSessionActivity(openApp());
        session.setCallback(new MediaSession.Callback() {
            @Override public void onPlay() { play(); }
            @Override public void onPause() { pause(true); }
            @Override public void onStop() { stop(); }
            @Override public void onSeekTo(long position) { seek(position / 1000.0); }
            @Override public void onSkipToNext() { select(1); }
            @Override public void onSkipToPrevious() { select(-1); }
            @Override public void onFastForward() { seek(position() + 10); }
            @Override public void onRewind() { seek(position() - 10); }
        }, handler);
        session.setActive(true);
        ContextCompat.registerReceiver(this, noisy, new IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY),
                ContextCompat.RECEIVER_NOT_EXPORTED);
    }
    private AudioAttributes attributes() {
        return new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA)
                .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build();
    }
    @Override public int onStartCommand(Intent intent, int flags, int startId) {
        // Satisfy the foreground-service deadline before decoding a queue.
        ensureForeground();
        if (intent != null && intent.hasExtra("request")) {
            PendingStart pending = starts.remove(intent.getStringExtra("request"));
            if (pending != null) {
                try { configure(pending.data); pending.result.complete(state(), null); }
                catch (Exception failure) { fail("unknown"); pending.result.complete(null, failure); }
            }
        } else if (intent != null && CONTROL.equals(intent.getAction()) && token.equals(intent.getStringExtra("token"))) {
            control(intent.getStringExtra("control"), 0);
        }
        if (queue == null) stop();
        return START_NOT_STICKY;
    }
    private static String text(JSONObject object, String key, int max) throws Exception {
        String value = object.getString(key);
        if (value.length() > max) throw new IllegalArgumentException("Playback metadata too long");
        return value;
    }
    private void configure(JSONObject data) throws Exception {
        String nextToken = text(data, "token", 100);
        if (!nextToken.matches("[a-zA-Z0-9-]{1,100}")) throw new IllegalArgumentException("Invalid session");
        JSONArray input = data.getJSONArray("entries");
        ArrayList<AudioQueue.Entry> entries = new ArrayList<>();
        if (input.length() == 0 || input.length() > 1000) throw new IllegalArgumentException("Invalid queue");
        Set<String> hashes = new HashSet<>();
        for (int i = 0; i < input.length(); i++) {
            JSONObject entry = input.getJSONObject(i);
            JSONArray sourceData = entry.getJSONArray("sources");
            if (sourceData.length() == 0 || sourceData.length() > 1000) throw new IllegalArgumentException("Invalid sources");
            ArrayList<AudioQueue.Source> sources = new ArrayList<>();
            for (int s = 0; s < sourceData.length(); s++) {
                JSONObject source = sourceData.getJSONObject(s);
                String url = text(source, "url", 4096), sha = text(source, "sha256", 64);
                AudioPlaybackFiles.validateChecksum(sha);
                Uri uri = Uri.parse(url);
                if (!"https".equals(uri.getScheme()) || uri.getHost() == null || uri.getUserInfo() != null ||
                        !sha.equals(uri.getQueryParameter("sha256"))) throw new IllegalArgumentException("Invalid recording URL");
                AudioQueue.Source resolved = new AudioQueue.Source(url, sha, text(source, "variantId", 200));
                resolved.cached = source.optBoolean("cached", false);
                sources.add(resolved); hashes.add(sha);
            }
            entries.add(new AudioQueue.Entry(text(entry, "id", 200), text(entry, "title", 500),
                    text(entry, "artist", 200), text(entry, "voice", 100), text(entry, "ritual", 100),
                    entry.getInt("repetitions"), entry.optInt("surah"), entry.getBoolean("round"), sources));
        }
        AudioQueue nextQueue = new AudioQueue(entries, data.getInt("entry"), data.getInt("segment"),
                data.getInt("repetition"), data.getBoolean("autoAdvance"));
        double nextRate = data.getDouble("rate"), nextVolume = data.getDouble("volume"), seconds = data.getDouble("seconds");
        long deadline = data.getLong("sleepDeadline");
        if (!Double.isFinite(nextRate) || nextRate < .5 || nextRate > 2 || !Double.isFinite(nextVolume) ||
                nextVolume < 0 || nextVolume > 1 || !Double.isFinite(seconds) || seconds < 0 || seconds > 86400 ||
                deadline < 0) throw new IllegalArgumentException("Invalid playback preferences");
        releasePlayer(); abandonFocus();
        token = nextToken; queue = nextQueue; bookmark = data.getJSONObject("bookmark");
        language = "en".equals(data.optString("language")) ? "en" : "ar";
        rate = nextRate; volume = nextVolume; sleepDeadline = deadline; sleepExpired = false;
        completions.clear(); completionSequence = 0; error = ""; activeChecksums = Collections.unmodifiableSet(hashes);
        scheduleSleep();
        load(seconds, data.getBoolean("autoPlay"));
    }
    private void releasePlayer() {
        handler.removeCallbacks(metadataTimeout); handler.removeCallbacks(tick);
        if (player != null) { player.release(); player = null; }
        prepared = false;
    }
    private void load(double seconds, boolean autoPlay) {
        releasePlayer(); pendingSeek = seconds; wantsPlay = autoPlay; status = "loading"; error = "";
        if (expireSleep()) return;
        ensureForeground(); publish(true);
        try {
            MediaPlayer next = new MediaPlayer(); player = next;
            next.setAudioAttributes(attributes());
            next.setWakeMode(this, PowerManager.PARTIAL_WAKE_LOCK);
            next.setVolume((float) volume, (float) volume);
            next.setOnPreparedListener(ready -> {
                if (player != ready) return;
                prepared = true; handler.removeCallbacks(metadataTimeout);
                seekInternal(pendingSeek);
                if (expireSleep()) return;
                if (wantsPlay) play(); else { status = "paused"; leaveForeground(); publish(true); }
            });
            next.setOnSeekCompleteListener(seeked -> { if (player == seeked) publish(false); });
            next.setOnCompletionListener(ended -> { if (player == ended) ended(); });
            next.setOnErrorListener((failed, what, extra) -> {
                if (player == failed) fail(extra == MediaPlayer.MEDIA_ERROR_IO ? "network" :
                        extra == MediaPlayer.MEDIA_ERROR_UNSUPPORTED ? "unsupported-format" : "decode");
                return true;
            });
            next.setOnInfoListener((source, what, extra) -> {
                if (source == player && wantsPlay) {
                    if (what == MediaPlayer.MEDIA_INFO_BUFFERING_START) { status = "buffering"; publish(true); }
                    if (what == MediaPlayer.MEDIA_INFO_BUFFERING_END) { status = "playing"; publish(true); }
                }
                return false;
            });
            File local = queue.source().cached ? AudioPlaybackFiles.find(this, queue.source().sha256) : null;
            if (local != null) next.setDataSource(local.getAbsolutePath());
            else next.setDataSource(this, Uri.parse(queue.source().url));
            handler.postDelayed(metadataTimeout, 15000);
            next.prepareAsync();
        } catch (Exception failure) { fail("network"); }
    }
    private void ended() {
        if (expireSleep()) return;
        String completedId = queue.current().id;
        AudioQueue.Advance advance = queue.ended();
        if (advance.entryComplete) {
            JSONObject completion = new JSONObject();
            try { completion.put("sequence", ++completionSequence).put("zikrId", completedId).put("at", System.currentTimeMillis()); }
            catch (Exception ignored) { }
            completions.add(completion);
        }
        if (advance.moved) load(0, true);
        else { wantsPlay = false; status = "ended"; abandonFocus(); leaveForeground(); publish(true); }
    }
    private void play() {
        if (queue == null) return;
        if (sleepDeadline > 0 && expireSleep()) return;
        sleepExpired = false; resumeAfterFocus = false; wantsPlay = true;
        ensureForeground();
        if ("ended".equals(status)) { queue.select(queue.entry, 0, 0); load(0, true); return; }
        if (player == null || "error".equals(status)) { load(0, true); return; }
        if (!prepared) return;
        if (!focusHeld) {
            int result = Build.VERSION.SDK_INT >= 26 ? audioManager.requestAudioFocus(focus) :
                    audioManager.requestAudioFocus(focusListener, AudioManager.STREAM_MUSIC, AudioManager.AUDIOFOCUS_GAIN);
            if (result != AudioManager.AUDIOFOCUS_REQUEST_GRANTED) { fail("playback-blocked"); return; }
            focusHeld = true;
        }
        try {
            player.start();
            player.setPlaybackParams(new PlaybackParams().setSpeed((float) rate).setPitch(1));
            status = "playing"; publish(true);
            handler.removeCallbacks(tick); handler.postDelayed(tick, 1000);
        } catch (Exception failure) { fail("decode"); }
    }
    private void pause(boolean abandon) {
        wantsPlay = false;
        if (abandon) { resumeAfterFocus = false; abandonFocus(); }
        handler.removeCallbacks(tick);
        if (player != null && prepared && player.isPlaying()) player.pause();
        if (queue != null) status = "paused";
        leaveForeground(); publish(true);
    }
    private void abandonFocus() {
        if (focusHeld) {
            if (Build.VERSION.SDK_INT >= 26) audioManager.abandonAudioFocusRequest(focus);
            else audioManager.abandonAudioFocus(focusListener);
        }
        focusHeld = false;
    }
    private void seekInternal(double seconds) {
        pendingSeek = Math.max(0, Math.min(seconds, Math.max(0, duration() - .1)));
        if (!prepared || player == null) return;
        if (Build.VERSION.SDK_INT >= 26) player.seekTo((long) (pendingSeek * 1000), MediaPlayer.SEEK_CLOSEST);
        else player.seekTo((int) (pendingSeek * 1000));
    }
    private void seek(double seconds) {
        if (!Double.isFinite(seconds)) return;
        if (prepared) seekInternal(seconds); else pendingSeek = Math.max(0, Math.min(seconds, 86400));
        publish(false);
    }
    private void select(int delta) {
        if (queue == null) return;
        int next = queue.entry + delta;
        if (next < 0 || next >= queue.entries.size()) return;
        boolean autoPlay = !"paused".equals(status);
        queue.select(next, 0, 0); load(0, autoPlay);
    }
    private void control(String action, double value) {
        if (action == null) return;
        switch (action) {
            case "play": play(); break;
            case "pause": pause(true); break;
            case "stop": stop(); break;
            case "next": select(1); break;
            case "previous": select(-1); break;
            case "seek": seek(value); break;
            case "entry":
                if (queue != null && value == (int) value && value >= 0 && value < queue.entries.size()) {
                    boolean autoPlay = !"paused".equals(status);
                    queue.select((int) value, 0, 0); load(0, autoPlay);
                }
                break;
            case "rate":
                if (Double.isFinite(value) && value >= .5 && value <= 2) {
                    rate = value;
                    if (prepared && player != null && player.isPlaying())
                        try { player.setPlaybackParams(new PlaybackParams().setSpeed((float) rate).setPitch(1)); }
                        catch (Exception failure) { fail("decode"); }
                    publish(true);
                }
                break;
            case "volume":
                if (Double.isFinite(value) && value >= 0 && value <= 1) {
                    volume = value;
                    if (player != null) player.setVolume((float) volume, (float) volume);
                }
                break;
            case "autoAdvance": if (queue != null) queue.autoAdvance = value == 1; break;
            case "sleep":
                if (Double.isFinite(value) && value >= 0) { sleepDeadline = (long) value; sleepExpired = false; scheduleSleep(); expireSleep(); publish(false); }
                break;
            case "language": language = value == 1 ? "ar" : "en"; publish(true); break;
            default: break;
        }
    }
    private void scheduleSleep() {
        handler.removeCallbacks(sleep);
        if (sleepDeadline > 0) handler.postDelayed(sleep, Math.max(0, sleepDeadline - System.currentTimeMillis()));
    }
    private boolean expireSleep() {
        if (sleepDeadline == 0 || System.currentTimeMillis() < sleepDeadline) return false;
        sleepDeadline = 0; sleepExpired = true; pause(true); return true;
    }
    private void fail(String code) {
        error = code; wantsPlay = false; status = "error";
        releasePlayer(); abandonFocus(); leaveForeground(); publish(true);
    }
    private double position() {
        if (!prepared || player == null) return pendingSeek;
        try { return player.getCurrentPosition() / 1000.0; } catch (IllegalStateException ignored) { return pendingSeek; }
    }
    private double duration() {
        if (!prepared || player == null) return 0;
        try { return Math.max(0, player.getDuration() / 1000.0); } catch (IllegalStateException ignored) { return 0; }
    }
    private JSONObject state() {
        JSONObject value = new JSONObject();
        try {
            value.put("token", token).put("sequence", sequence).put("status", status)
                    .put("entry", queue == null ? 0 : queue.entry).put("segment", queue == null ? 0 : queue.segment)
                    .put("repetition", queue == null ? 0 : queue.repetition).put("seconds", position())
                    .put("duration", duration()).put("rate", rate).put("sleepDeadline", sleepDeadline)
                    .put("sleepExpired", sleepExpired).put("error", error)
                    .put("sampledAt", System.currentTimeMillis()).put("completions", new JSONArray(completions));
            if (queue != null && bookmark != null) {
                AudioQueue.Entry entry = queue.current();
                JSONObject identity = new JSONObject(bookmark.toString());
                if (entry.surah > 0) {
                    identity.put("ids", new JSONArray().put(entry.id));
                    identity.put("entry", 0);
                } else identity.put("entry", queue.entry);
                identity.put("version", 1).put("savedAt", System.currentTimeMillis()).put("voice", entry.voice)
                        .put("segment", queue.segment).put("repetition", queue.repetition).put("seconds", position())
                        .put("fingerprint", queue.source().variantId + ":" + queue.source().sha256);
                value.put("bookmark", identity);
            }
        } catch (Exception ignored) { }
        return value;
    }
    private void publish(boolean metadata) {
        sequence++;
        if (session != null) {
            long actions = PlaybackState.ACTION_PLAY | PlaybackState.ACTION_PAUSE | PlaybackState.ACTION_PLAY_PAUSE |
                    PlaybackState.ACTION_STOP | PlaybackState.ACTION_FAST_FORWARD | PlaybackState.ACTION_REWIND;
            if (prepared && duration() > 0) actions |= PlaybackState.ACTION_SEEK_TO;
            if (queue != null && queue.entry > 0) actions |= PlaybackState.ACTION_SKIP_TO_PREVIOUS;
            if (queue != null && queue.entry + 1 < queue.entries.size()) actions |= PlaybackState.ACTION_SKIP_TO_NEXT;
            int playback = "playing".equals(status) ? PlaybackState.STATE_PLAYING :
                    "loading".equals(status) || "buffering".equals(status) ? PlaybackState.STATE_BUFFERING :
                    "error".equals(status) ? PlaybackState.STATE_ERROR :
                    "idle".equals(status) ? PlaybackState.STATE_STOPPED : PlaybackState.STATE_PAUSED;
            session.setPlaybackState(new PlaybackState.Builder().setActions(actions)
                    .setState(playback, (long) (position() * 1000), "playing".equals(status) ? (float) rate : 0, SystemClock.elapsedRealtime())
                    .build());
            if (metadata && queue != null) {
                session.setMetadata(new MediaMetadata.Builder().putString(MediaMetadata.METADATA_KEY_TITLE, queue.current().title)
                        .putString(MediaMetadata.METADATA_KEY_ARTIST, queue.current().artist)
                        .putString(MediaMetadata.METADATA_KEY_ALBUM, label(R.string.app_name))
                        .putLong(MediaMetadata.METADATA_KEY_DURATION, (long) (duration() * 1000)).build());
                getSystemService(NotificationManager.class).notify(NOTIFICATION_ID, notification());
            }
        }
        JSONObject value = state();
        for (Observer observer : new ArrayList<>(observers)) observer.state(value);
    }
    private PendingIntent openApp() {
        return PendingIntent.getActivity(this, 7401, new Intent(this, MainActivity.class)
                .addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
    private PendingIntent action(String action) {
        Intent intent = new Intent(this, AzkarAudioService.class).setAction(CONTROL)
                .setData(Uri.parse("azkar-audio:" + token + "/" + action)).putExtra("token", token).putExtra("control", action);
        return PendingIntent.getService(this, action.hashCode(), intent, PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    }
    @SuppressWarnings("deprecation")
    private Notification notification() {
        Notification.Builder builder = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, CHANNEL) : new Notification.Builder(this);
        builder.setSmallIcon(R.drawable.widget_mark).setContentTitle(queue == null ? label(R.string.app_name) : queue.current().title)
                .setContentText(queue == null ? "" : queue.current().artist).setContentIntent(openApp())
                .setVisibility(Notification.VISIBILITY_PUBLIC).setOnlyAlertOnce(true)
                .setShowWhen(false).setCategory(Notification.CATEGORY_TRANSPORT).setOngoing(wantsPlay)
                .setDeleteIntent(action("stop"));
        ArrayList<Integer> compact = new ArrayList<>();
        int index = 0;
        if (queue != null && queue.entry > 0) {
            builder.addAction(android.R.drawable.ic_media_previous, label(R.string.audio_previous), action("previous"));
            compact.add(index++);
        }
        boolean active = wantsPlay;
        builder.addAction(active ? android.R.drawable.ic_media_pause : android.R.drawable.ic_media_play,
                label(active ? R.string.audio_pause : R.string.audio_play), action(active ? "pause" : "play"));
        compact.add(index++);
        if (queue != null && queue.entry + 1 < queue.entries.size()) {
            builder.addAction(android.R.drawable.ic_media_next, label(R.string.audio_next), action("next"));
            compact.add(index++);
        }
        builder.addAction(android.R.drawable.ic_menu_close_clear_cancel, label(R.string.audio_stop), action("stop"));
        int[] visible = new int[compact.size()];
        for (int i = 0; i < compact.size(); i++) visible[i] = compact.get(i);
        builder.setStyle(new Notification.MediaStyle().setMediaSession(session.getSessionToken()).setShowActionsInCompactView(visible));
        return builder.build();
    }
    private String label(int resource) { return NotificationText.localized(this, language).getString(resource); }
    private void ensureForeground() {
        if (foreground) return;
        if (Build.VERSION.SDK_INT >= 29) startForeground(NOTIFICATION_ID, notification(), ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
        else startForeground(NOTIFICATION_ID, notification());
        foreground = true;
    }
    private void leaveForeground() {
        if (foreground) stopForeground(STOP_FOREGROUND_DETACH);
        foreground = false;
    }
    private void stop() {
        // Preserve the real clock for a Stop from the system card too.
        pendingSeek = position();
        wantsPlay = false; status = "idle"; sleepDeadline = 0;
        releasePlayer(); abandonFocus(); handler.removeCallbacks(sleep);
        publish(false);
        if (session != null) session.setActive(false);
        stopForeground(STOP_FOREGROUND_REMOVE); foreground = false;
        getSystemService(NotificationManager.class).cancel(NOTIFICATION_ID);
        stopSelf();
    }
    @Override public void onDestroy() {
        releasePlayer(); abandonFocus(); handler.removeCallbacksAndMessages(null);
        unregisterReceiver(noisy);
        if (session != null) session.release();
        activeChecksums = Collections.emptySet();
        if (instance == this) instance = null;
        super.onDestroy();
    }
    @Override public IBinder onBind(Intent intent) { return null; }
}
