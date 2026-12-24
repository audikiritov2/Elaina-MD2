// [nama, peluang, harga XP]
const ikan = [
	['🥾 Sepatu bekas', 15, 1],
	['🐟 Lele', 30, 20],
	['🐠 Nila', 25, 35],
	['🐡 Buntal', 14, 60],
	['🦐 Udang galah', 10, 90],
	['🐙 Gurita', 4, 250],
	['🦈 Hiu', 1.8, 700],
	['🐋 Paus emas', 0.2, 5000],
];
const JEDA = 60_000;
const terakhir = new Map();

function acak() {
	let n = Math.random() * ikan.reduce((t, [, p]) => t + p, 0);
	return ikan.find(([, p]) => (n -= p) < 0) || ikan[0];
}

let handler = async (m, { usedPrefix, command }) => {
	const user = global.db.data.users[m.sender];
	const ember = (user.ember ||= {});

	if (command === 'ember') {
		const isi = Object.entries(ember).map(([nama, n]) => `${nama} x${n}`);
		return m.reply(isi.length ? `*Ember kamu*\n${isi.join('\n')}\n\nJual semua: ${usedPrefix}jualikan` : `Ember kosong. Ketik ${usedPrefix}mancing`);
	}
	if (command === 'jualikan') {
		const total = ikan.reduce((t, [nama, , harga]) => t + (ember[nama] || 0) * harga, 0);
		if (!total) return m.reply('Tidak ada ikan untuk dijual.');
		user.ember = {};
		user.exp += total;
		return m.reply(`Terjual! +${total} XP`);
	}

	const sisa = (terakhir.get(m.sender) || 0) + JEDA - Date.now();
	if (sisa > 0) return m.reply(`Umpan belum siap, tunggu ${Math.ceil(sisa / 1000)} detik.`);
	terakhir.set(m.sender, Date.now());
	const [nama] = acak();
	ember[nama] = (ember[nama] || 0) + 1;
	m.reply(`🎣 Kamu dapat *${nama}*!\nCek: ${usedPrefix}ember`);
};

handler.help = ['mancing', 'ember', 'jualikan'];
handler.tags = ['game'];
handler.command = /^(mancing|ember|jualikan)$/i;

export default handler;
