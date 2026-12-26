// Forwards one page of wish history to HoYoverse (the browser can't call it directly).
// Nothing is stored or logged.
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });

  const { link, type, endId } = req.body || {};
  if (!['301', '302', '200', '500'].includes(type) || !/^\d+$/.test(endId || '')) {
    return res.status(400).json({ error: 'Bad request' });
  }

  let params;
  try {
    const q = String(link).trim().match(/\?([^#]*)/);
    params = new URLSearchParams(q[1]);
    if (!params.get('authkey')) throw new Error();
  } catch {
    return res.status(400).json({ error: 'No authkey in that link. Copy the whole link.' });
  }

  // Only ever talk to HoYoverse, whatever host was pasted.
  const host = params.get('game_biz') === 'hk4e_cn'
    ? 'public-operation-hk4e.mihoyo.com'
    : 'public-operation-hk4e-sg.hoyoverse.com';
  params.set('gacha_type', type);
  params.set('page', '1');
  params.set('size', '20');
  params.set('end_id', endId);
  params.set('lang', 'en'); // the 50/50 check matches English names

  try {
    const r = await fetch(`https://${host}/gacha_info/api/getGachaLog?${params}`);
    const data = await r.json();
    if (data.retcode !== 0) {
      const error = data.retcode === -101
        ? 'Link expired. Open Wish History in game again and copy a new link.'
        : `HoYoverse says: ${data.message}`;
      return res.status(400).json({ error });
    }
    return res.status(200).json({ list: data.data.list });
  } catch {
    return res.status(502).json({ error: 'Could not reach HoYoverse. Try again.' });
  }
};
