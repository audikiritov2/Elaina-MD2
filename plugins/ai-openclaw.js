import { askOpenClaw, splitMessage } from '../lib/openclaw.js';

let handler = async (m, { conn, text, usedPrefix, command }) => {
	const chat = (global.db.data.chats[m.chat] ||= {});
	const input = [text, m.quoted?.text && `Pesan yang di-reply:\n${m.quoted.text}`].filter(Boolean).join('\n\n');

	if (!input) return m.reply(`*Contoh:* ${usedPrefix + command} rangkum pesan ini\n*Sesi baru:* ${usedPrefix + command} reset`);
	if (text.trim().toLowerCase() === 'reset') {
		chat.clawSession = Date.now();
		return m.reply('Sesi OpenClaw untuk chat ini sudah direset.');
	}

	await conn.sendMessage(m.chat, { react: { text: '🦞', key: m.key } });
	try {
		const answer = await askOpenClaw(input, `wa:${m.chat}:${m.sender}:${chat.clawSession || 0}`);
		for (const part of splitMessage(answer)) await conn.sendMessage(m.chat, { text: part }, { quoted: m });
	} catch (e) {
		console.error('[ai-openclaw]', e);
		await m.reply(e.message);
	}
};

handler.help = ['claw <perintah>', 'claw reset'];
handler.tags = ['ai', 'owner'];
handler.command = /^(claw|openclaw|oc)$/i;
// Token gateway = akses penuh ke agent OpenClaw, jadi hanya owner asli yang boleh
handler.rowner = true;

export default handler;
