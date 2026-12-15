export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = req.body || {};
    // Ищем ID в разных полях, которые может прислать Tribute
    const telegramId =
      body.ref ||
      body.telegram_id ||
      (body.user && body.user.id) ||
      body.user_id ||
      (body.payment && body.payment.ref);

    if (!telegramId) {
      console.log('Tribute webhook без telegram_id. Payload:', JSON.stringify(body));
      return res.status(200).json({ ok: false, reason: 'no id' });
    }

    const token = process.env.GITHUB_TOKEN;
    const owner = process.env.REPO_OWNER;
    const repo = process.env.REPO_NAME;
    const path = process.env.FILE_PATH;

    const metaResp = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/contents/${path}`,
      { headers: { 'Authorization': `Bearer ${token}` } }
    );
    if (!metaResp.ok) throw new Error('GitHub GET error: ' + metaResp.status);
    const meta = await metaResp.json();
    const sha = meta.sha;

    const data = JSON.parse(Buffer.from(meta.content, 'base64').toString('utf8'));
    const hub = data.dubai || data;
    if (!Array.isArray(hub.subscribers)) hub.subscribers = [];

    const idStr = String(telegramId);
    if (!hub.subscribers.map(String).includes(idStr)) {
      hub.subscribers.push(idStr);
    }

    const updateResp = await fetch(
      `https://api.github.com/repos/${owner}/${repo}/contents/${path}`,
      {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: 'Add subscriber via Tribute webhook',
          content: Buffer.from(JSON.stringify(data, null, 2)).toString('base64'),
          sha
        })
      }
    );
    if (!updateResp.ok) throw new Error('GitHub PUT error: ' + updateResp.status);

    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error('webhook error:', error);
    return res.status(500).json({ ok: false });
  }
}