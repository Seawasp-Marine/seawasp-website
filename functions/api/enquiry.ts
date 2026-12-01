// Cloudflare Pages Function: receives website enquiry forms and emails them to the office.
// Needs two environment variables set in Cloudflare Pages > Settings > Variables:
//   RESEND_API_KEY  - API key from resend.com (free tier is enough)
//   ENQUIRY_TO      - where enquiries go, e.g. sales@seawasp.com.au
//   SERVICE_TO      - optional: where service bookings go (falls back to ENQUIRY_TO)
interface Env { RESEND_API_KEY?: string; ENQUIRY_TO?: string; SERVICE_TO?: string; ENQUIRY_FROM?: string; }

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

export const onRequestPost = async ({ request, env }: { request: Request; env: Env }) => {
  const form = await request.formData();
  if (form.get('website')) return new Response('ok'); // spam trap
  const field = (k: string) => String(form.get(k) ?? '').trim().slice(0, 4000);
  const name = field('name'), email = field('email'), message = field('message');
  if (!name || !email.includes('@') || !message) return new Response('Missing details', { status: 400 });
  if (!env.RESEND_API_KEY || !env.ENQUIRY_TO) return new Response('Email not configured', { status: 503 });

  const kinds: Record<string, string> = { quote: 'Quote request', service: 'Service booking', parts: 'Parts order', general: 'General enquiry' };
  const kind = kinds[field('kind')] ?? 'Enquiry';
  const rows = [['Name', name], ['Email', email], ['Phone', field('phone')], ['Type', kind], ['Boat length', field('boat_length')], ['Model', field('model')], ['Preferred date', field('preferred_date')], ['Message', message]];
  const html = `<h2>${esc(kind)} from the website</h2><table>${rows.filter(([, v]) => v).map(([k, v]) => `<tr><th align="left" valign="top">${k}</th><td>${esc(v).replace(/\n/g, '<br>')}</td></tr>`).join('')}</table>`;

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.ENQUIRY_FROM ?? 'Seawasp website <website@seawasp.com.au>',
      to: ((field('kind') === 'service' && env.SERVICE_TO) || env.ENQUIRY_TO).split(',').map((s) => s.trim()),
      reply_to: email,
      subject: `${kind}: ${field('model') || name}`,
      html,
    }),
  });
  return res.ok ? new Response('ok') : new Response('Send failed', { status: 502 });
};
