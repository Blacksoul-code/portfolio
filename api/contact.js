module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { name = '', email = '', type = '', message = '', website = '' } = req.body || {};

  // Honeypot: bots fill this hidden field
  if (website) return res.status(200).json({ ok: true });

  const clean = (v, max) => String(v).trim().slice(0, max);
  const n = clean(name, 80), e = clean(email, 120), t = clean(type, 40), m = clean(message, 1000);

  if (!n || !m || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) {
    return res.status(400).json({ error: 'Please fill all fields correctly.' });
  }

  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Portfolio <onboarding@resend.dev>',
        to: [process.env.CONTACT_TO],
        reply_to: e,
        subject: `${t || 'Project'} enquiry from ${n}`,
        html: `<p><b>Name:</b> ${esc(n)}</p><p><b>Email:</b> ${esc(e)}</p><p><b>Type:</b> ${esc(t)}</p><p>${esc(m).replace(/\n/g, '<br>')}</p>`,
      }),
    });
    if (!r.ok) throw new Error('send failed');
    return res.status(200).json({ ok: true });
  } catch {
    return res.status(500).json({ error: 'Could not send message.' });
  }
};