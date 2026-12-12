#!/bin/zsh
# Creates a new macOS app from the template next to this script.
# Usage: new-app.sh [--min-macos <NN>] <AppName> <bundle-id> [parent-folder]
#   new-app.sh Tasks com.yourname.tasks ~/Developer
#   new-app.sh --min-macos 26 Tasks com.yourname.tasks ~/Developer
# Creates <parent-folder>/<AppName>. If that folder exists, it must not have a
# Package.swift yet; existing files (like docs/BRIEF.md) are kept.
# AppName must be one word in UpperCamelCase (letters and digits only).
# Does not commit. git init runs only when the destination has no .git yet.
set -euo pipefail

min_macos=15
args=()
while [[ $# -gt 0 ]]; do
  case "$1" in
    --min-macos)
      [[ $# -ge 2 ]] || { echo "usage: new-app.sh [--min-macos <15|26|...>] <AppName> <bundle-id> [parent-folder]"; exit 1; }
      min_macos=$2
      shift 2
      ;;
    --min-macos=*)
      min_macos=${1#*=}
      shift
      ;;
    --*)
      echo "unknown option: $1"
      echo "usage: new-app.sh [--min-macos <15|26|...>] <AppName> <bundle-id> [parent-folder]"
      exit 1
      ;;
    *)
      args+=("$1")
      shift
      ;;
  esac
done
set -- "${args[@]}"

[[ "$min_macos" =~ ^[0-9]+$ ]] || { echo "--min-macos wants a major version like 15 or 26, not '$min_macos'"; exit 1; }
if (( min_macos < 15 )); then
  echo "macOS $min_macos is below the template floor of 15."
  echo "The template uses onScrollGeometryChange, which needs macOS 15 or later. It fails to compile at 14."
  exit 1
fi

name=${1:?usage: new-app.sh [--min-macos <15|26|...>] <AppName> <bundle-id> [parent-folder]}
bundle=${2:?usage: new-app.sh [--min-macos <15|26|...>] <AppName> <bundle-id> [parent-folder]}
parent=${3:-$PWD}
[[ "$name" =~ ^[A-Z][A-Za-z0-9]*$ ]] || { echo "AppName must be UpperCamelCase letters and digits, like Tasks or DailyLog"; exit 1; }
[[ "$bundle" != *[^A-Za-z0-9.-]* && "$bundle" == [A-Za-z]*.*[A-Za-z0-9] && "$bundle" != *..* ]] || { echo "bundle-id must be reverse DNS with letters, digits, hyphens and dots, like com.yourname.tasks"; exit 1; }
(( $# <= 3 )) || { echo "usage: new-app.sh [--min-macos <15|26|...>] <AppName> <bundle-id> [parent-folder]"; exit 1; }
template=${0:A:h:h}/template
dest="$parent/$name"
# An existing folder is fine if it has no project yet (for example only docs/BRIEF.md).
[[ ! -e "$dest/Package.swift" ]] || { echo "$dest already has a Package.swift"; exit 1; }

mkdir -p "$dest"
# Keep files that are already there. Not `cp -n`: on macOS it exits 1 when it
# skips a file, and set -e then stops the script halfway.
rsync -a --ignore-existing "$template/" "$dest/"
# A kept .gitignore gets the template lines it lacks.
if ! cmp -s "$template/.gitignore" "$dest/.gitignore"; then
  [[ -z $(tail -c1 "$dest/.gitignore") ]] || echo >> "$dest/.gitignore"
  grep -vxF -f "$dest/.gitignore" "$template/.gitignore" >> "$dest/.gitignore" || true
fi
mv "$dest/Sources/__APP_NAME__" "$dest/Sources/$name"
mv "$dest/Sources/__APP_NAME__Kit" "$dest/Sources/${name}Kit"
mv "$dest/Tests/__APP_NAME__KitTests" "$dest/Tests/${name}KitTests"
# Replace the placeholders in every text file.
grep -rlI -e "__APP_NAME__" -e "__BUNDLE_ID__" "$dest" | while IFS= read -r f; do
  sed -i '' -e "s/__APP_NAME__/$name/g" -e "s/__BUNDLE_ID__/$bundle/g" "$f"
done
# A different grep on PATH can find nothing, and then the loop does no work.
[[ $(<"$dest/Package.swift") != *__APP_NAME__* ]] || { echo "could not replace the placeholders in $dest: check which grep is on PATH"; exit 1; }

# One deployment target in the three places the toolchain reads.
# Package.swift uses .vNN, the plist and actool use NN.0.
ver_dot="${min_macos}.0"
perl -i -pe "s/\\.macOS\\(\\.v\\d+\\)/.macOS(.v${min_macos})/" "$dest/Package.swift"
perl -i -pe "s/(<key>LSMinimumSystemVersion<\\/key><string>)\\d+\\.\\d+(<\\/string>)/\${1}${ver_dot}\${2}/" "$dest/Info.plist.in"
perl -i -pe "s/(--minimum-deployment-target )\\d+\\.\\d+/\${1}${ver_dot}/" "$dest/tools/make_icon.sh"
grep -q "\\.macOS(.v${min_macos})" "$dest/Package.swift" || { echo "could not set the deployment target in Package.swift"; exit 1; }
grep -q "<key>LSMinimumSystemVersion</key><string>${ver_dot}</string>" "$dest/Info.plist.in" || { echo "could not set LSMinimumSystemVersion"; exit 1; }
grep -q -- "--minimum-deployment-target ${ver_dot}" "$dest/tools/make_icon.sh" || { echo "could not set --minimum-deployment-target"; exit 1; }

chmod +x "$dest/build.sh" "$dest/tools/make_icon.sh" "$dest/tools/icon_review.sh" "$dest/tools/grid-lint.sh" "$dest/tools/check-layout.swift" "$dest/tools/snap.sh" "$dest/tools/selftest.sh"

cd "$dest"
[[ -d .git ]] || git init -q
echo "created $dest (macOS ${ver_dot}+, no commit)"
echo "next: cd \"$dest\" && ./build.sh --open"
