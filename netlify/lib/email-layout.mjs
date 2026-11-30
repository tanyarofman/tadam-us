export const esc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const SITE = "https://tadamevents.com";
export const FONT = "'Almoni',Arial,Helvetica,sans-serif";


export const emailStep = (n, text) => `<tr><td width="40" valign="top" style="padding:0 0 14px;"><div style="width:30px;height:30px;line-height:30px;border-radius:15px;background:#ffe600;color:#00176a;font:bold 16px/30px ${FONT};text-align:center;">${n}</div></td><td valign="top" style="padding:4px 0 14px;font:16px/1.5 ${FONT};color:#00176a;">${text}</td></tr>`;

// Shared by payment confirmations and manually sent game-ready emails.
export function customerEmailLayout({pageTitle,preheader,card,actionLabel,actionUrl=SITE,paymentFooter=false}) {
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><title>${esc(pageTitle)}</title>
<style>@font-face{font-family:'Almoni';font-weight:400;src:url(${SITE}/fonts/almoni-tzar-regular-aaa.otf) format('opentype');}@font-face{font-family:'Almoni';font-weight:700;src:url(${SITE}/fonts/almoni-tzar-bold-aaa.otf) format('opentype');}@media (max-width:620px){.card{padding:28px 22px !important}.h1{font-size:28px !important}}</style></head>
<body style="margin:0;padding:0;background:#00176a;">
<div style="display:none;max-height:0;overflow:hidden;">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#00176a;"><tr><td align="center" style="padding:32px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;">
<tr><td align="center" style="padding:8px 0 24px;"><a href="${SITE}"><img src="${SITE}/brand/tadam-logo-email.png" width="200" height="79" alt="Tadam!" style="display:block;border:0;width:200px;height:auto;"></a></td></tr>
<tr><td style="background:#e836a1;height:6px;line-height:6px;font-size:0;border-radius:20px 20px 0 0;">&nbsp;</td></tr>
<tr><td class="card" style="background:#ffffff;padding:36px 40px;border-radius:0 0 20px 20px;">
${card}
</td></tr>
<tr><td align="center" style="padding:28px 0 0;"><a href="${esc(actionUrl)}" style="display:inline-block;background:#ffe600;color:#00176a;font:bold 17px/1 ${FONT};text-decoration:none;padding:14px 30px;border-radius:999px;">${esc(actionLabel)}</a></td></tr>
<tr><td align="center" style="padding:24px 0 8px;font:13px/1.5 ${FONT};color:#a9b6f0;">Tadam! &middot; <a href="mailto:hey@tadamevents.com" style="color:#a9b6f0;">hey@tadamevents.com</a>${paymentFooter ? "<br>Payments processed by Paddle.com" : ""}</td></tr>
</table></td></tr></table></body></html>`;
}
