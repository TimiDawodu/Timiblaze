import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';

const root = resolve('dist');
const port = Number(process.env.PORT || 3000);
const types = { '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.webp':'image/webp', '.png':'image/png', '.woff2':'font/woff2', '.mp4':'video/mp4', '.webm':'video/webm', '.zip':'application/zip', '.pdf':'application/pdf', '.mp3':'audio/mpeg', '.jpg':'image/jpeg' };

createServer(async (request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405,{Allow:'GET, HEAD'}).end();
    return;
  }
  let path;
  let status = 200;
  let info;
  try {
    const url = new URL(request.url, 'http://localhost');
    const decoded = decodeURIComponent(url.pathname);
    path = resolve(root, '.' + decoded);
    if (path !== root && !path.startsWith(root + sep)) throw new Error('Outside document root');
    info = await stat(path);
    if (info.isDirectory()) {
      if (!url.pathname.endsWith('/')) {
        response.writeHead(308,{Location:url.pathname + '/' + url.search}).end();
        return;
      }
      path = resolve(path,'index.html');
      info = await stat(path);
    }
    if (!info.isFile()) throw new Error('File unavailable');
  } catch {
    status = 404;
    path = resolve(root,'404.html');
    info = await stat(path);
  }

  const headers = {
    'Content-Type': types[extname(path)] || 'application/octet-stream',
    'Content-Length': info.size,
    'Cache-Control': path.startsWith(resolve(root,'assets') + sep) ? 'public, max-age=86400' : 'no-cache',
    'X-Content-Type-Options': 'nosniff',
  };
  let options;
  const range = request.headers.range;
  const media = ['.mp4','.webm','.mp3'].includes(extname(path));
  if (range && status === 200 && media) {
    const fields = /^bytes=(\d*)-(\d*)$/.exec(range);
    const start = fields && (fields[1] ? Number(fields[1]) : Math.max(0, info.size - Number(fields[2])));
    const end = fields && fields[1] && fields[2] ? Math.min(Number(fields[2]), info.size - 1) : info.size - 1;
    if (!fields || (!fields[1] && !fields[2]) || start > end) {
      response.writeHead(416,{'Content-Range': 'bytes */' + info.size}).end();
      return;
    }
    options = {start,end};
    status = 206;
    headers['Content-Range'] = `bytes ${start}-${end}/${info.size}`;
    headers['Content-Length'] = end - start + 1;
  }
  if (media) headers['Accept-Ranges'] = 'bytes';
  response.writeHead(status, headers);
  if (request.method === 'HEAD') response.end();
  else createReadStream(path, options).on('error', () => response.destroy()).pipe(response);
}).listen(port, '0.0.0.0', () => console.log('Listening on port ' + port));
