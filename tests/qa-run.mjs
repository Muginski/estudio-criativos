import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { createServer } from 'vite';

// Keep production state/configuration untouched; the pending RPC uses a test-only endpoint.
const servers = [];
const runs = [];
const phase = process.env.QA_PHASE || 'after';
const root = path.resolve('dist');
const mime = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.webp':'image/webp', '.svg':'image/svg+xml', '.woff2':'font/woff2', '.jpg':'image/jpeg', '.xml':'application/xml', '.txt':'text/plain', '.ico':'image/x-icon', '.png':'image/png' };
try {
  const staticServer = http.createServer((req, res) => {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname).replace(/^\/estudio-criativos\//, '/');
    const file = path.resolve(root, '.' + (pathname === '/' ? '/index.html' : pathname));
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404).end(); return; }
    res.setHeader('Content-Type', mime[path.extname(file)] || 'application/octet-stream');
    fs.createReadStream(file).pipe(res);
  });
  await new Promise(resolve => staticServer.listen(5204, '127.0.0.1', resolve));
  servers.push({ close: () => new Promise(resolve => staticServer.close(resolve)) });
  for (const [port, price, pix, support=''] of [[5205, '', ''], [5206, '37.50', ''], [5209, '37.50', 'qa@example.test'], [5211, '', '', '5511999990000']]) {
    const define = Object.fromEntries(Object.entries({ VITE_SUPABASE_URL:'https://supabase.example.test', VITE_SUPABASE_ANON_KEY:'qa-not-a-secret', VITE_PRECO_PRO:price, VITE_SUPORTE_WHATS:support, VITE_PIX_CHAVE:pix, VITE_SHARK_CHECKOUT:'https://pay.sharkautomacoes.com/03a3b37c', VITE_WHISPER_URL:'', VITE_AUTH_OTP_URL:'https://auth.example.test/auth/otp', VITE_AUTH_VERIFY_URL:'https://auth.example.test/auth/verify', VITE_WEBSTORE_URL:'https://store.example.test' }).map(([key,value]) => [`import.meta.env.${key}`, JSON.stringify(value)]));
    const server = await createServer({ envFile:false, define, server:{host:'127.0.0.1',port,open:false,strictPort:true}, logLevel:'error' });
    await server.listen(); servers.push(server);
  }
  const files = process.argv.slice(2).length ? process.argv.slice(2) : ['landing-ui.cjs','pro-ui.cjs','qa-integration.cjs','order-link-ui.cjs'];
  for (const file of files) {
    const output = [];
    const child = spawn(process.execPath, ['tests/' + file], { env:{...process.env, QA_URL:'http://127.0.0.1:5205/'}, stdio:['ignore','pipe','pipe'] });
    for (const stream of [child.stdout,child.stderr]) stream.on('data', chunk => { output.push(chunk); process.stdout.write(chunk); });
    const code = await new Promise(resolve => child.on('exit', resolve));
    fs.writeFileSync(`.obs/fix-${phase}-` + file.replace(/\.(cjs|mjs)$/, '') + '.log', Buffer.concat([...output, Buffer.from(`\nEXIT=${code}\n`)]));
    runs.push({file,code});
  }
} finally {
  await Promise.all(servers.map(server => server.close()));
  fs.writeFileSync(`.obs/fix-${phase}-command-results.json`, JSON.stringify(runs,null,2));
}
if (runs.some(run => run.code !== 0)) process.exitCode = 1;
