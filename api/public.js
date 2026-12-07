const { sbFetch } = require('./_supabase');

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const reels = await sbFetch('showcase_reels?select=*&order=created_at.desc');
    const testimonials = await sbFetch('showcase_testimonials?select=*&order=created_at.desc');
    const settingsRows = await sbFetch('showcase_settings?id=eq.1&select=*');
    const s = (settingsRows && settingsRows[0]) || {};

    return res.status(200).json({
      ctaLabel: s.cta_label || 'Book a Free Strategy Call',
      ctaUrl: s.cta_url || 'https://wa.me/919999999999',
      reels: (reels || []).map(r => ({
        id: r.id,
        shortcode: r.shortcode,
        url: r.url,
        title: r.title,
        clientName: r.client_name,
        niche: r.niche,
        views: Number(r.views) || 0,
        resultBadge: r.result_badge || '',
        services: r.services || '',
        thumbnail: r.thumbnail_url || ''
      })),
      testimonials: (testimonials || []).map(t => ({
        id: t.id,
        clientName: t.client_name,
        role: t.role,
        niche: t.niche,
        rating: Number(t.rating) || 5,
        resultPill: t.result_pill || '',
        quote: t.quote
      }))
    });
  } catch (err) {
    if (err.code === 'SUPABASE_NOT_CONFIGURED') return res.status(503).json({ error: 'SUPABASE_NOT_CONFIGURED' });
    return res.status(500).json({ error: err.message || 'Server error' });
  }
};
