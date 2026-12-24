function hasil(p) {
	const suara = Object.values(p.suara);
	return `*📊 ${p.tanya}*\n` + p.opsi.map((o, i) => `${i + 1}. ${o} — ${suara.filter((s) => s === i).length} suara`).join('\n');
}

let handler = async (m, { conn, text, args, usedPrefix, command, isAdmin, isOwner }) => {
	conn.polling ||= {};
	const p = conn.polling[m.chat];

	if (command === 'vote') {
		if (!p) return m.reply('Tidak ada polling aktif.');
		const n = Number(args[0]) - 1;
		if (!Number.isInteger(n) || !p.opsi[n]) return m.reply(`Ketik ${usedPrefix}vote 1-${p.opsi.length}`);
		p.suara[m.sender] = n;
		return m.reply(hasil(p));
	}
	if (text.trim().toLowerCase() === 'selesai') {
		if (!p) return m.reply('Tidak ada polling aktif.');
		if (p.oleh !== m.sender && !isAdmin && !isOwner) return m.reply('Hanya pembuat polling atau admin.');
		delete conn.polling[m.chat];
		return m.reply(`${hasil(p)}\n\n_Polling ditutup._`);
	}
	if (p) return m.reply(`${hasil(p)}\n\nPilih: ${usedPrefix}vote <nomor>\nTutup: ${usedPrefix}polling selesai`);

	const [tanya, ...opsi] = text.split('|').map((s) => s.trim()).filter(Boolean);
	if (!tanya || opsi.length < 2 || opsi.length > 10) return m.reply(`*Contoh:* ${usedPrefix}polling Makan apa? | Bakso | Mie ayam`);
	conn.polling[m.chat] = { tanya, opsi, suara: {}, oleh: m.sender };
	m.reply(`${hasil(conn.polling[m.chat])}\n\nPilih: ${usedPrefix}vote <nomor>`);
};

handler.help = ['polling <tanya> | <a> | <b>', 'vote <nomor>', 'polling selesai'];
handler.tags = ['group'];
handler.command = /^(polling|vote)$/i;
handler.group = true;

export default handler;
