// Приём и выдача файлов из брифов. Страницы Cloudflare раздаёт сам, сюда попадает только /api/*
const BRIEFS = ['music-k7q2m9']; // открытые брифы: файлы принимаются только для них
const MAX = 25 * 1024 * 1024; // предел одного файла в хранилище Cloudflare KV
const KEEP = 180 * 24 * 3600; // файлы удаляются сами через 180 дней
const EXT =
  /\.(png|jpe?g|webp|gif|avif|heic|heif|tiff?|svg|pdf|ai|eps|psd|fig|sketch|indd|zip|docx?|pptx?|xlsx?|key|pages|numbers|txt|rtf|md|csv|mp3|wav|m4a|aac|flac|mp4|mov|webm|otf|ttf|woff2?)$/i;
const INLINE = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif' };

const json = (data, status = 200) => Response.json(data, { status, headers: { 'cache-control': 'no-store' } });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const [, , brief, id] = url.pathname.split('/'); // /api/<бриф>/<файл>
    if (!BRIEFS.includes(brief)) return json({ error: 'not_found' }, 404);
    if (!env.FILES) return json({ error: 'storage' }, 503);

    if (request.method === 'GET' && /^[0-9a-f-]{36}$/.test(id || '')) return send(env, `${brief}/${id}`);

    // менять файлы можно только со страницы брифа
    if (request.headers.get('origin') !== url.origin) return json({ error: 'origin' }, 403);

    if (request.method === 'DELETE' && /^[0-9a-f-]{36}$/.test(id || '')) {
      await env.FILES.delete(`${brief}/${id}`);
      return json({ ok: true });
    }
    if (request.method === 'POST' && !id) {
      const size = Number(request.headers.get('content-length'));
      let name = '';
      try {
        name = decodeURIComponent(request.headers.get('x-file-name') || '').replace(/[\\/\u0000-\u001f]/g, '_').slice(-150);
      } catch {}
      if (!EXT.test(name)) return json({ error: 'type' }, 415);
      if (!size || !request.body) return json({ error: 'empty' }, 400);
      if (size > MAX) return json({ error: 'size' }, 413);
      const key = crypto.randomUUID();
      await env.FILES.put(`${brief}/${key}`, request.body, { expirationTtl: KEEP, metadata: { name } });
      return json({ id: key, url: `${url.origin}/api/${brief}/${key}` });
    }
    return json({ error: 'method' }, 405);
  },
};

async function send(env, key) {
  const { value, metadata } = await env.FILES.getWithMetadata(key, 'stream');
  if (!value) return new Response('This file has been removed or has expired.', { status: 404 });
  const name = metadata?.name || 'file';
  const type = INLINE[name.split('.').pop().toLowerCase()];
  return new Response(value, {
    headers: {
      // картинки открываются сразу, всё остальное скачивается
      'content-type': type || 'application/octet-stream',
      'content-disposition': `${type ? 'inline' : 'attachment'}; filename*=UTF-8''${encodeURIComponent(name).replace(/['()*]/g, (c) => '%' + c.charCodeAt(0).toString(16))}`,
      'x-content-type-options': 'nosniff',
      'content-security-policy': "default-src 'none'; sandbox",
      'x-robots-tag': 'noindex',
      'cache-control': 'private, no-store',
    },
  });
}
