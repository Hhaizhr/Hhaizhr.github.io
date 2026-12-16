'use strict';

const runtimeRoot = new URL('./judge-runtime/', self.location.href);
const networkFetch = self.fetch.bind(self);
Object.defineProperty(self, 'indexedDB', { value: undefined });

function assetName(url, method) {
  const asset = url.pathname.slice(runtimeRoot.pathname.length);
  if (url.origin !== runtimeRoot.origin || !url.pathname.startsWith(runtimeRoot.pathname) ||
      url.search || !['GET', 'HEAD'].includes(method) ||
      !/^(boot\.pack|jdk\/[a-z0-9.]+\.(jar|pack))$/.test(asset)) {
    throw new Error('判题程序不能访问网络');
  }
  return asset;
}

// The VM needs synchronous range reads during class loading. Resolve the common
// ones from the same read-only bundle, with the original XHR path as fallback.
const assets = new Map();
async function preload() {
  if (!self.DecompressionStream) return;
  const response = await networkFetch(new URL('preload-0.1.3.bin', runtimeRoot), {
    cache:'force-cache', credentials:'omit', redirect:'error', referrerPolicy:'no-referrer'
  });
  if (!response.ok) return;
  let received = 0, last = 0;
  const total = Number(response.headers.get('content-length'));
  const meter = new TransformStream({transform(chunk, controller) {
    received += chunk.length;
    if (received-last >= 131072 || received === total) {
      last = received;
      self.postMessage({type:'preload',received,total});
    }
    controller.enqueue(chunk);
  }});
  const stream = response.body.pipeThrough(meter).pipeThrough(new DecompressionStream('gzip'));
  const bytes = new Uint8Array(await new Response(stream).arrayBuffer());
  let cursor = bytes.indexOf(10) + 1;
  const index = JSON.parse(new TextDecoder().decode(bytes.subarray(0,cursor)));
  for (const [name,start,length,size] of index) {
    if (length <= 0 || start+length > size || cursor+length > bytes.length) throw Error();
    if (!assets.has(name)) assets.set(name,[]);
    assets.get(name).push({start,size,bytes:bytes.subarray(cursor,cursor+length)});
    cursor += length;
  }
}
const ready = preload().catch(() => assets.clear());
self.fetch = async (input, init = {}) => {
  const url = new URL(typeof input === 'string' || input instanceof URL ? input : input.url, runtimeRoot);
  const method = init.method || input?.method || 'GET';
  const name = assetName(url,method);
  const range = new Headers(init.headers || input?.headers).get('range');
  if (name === 'boot.pack' && method === 'GET' && !range) {
    await ready;
    if (assets.has(name)) return new Response(assets.get(name)[0].bytes);
  }
  return networkFetch(url, {
    method, credentials:'omit', redirect:'error', referrerPolicy:'no-referrer',
    headers: range ? { Range: range } : {}
  });
};

self.XMLHttpRequest = class extends XMLHttpRequest {
  open(method, path, async = true) {
    const name = assetName(new URL(path, runtimeRoot), method);
    this.segments = !async && method === 'GET' ? assets.get(name) : null;
    this.range = null;
    super.open(method,path,async);
  }
  setRequestHeader(key, value) {
    if (key.toLowerCase() === 'range') this.range = value;
    super.setRequestHeader(key,value);
  }
  send() {
    const match = this.range?.match(/^bytes=(\d+)-(\d+)$/);
    if (!this.segments || (this.range && !match)) return super.send();
    const from = match ? Number(match[1]) : 0;
    const size = this.segments[0].size;
    const end = match ? Math.min(Number(match[2])+1,size) : size;
    const part = this.segments.find(s => s.start <= from && s.start+s.bytes.length >= end);
    if (!part || end <= from) return super.send();
    const buffer = part.bytes.slice(from-part.start,end-part.start).buffer;
    const headers = { 'content-length': String(buffer.byteLength) };
    if (match) headers['content-range'] = 'bytes ' + from + '-' + (end-1) + '/' + size;
    Object.defineProperties(this, {
      status:{value:match ? 206 : 200},
      response:{value:buffer},
      getResponseHeader:{value:key => headers[key.toLowerCase()] ?? null}
    });
  }
};
importScripts(new URL('./java-web-worker.js', runtimeRoot).href);
