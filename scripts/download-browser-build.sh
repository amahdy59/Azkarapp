#!/usr/bin/env bash
set -euo pipefail

destination=$1
[[ "$BROWSER_BUILD_ID" =~ ^[1-9][0-9]*$ && "$BROWSER_BUILD_DIGEST" =~ ^[0-9a-f]{64}$ ]]
[[ ! -e "$destination" ]]

scratch=$(mktemp -d)
trap 'rm -rf -- "$scratch"' EXIT
archive="$scratch/browser-build.zip"
endpoint="repos/$GITHUB_REPOSITORY/actions/artifacts/$BROWSER_BUILD_ID/zip"

for attempt in {1..12}; do
  if timeout 15s gh api "$endpoint" > "$archive"; then
    printf '%s  %s\n' "$BROWSER_BUILD_DIGEST" "$archive" | sha256sum --check --status || {
      echo "::error::Browser build artifact $BROWSER_BUILD_ID failed the upload digest check."
      exit 1
    }
    unzip -q "$archive" -d "$scratch/build"
    mkdir -p -- "$(dirname -- "$destination")"
    mv -- "$scratch/build" "$destination"
    echo "Downloaded browser build artifact $BROWSER_BUILD_ID with its verified upload digest."
    exit 0
  fi
  if (( attempt < 12 )); then sleep 5; fi
done
echo "::error::Browser build artifact $BROWSER_BUILD_ID could not be downloaded after 12 attempts."
exit 1
