function getConfig() {
  const url = (process.env.SUPABASE_URL || '').replace(/\/+$/, '');
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!url || !key) return null;
  return { url, key };
}

async function sbFetch(path, options) {
  const cfg = getConfig();
  if (!cfg) {
    const err = new Error('SUPABASE_NOT_CONFIGURED');
    err.code = 'SUPABASE_NOT_CONFIGURED';
    throw err;
  }
  const opts = options || {};
  const baseHeaders = {
    'apikey': cfg.key,
    'Content-Type': 'application/json',
    'User-Agent': 'BizGrowthLabs-Showcase/1.1'
  };
  if (!cfg.key.startsWith('sb_secret_') && !cfg.key.startsWith('sb_publishable_')) {
    baseHeaders['Authorization'] = 'Bearer ' + cfg.key;
  }
  const headers = Object.assign(baseHeaders, opts.headers || {});
  const res = await fetch(cfg.url + '/rest/v1/' + path, {
    method: opts.method || 'GET',
    headers,
    body: opts.body ? JSON.stringify(opts.body) : undefined
  });
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch (e) { data = text; }
  if (!res.ok) {
    const msg = (data && (data.message || data.error_description || data.hint)) || ('Supabase error ' + res.status);
    const err = new Error(msg);
    err.status = res.status;
    throw err;
  }
  return data;
}

function extractShortcode(urlStr) {
  const m = String(urlStr || '').trim().match(/instagram\.com\/(?:reels?|p|tv)\/([A-Za-z0-9_-]+)/i);
  return m ? m[1] : null;
}

function parseApifyItem(item) {
  if (!item) return null;
  const views = Math.round(Number(item.videoPlayCount || item.playCount || item.videoViewCount || item.viewCount || item.views || 0) || 0);
  const fullName = (item.ownerFullName || '').trim();
  const username = (item.ownerUsername || '').trim();
  let profileName = fullName || (username ? ('@' + username) : '');
  if (fullName && username && !fullName.toLowerCase().includes(username.toLowerCase())) {
    profileName = fullName + ' (@' + username + ')';
  }
  const rawCaption = String(item.caption || '').trim();
  const firstLine = rawCaption.split(/\r?\n/).find(l => l.trim().length > 0) || rawCaption;
  const title = firstLine.replace(/#\S+/g, '').trim().slice(0, 110) || rawCaption.slice(0, 110);

  return {
    shortcode: String(item.shortCode || item.code || extractShortcode(item.url || '') || ''),
    views,
    thumbnail: item.displayUrl || item.thumbnailUrl || '',
    title,
    profileName
  };
}

async function fetchReelsViaApify(urls) {
  const token = (process.env.APIFY_API_TOKEN || '').trim();
  if (!token || !urls || !urls.length) return [];
  const res = await fetch('https://api.apify.com/v2/acts/apify~instagram-scraper/run-sync-get-dataset-items?token=' + encodeURIComponent(token), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ directUrls: urls, resultsType: 'posts', resultsLimit: urls.length })
  });
  if (!res.ok) return [];
  const data = await res.json();
  return (Array.isArray(data) ? data : []).map(parseApifyItem).filter(Boolean);
}

async function tryApifyFetch(url) {
  try {
    const items = await fetchReelsViaApify([url]);
    return items[0] || null;
  } catch (e) {
    return null;
  }
}

module.exports = { sbFetch, extractShortcode, tryApifyFetch, fetchReelsViaApify };
