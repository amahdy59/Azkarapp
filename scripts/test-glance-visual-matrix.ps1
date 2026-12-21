param(
    [Parameter(Mandatory)][ValidatePattern('^emulator-\d+$')][string]$Serial,
    [string]$OutputDirectory = '',
    [string]$Baseline = '',
    [switch]$CreateBaseline
)
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$adb = Join-Path $env:ANDROID_HOME 'platform-tools/adb.exe'
if (!(Test-Path $adb)) { throw 'Set ANDROID_HOME to your Android SDK.' }
$defaultBaseline = Join-Path $root 'docs/agent/evidence/glance-8h/reference'
if (!$Baseline) { $Baseline = $defaultBaseline }
if ($CreateBaseline) {
    if ($OutputDirectory) { throw 'Use -Baseline to select the reference directory.' }
    $OutputDirectory = $Baseline
} elseif (!$OutputDirectory) {
    $OutputDirectory = Join-Path ([System.IO.Path]::GetTempPath()) ('azkar-glance-matrix-' + [Guid]::NewGuid().ToString('N'))
}
if (Test-Path $OutputDirectory) { throw "Output already exists: $OutputDirectory" }
if (!$CreateBaseline -and !(Test-Path (Join-Path $Baseline 'matrix.json'))) { throw 'Reference matrix missing. Review a capture before creating the baseline.' }
$run = [Guid]::NewGuid().ToString('N')
$package = 'm.azkar.com.widgets.glance.preview'
$appApk = Join-Path $root 'android/app/build/outputs/apk/debug/app-debug.apk'
$testApk = Join-Path $root 'android/app/build/outputs/apk/androidTest/debug/app-debug-androidTest.apk'
foreach ($apk in @($appApk, $testApk)) {
    if (!(Test-Path $apk)) { throw "Build the Glance preview APKs first: $apk" }
    & $adb -s $Serial install -r $apk
    if ($LASTEXITCODE) { throw "Install failed: $apk" }
}
$testResult = & $adb -s $Serial shell am instrument -w -e class m.azkar.com.GlanceVisualMatrixTest -e matrixRun $run "$package.test/androidx.test.runner.AndroidJUnitRunner"
$testResult | Write-Output
if ($LASTEXITCODE -or (($testResult -join "`n") -notmatch 'OK \(1 test\)')) { throw 'Matrix instrumentation failed.' }
New-Item -ItemType Directory -Path $OutputDirectory -Force | Out-Null
& $adb -s $Serial pull "/sdcard/Android/data/$package/files/visual-matrix/$run/." $OutputDirectory
if ($LASTEXITCODE) { throw 'Matrix retrieval failed.' }
$analyzer = Join-Path $root 'scripts/glance-visual-matrix.mjs'
if ($CreateBaseline) { node $analyzer $OutputDirectory }
else { node $analyzer $OutputDirectory $Baseline }
if ($LASTEXITCODE) { throw "Matrix comparison failed. Inspect $OutputDirectory" }
Write-Output "Gallery: $OutputDirectory/index.html"
