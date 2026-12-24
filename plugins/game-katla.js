import fs from 'fs';

const kamus = new Set(JSON.parse(fs.readFileSync('./src/kbbi.json', 'utf8')).filter((w) => /^[a-z]{5}$/.test(w)));
const jawaban = 'rumah makan minum jalan pintu kursi lampu buaya gajah semut bunga pohon hutan sawah pantai kapal motor mobil sepeda sepatu celana topik warna merah hijau putih hitam manis pahit asam pedas dingin panas cepat besar kecil tinggi muda tidur mandi masak cuci bantu tanya jawab pesan surat kabar buku pensil kertas papan gelas botol kunci pagar dapur kamar taman pasar toko bulan bumi langit hujan angin batu pasir sungai danau gunung ombak ayam bebek ikan domba kuda tikus kucing macan'
	.split(' ').filter((w) => w.length === 5);

export function nilai(tebakan, kata) {
	const hasil = Array(5).fill('⬛');
	const sisa = {};
	for (let i = 0; i < 5; i++) {
		if (tebakan[i] === kata[i]) hasil[i] = '🟩';
		else sisa[kata[i]] = (sisa[kata[i]] || 0) + 1;
	}
	for (let i = 0; i < 5; i++) {
		if (hasil[i] === '⬛' && sisa[tebakan[i]]) {
			hasil[i] = '🟨';
			sisa[tebakan[i]]--;
		}
	}
	return hasil.join('');
}

let handler = async (m, { conn, args, usedPrefix, command }) => {
	conn.katla ||= {};
	const game = conn.katla[m.chat];
	if (args[0] === 'nyerah') {
		if (!game) return m.reply('Tidak ada game katla di chat ini.');
		delete conn.katla[m.chat];
		return m.reply(`Jawabannya: *${game.kata.toUpperCase()}*`);
	}
	if (game) return m.reply('Game masih jalan. Ketik kata 5 huruf untuk menebak.');
	conn.katla[m.chat] = { kata: pickRandom(jawaban), riwayat: [] };
	m.reply(`*KATLA*\nTebak kata 5 huruf, 6 kesempatan. Langsung ketik katanya.\n🟩 tepat  🟨 salah posisi  ⬛ tidak ada\nMenyerah: ${usedPrefix + command} nyerah`);
};

handler.before = async function (m) {
	const game = this.katla?.[m.chat];
	const tebakan = (m.text || '').trim().toLowerCase();
	if (!game || !/^[a-z]{5}$/.test(tebakan)) return;
	if (!kamus.has(tebakan) && !jawaban.includes(tebakan)) return;
	game.riwayat.push(`${nilai(tebakan, game.kata)}  ${tebakan.toUpperCase()}`);
	let teks = game.riwayat.join('\n');
	if (tebakan === game.kata) {
		const xp = (7 - game.riwayat.length) * 100;
		global.db.data.users[m.sender].exp += xp;
		teks += `\n\n*Benar!* +${xp} XP`;
		delete this.katla[m.chat];
	} else if (game.riwayat.length >= 6) {
		teks += `\n\nKesempatan habis. Jawaban: *${game.kata.toUpperCase()}*`;
		delete this.katla[m.chat];
	}
	await m.reply(teks);
};

handler.help = ['katla', 'katla nyerah'];
handler.tags = ['game'];
handler.command = /^katla$/i;

export default handler;
