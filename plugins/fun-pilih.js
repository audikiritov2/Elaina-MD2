let handler = async (m, { text, usedPrefix, command }) => {
	const opsi = text.split(/\||,| atau /i).map((s) => s.trim()).filter(Boolean);
	if (opsi.length < 2) return m.reply(`*Contoh:* ${usedPrefix + command} bakso | mie ayam`);
	m.reply(`Aku pilih: *${pickRandom(opsi)}* ✨`);
};

handler.help = ['pilih <a> | <b>'];
handler.tags = ['fun'];
handler.command = /^pilih$/i;

export default handler;
