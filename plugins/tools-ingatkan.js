// Pengingat: disimpan di data chat, jadi tetap ada walau bot restart
const SATUAN = { m: 60_000, j: 3_600_000, h: 86_400_000 };
const MAKS = 7 * SATUAN.h;

export function parseDurasi(teks) {
	const c = /^(\d{1,4})(m|j|h)$/i.exec(teks || '');
	if (!c) return null;
	const ms = Number(c[1]) * SATUAN[c[2].toLowerCase()];
	return ms > 0 && ms <= MAKS ? ms : null;
}

export async function kirimPengingat(conn, sekarang = Date.now()) {
	for (const [jid, chat] of Object.entries(global.db?.data?.chats || {})) {
		if (!chat.pengingat?.length) continue;
		const jatuhTempo = chat.pengingat.filter((p) => p.waktu <= sekarang);
		if (!jatuhTempo.length) continue;
		chat.pengingat = chat.pengingat.filter((p) => p.waktu > sekarang);
		for (const p of jatuhTempo) {
			try {
				await conn.sendMessage(jid, { text: `⏰ @${p.oleh.split('@')[0]} pengingat: ${p.pesan}`, mentions: [p.oleh] });
			} catch (e) {
				console.error('[ingatkan]', e);
				chat.pengingat.push({ ...p, waktu: sekarang + 60_000 });
			}
		}
	}
}

clearInterval(global.__ingatkanTimer);
global.__ingatkanTimer = setInterval(() => global.conn?.user && kirimPengingat(global.conn), 20_000);
global.__ingatkanTimer.unref?.();

let handler = async (m, { args, usedPrefix, command }) => {
	const ms = parseDurasi(args[0]);
	const pesan = args.slice(1).join(' ').slice(0, 500);
	if (!ms || !pesan) return m.reply(`*Contoh:* ${usedPrefix + command} 30m angkat jemuran\nm = menit, j = jam, h = hari (maks 7 hari)`);
	const chat = global.db.data.chats[m.chat];
	chat.pengingat ||= [];
	if (chat.pengingat.filter((p) => p.oleh === m.sender).length >= 5) return m.reply('Maksimal 5 pengingat aktif per orang.');
	chat.pengingat.push({ oleh: m.sender, pesan, waktu: Date.now() + ms });
	m.reply(`Siap, kuingatkan ${args[0]} lagi.`);
};

handler.help = ['ingatkan <30m|2j|1h> <pesan>'];
handler.tags = ['tools'];
handler.command = /^ingatkan$/i;

export default handler;
