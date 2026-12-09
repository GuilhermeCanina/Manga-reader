// Lógica de proxy compartilhada entre as funções serverless da Vercel (api/)
// e o servidor de desenvolvimento do CRA (src/setupProxy.js).
//
// Por que um proxy?
// - A API da MangaDex bloqueia requisições feitas direto do navegador a partir
//   de outros domínios (CORS) e exige um User-Agent identificável.
// - As capas em uploads.mangadex.org têm proteção contra hotlink.
// Fazendo as chamadas pelo servidor, controlamos os headers e liberamos o CORS.

const API_ORIGIN = process.env.MANGADEX_API_ORIGIN || 'https://api.mangadex.org';
const USER_AGENT = 'MangaReaderPortfolio/1.0 (+https://github.com/GuilhermeCanina/Manga-reader)';

// Só repassamos imagens destes hosts (evita virar um proxy aberto).
const IMAGE_HOSTS = [/^uploads\.mangadex\.org$/, /\.mangadex\.network$/];

function send(res, status, body, headers = {}) {
  res.statusCode = status;
  for (const [key, value] of Object.entries(headers)) res.setHeader(key, value);
  res.end(body);
}

/** /api/md/<caminho>?<query> -> https://api.mangadex.org/<caminho>?<query> */
async function handleApi(req, res) {
  try {
    const url = new URL(req.url || '/', 'http://localhost');

    // Na Vercel, a rota catch-all (api/md/[...path].js) pode chegar como
    // /api/md/[...path]?path=manga&path=<id> — o caminho real vem no parâmetro.
    const injected = url.searchParams.getAll('path').concat(url.searchParams.getAll('...path'));
    let path = url.pathname.replace(/^\/api\/md/, '');
    if (!path || path === '/' || path.includes('[')) path = `/${injected.join('/')}`;

    // Não repassa à MangaDex o parâmetro injetado pela Vercel (ela recusa parâmetros desconhecidos).
    url.searchParams.delete('path');
    url.searchParams.delete('...path');
    const query = url.searchParams.toString();

    const upstream = await fetch(`${API_ORIGIN}${path}${query ? `?${query}` : ''}`, {
      headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' },
    });

    const body = Buffer.from(await upstream.arrayBuffer());
    if (!upstream.ok) console.error(`[mangadex] ${upstream.status} ${path}?${query}`, body.toString().slice(0, 500));
    send(res, upstream.status, body, {
      'Content-Type': upstream.headers.get('content-type') || 'application/json',
      'Cache-Control': upstream.ok ? 'public, s-maxage=300, stale-while-revalidate=600' : 'no-store',
    });
  } catch (error) {
    console.error('[mangadex] falha no proxy', error);
    send(res, 502, JSON.stringify({ result: 'error', errors: [{ detail: 'Falha ao contatar a MangaDex' }] }), {
      'Content-Type': 'application/json',
    });
  }
}

/** /api/image?url=<url da imagem na MangaDex> */
async function handleImage(req, res) {
  try {
    const target = new URL(req.url, 'http://localhost').searchParams.get('url');
    const url = target ? new URL(target) : null;

    if (!url || url.protocol !== 'https:' || !IMAGE_HOSTS.some((re) => re.test(url.hostname))) {
      return send(res, 400, 'URL de imagem inválida');
    }

    const upstream = await fetch(url, { headers: { 'User-Agent': USER_AGENT } });
    if (!upstream.ok) return send(res, upstream.status, 'Imagem indisponível');

    const body = Buffer.from(await upstream.arrayBuffer());
    send(res, 200, body, {
      'Content-Type': upstream.headers.get('content-type') || 'image/jpeg',
      'Cache-Control': 'public, max-age=86400, s-maxage=604800, immutable',
    });
  } catch (error) {
    send(res, 502, 'Falha ao carregar imagem');
  }
}

module.exports = { handleApi, handleImage };
