const kalimat = [
	'kucing oren itu tidur di atas motor tetangga',
	'hujan sore ini bikin ingin makan bakso hangat',
	'jangan lupa bawa payung kalau langit mulai gelap',
	'adik menyimpan es krim di balik sayur bayam',
	'sinyal hilang tepat saat giliran saya menang',
	'tukang parkir muncul setelah motor mau jalan',
];

let handler = async (m, { conn }) => {
	conn.ketik ||= {};
	if (conn.ketik[m.chat]) return m.reply('Lomba masih jalan.');
	const soal = pickRandom(kalimat);
	// Disisipi karakter tak terlihat supaya copy-paste tidak dihitung
	await m.reply(`*LOMBA KETIK* (60 detik)\n\n${soal.split('').join('\u200B')}`);
	conn.ketik[m.chat] = {
		soal,
		mulai: Date.now(),
		timer: setTimeout(() => {
			delete conn.ketik[m.chat];
			conn.reply(m.chat, 'Waktu habis, tidak ada pemenang.');
		}, 60_000),
	};
};

handler.before = async function (m) {
	const g = this.ketik?.[m.chat];
	if (!g || (m.text || '').trim().toLowerCase() !== g.soal) return;
	clearTimeout(g.timer);
	delete this.ketik[m.chat];
	const detik = ((Date.now() - g.mulai) / 1000).toFixed(1);
	global.db.data.users[m.sender].exp += 200;
	await m.reply(`Tercepat! ${detik} detik, +200 XP`);
};

handler.help = ['ketik'];
handler.tags = ['game'];
handler.command = /^ketik$/i;

export default handler;
