// Klien kecil untuk Gateway OpenClaw (endpoint kompatibel OpenAI: /v1/chat/completions)
// Docs: https://docs.openclaw.ai/gateway/openai-http-api

export function openclawConfig(env = process.env) {
	return {
		url: (env.OPENCLAW_URL || 'http://127.0.0.1:18789').replace(/\/+$/, ''),
		token: env.OPENCLAW_GATEWAY_TOKEN || '',
		agent: env.OPENCLAW_AGENT || 'default',
		timeout: Number(env.OPENCLAW_TIMEOUT_MS) || 180_000,
	};
}

export async function askOpenClaw(text, sessionUser, cfg = openclawConfig()) {
	if (!cfg.token) throw new Error('OPENCLAW_GATEWAY_TOKEN belum diisi di file .env');

	let res;
	try {
		res = await fetch(`${cfg.url}/v1/chat/completions`, {
			method: 'POST',
			headers: { 'content-type': 'application/json', authorization: `Bearer ${cfg.token}` },
			body: JSON.stringify({
				model: `openclaw/${cfg.agent}`,
				user: sessionUser,
				messages: [{ role: 'user', content: text }],
			}),
			signal: AbortSignal.timeout(cfg.timeout),
		});
	} catch (e) {
		if (e.name === 'TimeoutError') throw new Error('OpenClaw terlalu lama menjawab (timeout).');
		throw new Error(`Gateway OpenClaw tidak bisa dihubungi di ${cfg.url}. Pastikan "openclaw gateway" sedang jalan.`);
	}

	if (res.status === 401) throw new Error('Token OpenClaw ditolak. Cek OPENCLAW_GATEWAY_TOKEN.');
	if (res.status === 404) throw new Error('Endpoint chatCompletions belum diaktifkan di config OpenClaw.');
	if (!res.ok) throw new Error(`OpenClaw error HTTP ${res.status}`);

	const answer = (await res.json())?.choices?.[0]?.message?.content?.trim();
	if (!answer) throw new Error('OpenClaw mengirim jawaban kosong.');
	return answer;
}

// Pecah jawaban panjang jadi beberapa pesan WhatsApp, utamakan potong di baris baru
export function splitMessage(text, max = 4000) {
	const parts = [];
	while (text.length > max) {
		let cut = text.lastIndexOf('\n', max);
		if (cut < max / 2) cut = max;
		parts.push(text.slice(0, cut));
		text = text.slice(cut).replace(/^\n/, '');
	}
	parts.push(text);
	return parts;
}
