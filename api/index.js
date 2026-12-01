export default async function handler(req, res) {
  // 1. Full CORS Headers
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  // Preflight request handle karne ke liye
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const { id, type } = req.query;
  const protocol = req.headers['x-forwarded-proto'] || 'https';
  const host = req.headers.host;

  // Agar kisi ne "channel:0029VbEAGMX4Crfd8xqxIn1y" ya sirf "0029VbEAGMX4Crfd8xqxIn1y" diya ho
  const rawId = typeof id === 'string' ? id.trim() : '';
  const cleanId = rawId.replace(/^channel:/i, '').replace(/[^A-Za-z0-9_-]/g, '');

  if (!cleanId) {
    return res.status(400).json({
      status: false,
      message: 'Please provide a valid WhatsApp channel ID',
      example: `${protocol}://${host}/api?id=0029VbEAGMX4Crfd8xqxIn1y`,
      developed_by: 'Steve Austin',
      join_channel: 'https://t.me/+lhI8wm_iqhhmMDNk'
    });
  }

  // ==========================================================
  // MODE 1: &type=image aaye to direct image stream kare
  // ==========================================================
  if (type === 'image') {
    try {
      const targetUrl = `https://unavatar.io/whatsapp/channel:${cleanId}`;

      const response = await fetch(targetUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });

      if (!response.ok) {
        return res.status(response.status).json({
          status: false,
          message: 'Failed to fetch WhatsApp channel DP',
          developed_by: 'Steve Austin',
          join_channel: 'https://t.me/+lhI8wm_iqhhmMDNk'
        });
      }

      const contentType = response.headers.get('content-type') || 'image/jpeg';
      const arrayBuffer = await response.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      res.setHeader('Content-Type', contentType);
      res.setHeader('Cache-Control', 'public, max-age=3600');
      return res.status(200).send(buffer);
    } catch (error) {
      return res.status(500).json({
        status: false,
        message: 'Error fetching image from upstream server',
        error: error.message,
        developed_by: 'Steve Austin',
        join_channel: 'https://t.me/+lhI8wm_iqhhmMDNk'
      });
    }
  }

  // ==========================================================
  // MODE 2: Default JSON response
  // ==========================================================
  const myCustomImageUrl = `${protocol}://${host}/api?id=${cleanId}&type=image`;

  return res.status(200).json({
    status: true,
    channel_id: `channel:${cleanId}`,
    image_url: myCustomImageUrl,
    developed_by: 'Steve Austin',
    join_channel: 'https://t.me/+lhI8wm_iqhhmMDNk'
  });
      }
