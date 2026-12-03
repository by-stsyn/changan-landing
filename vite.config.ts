import { defineConfig, Plugin, Connect } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

function xmlFeedProxyPlugin(): Plugin {
  const localFallbackPath = path.resolve(__dirname, 'public/changan-feed.xml');
  let cachedXml: string | null = null;
  let cacheTime = 0;
  let activeFetch: Promise<string> | null = null;
  const CACHE_TTL_MS = 15 * 60 * 1000; // 15 minutes

  // Pre-seed cache from local fallback if exists
  if (fs.existsSync(localFallbackPath)) {
    try {
      cachedXml = fs.readFileSync(localFallbackPath, 'utf-8');
      cacheTime = Date.now();
    } catch {
      // ignore
    }
  }

  const fetchAndFilterFeed = async (): Promise<string> => {
    const feedUrl = 'https://export.maxposter.ru/dealer-export/1983-38233.xml';
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    const response = await fetch(feedUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
        'Accept-Encoding': 'gzip, deflate, br',
      },
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!response.ok) {
      throw new Error(`Upstream feed HTTP ${response.status}`);
    }

    const text = await response.text();
    const changan: string[] = [];
    let pos = 0;
    while (true) {
      const start = text.indexOf('<vehicle>', pos);
      if (start === -1) break;
      const end = text.indexOf('</vehicle>', start);
      if (end === -1) break;
      const chunk = text.slice(start, end + 10);
      pos = end + 10;
      if (/<brand[^>]*>[\s\S]*?(changan|чанган)[\s\S]*?<\/brand>/i.test(chunk)) {
        changan.push(chunk);
      }
    }

    const filteredXml = `<?xml version="1.0" encoding="UTF-8" ?>\n<vehicles>\n${changan.join('\n')}\n</vehicles>`;

    try {
      fs.writeFileSync(localFallbackPath, filteredXml, 'utf-8');
    } catch {
      // ignore
    }

    return filteredXml;
  };

  const handler: Connect.NextHandleFunction = async (req, res, next) => {
    const url = req.url?.split('?')[0];
    if (url === '/proxy.php') {
      const now = Date.now();
      if (cachedXml && now - cacheTime < CACHE_TTL_MS) {
        res.setHeader('Content-Type', 'text/xml; charset=UTF-8');
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.end(cachedXml);
        return;
      }

      try {
        if (!activeFetch) {
          activeFetch = fetchAndFilterFeed().finally(() => {
            activeFetch = null;
          });
        }
        const xml = await activeFetch;
        cachedXml = xml;
        cacheTime = Date.now();
        res.setHeader('Content-Type', 'text/xml; charset=UTF-8');
        res.setHeader('Access-Control-Allow-Origin', '*');
        res.end(xml);
        return;
      } catch (err) {
        console.warn('Feed proxy fetch warning, using cached fallback:', err);
        if (cachedXml) {
          res.setHeader('Content-Type', 'text/xml; charset=UTF-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          res.end(cachedXml);
          return;
        }
        if (fs.existsSync(localFallbackPath)) {
          res.setHeader('Content-Type', 'text/xml; charset=UTF-8');
          res.setHeader('Access-Control-Allow-Origin', '*');
          fs.createReadStream(localFallbackPath).pipe(res);
          return;
        }
        res.statusCode = 500;
        res.setHeader('Content-Type', 'text/xml; charset=UTF-8');
        res.end("<?xml version='1.0' encoding='UTF-8'?><vehicles></vehicles>");
        return;
      }
    }

    if (url === '/dnm.php') {
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');
      res.setHeader('Content-Type', 'application/json; charset=UTF-8');

      if (req.method === 'OPTIONS') {
        res.statusCode = 200;
        res.end(JSON.stringify({ ok: true }));
        return;
      }

      const dnmEnv = process.env.DNM_ENV || 'test';
      const isProd = dnmEnv === 'prod' && Boolean(process.env.DNM_PROD_TOKEN);
      const baseUrl = isProd ? 'https://changan.autocrm.ru' : 'https://changan-test.autocrm.ru';
      const token = isProd
        ? process.env.DNM_PROD_TOKEN || ''
        : process.env.DNM_TEST_TOKEN || '';
      const requestTypeId = isProd ? 226 : 64;
      const sourceId = isProd ? 4918 : 4846;

      if (req.method === 'GET') {
        res.statusCode = 200;
        res.end(
          JSON.stringify({
            ok: true,
            env: isProd ? 'prod' : 'test',
            dealer: 'EURUS06308',
            request_type_id: requestTypeId,
            source_id: sourceId,
          })
        );
        return;
      }

      if (req.method === 'POST') {
        let rawBody = '';
        req.on('data', (chunk) => {
          rawBody += chunk;
        });
        req.on('end', async () => {
          try {
            const input = JSON.parse(rawBody || '{}');
            if (!input.phone) {
              res.statusCode = 400;
              res.end(JSON.stringify({ ok: false, error: 'Missing required phone field' }));
              return;
            }

            const dnmPayload: Record<string, unknown> = {
              type: 'lead',
              distributor_id: 3,
              brand_id: 140,
              dealer_code: 'EURUS06308',
              request_type_id: requestTypeId,
              source_id: sourceId,
              channel_id: 2,
              first_name: input.first_name || 'Не указано',
              phone: String(input.phone),
              may_process_personal_data: 1,
              client_confirm_communication: 1,
              comment: input.comment || '',
              utm_source: input.utm_source || '<не указано>',
              utm_medium: input.utm_medium || '<не указано>',
              utm_campaign: input.utm_campaign || '<не указано>',
              utm_content: input.utm_content || '<не указано>',
              utm_term: input.utm_term || '<не указано>',
            };

            if (input.model_id && Number.isFinite(Number(input.model_id))) {
              dnmPayload.model_id = Number(input.model_id);
            }
            if (input.last_name) dnmPayload.last_name = String(input.last_name);
            if (input.email) dnmPayload.email = String(input.email);
            if (input.site_id) dnmPayload.site_id = String(input.site_id);
            if (input.title_form) dnmPayload.title_form = String(input.title_form);
            if (input.link_form) dnmPayload.link_form = String(input.link_form);

            const upstream = await fetch(`${baseUrl}/api/lms/interest`, {
              method: 'POST',
              headers: {
                Authorization: `Bearer ${token}`,
                Accept: 'application/json',
                'Content-Type': 'application/json; charset=UTF-8',
              },
              body: JSON.stringify(dnmPayload),
            });

            const data = await upstream.json().catch(() => ({}));
            if (upstream.ok) {
              res.statusCode = 201;
              res.end(
                JSON.stringify({
                  ok: true,
                  id: data.id ?? null,
                  status: data.status ?? 0,
                  is_test: data.is_test ?? 0,
                  dealer_id: data.dealer_id ?? (isProd ? 456 : 454),
                })
              );
              return;
            }

            res.statusCode = upstream.status >= 500 ? 502 : upstream.status;
            res.end(JSON.stringify({ ok: false, status: upstream.status, error: data }));
          } catch (err) {
            res.statusCode = 502;
            res.end(JSON.stringify({ ok: false, error: String(err) }));
          }
        });
        return;
      }
    }
    next();
  };

  return {
    name: 'xml-feed-proxy',
    configureServer(server) {
      server.middlewares.use(handler);
    },
    configurePreviewServer(server) {
      server.middlewares.use(handler);
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), xmlFeedProxyPlugin()],
  server: {
    host: '0.0.0.0',
    port: 3000,
  },
  preview: {
    host: '0.0.0.0',
    port: 3000,
  },
});
