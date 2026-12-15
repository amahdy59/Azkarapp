# Uses the Android SDK's own SVG importer from the installed AGP toolchain.
# Run after the first Gradle dependency resolution. No runtime dependency is added.
$ErrorActionPreference = 'Stop'
$widgetRepo = Split-Path $PSScriptRoot -Parent
Set-Location -LiteralPath $widgetRepo
$widgetCache = Join-Path $env:USERPROFILE '.gradle/caches/modules-2/files-2.1'
$widgetJars = @('com.android.tools', 'com.google.guava', 'org.jetbrains.kotlin', 'org.jetbrains', 'com.android.tools.external.org-jetbrains') | ForEach-Object {
    $widgetJarRoot = Join-Path $widgetCache $_
    if (Test-Path -LiteralPath $widgetJarRoot) { Get-ChildItem -LiteralPath $widgetJarRoot -Recurse -Filter '*.jar' | Select-Object -ExpandProperty FullName }
}
$widgetClassPath = $widgetJars -join [IO.Path]::PathSeparator
$widgetBuild = Join-Path $widgetRepo 'output/widget-svg-import'
New-Item -ItemType Directory -Force -Path $widgetBuild | Out-Null
javac -cp $widgetClassPath -d $widgetBuild scripts/WidgetSvgConverter.java
if ($LASTEXITCODE -ne 0) { throw 'SVG importer compilation failed.' }
$widgetReferences = 'docs/agent/evidence/widget-program-2026-12-14/references/artwork-svg'
foreach ($widgetMode in @('light', 'dark', 'night')) {
    foreach ($widgetAsset in @('quran_rehal', 'horizon_sunrise', 'horizon_sunset', 'horizon_night', 'mosque_compact', 'mosque_arch', 'islamic_geometric_pattern')) {
        $widgetNativeMode = if ($widgetMode -eq 'night') { 'midnight' } else { $widgetMode }
        java -cp "$widgetBuild$([IO.Path]::PathSeparator)$widgetClassPath" WidgetSvgConverter "$widgetReferences/$widgetMode/$widgetAsset.svg" "android/app/src/main/res/drawable/wz_${widgetAsset}_${widgetNativeMode}.xml"
        if ($LASTEXITCODE -ne 0) { throw "SVG import failed: $widgetMode/$widgetAsset" }
    }
}
