$ErrorActionPreference = 'Stop'
$workspace = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../../..'))
$sources = Get-Content -LiteralPath (Join-Path $PSScriptRoot 'sources.json') -Raw | ConvertFrom-Json
$reviewOutput = Join-Path $workspace 'output/worship-artwork'
New-Item -ItemType Directory -Force -Path $reviewOutput | Out-Null
$images = [ordered]@{}
foreach ($frame in $sources.images) {
    if ($frame.id -notmatch '^[a-z-]+$' -or $frame.original -notmatch '^[a-z0-9.-]+\.png$') { throw 'Unsafe image identity' }
    $original = Join-Path $workspace ('design-sources/worship-learning/' + $frame.original)
    $encoded = Join-Path $reviewOutput ($frame.id + '.webp')
    & pnpm dlx sharp-cli@6.1.0 -i $original -o $encoded -f webp -q 84 resize 1200
    if ($LASTEXITCODE -ne 0) { throw ('Image encoding failed: ' + $frame.id) }
    $digest = (Get-FileHash -LiteralPath $encoded -Algorithm SHA256).Hash.ToLowerInvariant()
    $assetName = $digest + '.webp'
    $asset = Join-Path $workspace ('docs/learning/assets/' + $assetName)
    if (Test-Path -LiteralPath $asset) {
        if ((Get-FileHash -LiteralPath $asset -Algorithm SHA256).Hash.ToLowerInvariant() -ne $digest) { throw 'Immutable asset differs' }
    } else { Copy-Item -LiteralPath $encoded -Destination $asset }
    $pngBytes = [IO.File]::ReadAllBytes($original)
    $originalWidth = [Net.IPAddress]::NetworkToHostOrder([BitConverter]::ToInt32($pngBytes, 16))
    $originalHeight = [Net.IPAddress]::NetworkToHostOrder([BitConverter]::ToInt32($pngBytes, 20))
    $images[$frame.id] = [ordered]@{
        path = $assetName; sha256 = $digest; bytes = (Get-Item -LiteralPath $asset).Length
        width = 1200; height = [int][Math]::Round(1200 * $originalHeight / $originalWidth)
        alt = $frame.alt; detail = $frame.detail; focus = $frame.focus
    }
}
$manifest = [ordered]@{ schema = 1; style = $sources.style; images = $images }
$manifestFile = Join-Path $workspace 'src/app/learning/worshipArtwork.json'
[IO.File]::WriteAllText($manifestFile, (($manifest | ConvertTo-Json -Depth 12) + "`n"), [Text.UTF8Encoding]::new($false))
Write-Output ('Prepared ' + $images.Count + ' immutable illustrations; no production files copied.')
