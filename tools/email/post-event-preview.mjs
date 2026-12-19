// Usage: node tools/email/post-event-preview.mjs out.html            writes the HTML for a sample order
//        RESEND_API_KEY=... node tools/email/post-event-preview.mjs --send you@example.com
// --send mails ONLY the address you pass, using a sample order. It never touches real orders.
import {writeFileSync} from 'node:fs';
import {postEventHtml,sendPostEventEmail} from '../../netlify/lib/post-event.mjs';
const sample={'order-id':'TD-SAMPLE','game-title':'Emma turns 40',email:process.argv[3]};
if(process.argv[2]==='--send'){console.log(await sendPostEventEmail(sample))}
else writeFileSync(process.argv[2]||'post-event.html',postEventHtml(sample));
