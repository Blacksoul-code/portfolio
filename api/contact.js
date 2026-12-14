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

  const sentAt = new Date().toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric',
    hour: 'numeric', minute: '2-digit', hour12: true,
  }) + ' IST';

  const projectType = t || 'General';
  const replyHref = `mailto:${encodeURIComponent(e)}?subject=${encodeURIComponent(`Re: your ${projectType} enquiry`)}`;
  const font = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

  const row = (label, valueHtml) => `
    <tr>
      <td style="padding:14px 0;border-bottom:1px solid #ececf1;width:110px;vertical-align:top;font:600 11px ${font};letter-spacing:.08em;text-transform:uppercase;color:#8a8a99">${label}</td>
      <td style="padding:14px 0;border-bottom:1px solid #ececf1;vertical-align:top;font:500 15px/1.5 ${font};color:#15151c">${valueHtml}</td>
    </tr>`;

  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><meta name="color-scheme" content="light"></head>
<body style="margin:0;padding:0;background:#f4f4f8">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${esc(n)} sent a ${esc(projectType)} enquiry from your portfolio.</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f8;padding:32px 12px">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:20px;overflow:hidden;border:1px solid #e6e6ee">

        <tr><td style="background:#0f0f14;padding:28px 32px">
          <table role="presentation" cellpadding="0" cellspacing="0"><tr>
            <td style="width:40px;height:40px;background:#a78bfa;border-radius:10px;text-align:center;vertical-align:middle;font:800 22px ${font};color:#0f0f14">V</td>
            <td style="padding-left:14px;font:600 13px ${font};letter-spacing:.14em;text-transform:uppercase;color:#a9a9b8">Portfolio</td>
          </tr></table>
          <h1 style="margin:22px 0 4px;font:700 24px/1.25 ${font};color:#ffffff">New project enquiry</h1>
          <p style="margin:0;font:400 14px ${font};color:#a9a9b8">${esc(sentAt)}</p>
        </td></tr>

        <tr><td style="padding:12px 32px 0">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            ${row('Name', esc(n))}
            ${row('Email', `<a href="mailto:${esc(e)}" style="color:#6d4fe0;text-decoration:none">${esc(e)}</a>`)}
            ${row('Project', `<span style="display:inline-block;padding:3px 12px;border-radius:999px;background:#efeafd;color:#5b3fd0;font:600 13px ${font}">${esc(projectType)}</span>`)}
          </table>
        </td></tr>

        <tr><td style="padding:24px 32px 8px">
          <p style="margin:0 0 10px;font:600 11px ${font};letter-spacing:.08em;text-transform:uppercase;color:#8a8a99">Message</p>
          <div style="padding:18px 20px;background:#f7f7fb;border-left:3px solid #a78bfa;border-radius:6px 12px 12px 6px;font:400 15px/1.7 ${font};color:#25252e">${esc(m).replace(/\n/g, '<br>')}</div>
        </td></tr>

        <tr><td style="padding:24px 32px 32px">
          <table role="presentation" cellpadding="0" cellspacing="0"><tr>
            <td style="background:#6d4fe0;border-radius:999px"><a href="${replyHref}" style="display:inline-block;padding:13px 28px;font:600 14px ${font};color:#ffffff;text-decoration:none">Reply to ${esc(n.split(' ')[0])}</a></td>
          </tr></table>
        </td></tr>

        <tr><td style="padding:18px 32px;background:#fafafc;border-top:1px solid #ececf1;font:400 12px/1.6 ${font};color:#8a8a99">
          Sent from your portfolio contact form. Replying to this email goes straight to ${esc(e)}.
        </td></tr>

      </table>
    </td></tr>
  </table>
</body></html>`;

  const text = `New project enquiry\n${sentAt}\n\nName: ${n}\nEmail: ${e}\nProject: ${projectType}\n\nMessage:\n${m}\n`;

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
        subject: `New ${projectType} enquiry from ${n}`,
        html,
        text,
      }),
    });
    if (!r.ok) throw new Error('send failed');
    return res.status(200).json({ ok: true });
  } catch {
    return res.status(500).json({ error: 'Could not send message.' });
  }
};