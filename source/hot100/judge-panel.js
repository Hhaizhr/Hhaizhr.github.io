'use strict';
const JudgePanel = (() => {
  let session, job, result, selected, input, pane, warmTimer;
  const shortcut = /Mac|iPhone|iPad/.test(navigator.platform) ? '⌘ ↵' : 'Ctrl ↵';
  const duration = ms => ms < 1000 ? Math.round(ms) + ' ms' : (ms/1000).toFixed(2) + ' s';
  const cases = () => Hot100Judge.cases(p.id, ACM_SPECS[p.id], DRILLS[p.id]);

  function stop() {
    job = null;
    BrowserJudge.cancel();
  }
  function mount() {
    const next = $('#judgeBar') ? editorSession() : null;
    if (next !== session || (result && !draft())) {
      clearTimeout(warmTimer); warmTimer = null;
      stop();
      session = next;
      result = pane = null;
      input = next ? ACM_SPECS[p.id].in : '';
    }
    if (next) paint();
  }
  function edited() {
    if (job) {
      stop();
      pane = null;
      paint();
      toast('代码已修改，已停止上次运行');
    }
    if (result && !draft()) {
      result = pane = null;
      paint();
    }
    if (result) $('#judgeBar').parentNode.classList.toggle('outdated', result.code !== draft());
    if (!warmTimer && draft().trim()) {
      warmTimer = setTimeout(() => {
        warmTimer = null;
        if (session && draft().trim()) BrowserJudge.prepare();
      }, 600);
    }
  }
  function paint(reveal = false) {
    const bar = $('#judgeBar'), panel = $('#judgeResult');
    const submit = button('judge',icon('bolt')+'提交判题<kbd>'+shortcut+'</kbd>','','primary','提交判题 ('+shortcut+')');
    bar.innerHTML = job ?
      `<div class="line" role="status"><i class="spinner"></i><b id="judgeStage">${escapeHTML(job.stage)}</b></div>
      ${button('stopJudge',icon('stop')+'停止','','quiet')}<progress max="1" value="${job.progress}"></progress>` :
      `<div class="line">${button('selfTest',icon('terminal')+'自测','',pane==='input'?'soft':'quiet')}
      ${result ? button('showResult',result.custom?'自测结果':'判题结果','',pane==='result'?'soft':'quiet') : ''}</div>
      <div class="line">${pane==='input'?button('runInput',icon('play')+'运行'):''}${submit}</div>`;
    bar.parentNode.classList.toggle('outdated', !!result && result.code !== draft());
    bar.parentNode.classList.toggle('console-open', !!pane || !!job?.keepHeight);
    panel.hidden = !pane;
    if (pane === 'input') {
      panel.innerHTML = `<div class="row"><h3>自定义输入</h3><div class="line">
        ${cases().slice(0,2).map((row,i)=>button('useInput',row[2],i,'text')).join('')}
        ${closeButton()}</div></div><p>${escapeHTML(ACM_SPECS[p.id].desc)}</p>
        <textarea aria-label="自定义输入" rows="3" spellcheck="false"></textarea>`;
      const field = panel.querySelector('textarea');
      field.value = input;
      field.oninput = () => { input = field.value; };
    } else panel.innerHTML = pane === 'result' ? report() : '';
    if (reveal) (pane ? panel : bar).scrollIntoView({block:'nearest'});
  }
  const closeButton = () => button('hideResult', icon('close'),'','square','收起面板');

  function explain(message) {
    const hints = [
      [/cannot find symbol/, '找不到符号，请核对拼写、作用域和导入的类。'],
      [/missing return statement/, '有分支没有返回值，检查每条执行路径。'],
      [/incompatible types/, '类型不匹配，请核对方法签名和返回值。'],
      [/illegal start of expression/, '表达式不完整，检查赋值语句和括号。'],
      [/reached end of file/, '代码提前结束，检查是否遗漏了右花括号。'],
      [/IndexOutOfBoundsException/, '下标越界，检查循环的起点和终点。'],
      [/NullPointerException/, '访问了空对象，检查引用或节点是否为 null。'],
      [/StackOverflowError/, '调用栈溢出，检查递归深度和终止条件。'],
      [/NoSuchElementException|InputMismatchException/, '读入失败，检查每行的数据个数和类型。']
    ];
    return hints.find(([pattern])=>pattern.test(message))?.[1];
  }

  // Highlight the changed span in each output while keeping punctuation legible.
  function difference(text, other) {
    const a = Array.from(text), b = Array.from(other);
    let start = 0, end = 0;
    const n = Math.min(a.length,b.length);
    while (start<n && a[start]===b[start]) start++;
    while (end<n-start && a[a.length-end-1]===b[b.length-end-1]) end++;
    const mid = a.slice(start,a.length-end).join('');
    return escapeHTML(a.slice(0,start).join('')) +
      (mid ? '<mark>'+escapeHTML(mid)+'</mark>' : '') +
      escapeHTML(a.slice(a.length-end).join(''));
  }

  function report() {
    const {rows, custom, elapsed, code, offset} = result;
    const row = rows[selected];
    const failed = rows.find(r => r.status !== 'ok');
    const status = failed?.status || 'ok';
    const score = !custom && !failed?.global;
    const count = rows.filter(r=>r.status==='ok').length;
    const label = failed ? Hot100Judge.labels[status] : custom ? '运行完成' : '全部通过';
    const header = `<div class="row verdict ${failed?'fail':'pass'}" role="status">
      <div class="line"><span class="seal">${icon(failed?'close':'check')}</span>
      <strong>${label}</strong>${score?`<span>本站用例 ${count} / ${rows.length}</span>`:''}
      <small class="prior">代码已修改</small></div>
      <div class="line"><small title="从点击到返回结果的总耗时">${icon('clock')}${duration(elapsed)}</small>${closeButton()}</div></div>`;
    const tabs = score ? `<div class="line case-tabs">${rows.map(({status,name},i) =>
      button('judgeCase',icon(status==='ok'?'check':status==='skipped'?'clock':'close')+name,i,
        (status==='ok'?'pass':status==='skipped'?'skipped':'fail')+(i===selected?' chosen':''),name+' · '+Hot100Judge.labels[status])
    ).join('')}</div>` : '';
    const field = (title, text, cls='', other) => {
      const html = other===undefined ? escapeHTML(text) : difference(text, other);
      return `<div class="io ${cls}"><small>${escapeHTML(title)}</small>${cls==='diagnostic' && !text ? '' : '<pre>'+(html || '<span>（空）</span>')+'</pre>'}</div>`;
    };
    const bad = row.status==='wrong';
    const actual = row.stdout?.trimEnd() || '';
    const values = row.global ? '' : `<div class="io-grid">
      ${field('输入',row.stdin)}${custom?'':field('预期输出',row.expected,'pass',bad ? actual : undefined)}
      ${row.status==='skipped'?'':field(custom?'运行输出':'实际输出',actual,bad?'fail':'',bad ? row.expected : undefined)}
      </div>`;
    let line;
    const lines = code.split('\n').length;
    const diagnostic = (row.stderr || '').replace(/\n\s*at Hot100Entry\.main\(Hot100Entry.java:\d+\)/g,'').replace(/(?:\/str\/)?Main\.java:(\d+)/g, (_, n) => {
      const pos = n-offset;
      if (pos<1 || pos>lines) return '测试入口';
      line ||= pos;
      return '第 '+pos+' 行';
    });
    const hint = {
      timeout:'单组运行超过 7 秒，请检查循环和递归的退出条件。',
      output:'输出超过 24 KB，请移除多余的调试输出。',
      'compile-timeout':'编译等待超时，请检查网络后重试。',
      skipped:'上一组运行中断，这组还没执行。'
    }[row.status] || (['compile','runtime'].includes(row.status) && explain(diagnostic));
    return header + tabs + values +
      (diagnostic || hint ? field(hint || (row.status==='ok'?'标准错误输出':Hot100Judge.labels[row.status]),diagnostic,'diagnostic') : '') +
      `<div class="line report-actions">${line ? button('errorLine',icon('code')+'定位第 '+line+' 行',line,'text'):''}
      ${row.global ? '' : button('useInput',icon('pen')+(custom?'修改输入':'用这组自测'),selected,'text')}</div>`;
  }

  async function submit(custom) {
    const code = draft();
    if (job) return;
    if (!code.trim()) return toast(mode==='acm'?'先写一个包含 main 的 Java 程序':'先在编辑器里写下你的解法');
    const {code:source,offset} = mode==='acm' ? {code,offset:0} : buildAcmProgram(p,code);
    const tests = custom ? [[input]] : cases();
    const start = performance.now();
    const task = job = {stage:'准备运行',progress:0,keepHeight:!!pane};
    result = pane = null;
    paint(true);
    let rows;
    try {
      const outputs = await BrowserJudge.submit(source, tests.map(([s])=>s+'\n'), (stage, progress)=>{
        if (task !== job) return;
        task.stage = $('#judgeStage').textContent = stage;
        task.progress = $('#judgeBar progress').value = progress;
      });
      if (task !== job) return;
      if (['compile','compile-timeout','runner'].includes(outputs[0].status)) {
        rows = [{...outputs[0],global:true}];
      } else rows = tests.map(([stdin,expected,name],i)=>{
        const entry = outputs[i] || {status:'skipped'};
        const wrong = !custom && entry.status==='ok' && !Hot100Judge.equivalent(p.id,stdin,expected,entry.stdout);
        return {...entry,stdin,expected,name,status:wrong?'wrong':entry.status};
      });
    } catch (e) {
      if (task !== job) return;
      rows = [{status:'runner',global:true,stderr:e.message || '当前浏览器无法运行 Java。'}];
    }
    job = null;
    result = {code,offset,rows,custom,elapsed:performance.now()-start};
    selected = Math.max(0,rows.findIndex(r=>r.status!=='ok'));
    pane = 'result';
    paint(true);
  }

  function action(name,i) {
    if (name==='judge' || name==='runInput') return submit(name==='runInput');
    if (name==='errorLine') return editor.goToLine(i);
    if (name==='stopJudge') { stop(); toast('已停止运行'); }
    if (name==='judgeCase') selected = i;
    if (name==='showResult') pane = pane==='result' ? null : 'result';
    if (name==='hideResult') pane = null;
    if (name==='selfTest') pane = pane==='input' ? null : 'input';
    if (name==='useInput') {
      input = pane==='result' ? result.rows[i].stdin : cases()[i][0];
      pane = 'input';
    }
    paint(true);
    if (pane==='input') $('#judgeResult textarea').focus({preventScroll:true});
    if (name==='judgeCase') $('#judgeResult .chosen').focus({preventScroll:true});
  }
  document.addEventListener('keydown',e=>{
    if (e.isComposing || e.repeat || e.key!=='Enter' || !(e.ctrlKey||e.metaKey) ||
        !e.target.closest('#editor,#judgeResult textarea')) return;
    e.preventDefault();
    e.stopPropagation();
    submit(e.target.matches('textarea'));
  },true);
  return {mount,edited,action};
})();
