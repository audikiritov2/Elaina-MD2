#!/data/data/com.termux/files/usr/bin/bash
# Installer Elaina-MD2 untuk Termux (pakai Termux dari F-Droid/GitHub, bukan Play Store)
# Pakai: bash termux.sh   lalu   npm start
set -euo pipefail
cd "$(dirname "$0")"

pkg update -y
pkg install -y nodejs-lts git python make clang pkg-config ffmpeg imagemagick libwebp python-yt-dlp

# Perbaiki error node-gyp "Undefined variable android_ndk_path" (better-sqlite3)
export GYP_DEFINES="android_ndk_path=''"
# yt-dlp sudah dari pkg, tidak perlu diunduh lagi oleh youtube-dl-exec
export YOUTUBE_DL_SKIP_DOWNLOAD=1
# Jangan coba kompilasi sharp dari libvips sistem (pakai WebAssembly di bawah)
export SHARP_IGNORE_GLOBAL_LIBVIPS=1

npm install --omit=dev

# sharp (dipakai stiker) tidak punya prebuilt Android: pakai versi WebAssembly
if ! node --input-type=module -e "await import('sharp')" >/dev/null 2>&1; then
	SHARP_VERSION=$(node -p "require('./node_modules/sharp/package.json').version" 2>/dev/null || echo latest)
	npm install --no-save --omit=dev --force "sharp@$SHARP_VERSION" "@img/sharp-wasm32@$SHARP_VERSION"
fi

node -e "const D=require('better-sqlite3'); new D(':memory:').close()" || { echo "better-sqlite3 gagal dibangun"; exit 1; }
node -e "require('sharp')" || echo "PERINGATAN: sharp gagal, fitur stiker tidak jalan"

[ -f config.js ] || cp config.js.example config.js
[ -f .env ] || cp .env.example .env

echo
echo "Selesai. Isi nomor di config.js (global.owner & global.pairingNumber), isi .env, lalu:"
echo "  termux-wake-lock && npm start"
