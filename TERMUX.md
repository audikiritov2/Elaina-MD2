# Elaina-MD2 di Termux + OpenClaw

## Bot
```bash
pkg install -y git
git clone https://github.com/audikiritov2/Elaina-MD2 && cd Elaina-MD2
bash termux.sh
nano config.js   # global.owner & global.pairingNumber
nano .env
termux-wake-lock && npm start
```

## OpenClaw (opsional)
Termux biasa butuh installer komunitas (pihak ketiga, baca dulu skripnya):
https://github.com/AidanPark/openclaw-android

Setelah `openclaw onboard`, aktifkan endpoint:
```bash
openclaw config set gateway.http.endpoints.chatCompletions.enabled true
openclaw gateway          # tab Termux terpisah
```
Isi `OPENCLAW_GATEWAY_TOKEN` di `.env` dengan `gateway.auth.token`, lalu di WhatsApp: `.claw halo`

Jangan buka port 18789 ke internet. OpenClaw bisa juga di PC/VPS: arahkan `OPENCLAW_URL` lewat Tailscale.
