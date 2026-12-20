param(
    [string]$Serial = 'emulator-5554',
    [switch]$UpdateBaselines,
    [ValidateSet('overview', 'dense', 'expanded')][string[]]$Sizes = @('overview', 'dense', 'expanded')
)

$ErrorActionPreference = 'Stop'
if ($Serial -notmatch '^emulator-\d+$') { throw 'Screenshot tests require an emulator serial.' }
$adb = Join-Path $env:ANDROID_HOME 'platform-tools\adb.exe'
if (-not (Test-Path -LiteralPath $adb)) { throw 'Android platform-tools were not found.' }
$density = (& $adb -s $Serial shell wm density) -join ''
if ($density -notmatch '280') { throw 'The reference emulator must use 280 dpi.' }
$baseline = Join-Path $PSScriptRoot '../docs/agent/evidence/android-glance-prayer-card-20261220'
$output = Join-Path ([System.IO.Path]::GetTempPath()) ('azkar-prayer-card-' + [Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path $output | Out-Null
if ($UpdateBaselines) { New-Item -ItemType Directory -Force -Path $baseline | Out-Null }
Add-Type -AssemblyName System.Drawing
Add-Type -TypeDefinition @'
public static class PrayerCardPixelComparison {
    public static double[] Compare(byte[] a, byte[] b) {
        if (a.Length != b.Length) throw new System.ArgumentException("Image sizes differ");
        long total = 0, changed = 0;
        for (int i = 0; i < a.Length; i += 4) {
            int x = System.Math.Abs(a[i] - b[i]);
            int y = System.Math.Abs(a[i+1] - b[i+1]);
            int z = System.Math.Abs(a[i+2] - b[i+2]);
            total += x + y + z;
            if (System.Math.Max(x, System.Math.Max(y, z)) > 32) changed++;
        }
        return new double[] { (double)total / (a.Length / 4 * 3), (double)changed / (a.Length / 4) };
    }
}
'@

function Get-PrayerCardPixels([System.Drawing.Bitmap]$Bitmap) {
    $rect = [System.Drawing.Rectangle]::new(0, 0, $Bitmap.Width, $Bitmap.Height)
    $copy = $Bitmap.Clone($rect, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    try {
        $data = $copy.LockBits($rect, [System.Drawing.Imaging.ImageLockMode]::ReadOnly, $copy.PixelFormat)
        try {
            if ($data.Stride -ne $Bitmap.Width * 4) { throw 'Unexpected screenshot row stride.' }
            $bytes = [byte[]]::new($data.Stride * $data.Height)
            [System.Runtime.InteropServices.Marshal]::Copy($data.Scan0, $bytes, 0, $bytes.Length)
            return ,$bytes
        } finally { $copy.UnlockBits($data) }
    } finally { $copy.Dispose() }
}

function Wait-PrayerCardFixture([string]$Size, [string]$Language, [string]$Theme, [int]$Minutes) {
    $number = if ($Language -eq 'ar') {
        -join ($Minutes.ToString().ToCharArray() | ForEach-Object { [char](0x660 + [int]$_ - 48) })
    } else { $Minutes.ToString() }
    for ($attempt = 1; $attempt -le 4; $attempt++) {
        & $adb -s $Serial shell am start -W -n m.azkar.com.widgets.glance.preview/m.azkar.com.GlanceFeasibilityFixtureActivity --es language $Language --es theme $Theme --es size $Size --ei minutes $Minutes --ez frozen true | Out-Null
        if ($LASTEXITCODE -ne 0) { throw 'Could not start the preview fixture.' }
        Start-Sleep -Seconds 4
        & $adb -s $Serial shell uiautomator dump --compressed /sdcard/azkar-prayer-card-ui.xml | Out-Null
        if ($LASTEXITCODE -ne 0) { continue }
        $xmlText = (& $adb -s $Serial shell cat /sdcard/azkar-prayer-card-ui.xml) -join ''
        try { [xml]$tree = $xmlText } catch { continue }
        foreach ($node in $tree.SelectNodes('//node')) {
            $description = $node.GetAttribute('content-desc')
            $summary = if ($Language -eq 'ar') { $description -match '[\u0600-\u06FF]' }
                else { $description.Contains('Next prayer') }
            if ($summary -and $description.Length -gt 15 -and $description.Contains("$number ")) { return }
        }
        Write-Output "Waiting for $Size $Language $Theme $Minutes min, attempt $attempt"
    }
    throw "The launcher did not show $Size $Language $Theme $Minutes min."
}

$crops = @{
    overview = [System.Drawing.Rectangle]::new(59, 694, 602, 294)
    dense = [System.Drawing.Rectangle]::new(59, 725, 602, 231)
    expanded = [System.Drawing.Rectangle]::new(59, 620, 602, 441)
}
$states = [ordered]@{ upcoming = 47; ready = 22; soon = 8 }
$differences = @()
foreach ($size in $Sizes) {
    foreach ($language in @('en', 'ar')) {
        foreach ($theme in @('light', 'dark', 'midnight')) {
            foreach ($state in $states.Keys) {
                Wait-PrayerCardFixture $size $language $theme $states[$state]
                & $adb -s $Serial shell screencap -p /sdcard/azkar-prayer-card-test.png | Out-Null
                if ($LASTEXITCODE -ne 0) { throw 'Could not capture the launcher.' }
                $full = Join-Path $output 'launcher.png'
                & $adb -s $Serial pull /sdcard/azkar-prayer-card-test.png $full | Out-Null
                if ($LASTEXITCODE -ne 0) { throw 'Could not retrieve the launcher capture.' }
                $screen = [System.Drawing.Bitmap]::FromFile($full)
                try {
                    if ($screen.Width -ne 720 -or $screen.Height -ne 1600) { throw 'Expected the stock 720 × 1600 emulator configuration.' }
                    $crop = $screen.Clone($crops[$size], $screen.PixelFormat)
                    try {
                        $name = "$size-$language-$theme-$state.png"
                        $crop.Save((Join-Path $output $name), [System.Drawing.Imaging.ImageFormat]::Png)
                        if ($UpdateBaselines) {
                            $crop.Save((Join-Path $baseline $name), [System.Drawing.Imaging.ImageFormat]::Png)
                            Write-Output "Saved $name"
                        } else {
                            $expected = [System.Drawing.Bitmap]::FromFile((Join-Path $baseline $name))
                            try {
                                if ($expected.Width -ne $crop.Width -or $expected.Height -ne $crop.Height) { throw 'Baseline dimensions differ.' }
                                $result = [PrayerCardPixelComparison]::Compare((Get-PrayerCardPixels $expected), (Get-PrayerCardPixels $crop))
                                Write-Output ("{0} mean difference {1:N2}, changed pixels {2:P2}" -f $name, $result[0], $result[1])
                                if ($result[0] -gt 5 -or $result[1] -gt 0.03) { $differences += $name }
                            } finally { $expected.Dispose() }
                        }
                    } finally { $crop.Dispose() }
                } finally { $screen.Dispose() }
            }
        }
    }
}
if ($differences.Count -gt 0) { throw "Screenshots differ: $($differences -join ', '). Captures are in $output" }
Write-Output "All $($Sizes.Count * 18) prayer card specimens completed. Captures are in $output"
