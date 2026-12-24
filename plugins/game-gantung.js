const daftar = {
	Hewan: ['harimau', 'jerapah', 'kelinci', 'kupukupu', 'lumba', 'trenggiling', 'kanguru', 'merpati'],
	Buah: ['semangka', 'rambutan', 'belimbing', 'manggis', 'durian', 'alpukat', 'kedondong'],
	Benda: ['kalkulator', 'gunting', 'payung', 'kacamata', 'bantal', 'jendela', 'sendok'],
	Profesi: ['nelayan', 'arsitek', 'pilot', 'dokter', 'penjahit', 'wartawan', 'petani'],
};

let handler = async (m, { conn, args, usedPrefix, command }) => {
	conn.gantung ||= {};
	const game = conn.gantung[m.chat];
	if (args[0] === 'nyerah') {
		if (!game) return m.reply('Tidak ada game di chat ini.');
		delete conn.gantung[m.chat];
		return m.reply(`Jawabannya: *${game.kata.toUpperCase()}*`);
	}
	if (game) return m.reply('Game masih jalan. Ketik satu huruf.');
	const kategori = pickRandom(Object.keys(daftar));
	const kata = pickRandom(daftar[kategori]);
	conn.gantung[m.chat] = { kata, kategori, huruf: new Set(), nyawa: 6 };
	m.reply(`*TEBAK HURUF*\nKategori: ${kategori}\n${tampil(conn.gantung[m.chat])}\n\nKetik satu huruf. Menyerah: ${usedPrefix + command} nyerah`);
};

function tampil(g) {
	return `${[...g.kata].map((h) => (g.huruf.has(h) ? h.toUpperCase() : '_')).join(' ')}\n${'❤️'.repeat(g.nyawa)}`;
}

handler.before = async function (m) {
	const game = this.gantung?.[m.chat];
	const h = (m.text || '').trim().toLowerCase();
	if (!game || !/^[a-z]$/.test(h) || game.huruf.has(h)) return;
	game.huruf.add(h);
	if (!game.kata.includes(h)) game.nyawa--;
	if ([...game.kata].every((x) => game.huruf.has(x))) {
		global.db.data.users[m.sender].exp += 200;
		delete this.gantung[m.chat];
		return void (await m.reply(`*${game.kata.toUpperCase()}* benar! +200 XP`));
	}
	if (game.nyawa <= 0) {
		delete this.gantung[m.chat];
		return void (await m.reply(`Nyawa habis. Jawaban: *${game.kata.toUpperCase()}*`));
	}
	await m.reply(`${tampil(game)}\nSudah dipakai: ${[...game.huruf].join(' ').toUpperCase()}`);
};

handler.help = ['gantung', 'gantung nyerah'];
handler.tags = ['game'];
handler.command = /^gantung$/i;

export default handler;
