const BASE = 'https://data.bmkg.go.id/DataMKG/TEWS/';

let handler = async (m, { conn }) => {
	try {
		const res = await fetch(BASE + 'autogempa.json', { signal: AbortSignal.timeout(15_000) });
		if (!res.ok) throw new Error(`HTTP ${res.status}`);
		const g = (await res.json()).Infogempa.gempa;
		const teks = `*🌏 Gempa Terkini*\n${g.Tanggal} ${g.Jam}\nMagnitudo: ${g.Magnitude}\nKedalaman: ${g.Kedalaman}\nWilayah: ${g.Wilayah}\nPotensi: ${g.Potensi}\nDirasakan: ${g.Dirasakan || '-'}\n\n_Sumber: BMKG_`;
		try {
			await conn.sendMessage(m.chat, { image: { url: BASE + g.Shakemap }, caption: teks }, { quoted: m });
		} catch {
			await m.reply(teks);
		}
	} catch (e) {
		console.error('[info-gempa]', e);
		await m.reply('Data BMKG sedang tidak bisa diambil.');
	}
};

handler.help = ['gempa'];
handler.tags = ['info'];
handler.command = /^gempa$/i;

export default handler;
