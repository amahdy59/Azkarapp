param(
    [string]$Source = (Join-Path $PSScriptRoot "../docs/agent/evidence/glance-8g")
)

$ErrorActionPreference = "Stop"
$resourceRoot = Join-Path $PSScriptRoot "../android/app/src/glanceFeasibility/res"
$kinds = @("prayer", "strip", "countdown", "morning", "adhkar", "quran")
foreach ($language in @("en", "ar")) {
    for ($index = 0; $index -lt $kinds.Count; $index++) {
        $file = Join-Path $Source "$language-$index.png"
        if (!(Test-Path -LiteralPath $file -PathType Leaf)) { throw "Missing specimen $file" }
    }
}
foreach ($language in @("en", "ar")) {
    $qualifier = if ($language -eq "ar") { "drawable-ar-nodpi" } else { "drawable-nodpi" }
    $destination = Join-Path $resourceRoot $qualifier
    New-Item -ItemType Directory -Force $destination | Out-Null
    for ($index = 0; $index -lt $kinds.Count; $index++) {
        Copy-Item -LiteralPath (Join-Path $Source "$language-$index.png") `
            -Destination (Join-Path $destination "glance_picker_$($kinds[$index]).png") -Force
    }
}
