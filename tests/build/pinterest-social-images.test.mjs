import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import sharp from 'sharp';

// Run after astro build: verify what sharing crawlers and Pinterest actually receive.
test('published articles expose matching square Pin and landscape OG assets', async () => {
 const slugs=fs.readdirSync('src/content/blog').filter(f=>f.endsWith('.md')&&!/^draft:\s*true\s*$/m.test(fs.readFileSync('src/content/blog/'+f,'utf8'))).map(f=>f.slice(0,-3));
 assert.ok(slugs.length>0);
 for(const slug of slugs){
  const html=fs.readFileSync('dist/blog/'+slug+'/index.html','utf8');
  const og='https://tadamevents.com/blog-images/'+slug+'-og.jpg';
  assert.ok(html.includes('property="og:image" content="'+og+'"'),slug+' OG image');
  assert.ok(html.includes('name="twitter:image" content="'+og+'"'),slug+' Twitter image');
  assert.ok(html.includes('property="og:image:width" content="1200"'),slug+' OG width');
  assert.ok(html.includes('property="og:image:height" content="630"'),slug+' OG height');
  const jsonLd=html.match(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/);
  assert.ok(jsonLd,slug+' structured data');
  const schema=JSON.parse(jsonLd[1]);
  assert.equal(schema.find(x=>x['@type']==='BlogPosting').image,og);
  const link=html.match(/href="(https:\/\/www.pinterest.com\/pin\/create\/button\/[^\"]+)"/);
  assert.ok(link,slug+' Save link');
  const url=new URL(link[1].replaceAll('&amp;','&'));
  assert.equal(url.searchParams.get('media'),'https://tadamevents.com/pinterest/'+slug+'-square.jpg');
  assert.equal(url.searchParams.get('url'),'https://tadamevents.com/blog/'+slug+'/');
  assert.ok(html.indexOf('class="article-cta"')<html.indexOf('class="pinterest-save"'),slug+' demo precedes Save');
  for(const [file,w,h] of [['public/pinterest/'+slug+'-square.jpg',1024,1024],['public/blog-images/'+slug+'-og.jpg',1200,630]]){
   const m=await sharp(file).metadata();assert.equal(m.width,w,file);assert.equal(m.height,h,file);
  }
 }
});

