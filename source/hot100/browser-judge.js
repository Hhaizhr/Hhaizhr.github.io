/* The runtime is staged from the pinned java-web package at build time.
   Only static JVM assets are downloaded; submitted code stays in the Worker. */
const BrowserJudge = (() => {
  const root = new URL('./judge-runtime/', document.currentScript.src).href;
  const workerUrl = new URL('./judge-worker.js', document.currentScript.src);
  const encoder = new TextEncoder();
  const LIMIT = 24 * 1024;
  const entry = `
class Hot100Entry {
    public static void main(String[] args) throws Throwable {
        System.setIn(new java.io.ByteArrayInputStream(
            args[0].getBytes(java.nio.charset.StandardCharsets.UTF_8)));
        Main.main(new String[0]);
    }
}
`;

  async function submit(code, inputs, stage = () => {}) {
    if (encoder.encode(code).length > 64 * 1024) throw new Error('源码超过 64 KB。');
    const worker = new Worker(workerUrl);
    let active, runId = 0, dead = false;
    const send = data => worker.postMessage(data);
    function stop() {
      dead = true;
      worker.terminate();
    }
    function waitFor(type, payload, timeout, onTimeout = 'timeout') {
      return new Promise(resolve => {
        const decoders = [new TextDecoder(), new TextDecoder()];
        let size = 0, stdout = '', stderr = '';
        const id = payload.id;
        const timer = setTimeout(() => { stop(); finish(onTimeout); }, timeout);
        function finish(status, diagnostic = '') {
          clearTimeout(timer);
          active = null;
          resolve({ status, stdout: stdout + decoders[0].decode(),
            stderr: (stderr + decoders[1].decode() || diagnostic).slice(0, LIMIT) });
        }
        active = {
          error: message => { stop(); finish('runner', message); },
          message(m) {
            if (m.type === type && (id === undefined || m.id === id)) {
              finish(m.code === undefined || m.code === 0 ? 'ok' : 'failed');
            } else if (m.type === 'error') {
              stop(); finish('runner', m.message);
            } else if (m.type === 'out' && (m.fd === 1 || m.fd === 2)) {
              size += m.data.byteLength;
              if (size > LIMIT) { stop(); finish('output'); return; }
              const chunk = decoders[m.fd - 1].decode(m.data, { stream: true });
              if (m.fd === 1) stdout += chunk;
              else stderr += chunk;
            }
          }
        };
        send(payload);
      });
    }
    worker.onmessage = ({ data }) => {
      if (data.type === 'loadLibrary' || data.type === 'native') {
        send({ type: data.type === 'native' ? 'nativeResult' : 'libraryLoaded',
          id: data.id, error: '判题不允许加载本地或 JavaScript 扩展' });
      } else active?.message(data);
    };
    worker.onerror = e => active?.error(e.message || '加载浏览器 Java 运行器失败。');
    const run = (what, args, ms, status) => waitFor('exit', {
      type: 'run', id: ++runId, mode: 1, what, args, classpath: ['/str']
    }, ms, status);
    try {
      stage('正在加载 Java 运行器…');
      const boot = await waitFor('ready', { type: 'init', runtime: root, app: root,
        listingRoot: '/', props: { 'user.dir': '/str', 'file.encoding': 'UTF-8' }, env: {},
        localeData: false, warmSnapshot: false, debug: false, maxHeap: 128 * 1024 * 1024,
        natives: [], progress: false, sharedLoopback: false, javaAgents: [] }, 45000, 'runner');
      if (boot.status !== 'ok') return [{ ...boot, stderr: boot.stderr || 'Java 运行器加载失败，请刷新后重试。' }];

      stage('正在编译 Java…');
      send({ type: 'file', path: '/str/Main.java', data: encoder.encode(code) });
      send({ type: 'file', path: '/str/Hot100Entry.java', data: encoder.encode(entry) });
      const compiled = await run('com.sun.tools.javac.Main', [
        '-encoding', 'UTF-8', '-proc:none', '-d', '/str', '/str/Main.java', '/str/Hot100Entry.java'
      ], 90000, 'compile-timeout');
      if (compiled.status !== 'ok') return [{ ...compiled,
        status: compiled.status === 'failed' ? 'compile' : compiled.status }];

      const cases = [];
      for (const input of inputs) {
        stage(`正在运行第 ${cases.length + 1} / ${inputs.length} 组…`);
        const result = await run('Hot100Entry', [input], 7000);
        if (result.status === 'failed') result.status = 'runtime';
        cases.push(result);
        if (dead) break;
      }
      return cases;
    } finally {
      stop();
    }
  }
  return { submit };
})();
