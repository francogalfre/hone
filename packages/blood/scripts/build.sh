#!/usr/bin/env bash
# Rebuilds module/nearest.wasm with a pinned Blood compiler. Use --check to compare instead of writing.
set -euo pipefail

BLOOD_VERSION="0.0.22"
BLOOD_SHA256_LINUX_X86_64="f2189452575967f00d754e8a9c67dc6a915f9d8e8110b65514dcf52547e20b7b"
BLOOD_SHA256_LINUX_ARM64="2a40114ff137097ea3910351f8859762712af567d5d4387ccf92ed15071da468"

root="$(cd "$(dirname "$0")/.." && pwd)"
toolchain="$root/.toolchain/blood-$BLOOD_VERSION"
compiler="${BLOOD_CC:-clang}"
linker="${BLOOD_WASM_LD:-wasm-ld}"

fail() { echo "build.sh: $1" >&2; exit 1; }

require_tool() {
  command -v "$1" >/dev/null 2>&1 || fail "$2 not found ($1). Install clang 16+ and lld, or set $3. See README.md, section Rebuilding."
}

select_archive() {
  case "$(uname -s)-$(uname -m)" in
    Linux-x86_64) archive="linux-x86_64"; expected="$BLOOD_SHA256_LINUX_X86_64" ;;
    Linux-aarch64 | Linux-arm64) archive="linux-arm64"; expected="$BLOOD_SHA256_LINUX_ARM64" ;;
    *) fail "no pinned Blood archive for $(uname -s)-$(uname -m); only linux x86_64 and arm64 are pinned" ;;
  esac
}

install_blood() {
  [ -x "$toolchain/blood" ] && return
  select_archive
  local file="blood-$BLOOD_VERSION-$archive.tar.gz"
  local download="$root/.toolchain/$file"
  mkdir -p "$toolchain"
  curl -fsSL -o "$download" "https://github.com/anomalyco/blood/releases/download/v$BLOOD_VERSION/$file"
  echo "$expected  $download" | sha256sum -c - >/dev/null || fail "checksum mismatch for $file, refusing to extract"
  tar -xzf "$download" -C "$toolchain"
}

require_tool "$compiler" "the C compiler" BLOOD_CC
require_tool "$linker" "wasm-ld" BLOOD_WASM_LD
install_blood

export BLOOD_CC="$compiler" BLOOD_WASM_LD="$linker"
output="$(mktemp)"
(cd "$root/blood" && "$toolchain/blood" build nearest.nearest_simd --target wasm32-unknown-unknown --emit cdylib -o "$output") \
  || fail "blood build failed"
digest="$(sha256sum "$output" | cut -d' ' -f1)"

if [ "${1:-}" = "--check" ]; then
  [ "$digest" = "$(tr -d '[:space:]' < "$root/module/checksum.txt")" ] || fail "rebuilt binary differs: $digest"
  echo "rebuilt binary matches module/checksum.txt"
  exit 0
fi
cp "$output" "$root/module/nearest.wasm"
echo "$digest" > "$root/module/checksum.txt"
echo "wrote module/nearest.wasm ($digest)"
