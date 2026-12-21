import { defineMiddleware } from 'astro:middleware';

/** The copy is typed with straight quotes. A newspaper sets curly ones: do it once, for every page's text. */
export const curl = (t: string) => t
  .replace(/(^|[\s([{\u2014-])"/g, '$1\u201c').replace(/"/g, '\u201d')
  .replace(/(^|[\s([{\u2014\u201c-])'/g, '$1\u2018').replace(/'/g, '\u2019')
  .replace(/ · /g, '\u00a0· '); // a separator never starts a line

export const onRequest = defineMiddleware(async (_, next) => {
  const res = await next();
  if (!res.headers.get('content-type')?.includes('text/html')) return res;
  const html = (await res.text())
    .split(/(<(script|style|textarea)\b[\s\S]*?<\/\2>|<[^>]+>)/g)
    // split() also returns the inner group (the bare tag name) at every third place: drop it
    .filter((_, i) => i % 3 !== 2)
    .map((s, i) => (i % 2 ? s : curl(s.replace(/&#39;|&#x27;/g, "'").replace(/&quot;|&#34;/g, '"'))))
    .join('');
  return new Response(html, { status: res.status, headers: res.headers });
});
