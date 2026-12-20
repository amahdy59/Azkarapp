param(
    [string]$Serial = 'emulator-5554',
    [ValidateSet('strip','countdown','morning','adhkar','quran')][string]$Family = 'strip',
    [string[]]$Variants = @('default'),
    [string[]]$Scenes = @('upcoming','ready','soon'),
    [string[]]$Languages = @('en','ar'),
    [string[]]$Themes = @('light','dark','midnight'),
    [switch]$UpdateBaselines
)
$ErrorActionPreference = 'Stop'
if ($Serial -notmatch '^emulator-\d+$') { throw 'Screenshot tests require an emulator serial.' }
$adb = Join-Path $env:ANDROID_HOME 'platform-tools\adb.exe'
if (-not (Test-Path -LiteralPath $adb)) { throw 'Android platform-tools were not found.' }
$density = (& $adb -s $Serial shell wm density) -join ''
if ($density -notmatch '280') { throw 'The reference emulator must use 280 dpi.' }
$baseline = Join-Path $PSScriptRoot '../docs/agent/evidence/android-glance-families-20261220'
$output = Join-Path ([System.IO.Path]::GetTempPath()) ('azkar-glance-families-' + [Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Force -Path $output | Out-Null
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

function Wait-FamilyFixture([string]$Variant, [string]$Scene, [string]$Language, [string]$Theme) {
    $minutes = switch ($Scene) { 'ready' { 22 } 'soon' { 8 } default { 47 } }
    $expected = switch ($Family) {
        'morning' {
            $stage = switch ($Scene) {
                'before-sunrise' { if ($Language -eq 'ar') { 'قبل الشروق' } else { 'Before sunrise' } }
                'after-sunrise' { if ($Language -eq 'ar') { 'بعد الشروق' } else { 'After sunrise' } }
                'after-duha' { if ($Language -eq 'ar') { 'بعد الضحى' } else { 'After Duha' } }
                'next-morning' { if ($Language -eq 'ar') { 'الصباح التالي' } else { 'Next morning' } }
                default { if ($Language -eq 'ar') { 'وقت الضحى' } else { 'Dhuha window' } }
            }
            if ($Language -eq 'ar') { "أوقات الصباح، $stage" } else { "Morning times, $stage" }
        }
        'adhkar' { if ($Language -eq 'ar') { 'الأذكار اليومية' } else { 'Daily adhkar' } }
        'quran' { if ($Language -eq 'ar') { 'وِرد القرآن' } else { 'Quran wird' } }
        default { if ($Language -eq 'ar') { 'الصلاة القادمة' } else { 'Next prayer' } }
    }
    $number = if ($Language -eq 'ar') {
        -join ($minutes.ToString().ToCharArray() | ForEach-Object { [char](0x660 + [int]$_ - 48) })
    } else { $minutes.ToString() }
    for ($attempt = 1; $attempt -le 4; $attempt++) {
        & $adb -s $Serial shell am start -W -n m.azkar.com.widgets.glance.preview/m.azkar.com.GlanceFeasibilityFixtureActivity --es family $Family --es variant $Variant --es scene $Scene --es language $Language --es theme $Theme --ei minutes $minutes --ez frozen true | Out-Null
        if ($LASTEXITCODE -ne 0) { throw 'Could not start the preview fixture.' }
        Start-Sleep -Seconds 4
        & $adb -s $Serial shell uiautomator dump --compressed /sdcard/azkar-family-ui.xml | Out-Null
        try { [xml]$tree = ((& $adb -s $Serial shell cat /sdcard/azkar-family-ui.xml) -join '') } catch { continue }
        foreach ($node in $tree.SelectNodes('//node')) {
            $description = $node.GetAttribute('content-desc')
            if ($description.Contains($expected) -and
                ($Family -in @('morning','adhkar','quran') -or $description.Contains("$number "))) { return }
        }
        Write-Output "Waiting for $Family $Variant $Scene $Language $Theme, attempt $attempt"
    }
    throw "The launcher did not show $Family $Variant $Scene $Language $Theme."
}

$crops = @{
    strip = [System.Drawing.Rectangle]::new(59, 767, 602, 147)
    compact = [System.Drawing.Rectangle]::new(213, 767, 294, 147)
    ring = [System.Drawing.Rectangle]::new(213, 694, 294, 294)
    morning = [System.Drawing.Rectangle]::new(59, 694, 602, 294)
    adhkar = [System.Drawing.Rectangle]::new(97, 694, 525, 294)
    expanded = [System.Drawing.Rectangle]::new(59, 600, 602, 483)
    quran = [System.Drawing.Rectangle]::new(59, 664, 602, 354)
}
$differences = @()
foreach ($variant in $Variants) {
    $cropKey = switch ($Family) {
        'strip' { 'strip' }
        'countdown' { if ($variant -eq 'ring') { 'ring' } else { 'compact' } }
        'morning' { 'morning' }
        'adhkar' { if ($variant -eq 'expanded') { 'expanded' } elseif ($variant -eq 'compact') { 'ring' } else { 'adhkar' } }
        'quran' { 'quran' }
    }
    foreach ($language in $Languages) {
        foreach ($theme in $Themes) {
            foreach ($scene in $Scenes) {
                Wait-FamilyFixture $variant $scene $language $theme
                & $adb -s $Serial shell screencap -p /sdcard/azkar-family-test.png | Out-Null
                $full = Join-Path $output 'launcher.png'
                & $adb -s $Serial pull /sdcard/azkar-family-test.png $full | Out-Null
                if ($LASTEXITCODE -ne 0) { throw 'Could not retrieve the launcher capture.' }
                $screen = [System.Drawing.Bitmap]::FromFile($full)
                try {
                    if ($screen.Width -ne 720 -or $screen.Height -ne 1600) { throw 'Expected the reference emulator configuration.' }
                    $crop = $screen.Clone($crops[$cropKey], $screen.PixelFormat)
                    try {
                        $name = "$Family-$variant-$language-$theme-$scene.png"
                        $crop.Save((Join-Path $output $name), [System.Drawing.Imaging.ImageFormat]::Png)
                        if ($UpdateBaselines) {
                            $crop.Save((Join-Path $baseline $name), [System.Drawing.Imaging.ImageFormat]::Png)
                            Write-Output "Saved $name"
                        } else {
                            $expected = [System.Drawing.Bitmap]::FromFile((Join-Path $baseline $name))
                            try {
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
Write-Output "All $Family specimens completed. Captures are in $output"
