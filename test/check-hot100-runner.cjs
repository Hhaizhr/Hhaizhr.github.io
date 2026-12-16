// Exercise worker lifecycle without downloading a browser or executing a JVM.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

module.exports = async function checkRunner() {
  let workers = 0, compilations = 0, runs = 0;
  class Worker {
    constructor() { workers++; }
    terminate() { this.dead = true; }
    postMessage(msg) {
      assert(!this.dead);
      const emit = data => queueMicrotask(() => {
        if (!this.dead) this.onmessage({data});
      });
      if (msg.type === 'init') emit({type:'ready'});
      if (msg.type !== 'run') return;
      if (msg.what === 'com.sun.tools.javac.Main') compilations++;
      else {
        runs++;
        if (msg.args[0] === 'hang') return;
        emit({type:'out',fd:1,data:new TextEncoder().encode(msg.args[0])});
      }
      emit({type:'exit',code:0,id:msg.id});
    }
  }
  const js = fs.readFileSync(path.join(__dirname,'../source/hot100/browser-judge.js'),'utf8');
  const judge = vm.runInNewContext(js + '\nBrowserJudge', {
    document:{currentScript:{src:'https://example.org/hot100/browser-judge.js'}},
    location:{protocol:'https:'}, navigator:{}, window:{Worker}, Worker, URL,
    TextEncoder, TextDecoder, setTimeout, clearTimeout
  });
  try {
    judge.prepare();
    judge.prepare();
    await judge.submit('source', ['a','b']);
    const [next] = await judge.submit('source', ['c']);
    assert.equal(next.stdout,'c');
    assert.deepEqual([workers,compilations,runs],[1,1,3]);
    await judge.submit('changed', ['d']);
    assert.deepEqual([workers,compilations,runs],[2,2,4]);
    const pending = judge.submit('changed',['hang']);
    judge.cancel();
    const retry = judge.submit('changed',['e']);
    assert.equal((await pending)[0].status,'cancelled');
    assert.equal((await retry)[0].stdout,'e');
    assert.equal(workers,3);
    assert.equal((await judge.submit('changed',['x'.repeat(25000)]))[0].status,'output');
    await assert.rejects(judge.submit('changed',['x'.repeat(65537)]),/64 KB/);
    console.log('Verified judge reuse, cancellation, retry and I/O limits.');
  } finally {
    judge.cancel();
  }
};
