export const DEFAULT_N8N_WEBHOOK = 'https://netviet-hr-n8n.onrender.com/webhook/hoctienganhcungq-quiz';
export const DEFAULT_BRIDGE_URL = 'http://localhost:3456';
export const PUBLIC_APP_URL = 'https://hoctienganhcungq.vercel.app';

export async function pushQuizResultToN8n(webhookUrl, payload) {
  const url = (webhookUrl || '').trim();
  if (!url) {
    throw new Error('Vui lòng nhập n8n Webhook URL trong phần Cài đặt.');
  }

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      source: 'hoctienganhcungq',
      submittedAt: new Date().toISOString(),
      ...payload
    })
  });

  if (!res.ok) {
    throw new Error(`n8n trả về lỗi HTTP ${res.status}`);
  }

  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    return { ok: true, message: text || 'Đã gửi lên n8n thành công' };
  }
}

export async function triggerGeminiImageGeneration(bridgeUrl, item) {
  const base = (bridgeUrl || DEFAULT_BRIDGE_URL).replace(/\/+$/, '');
  const res = await fetch(`${base}/api/generate-image`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      id: item.id,
      word: item.word,
      meaning: item.meaning,
      example: item.example,
      exampleVi: item.exampleVi,
      keywords: item.keywords
    })
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Bridge trả về lỗi HTTP ${res.status}`);
  }
  return data;
}

export async function checkBridgeHealth(bridgeUrl = DEFAULT_BRIDGE_URL) {
  const base = bridgeUrl.replace(/\/+$/, '');
  try {
    const res = await fetch(`${base}/api/health`, { signal: AbortSignal.timeout(2500) });
    if (!res.ok) return { online: false };
    return await res.json();
  } catch {
    return { online: false };
  }
}

export async function fetchGenerationProgress(bridgeUrl = DEFAULT_BRIDGE_URL) {
  const base = bridgeUrl.replace(/\/+$/, '');
  try {
    const res = await fetch(`${base}/api/progress`, { signal: AbortSignal.timeout(2000) });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}
