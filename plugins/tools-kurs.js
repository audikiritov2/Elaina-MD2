let handler = async (m, { args, usedPrefix, command }) => {
	const jumlah = Number((args[0] || '').replace(',', '.'));
	const dari = (args[1] || '').toUpperCase();
	const ke = (args[2] || 'IDR').toUpperCase();
	if (!(jumlah > 0) || !/^[A-Z]{3}$/.test(dari) || !/^[A-Z]{3}$/.test(ke)) return m.reply(`*Contoh:* ${usedPrefix + command} 10 USD IDR`);
	try {
		const data = await (await fetch(`https://open.er-api.com/v6/latest/${dari}`, { signal: AbortSignal.timeout(15_000) })).json();
		const rate = data.result === 'success' && data.rates[ke];
		if (!rate) return m.reply('Kode mata uang tidak dikenal.');
		m.reply(`${jumlah.toLocaleString('id-ID')} ${dari} = *${(jumlah * rate).toLocaleString('id-ID', { maximumFractionDigits: 2 })} ${ke}*\nUpdate: ${data.time_last_update_utc}\n\n_Rates by exchangerate-api.com_`);
	} catch (e) {
		console.error('[kurs]', e);
		m.reply('Gagal mengambil kurs.');
	}
};

handler.help = ['kurs <jumlah> <dari> <ke>'];
handler.tags = ['tools'];
handler.command = /^kurs$/i;

export default handler;
