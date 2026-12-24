let handler = async (m, { args, usedPrefix, command }) => {
	if (!/^https?:\/\/\S+$/i.test(args[0] || '')) return m.reply(`*Contoh:* ${usedPrefix + command} https://contoh.com/link-panjang`);
	try {
		const res = await fetch('https://is.gd/create.php?format=simple&url=' + encodeURIComponent(args[0]), { signal: AbortSignal.timeout(15_000) });
		const hasil = (await res.text()).trim();
		if (!res.ok || !hasil.startsWith('https://is.gd/')) throw new Error(hasil);
		m.reply(hasil);
	} catch (e) {
		console.error('[shortlink]', e);
		m.reply('Gagal memendekkan link.');
	}
};

handler.help = ['shortlink <url>'];
handler.tags = ['tools'];
handler.command = /^shortlink$/i;

export default handler;
