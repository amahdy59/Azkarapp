param([string]$Serial = 'emulator-5554')

$ErrorActionPreference = 'Stop'
if ($Serial -notmatch '^emulator-\d+$') { throw 'Screenshot tests require an emulator serial.' }
$adb = Join-Path $env:ANDROID_HOME 'platform-tools\adb.exe'
if (-not (Test-Path -LiteralPath $adb)) { throw 'Android platform-tools were not found.' }
$baseline = Join-Path $PSScriptRoot '../docs/agent/evidence/android-glance-theme-20261220'
$output = Join-Path ([System.IO.Path]::GetTempPath()) ('azkar-glance-screenshots-' + [Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $output | Out-Null
Add-Type -AssemblyName System.Drawing
Add-Type -TypeDefinition @'
public static class GlancePixelComparison {
    public static double[] Compare(byte[] a, byte[] b) {
        if (a.Length != b.Length) throw new System.ArgumentException("Image sizes differ");
        long total = 0, changed = 0;
        for (int i = 0; i < a.Length; i += 3) {
            int x = System.Math.Abs(a[i] - b[i]);
            int y = System.Math.Abs(a[i+1] - b[i+1]);
            int z = System.Math.Abs(a[i+2] - b[i+2]);
            total += x + y + z;
            if (System.Math.Max(x, System.Math.Max(y, z)) > 32) changed++;
        }
        return new double[] { (double)total / a.Length, (double)changed / (a.Length / 3) };
    }
}
'@

function Get-GlancePixels([System.Drawing.Bitmap]$Bitmap) {
    $rect = [System.Drawing.Rectangle]::new(0, 0, $Bitmap.Width, $Bitmap.Height)
    $copy = $Bitmap.Clone($rect, [System.Drawing.Imaging.PixelFormat]::Format24bppRgb)
    try {
        $data = $copy.LockBits($rect, [System.Drawing.Imaging.ImageLockMode]::ReadOnly, $copy.PixelFormat)
        try {
            if ($data.Stride -ne $Bitmap.Width * 3) { throw 'Unexpected screenshot row stride.' }
            $bytes = [byte[]]::new($data.Stride * $data.Height)
            [System.Runtime.InteropServices.Marshal]::Copy($data.Scan0, $bytes, 0, $bytes.Length)
            return ,$bytes
        } finally { $copy.UnlockBits($data) }
    } finally { $copy.Dispose() }
}

foreach ($language in @('en', 'ar')) {
    foreach ($theme in @('light', 'dark', 'midnight')) {
        & $adb -s $Serial shell am start -W -n m.azkar.com.widgets.glance.preview/m.azkar.com.GlanceFeasibilityFixtureActivity --es language $language --es theme $theme --ei minutes 47 | Out-Null
        if ($LASTEXITCODE -ne 0) { throw 'Could not start the preview fixture.' }
        Start-Sleep -Seconds 5
        & $adb -s $Serial shell screencap -p /sdcard/azkar-glance-test.png | Out-Null
        if ($LASTEXITCODE -ne 0) { throw 'Could not capture the launcher.' }
        $full = Join-Path $output 'launcher.png'
        & $adb -s $Serial pull /sdcard/azkar-glance-test.png $full | Out-Null
        if ($LASTEXITCODE -ne 0) { throw 'Could not retrieve the launcher capture.' }
        $screen = [System.Drawing.Bitmap]::FromFile($full)
        try {
            if ($screen.Width -ne 720 -or $screen.Height -ne 1600) { throw 'Expected the stock 720 × 1600 emulator configuration.' }
            $crop = $screen.Clone([System.Drawing.Rectangle]::new(26, 592, 668, 498), $screen.PixelFormat)
            try {
                $name = "$language-$theme.png"
                $crop.Save((Join-Path $output $name), [System.Drawing.Imaging.ImageFormat]::Png)
                $expected = [System.Drawing.Bitmap]::FromFile((Join-Path $baseline $name))
                try {
                    if ($expected.Width -ne $crop.Width -or $expected.Height -ne $crop.Height) { throw 'Baseline dimensions differ.' }
                    $result = [GlancePixelComparison]::Compare((Get-GlancePixels $expected), (Get-GlancePixels $crop))
                    Write-Output ("{0} mean difference {1:N2}, changed pixels {2:P2}" -f $name, $result[0], $result[1])
                    if ($result[0] -gt 5 -or $result[1] -gt 0.03) { throw "Screenshot differs: $name. Captures are in $output" }
                } finally { $expected.Dispose() }
            } finally { $crop.Dispose() }
        } finally { $screen.Dispose() }
    }
}
Write-Output "All six launcher screenshots passed. Captures are in $output"
