export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { telegram_id } = req.query;
  if (!telegram_id) {
    return res.status(400).json({ isPaid: false, error: 'No telegram_id provided' });
  }

  try {
    const response = await fetch(
      `https://api.github.com/repos/${process.env.REPO_OWNER}/${process.env.REPO_NAME}/contents/${process.env.FILE_PATH}`,
      {
        headers: {
          'Authorization': `Bearer ${process.env.GITHUB_TOKEN}`,
          'Accept': 'application/vnd.github.v3.raw'
        }
      }
    );

    if (!response.ok) throw new Error('GitHub API error: ' + response.status);

    const data = await response.json();
    const hub = data.dubai || data; // на случай, если subscribers вложены в город
    const list = Array.isArray(hub.subscribers) ? hub.subscribers : [];
    const isPaid = list.map(String).includes(String(telegram_id));

    return res.status(200).json({ isPaid });
  } catch (error) {
    console.error('check-status error:', error);
    return res.status(500).json({ isPaid: false, error: 'Internal server error' });
  }
}