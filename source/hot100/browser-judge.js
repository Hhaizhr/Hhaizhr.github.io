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

  // Only one source revision lives in a worker. Reuse its compiled classes
  // across inputs, but never let a deleted helper class leak into a new draft.
  let current, idleTimer;
  function createRunner() {
    const runner = {stop, execute};
    const worker = new Worker(workerUrl);
    let active, runId = 0, dead = false;
    const send = data => worker.postMessage(data);
    function stop(status = 'cancelled', diagnostic) {
      if (dead) return;
      active?.finish(status, diagnostic);
      dead = true;
      worker.terminate();
      if (current === runner) current = null;
    }
    function waitFor(type, payload, timeout, onTimeout = 'timeout') {
      return new Promise(resolve => {
        if (dead) return resolve({status:'cancelled'});
        const decoders = [new TextDecoder(), new TextDecoder()];
        let size = 0, stdout = '', stderr = '';
        const id = payload.id;
        const timer = setTimeout(() => stop(onTimeout), timeout);
        function finish(status, diagnostic = '') {
          clearTimeout(timer);
          active = null;
          resolve({ status, stdout: stdout + decoders[0].decode(),
            stderr: (stderr + decoders[1].decode() || diagnostic).slice(0, LIMIT) });
        }
        active = {
          finish,
          message(m) {
            if (m.type === type && (id === undefined || m.id === id)) {
              finish(m.code === undefined || m.code === 0 ? 'ok' : 'failed');
            } else if (m.type === 'error') {
              stop('runner', m.message);
            } else if (m.type === 'out' && (m.fd === 1 || m.fd === 2)) {
              size += m.data.byteLength;
              if (size > LIMIT) { stop('output'); return; }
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
      if (data.type === 'preload') {
        const fraction = data.total && Math.min(1, data.received/data.total);
        runner.stage?.('加载 Java 环境 · ' + (data.received/1048576).toFixed(1) + ' MB', .28*fraction);
      } else if (data.type === 'loadLibrary' || data.type === 'native') {
        send({ type: data.type === 'native' ? 'nativeResult' : 'libraryLoaded',
          id: data.id, error: '判题不允许加载本地或 JavaScript 扩展' });
      } else active?.message(data);
    };
    worker.onerror = e => stop('runner', e.message || '加载浏览器 Java 运行器失败。');
    const run = (what, args, ms, status) => waitFor('exit', {
      type: 'run', id: ++runId, mode: 1, what, args, classpath: ['/str']
    }, ms, status);
    const ready = waitFor('ready', { type: 'init', runtime: root, app: root,
        listingRoot: '/', props: { 'user.dir': '/str', 'file.encoding': 'UTF-8' }, env: {},
        localeData: false, warmSnapshot: false, debug: false, maxHeap: 128 * 1024 * 1024,
        natives: [], progress: false, sharedLoopback: false, javaAgents: [] }, 45000, 'runner');
    async function execute(code, inputs, stage) {
      runner.stage = stage;
      if (!runner.compiled) {
        stage('加载 Java 环境', .03);
        const boot = await ready;
        if (boot.status !== 'ok') return [{ ...boot, stderr: boot.stderr || 'Java 加载失败，请检查网络后重试。' }];
        stage('编译 Java', .32);
        send({ type: 'file', path: '/str/Main.java', data: encoder.encode(code) });
        send({ type: 'file', path: '/str/Hot100Entry.java', data: encoder.encode(entry) });
        const compiled = await run('com.sun.tools.javac.Main', [
          '-encoding', 'UTF-8', '-proc:none', '-d', '/str', '/str/Main.java', '/str/Hot100Entry.java'
        ], 90000, 'compile-timeout');
        if (compiled.status !== 'ok') return [{ ...compiled,
          status: compiled.status === 'failed' ? 'compile' : compiled.status }];
        runner.compiled = code;
      }
      const cases = [];
      for (const input of inputs) {
        stage('运行用例 · ' + (cases.length+1) + ' / ' + inputs.length, .72+.28*cases.length/inputs.length);
        const result = await run('Hot100Entry', [input], 7000);
        if (result.status === 'failed') result.status = 'runtime';
        cases.push(result);
        if (dead) break;
      }
      return cases;
    }
    return runner;
  }

  function cancel() {
    clearTimeout(idleTimer);
    current?.stop();
  }
  function prepare() {
    if (current || location.protocol === 'file:' || navigator.connection?.saveData ||
        navigator.connection?.effectiveType?.includes('2g') || !window.Worker) return;
    try {
      current = createRunner();
      idleTimer = setTimeout(cancel, 180000);
    } catch { /* A manual submission will report the error. */ }
  }
  async function submit(code, inputs, stage = () => {}) {
    if (location.protocol === 'file:') throw Error('请通过本地服务器或在线站点打开页面，浏览器不允许本地文件启动判题。');
    if (encoder.encode(code).length > 65536) throw Error('源码超过 64 KB。');
    if (inputs.some(input => encoder.encode(input).length > 65536)) throw Error('单组输入超过 64 KB。');
    clearTimeout(idleTimer);
    if (current?.busy || (current?.compiled && current.compiled !== code)) cancel();
    const runner = current ||= createRunner();
    runner.busy = true;
    try {
      return await runner.execute(code, inputs, stage);
    } finally {
      runner.busy = false;
      runner.stage = null;
      if (runner === current) {
        if (runner.compiled) idleTimer = setTimeout(cancel, 180000);
        else cancel();
      }
    }
  }
  return { submit, prepare, cancel };
})();
