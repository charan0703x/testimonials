const { sbFetch, extractShortcode, tryApifyFetch, fetchReelsViaApify } = require('./_supabase');

function checkAuth(req) {
  const expected = process.env.ADMIN_PASSCODE || '07052006';
  return (req.headers['x-admin-passcode'] || '') === expected;
}

module.exports = async function handler(req, res) {
  if (!checkAuth(req)) return res.status(401).json({ error: 'Invalid admin passcode' });

  try {
    if (req.method === 'GET') {
      return res.status(200).json({ ok: true });
    }

    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      const action = body.action;

      if (action === 'add_reel') {
        const code = extractShortcode(body.url);
        if (!code) return res.status(400).json({ error: 'Invalid Instagram Reel URL' });

        let views = Math.max(0, Math.round(Number(body.views) || 0));
        let thumb = (body.thumbnail || '').trim();
        let title = (body.title || '').trim();
        let clientName = (body.clientName || '').trim();

        // Automatically fetch profile name, title, thumbnail & live views via Apify!
        const apify = await tryApifyFetch(body.url);
        if (apify) {
          if (views === 0 && apify.views > 0) views = apify.views;
          if (!thumb && apify.thumbnail) thumb = apify.thumbnail;
          if (!title && apify.title) title = apify.title;
          if (!clientName && apify.profileName) clientName = apify.profileName;
        }

        await sbFetch('showcase_reels', {
          method: 'POST',
          body: {
            shortcode: code,
            url: body.url,
            title: title || ('Instagram Reel ' + code),
            client_name: clientName || 'BizGrowth Labs Client',
            niche: body.niche || 'Local Business',
            views,
            result_badge: (body.resultBadge || '').trim(),
            services: (body.services || '').trim() || 'Scripting · Shoot · Editing',
            thumbnail_url: thumb
          }
        });
        return res.status(201).json({ ok: true, autoFetched: Boolean(apify) });
      }

      if (action === 'sync_all_reels') {
        const reels = await sbFetch('showcase_reels?select=*');
        if (!reels || !reels.length) return res.status(200).json({ ok: true, updated: 0 });
        const items = await fetchReelsViaApify(reels.map(r => r.url));
        const byCode = {};
        for (const it of items) {
          if (it.shortcode) byCode[it.shortcode.toLowerCase()] = it;
        }
        let updated = 0;
        for (const r of reels) {
          const m = byCode[(r.shortcode || '').toLowerCase()];
          if (!m) continue;
          await sbFetch('showcase_reels?id=eq.' + encodeURIComponent(r.id), {
            method: 'PATCH',
            body: {
              views: m.views > 0 ? m.views : r.views,
              thumbnail_url: m.thumbnail || r.thumbnail_url,
              client_name: (r.client_name === 'BizGrowth Labs Client' || !r.client_name) && m.profileName ? m.profileName : r.client_name,
              title: (r.title.startsWith('Instagram Reel ') || !r.title) && m.title ? m.title : r.title
            }
          });
          updated++;
        }
        return res.status(200).json({ ok: true, updated });
      }

      if (action === 'update_reel') {
        const code = extractShortcode(body.url);
        if (!code) return res.status(400).json({ error: 'Invalid Instagram Reel URL' });
        await sbFetch('showcase_reels?id=eq.' + encodeURIComponent(body.id), {
          method: 'PATCH',
          body: {
            shortcode: code,
            url: body.url,
            title: body.title,
            client_name: body.clientName,
            niche: body.niche,
            views: Math.max(0, Math.round(Number(body.views) || 0)),
            result_badge: (body.resultBadge || '').trim(),
            services: (body.services || '').trim(),
            thumbnail_url: (body.thumbnail || '').trim()
          }
        });
        return res.status(200).json({ ok: true });
      }

      if (action === 'delete_reel') {
        await sbFetch('showcase_reels?id=eq.' + encodeURIComponent(body.id), { method: 'DELETE' });
        return res.status(200).json({ ok: true });
      }

      if (action === 'add_testimonial') {
        await sbFetch('showcase_testimonials', {
          method: 'POST',
          body: {
            client_name: body.clientName,
            role: body.role,
            niche: body.niche || 'Local Business',
            rating: 5,
            result_pill: (body.resultPill || '').trim(),
            quote: body.quote
          }
        });
        return res.status(201).json({ ok: true });
      }

      if (action === 'update_testimonial') {
        await sbFetch('showcase_testimonials?id=eq.' + encodeURIComponent(body.id), {
          method: 'PATCH',
          body: {
            client_name: body.clientName,
            role: body.role,
            niche: body.niche || 'Local Business',
            result_pill: (body.resultPill || '').trim(),
            quote: body.quote
          }
        });
        return res.status(200).json({ ok: true });
      }

      if (action === 'delete_testimonial') {
        await sbFetch('showcase_testimonials?id=eq.' + encodeURIComponent(body.id), { method: 'DELETE' });
        return res.status(200).json({ ok: true });
      }

      if (action === 'save_settings') {
        await sbFetch('showcase_settings?on_conflict=id', {
          method: 'POST',
          headers: { 'Prefer': 'resolution=merge-duplicates' },
          body: { id: 1, cta_label: body.ctaLabel, cta_url: body.ctaUrl }
        });
        return res.status(200).json({ ok: true });
      }

      return res.status(400).json({ error: 'Unknown action' });
    }
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    if (err.code === 'SUPABASE_NOT_CONFIGURED') return res.status(503).json({ error: 'SUPABASE_NOT_CONFIGURED' });
    return res.status(500).json({ error: err.message || 'Server error' });
  }
};
