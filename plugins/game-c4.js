const KOLOM = 7, BARIS = 6;
const ANGKA = '1️⃣2️⃣3️⃣4️⃣5️⃣6️⃣7️⃣';

export function menang(p, b, k) {
	const w = p[b][k];
	return [[0, 1], [1, 0], [1, 1], [1, -1]].some(([db, dk]) => {
		let n = 1;
		for (const arah of [1, -1]) {
			let i = b + db * arah, j = k + dk * arah;
			while (p[i]?.[j] === w) { n++; i += db * arah; j += dk * arah; }
		}
		return n >= 4;
	});
}

const gambar = (p) => p.map((r) => r.join('')).join('\n') + '\n' + ANGKA;
const tag = (j) => '@' + j.split('@')[0];

let handler = async (m, { conn, args, usedPrefix, command }) => {
	conn.c4 ||= {};
	const g = conn.c4[m.chat];
	if (args[0] === 'stop') {
		if (!g || !g.pemain.includes(m.sender)) return m.reply('Kamu tidak sedang bermain.');
		delete conn.c4[m.chat];
		return m.reply('Game dihentikan.');
	}
	if (g && g.pemain.length === 2 && Date.now() - g.waktu < 5 * 60_000) return m.reply('Masih ada game yang jalan di grup ini.');
	if (g && g.pemain.length === 1 && g.pemain[0] !== m.sender) {
		g.pemain.push(m.sender);
		g.waktu = Date.now();
		return conn.reply(m.chat, `${gambar(g.papan)}\n\n🔴 ${tag(g.pemain[0])} vs 🟡 ${tag(m.sender)}\nGiliran ${tag(g.pemain[0])}, ketik 1-7`, m, { mentions: g.pemain });
	}
	conn.c4[m.chat] = { pemain: [m.sender], giliran: 0, waktu: Date.now(), papan: Array.from({ length: BARIS }, () => Array(KOLOM).fill('⚪')) };
	m.reply(`Menunggu lawan. Ketik ${usedPrefix + command} untuk ikut.`);
};

handler.before = async function (m) {
	const g = this.c4?.[m.chat];
	const t = (m.text || '').trim();
	if (!g || g.pemain.length < 2 || !/^[1-7]$/.test(t) || g.pemain[g.giliran] !== m.sender) return;
	const k = Number(t) - 1;
	let b = BARIS - 1;
	while (b >= 0 && g.papan[b][k] !== '⚪') b--;
	if (b < 0) return void (await m.reply('Kolom penuh, pilih yang lain.'));
	g.papan[b][k] = g.giliran ? '🟡' : '🔴';
	g.waktu = Date.now();
	let ket;
	if (menang(g.papan, b, k)) {
		global.db.data.users[m.sender].exp += 500;
		ket = `${tag(m.sender)} menang! +500 XP`;
		delete this.c4[m.chat];
	} else if (g.papan[0].every((x) => x !== '⚪')) {
		ket = 'Seri!';
		delete this.c4[m.chat];
	} else {
		g.giliran ^= 1;
		ket = `Giliran ${tag(g.pemain[g.giliran])}`;
	}
	await this.reply(m.chat, `${gambar(g.papan)}\n\n${ket}`, m, { mentions: g.pemain });
};

handler.help = ['c4', 'c4 stop'];
handler.tags = ['game'];
handler.command = /^c4$/i;
handler.group = true;

export default handler;
