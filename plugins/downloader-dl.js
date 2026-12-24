import { execFile } from 'child_process';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { promisify } from 'util';
import { resolveYtDlpBinary } from '../lib/ytdl.js';

const run = promisify(execFile);

// Dibatasi ke situs ini supaya bot tidak bisa disuruh membuka alamat lokal (mis. gateway OpenClaw)
const SITUS = ['soundcloud.com', 'reddit.com', 'redd.it', 'vimeo.com', 'dailymotion.com', 'dai.ly', 'twitch.tv', 'streamable.com'];

export function cekUrl(teks) {
	try {
		const url = new URL(teks);
		const host = url.hostname.toLowerCase();
		if (!['http:', 'https:'].includes(url.protocol) || url.port || url.username) return null;
		return SITUS.some((s) => host === s || host.endsWith('.' + s)) ? url : null;
	} catch {
		return null;
	}
}

let handler = async (m, { conn, args, usedPrefix, command }) => {
	const url = cekUrl(args[0] || '');
	if (!url) return m.reply(`*Contoh:* ${usedPrefix + command} <link>\nDidukung: ${SITUS.join(', ')}`);

	const bin = resolveYtDlpBinary();
	if (!bin) return m.reply('yt-dlp belum terpasang. Termux: pkg install python-yt-dlp');

	await conn.sendMessage(m.chat, { react: { text: '🕒', key: m.key } });
	const audio = command === 'soundcloud' || url.hostname.endsWith('soundcloud.com');
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dl-'));
	try {
		const format = audio ? ['-x', '--audio-format', 'mp3'] : ['-f', 'bv*[height<=720]+ba/b[height<=720]/b', '--merge-output-format', 'mp4'];
		await run(bin, ['--no-playlist', '--max-filesize', '60M', ...format, '-o', path.join(dir, '%(title).60B.%(ext)s'), '--', url.href], {
			timeout: 5 * 60_000,
			maxBuffer: 10 * 1024 * 1024,
		});
		const nama = fs.readdirSync(dir).find((f) => /\.(mp3|mp4)$/i.test(f));
		if (!nama) return await m.reply('Tidak ada file yang bisa dikirim (mungkin lebih dari 60 MB).');
		const file = path.join(dir, nama);
		if (fs.statSync(file).size > 64 * 1024 * 1024) return await m.reply('File terlalu besar untuk WhatsApp.');
		const isi = nama.endsWith('.mp3') ? { audio: { url: file }, mimetype: 'audio/mpeg', fileName: nama } : { video: { url: file }, mimetype: 'video/mp4', caption: nama.slice(0, -4) };
		await conn.sendMessage(m.chat, isi, { quoted: m });
	} catch (e) {
		console.error('[downloader-dl]', e);
		await m.reply('Gagal mengunduh. Link mungkin privat, atau yt-dlp perlu di-update.');
	} finally {
		fs.rmSync(dir, { recursive: true, force: true });
	}
};

handler.help = ['dl <url>', 'soundcloud <url>', 'reddit <url>'];
handler.tags = ['downloader'];
handler.command = /^(dl|soundcloud|reddit)$/i;
handler.limit = true;

export default handler;
