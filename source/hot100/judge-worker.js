/* Runs a separate JS JVM worker with only read-only access to its JDK assets. */
'use strict';

const runtimeRoot = new URL('./judge-runtime/', self.location.href);
const networkFetch = self.fetch.bind(self);
Object.defineProperty(self, 'indexedDB', { value: undefined });
self.fetch = (input, init = {}) => {
  const url = new URL(typeof input === 'string' || input instanceof URL ? input : input.url, runtimeRoot);
  const method = init.method || input?.method || 'GET';
  const asset = url.pathname.slice(runtimeRoot.pathname.length);
  if (url.origin !== runtimeRoot.origin || !url.pathname.startsWith(runtimeRoot.pathname) ||
      url.search || !['GET', 'HEAD'].includes(method) ||
      !/^(boot\.pack|jdk\/[a-z0-9.]+\.(jar|pack))$/.test(asset)) {
    return Promise.reject(new Error('判题程序不能访问网络'));
  }
  const range = new Headers(init.headers || input?.headers).get('range');
  return networkFetch(url, {
    method, credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer',
    headers: range ? { Range: range } : {}
  });
};
importScripts(new URL('./java-web-worker.js', runtimeRoot).href);
