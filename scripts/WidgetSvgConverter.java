import com.android.ide.common.vectordrawable.Svg2Vector;
import java.nio.file.Files;
import java.nio.file.Path;
import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;

/** Build-time Android SDK importer; no SVG library is shipped in the application. */
public final class WidgetSvgConverter {
    public static void main(String[] args) throws Exception {
        try (var output = new ByteArrayOutputStream()) {
            String diagnostics = Svg2Vector.parseSvgToXml(Path.of(args[0]), output);
            if (!diagnostics.isBlank()) throw new IllegalStateException(diagnostics);
            // Intrinsic display bounds are small; viewport/path precision remains
            // the original 480×320 and scales without a raster fallback.
            String vector=output.toString(StandardCharsets.UTF_8)
                    .replace("\r\n", "\n")
                    .replace("android:width=\"480dp\"", "android:width=\"120dp\"")
                    .replace("android:height=\"320dp\"", "android:height=\"80dp\"");
            Files.writeString(Path.of(args[1]),vector,StandardCharsets.UTF_8);
        }
    }
}
