import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { createHash } from 'node:crypto'

const serviceWorker = () => ({
  name: 'sitelink-sw',
  generateBundle(_, bundle) {
    const files = [...new Set(['/', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png', ...Object.keys(bundle).map(f => '/' + f)])]
    const name = 'sitelink-' + createHash('sha1').update(files.join()).digest('hex').slice(0, 8)
    const source = `const NAME=${JSON.stringify(name)},FILES=${JSON.stringify(files)};
self.addEventListener('install',e=>e.waitUntil(caches.open(NAME).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('sitelink-')&&x!==NAME).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
e.respondWith(r.mode==='navigate'?fetch(r).catch(()=>caches.match('/')):caches.match(r,{ignoreVary:true}).then(m=>m||fetch(r)))});`
    this.emitFile({ type: 'asset', fileName: 'sw.js', source })
  }
})

export default defineConfig({ plugins: [react(), serviceWorker()] })
