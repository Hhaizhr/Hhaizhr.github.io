'use strict';
const $ = selector => document.querySelector(selector);
const root = $('#main'), modal = $('dialog');
const escapeHTML = s => String(s ?? '').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const icons = {
  bolt:'M13 2 4 14h7l-1 8 10-13h-8z',
  code:'m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16',
  list:'M8 5h13M8 12h13M8 19h13M3 5h.1M3 12h.1M3 19h.1',
  layers:'m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5',
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0ZM16 16l5 5',
  moon:'M21 13A9 9 0 1 1 11 3a8 8 0 0 0 10 10Z',
  sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  settings:'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10M11 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM17 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM11 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 7v5l3 2',
  shuffle:'M3 6h3c5 0 6 12 11 12h4l-3-3m3 3-3 3M3 18h3q2 0 4-3m4-6q2-3 3-3h4l-3 3m3-3-3-3',
  star:'M12 3l3 6 7 .8-5 4.7 1.3 6.6-6.3-3.3-6.3 3.3L7 14.5 2 9.8 9 9z',
  bookmark:'M6 3h12v18l-6-4-6 4z',
  open:'M14 4h6v6m0-6L10 14M9 5H4v15h15v-5',
  arrow:'M4 12h16m-6-6 6 6-6 6', left:'M20 12H4m6-6-6 6 6 6',
  copy:'M9 9h11v12H9zM5 15H3V3h11v2', close:'M6 6l12 12M6 18 18 6',
  check:'m4 12 5 5L20 6', replay:'M3 11a9 9 0 1 1 2 7m-2-14v7h7',
  pen:'M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4', chart:'M4 20v-6h3v6zM11 20V9h3v11zM18 20V4h3v16z',
  focus:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',
  eye:'M2 12q10-16 20 0-10 16-20 0Zm13 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z'
};
const icon = name => `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[name]}"/></svg>`;
const button = (action, label, value='', cls='', title='') => `<button data-action="${action}" data-value="${value}" class="${cls}" ${title ? `title="${escapeHTML(title)}" aria-label="${escapeHTML(title)}"` : ''}>${label}</button>`;
const tabs = {quiz:['bolt','题眼速练'], write:['code','Java 手撕'], list:['list','题库'], templates:['layers','算法模板'], api:['book','API 速查']};
const choices = (obj, key, action) => Object.entries(obj).map(([id,label]) => button(action,label,id,key === id ? 'active' : '')).join('');
const status = id => `<span class="status ${data.marks[id] || ''}">${statuses[data.marks[id]] || '未评'}</span>`;
const link = p => `<a class="external" target="_blank" rel="noopener noreferrer" href="https://leetcode.cn/problems/${PROBLEM_DOCS[p.id].slug}/">原题 ${icon('open')}</a>`;
const duration = seconds => [Math.floor(seconds/60), seconds%60].map(x => String(x).padStart(2,'0')).join(':');
const getStored = key => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
const remember = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { $('#warning').hidden = false; } };
let data = loadProgress();
const last = getStored('hot100_last');
let p = byId.get(last?.id) || recommend('smart') || PROBLEMS[0];
let mode = Object.hasOwn(modes,last?.mode) ? last.mode : 'fill';
let tab = last?.tab === 'write' ? 'write' : 'quiz';
let scope = Object.hasOwn(scopes,last?.scope) ? last.scope : 'smart';
let activeTpl = p.tpl, apiGroup = 'api', apiQuiz = false;
let filter = {query:'',tier:'all',status:'all',tpl:'all'};
let card, editor, toastTimer, answer = false, focusMode = false;
const attempts = new Map();
let mock = getStored('hot100_mock');
if (!byId.has(mock?.id) || !['blind','acm'].includes(mock?.mode) || !Number.isFinite(mock?.end) || typeof mock?.code !== 'string') mock = null;
if (mock) { tab = 'write'; mode = mock.mode; p = byId.get(mock.id); }

function toast(message) {
  if (modal.open) {
    let feedback = modal.querySelector('[role=status]');
    if (!feedback) { feedback = document.createElement('strong'); feedback.setAttribute('role','status'); modal.append(feedback); }
    feedback.textContent = message;
    return;
  }
  $('#toast').textContent = message;
  $('#toast').classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('#toast').classList.remove('visible'), 2300);
}
async function copy(text) {
  try { await navigator.clipboard.writeText(text); toast('已复制'); }
  catch {
    const el = document.createElement('textarea');
    (modal.open ? modal : document.body).append(el);
    el.value = text; el.select();
    if (document.execCommand('copy')) { toast('已复制'); el.remove(); }
    else { toast('请手动复制已选内容'); }
  }
}
function resetCard() {
  card = {options:optionsFor(p), elapsed:0, start:null, flipped:false, pick:null, show:false};
}
function pause() {
  if (card.start !== null) { card.elapsed += Date.now() - card.start; card.start = null; }
}
function resume() {
  if (tab === 'quiz' && !card.flipped && !modal.open && !document.hidden && card.start === null) card.start = Date.now();
}
function tick() {
  const timer = $('#clock');
  if (!timer) return;
  if (mock) {
    const remaining = Math.ceil((mock.end - Date.now()) / 1000);
    timer.textContent = remaining > 0 ? duration(remaining) : '时间到';
    timer.classList.toggle('red', remaining < 60);
  } else timer.textContent = duration(Math.floor((card.elapsed + (card.start == null ? 0 : Date.now()-card.start)) / 1000));
}
function visit(problem, target=tab, kind=mode) {
  if (!problem) return;
  if (p !== problem || target === 'quiz') { p = problem; resetCard(); }
  tab = target; mode = kind; answer = false;
  data.recent = [p.id, ...data.recent.filter(id => id !== p.id)];
  saveProgress();
  render(true);
}
function next() {
  let candidate = recommend(scope,p.id);
  if (!candidate || candidate === p) {
    const message = !candidate ? '当前分组已练完' : '当前分组只有这一题';
    if (scope !== 'smart' && recommend('smart',p.id)) scope = 'smart';
    else scope = 'all';
    candidate = recommend(scope,p.id);
    toast(message + '，已切到' + scopes[scope]);
  }
  visit(candidate);
}
function flip(pick) {
  if (card.flipped) return;
  pause();
  card.flipped = true;
  card.pick = pick;
  if (pick && pick !== p.tpl) {
    data.mistakes[p.id] = true;
    saveProgress();
  } else if (pick === p.tpl && data.mistakes[p.id]) {
    delete data.mistakes[p.id]; saveProgress();
  }
  render();
  $('#insight').scrollIntoView({block:'nearest'});
}
function showDialog(title, content) {
  pause();
  modal.innerHTML = `<div class="row"><h2>${title}</h2>${button('close',icon('close'),'','square','关闭')}</div>${content}`;
  if (!modal.open) modal.showModal();
}
function savedButton() {
  return button('star',icon('bookmark'),'', 'square '+(data.stars[p.id]?'starred':''),data.stars[p.id]?'取消收藏':'收藏本题');
}
function question(acm=false) {
  const doc = PROBLEM_DOCS[p.id];
  return `<div class="question">
    <div class="row meta"><div class="line"><b class="num">#${p.id}</b><span class="tier ${p.tier}">${p.tier}</span>
      ${TOP20_IDS.has(p.id) ? '<span class="top">'+icon('star')+'精选 20</span>':''}${status(p.id)}</div>
      ${tab === 'quiz' ? `<div class="line"><span class="time">${icon('clock')}<b id="clock"></b></span>${button('next',icon('shuffle')+' 换一题','','quiet')}${savedButton()}</div>` : savedButton()}
    </div>
    <div class="line title"><h1>${p.title}</h1>${mock ? '' : link(p)}</div>
    <p class="description">${escapeHTML(doc.detail)}</p>
    ${acm ? samples() : `<pre class="example">${escapeHTML(doc.ex).replace(/^(输入|输出|解释|示例)([：:])/gm,'<b>$1$2</b>')}</pre>`}
  </div>`;
}
function note() {
  return `<details class="note" ${data.notes[p.id]?'open':''}><summary>我的笔记${data.notes[p.id]?'':' · 记录易错点'}</summary>
    <textarea rows="3" id="notes" placeholder="哪一步卡住了？下次要测什么？" aria-label="本题笔记">${escapeHTML(data.notes[p.id])}</textarea></details>`;
}
function rating() {
  return `<div class="rating"><strong>手写自评</strong><div class="line">${Object.entries(statuses).map(([key,label],i) =>
    button('rate', `<kbd>${i+1}</kbd>${label}`,key,key + (data.marks[p.id] === key ? ' checked':''))).join('')}</div>
    <small>自评后切下一题</small></div>`;
}
function insight() {
  const [, , prompt, response] = DRILLS[p.id];
  return `<div id="insight" class="stack">
    <div class="explain"><b>${escapeHTML(p.trigger)}</b><p>${escapeHTML(p.mantra)}</p>
    <dl>${[['变化',p.diff],['易错',p.pitfall],['复杂度',p.talk]].map(([k,v]) => `<dt>${k}</dt><dd>${escapeHTML(v)}</dd>`).join('')}</dl>
    ${button('template',icon('layers')+' '+templates.get(p.tpl).short+' · 查看模板 →',p.tpl,'text')}</div>
    <details class="follow"><summary><b>面试追问</b> ${prompt}</summary><p>${escapeHTML(response)}</p></details>
    ${note()}
  </div>`;
}
function stats() {
  const counts = key => Object.values(data.marks).filter(x => x === key).length;
  const total = Object.keys(data.marks).length, dueCount = pool('due').length;
  return `<section class="panel stats">
    <div class="row"><h3>${icon('chart')}备考进度</h3>${button('tab','查看题库 →','list','text')}</div>
    <div class="metric"><b>${counts('green')}</b> / 100 已掌握</div>
    <div class="squares">${PROBLEMS.map(item => button('jump','',item.id,(data.marks[item.id]||'')+(item===p?' current':''),`#${item.id} ${item.title} · ${statuses[data.marks[item.id]]||'未评'}`)).join('')}</div>
    <div class="legend">${Object.entries({...statuses,none:'未评'}).map(([key,label]) => `<span class="status ${key}">${label} ${key==='none'?100-total:counts(key)}</span>`).join('')}</div>
    <div class="review row"><div><h3>到期复习 <em>${dueCount}</em></h3><small>${dueCount ? '优先回顾，再试着手写' : '自评后自动安排复习'}</small></div>
    ${dueCount ? button('scope','去复习','due','soft') : button('schedule','复习规则','','quiet')}</div>
  </section>`;
}
function challenge() {
  return `<section class="challenge"><h2>限时模拟</h2><p>隐藏提示，独立写完这一题</p><div class="line">
    ${button('setup',icon('code')+' 面试手写','blind')}${button('setup',icon('clock')+' ACM 笔试','acm')}
  </div></section>`;
}
function quiz() {
  return `<div class="layout"><div class="stack">
    <div class="filters">${choices({smart:icon('bolt')+'智能推荐',top:'精选 20',t0:'T0 重点',wrong:'错题本 '+pool('wrong').length,all:'全部',...(scope==='due'?{due:'到期复习'}:{})},scope,'scope')}</div>
    <section class="panel sheet">${question()}
    <div class="test">
      <div class="row"><h3><i>?</i> 这道题你会先试哪种思路？</h3><small class="desktop">${card.flipped?'参考解已标出':'按 A – D 选择'}</small></div>
      <div class="answers">${card.options.map((t,i) => {
        const yes = card.flipped && t.id === p.tpl, no = card.flipped && t.id === card.pick && !yes;
        return `<button data-action="pick" data-value="${t.id}" class="${yes?'green':no?'red':''}" ${card.flipped?'disabled':''}>
          <kbd>${'ABCD'[i]}</kbd>${t.name}${yes?icon('check'):no?icon('close'):''}</button>`;
      }).join('')}</div>
      ${card.flipped ? `<div class="row"><strong class="${!card.pick?'':card.pick===p.tpl?'green':'yellow'}">${!card.pick?'参考思路':card.pick===p.tpl?'选中了参考思路':'与参考思路不同，已记入错题本'}</strong>
      ${button('write','去手写 '+icon('arrow'),'blind','primary')}</div>${insight()}
      <div class="line">${button('toggle',card.show?'收起代码':'查看 Java 代码 V')}${button('write','练核心填空','fill')}${button('next','下一题 →','','push')}</div>
      ${card.show ? codePanel(p.code,'Java 参考解') : ''}${rating()}` :
      `<div class="row foot">${button('write',icon('pen')+' 直接手写','blind','quiet')}${button('reveal','查看思路 <kbd>Space</kbd>','','primary')}</div>`}
    </div></section>
    <div class="row hints"><span>按参考解归类，同一题可能有多种解法。</span>${button('keys','快捷键 ?','','text')}</div>
  </div><aside class="stack">${challenge()}${stats()}
    ${data.recent.length > 1 ? `<section class="panel history"><h3>${icon('replay')}最近练习</h3>${data.recent.slice(1,4).map(id => button('jump',`<small>#${id}</small> ${byId.get(id).title} ${icon('arrow')}`,id,'quiet')).join('')}</section>`:''}
  </aside></div>`;
}

const snippets = new Map();
function attempt(key) {
  if (!attempts.has(key)) attempts.set(key, {values:[], seen:new Set(), checked:false});
  return attempts.get(key);
}
function codePanel(marked,title,key='',masked=false) {
  const index = snippets.size;
  snippets.set(index,marked);
  const code = plain(marked), tokens = JavaEditor.tokens(code);
  let pos=0, blank=0, score=0;
  const a = key ? attempt(key) : null;
  function highlight(from,to) {
    let html='', cursor=from;
    for (const t of tokens) {
      if (t.to <= from) continue;
      if (t.from >= to) break;
      if (cursor < t.from) html += escapeHTML(code.slice(cursor,t.from));
      cursor = Math.min(t.to,to);
      html += `<span class="${t.cls}">${escapeHTML(code.slice(Math.max(t.from,from),cursor))}</span>`;
    }
    return html + escapeHTML(code.slice(cursor,to));
  }
  const html = marked.split('§§').map((chunk,i) => {
    const from=pos;
    pos += chunk.length;
    if (i%2===0) return highlight(from,pos);
    if (!a) return '<mark>'+highlight(from,pos)+'</mark>';
    const n=blank++, value=a.values[n] || '';
    const seen=a.seen.has(n), correct=normalized(chunk)===normalized(value);
    if (correct && !seen) score++;
    const cls=seen?'seen':a.checked?(correct?'good':'bad'):'';
    return `<span class="blank ${cls}"><input data-blank="${n}" style="width:${Math.max(10,Math.min(58,chunk.length+3))}ch" placeholder="填空 ${n+1}" aria-label="填空 ${n+1}" spellcheck="false" autocapitalize="off" autocomplete="off" value="${escapeHTML(value)}">${button('peek',icon('eye'),n,'square','填入参考写法')}</span>`;
  }).join('');
  return `<div class="codebox" data-key="${key}" data-code="${index}">
    <div class="row strip"><b>${title}</b>${masked?button('mask','显示模板'):a?'<small>Enter 下一空</small>':button('copy',icon('copy')+' 复制',index,'quiet')}</div>
    ${masked?'':`<pre class="java">${html}</pre>`}
    ${a?`<div class="stack controls"><div class="line">${button('check','核对填空','','primary')}${button('clear','重练')}${button('revealAll','填入参考答案','','quiet')}</div>
      <small class="result">${a.checked?`<b>独立匹配 ${score} / ${blank}</b> · 看过答案 ${a.seen.size} 空。 `:''}按参考写法比对，等价写法请自行判断。</small></div>`:''}
  </div>`;
}
function samples() {
  const sp=ACM_SPECS[p.id];
  return `<p class="spec">${escapeHTML(sp.desc)}</p>${[[sp.in,sp.out],DRILLS[p.id]].map(([input,output],i) => `
    <details class="sample" ${i?'':'open'}><summary>${i?'边界用例':'输入输出样例'}</summary>
    <div class="pair">${[input,output].map((s,j) => `<div><div class="row"><small>${j?'stdout':'stdin'}</small>${button('sample',icon('copy'),i*2+j,'square','复制'+(j?'输出':'输入'))}</div><pre>${escapeHTML(s)}</pre></div>`).join('')}</div>
    ${p.id===3 && i?'<small>字母 a 的前后各有一个空格。</small>':''}</details>`).join('')}`;
}
function editorSession() { return [p.id,mode,mock?.end].join('-'); }
function draft() { return mock ? mock.code : data.drafts[p.id]?.[mode] || ''; }
function edit(value) {
  if (mock) { mock.code=value; remember('hot100_mock',mock); }
  else {
    data.drafts[p.id] ||= {};
    data.drafts[p.id][mode]=value;
    saveProgress();
  }
  paintJudge();
}
let judgeJob = null, lastJudge = null;
function paintJudge() {
  const panel = $('#judgeResult'), submit = $('[data-action="judge"]');
  if (!panel || !submit) return;
  submit.disabled = !!judgeJob;
  submit.textContent = judgeJob ? '判题中…' : '提交判题';
  const result = lastJudge?.session === editorSession() && lastJudge.code === draft() ? lastJudge : null;
  if (!result) {
    panel.textContent = judgeJob ? '正在编译并运行用例…' : '';
    panel.hidden = !judgeJob;
    return;
  }
  panel.hidden = false;
  if (result.error) {
    panel.textContent = result.error;
    return;
  }
  const { rows, total } = result;
  const passed = rows.filter(r => r.status === 'ok').length;
  const format = (label, value) => `<b>${label}</b><pre>${escapeHTML(value || '（空）')}</pre>`;
  panel.innerHTML = `<strong>${passed === total ? '全部通过' : '未通过'} · ${passed} / ${total} 组</strong>
    ${rows.map(({status, name, stdin, expected, stdout, stderr}) => `<details ${status === 'ok' ? '' : 'open'}>
      <summary>${name}：${Hot100Judge.labels[status]}</summary>
      ${status === 'wrong' ? format('输入',stdin)+format('预期',expected)+format('实际',stdout) : ''}
      ${status !== 'ok' && stderr ? format('诊断',stderr) : ''}
    </details>`).join('')}`;
}
async function submitJudge() {
  if (!Hot100Judge.local()) return showDialog('在本机提交判题',
    '<p>GitHub Pages 不执行 Java。先在仓库目录启动本机判题器，再打开它提供的页面。本机草稿和线上页面的草稿是分开保存的，请先复制当前代码，或通过设置导出进度。</p><pre>docker pull eclipse-temurin:21-jdk-jammy\npython3 tools/hot100_judge.py</pre><p><a href="http://127.0.0.1:8765/hot100/" target="_blank" rel="noopener">打开本机刷题页</a></p>');
  const code = draft();
  if (!code.trim()) return toast('先在编辑器里写 Main.java');
  if (judgeJob) return;
  const id = p.id, session = editorSession();
  const cases = Hot100Judge.cases(id, ACM_SPECS[id], DRILLS[id]);
  judgeJob = { session };
  lastJudge = null;
  paintJudge();
  try {
    const response = await fetch('./api/submit', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, inputs: cases.map(([input]) => input + '\n') }),
      signal: AbortSignal.timeout(100000)
    });
    const payload = await response.json();
    if (!response.ok) throw new Error(payload.error || '本机判题器请求失败。');
    lastJudge = { session, code, total: cases.length, rows: payload.cases.map((entry, i) => {
      const [stdin, expected, name] = cases[i];
      return { ...entry, stdin, expected, name, status: entry.status === 'ok' &&
        !Hot100Judge.equivalent(id, stdin, expected, entry.stdout) ? 'wrong' : entry.status };
    }) };
  } catch (error) {
    lastJudge = { session, code, error: error instanceof TypeError ?
      '无法连接本机判题器，请确认它正在运行。' :
      error.name === 'TimeoutError' ? '判题请求超时，请稍后重试。' : error.message };
  } finally {
    judgeJob = null;
    paintJudge();
  }
}
function workspace() {
  const acm = ['acm','io'].includes(mode);
  const coding = ['blind','acm'].includes(mode);
  const code = acm ? buildAcmProgram(p) : p.code;
  const draftTitle = acm?'Main.java':'Solution · Java';
  const controls = mock ? `<div class="row panel mock"><h3>${acm?'ACM 笔试':'面试手写'} · ${Number(mock.minutes)} 分钟</h3><span class="time">${icon('clock')}<b id="clock"></b></span>${button('finish','结束并复盘','','primary')}</div>` :
    `<div class="row"><div class="line problemNav">${button('prev',icon('left'),'','square','上一题')}${button('search','#'+p.id+' '+p.title+' ⌄','','selector')}${button('seq',icon('arrow'),'','square','下一题')}</div>
      <div class="filters">${choices(modes,mode,'mode')}</div></div>`;
  const editorHTML = `<section class="stack writing"><div class="codebox"><div class="row strip"><b>${draftTitle}</b>
      <div class="line">${button('starter',acm?'插入 Main':'插入签名','','quiet')}
      ${mock?'<small>补全已关</small>':button('hints',data.hints?'补全开':'补全关','','quiet')}
      ${button('focus',icon('focus'),'','square',focusMode?'退出专注':'专注模式')}</div></div>
      <div id="editor"></div>
      <div class="row strip"><small>本机自动保存</small><div class="line">${button('clearDraft','清空','','quiet')}${button('copyDraft','复制','','quiet')}${acm?button('download','下载草稿'):''}</div></div></div>
      <div class="row"><small class="desktop">Tab 缩进 · Esc 后按 Tab 离开编辑器</small>
      <div class="line">${mock?button('finish','结束并复盘','','primary'):button('toggle',answer?'收起参考解':'对照参考解','','soft')}
      ${acm ? button('judge','提交判题','','primary') : ''}</div></div>
      ${acm ? '<aside class="panel judge-result stack" id="judgeResult" role="status" hidden></aside>' : ''}
      </section>`;
  return `<div class="stack work">${controls}<div class="desk ${coding && answer ? 'compare' : ''}">
    <section class="panel sheet stack">${question(acm)}
      ${!acm && coding ? `<pre class="signature">${escapeHTML(signature(p))}</pre>`:''}
      ${mock?'<small>先讲思路，再写代码。最后留几分钟走一遍样例，检查复杂度和边界。</small>':`
        <details ${mode==='full'||answer?'open':''}><summary>思路、易错点与面试追问</summary>${insight()}</details>
        ${rating()}${button('setup',icon('clock')+' 限时模拟本题',acm?'acm':'blind','soft')}`}
    </section>
    ${coding ? editorHTML : ''}
    <section class="stack solution">
    ${!coding || answer ? codePanel(code,acm?'Main.java · ACM':'Java · 核心方法',!coding && mode!=='full'?p.id+'-'+mode:'') : ''}
    ${mode === 'acm' ? '<small>按本站的输入输出格式判题，须有 Main.main。仅检查本站用例，不是力扣隐藏用例。</small>' : ''}
    </section></div></div>`;
}
function listItems(query,quick=false) {
  let items=searchProblems(query);
  if (!quick) items=items.filter(({id,tier,tpl}) =>
    (filter.tier==='all'||(filter.tier==='top'?TOP20_IDS.has(id):tier===filter.tier)) &&
    (filter.tpl==='all'||tpl===filter.tpl) &&
    (filter.status==='all'||({wrong:wrong(id),due:due(id),star:data.stars[id],notes:data.notes[id],none:!data.marks[id]})[filter.status]||data.marks[id]===filter.status));
  if (quick && !query) {
    const recent = new Set(data.recent);
    items = [...recent].map(id=>byId.get(id)).concat(items.filter(item=>!recent.has(item.id)));
  }
  return `<small>${quick&&!query&&data.recent.length?'全部题目 · 最近练习优先':items.length+' 道题'}</small>${items.map(item => {
    const id=item.id;
    return `<div class="item"><button class="name" data-action="jump" data-value="${id}"><span class="num">#${id}</span>${item.title}${data.stars[id]?icon('bookmark'):''}</button>
      ${quick?'':`<span class="tier ${item.tier}">${item.tier}</span><small class="tplName">${templates.get(item.tpl).short}</small>
        ${button('cycle',status(id),id,'quiet','切换掌握状态')}${link(item)}`}
      <div class="line">${button('quick','速练',id,'quiet')}${button('openWrite','手写',id,'soft')}</div></div>`;
  }).join('') || '<p>没有匹配的题目，换个关键词试试。</p>'}`;
}
function searchInput(value) {
  return `<input type="search" class="search" aria-label="搜索题目" placeholder="搜题号、题名、模板、笔记或方法名" value="${escapeHTML(value)}">`;
}
function library() {
  return `<section class="panel sheet stack"><div class="row"><h1>全部题库</h1>${button('resetFilter','清除筛选','','quiet')}</div>
    <div class="line">${searchInput(filter.query)}
    ${Object.entries({tpl:{all:'全部模板',...Object.fromEntries(TEMPLATES.map(t=>[t.id,t.short]))},tier:{all:'全部优先级',top:'精选 20',T0:'T0',T1:'T1',T2:'T2'}}).map(([key,group]) =>
      `<select aria-label="${group.all}" data-filter="${key}">${Object.entries(group).map(([k,v])=>`<option value="${k}" ${filter[key]===k?'selected':''}>${v}</option>`).join('')}</select>`).join('')}</div>
    <div class="filters">${choices({all:'全部',wrong:'错题本',due:'到期复习',star:'收藏',notes:'有笔记',none:'未评',...statuses},filter.status,'filter')}</div>
    <div id="results">${listItems(filter.query)}</div></section>`;
}
let mask=false;
function patterns() {
  const t=templates.get(activeTpl);
  const items = PROBLEMS.filter(x=>x.tpl===t.id);
  return `<div class="patterns"><aside class="panel"><h3>16 组算法模板</h3>
    ${TEMPLATES.map(item=>{
      const group=PROBLEMS.filter(x=>x.tpl===item.id);
      return button('template',item.short+`<small>${group.filter(x=>data.marks[x.id]==='green').length}/${group.length}</small>`,item.id,item===t?'active':'quiet');
    }).join('')}</aside>
    <div class="panel sheet stack"><h1>${t.name}</h1><p>${escapeHTML(t.when)}</p>
    <div class="explain">${escapeHTML(t.mantra)}<p>${escapeHTML(TPL_DEMOS[t.id])}</p></div>
    <div class="row"><h3>核心骨架</h3>${button('mask',mask?'显示模板':'遮住背诵')}</div>
    ${codePanel(t.skeleton,'Java · 模板片段','',mask)}
    <h3>同类题 · ${items.length}</h3>${items.map(item=>`<div class="variant"><div class="row"><b>#${item.id} ${item.title}</b><div class="line">${button('quick','速练',item.id,'quiet')}${button('openWrite','手写',item.id,'soft')}</div></div><p>${escapeHTML(item.diff)}</p></div>`).join('')}</div></div>`;
}
function api() {
  const group = apiGroup==='api'?JAVA_API_GROUPS:ACM_TEMPLATES;
  return `<div class="stack reference"><div class="row"><div class="filters">${choices({api:'Java 常用 API',acm:'ACM 输入输出'},apiGroup,'group')}</div>${button('apiQuiz',apiQuiz?'返回速查':'填空自测','','primary')}</div>
    ${group.map(item=>`<section class="panel sheet stack"><h2>${item.title}</h2><p>${escapeHTML(item.tip||item.when)} ${escapeHTML(item.pitfall)}</p>
      ${codePanel(item.code,'Java',apiQuiz?item.id:'')}</section>`).join('')}</div>`;
}

function render(top=false) {
  pause();
  // Keep undo history, selection and scroll position when opening the comparison.
  const currentEditor = $('#editor');
  const keepEditor = currentEditor && tab==='write' && ['blind','acm'].includes(mode) && currentEditor.dataset.session === editorSession() && currentEditor.dataset.hints === String(data.hints) && editor.text() === draft();
  if (!keepEditor) { editor?.destroy(); editor=null; }
  snippets.clear();
  if (tab!=='write' || !['blind','acm'].includes(mode)) focusMode=false;
  document.body.classList.toggle('focus',focusMode);
  document.body.classList.toggle('simulating',!!mock);
  document.documentElement.style.setProperty('--font',data.font+'px');
  $('nav').innerHTML=Object.entries(tabs).map(([key,[img,name]]) => button('tab',icon(img)+name,key,tab===key?'active':'')).join('');
  if (!mock && ['quiz','write'].includes(tab)) remember('hot100_last',{tab,mode,id:p.id,scope});
  root.innerHTML=({quiz,write:workspace,list:library,templates:patterns,api})[tab]();
  const host = $('#editor');
  if (keepEditor && host) host.replaceWith(currentEditor);
  else if (host) {
    host.dataset.session = editorSession();
    host.dataset.hints = String(data.hints);
    editor=JavaEditor.mount(host,draft(),!mock && data.hints,edit);
  }
  for (const el of root.querySelectorAll('.filters .active, .patterns aside .active')) {
    const parent = el.parentElement;
    if (parent.scrollWidth > parent.clientWidth) {
      parent.scrollLeft += el.getBoundingClientRect().left - parent.getBoundingClientRect().left - (parent.clientWidth - el.offsetWidth)/2;
    }
    if (parent.scrollHeight > parent.clientHeight) parent.scrollTop = el.offsetTop - parent.clientHeight/2;
  }
  if (top) window.scrollTo(0,0);
  paintJudge();
  resume(); tick();
}

function shortcuts() {
  showDialog('快捷键',`<p>/ 搜题　 ·　 ? 快捷键　 ·　 Esc 关闭弹窗</p>
    <p>速练中按 A / B / C / D 选思路，空格翻卡或继续，→ 换题，V 展开代码。</p>
    <p>翻卡或手写后按 1 不会、2 不熟、3 掌握并继续。编辑时不触发这些快捷键。</p>
    <p>填空时 Enter 去下一空，⌘ / Ctrl + Enter 核对。编辑器内 Tab 缩进或接受提示，Shift + Tab 减少缩进。</p>`);
}
function settings() {
  showDialog('偏好与备份',`
    <div class="row"><label for="font">代码字号</label><select id="font">${[13,14,16,18].map(n=>`<option ${data.font===n?'selected':''}>${n}</option>`).join('')}</select></div>
    <div class="row">Java 补全（限时模拟关闭）${button('hints',data.hints?'已开启':'已关闭')}</div>
    <small>输入两个字母或英文句点触发提示，Tab 确认，Esc 关闭。试试 for、foreach、sout、psvm。建议来自常用词表和当前文档。</small>
    <div class="line">${button('backup','进度备份与导入')}${button('keys','快捷键')}${button('schedule','复习规则')}</div>
    <div class="row"><a href="/">← 回博客</a>${button('reset','清空进度','','red quiet')}</div>`);
}
function backup() {
  showDialog('备份与导入',`<p>进度只存在当前浏览器。备份含自评、收藏、笔记和手写草稿，不含正在进行的模拟。支持旧版红黄绿 JSON。</p>
    <textarea id="backup" rows="6" aria-label="备份 JSON" spellcheck="false"></textarea>
    <div class="line">${button('copyBackup','复制 JSON')}${button('saveBackup','下载备份')}<input id="backupFile" type="file" accept=".json,application/json" hidden>${button('chooseFile','读取文件')}${button('import','确认导入','','primary')}</div>`);
  $('#backup').value=JSON.stringify(data);
}
function download(text,file) {
  const url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));
  const a=document.createElement('a'); a.href=url; a.download=file; a.click();
  setTimeout(()=>URL.revokeObjectURL(url),10000);
}
function setup(kind) {
  showDialog('限时模拟',`<p>#${p.id} ${p.title}</p>
    <div class="filters">${choices({blind:'面试手写',acm:'ACM 笔试'},kind,'setup')}</div>
    <p>本轮使用独立草稿，关闭补全并隐藏解题提示。倒计时到零后可以继续写，结束时对照参考解自评。</p>
    <div class="row"><label for="minutes">时长</label><select id="minutes">${[10,15,20,30,45,60].map(n=>`<option value="${n}" ${n===(kind==='acm'?30:20)?'selected':''}>${n} 分钟</option>`).join('')}</select></div>
    ${button('start','开始计时',kind,'primary')}`);
}
function theme(dark) {
  document.documentElement.dataset.theme=dark?'dark':'light';
  $('[data-action="theme"]').innerHTML=icon(dark?'sun':'moon');
}
function changeTab(key) {
  if (mock) return;
  if (key==='quiz' && tab!=='quiz' && !pool(scope).includes(p)) scope='all';
  tab=key;
  render(true);
}
function handleClick(btn) {
  const {action, value:v}=btn.dataset;
  const i=Number(v);
  const box=btn.closest('.codebox');
  const a=box?.dataset.key ? attempt(box.dataset.key):null;
  const solutions=()=>blanks(snippets.get(Number(box.dataset.code)));
  switch(action) {
    case 'tab': return changeTab(v);
    case 'theme':
      theme(document.documentElement.dataset.theme!=='dark');
      try {localStorage.setItem('hot100_xiexiu_theme',document.documentElement.dataset.theme);} catch {}
      return;
    case 'close': return modal.close();
    case 'settings': return settings();
    case 'backup': return backup();
    case 'chooseFile': return $('#backupFile').click();
    case 'saveBackup': return download(JSON.stringify(data),'hot100-backup.json');
    case 'copyBackup': return copy($('#backup').value);
    case 'import': {
      let parsed;
      try { parsed=readBackup(JSON.parse($('#backup').value)); }
      catch {return toast('备份格式无效，原进度已保留');}
      if (!confirm(`备份中有 ${Object.keys(parsed.marks).length} 道自评。确定覆盖当前进度、笔记和草稿吗？`)) return;
      data=parsed; saveProgress(); modal.close(); resetCard(); attempts.clear(); toast('已导入'); break;
    }
    case 'reset':
      if (!confirm('确定清空全部自评、错题、笔记、收藏和草稿吗？')) return;
      data=readBackup({}); saveProgress(); modal.close(); attempts.clear(); resetCard(); scope='smart'; break;
    case 'keys': return shortcuts();
    case 'schedule': return showDialog('复习规则',`<p>不会，10 分钟后重练。不熟，1 天后重练。首次掌握，3 天后复习。到期后再次掌握，间隔依次延长至 7、14、30 天。</p>
      <p>速练选项与参考解不同会加入错题本，选中参考解可以消除这次错题记录。手写掌握度由你自评。</p><p>智能推荐会优先安排到期题和未评的精选题。精选和 T0 是站内练习顺序建议。</p>`);
    case 'search':
      showDialog('快速找题',searchInput('')+`<div id="quickResults">${listItems('',true)}</div>`);
      return $('dialog .search').focus();
    case 'jump': case 'quick': case 'openWrite': {
      const target = action==='quick'?'quiz':action==='openWrite'?'write':tab==='write'?'write':'quiz';
      modal.close();
      if (!pool(scope).includes(byId.get(i))) scope='all';
      return visit(byId.get(i), target,action==='openWrite'?'blind':mode);
    }
    case 'scope': {
      if (!pool(v).length) return toast(v==='wrong'?'还没有错题，选错或自评不熟的题会放在这里':'这个分组已经练完了');
      scope=v; return visit(recommend(scope,p.id),'quiz');
    }
    case 'pick': return flip(v);
    case 'reveal': return flip(null);
    case 'next': return next();
    case 'prev': case 'seq': return visit(PROBLEMS[(PROBLEMS.indexOf(p)+(action==='seq'?1:-1)+PROBLEMS.length)%PROBLEMS.length]);
    case 'rate':
      rate(p.id,v); toast('已标为'+statuses[v]+' · '+(v==='red'?'10 分钟':Math.round((data.schedule[p.id].due-Date.now())/day)+' 天')+'后复习');
      return next();
    case 'cycle': {
      const order=[undefined,'red','yellow','green'];
      rate(i,order[(order.indexOf(data.marks[i])+1)%4]); break;
    }
    case 'star':
      if (data.stars[p.id]) delete data.stars[p.id]; else data.stars[p.id]=true;
      saveProgress(); btn.outerHTML=savedButton(); return toast(data.stars[p.id]?'已收藏，可在题库查看':'已取消收藏');
    case 'toggle':
      if (tab==='quiz') card.show=!card.show; else answer=!answer;
      render();
      if (tab==='write' && answer) {
        if (matchMedia('(min-width:921px)').matches) window.scrollTo(0,0);
        else $('.solution').scrollIntoView({block:'start'});
      }
      return;
    case 'write': case 'mode': return visit(p,'write',v);
    case 'template': activeTpl=v; mask=false; return changeTab('templates');
    case 'mask': mask=!mask; break;
    case 'group': apiGroup=v; break;
    case 'apiQuiz': apiQuiz=!apiQuiz; break;
    case 'filter': filter.status=v; break;
    case 'resetFilter': filter={query:'',status:'all',tpl:'all',tier:'all'}; break;
    case 'check': a.checked=true; break;
    case 'clear': attempts.delete(box.dataset.key); break;
    case 'peek': a.seen.add(i); a.values[i]=solutions()[i]; break;
    case 'revealAll': a.values=solutions(); a.values.forEach((_,n)=>a.seen.add(n)); a.checked=true; break;
    case 'copy': return copy(plain(snippets.get(i)));
    case 'sample': return copy([ACM_SPECS[p.id].in,ACM_SPECS[p.id].out,...DRILLS[p.id]][i] + (i%2?'':'\n'));
    case 'judge': return submitJudge();
    case 'copyDraft': return draft()?copy(draft()):toast('还没有写代码');
    case 'download': return draft()?download(draft(),'Main.java'):toast('还没有写代码');
    case 'hints':
      data.hints=!data.hints; saveProgress(); editor?.setHints(data.hints);
      if (editor) $('#editor').dataset.hints=String(data.hints);
      if (modal.open) return settings();
      btn.textContent=data.hints?'补全开':'补全关'; return;
    case 'focus':
      focusMode=!focusMode; document.body.classList.toggle('focus',focusMode);
      btn.title=focusMode?'退出专注':'专注模式'; btn.setAttribute('aria-label',btn.title); window.scrollTo(0,0); return;
    case 'clearDraft': case 'starter':
      if (draft().trim() && !confirm('当前已有代码，确定覆盖本题草稿吗？')) return;
      return editor.replace(action==='clearDraft'?'':mode==='acm'?
        'import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        \n    }\n}':signature(p)+'\n    \n}');
    case 'setup': return setup(v);
    case 'start': {
      const minutes=Number($('#minutes').value);
      modal.close(); mock={mode:v,id:p.id,end:Date.now()+minutes*60000,minutes,code:''};
      remember('hot100_mock',mock); return visit(p,'write',v);
    }
    case 'finish':
      return showDialog('结束模拟',`<p>本轮用时 ${duration(Math.floor((Date.now()-mock.end)/1000)+mock.minutes*60)}。复盘时将展示参考解和面试追问。</p>
        <p>保存本轮代码会替换本题同模式的练习草稿。</p>${button('saveMock','保存代码并复盘','','primary')}${button('discardMock','丢弃本轮代码，返回练习')}`);
    case 'saveMock': case 'discardMock': {
      const code=mock.code; mock=null; remember('hot100_mock',null); modal.close(); focusMode=false;
      if (action==='saveMock') { edit(code); answer=true; }
      return render(true);
    }
  }
  render();
}
document.addEventListener('click',e => {
  const btn=e.target.closest('button[data-action]');
  if (btn && !btn.disabled) handleClick(btn);
  if (e.target === modal) {
    const r = modal.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) modal.close();
  }
});
document.addEventListener('input',e => {
  const el=e.target;
  if (el.id==='notes') {
    if (el.value) data.notes[p.id]=el.value; else delete data.notes[p.id];
    saveProgress();
  } else if (el.matches('.search')) {
    if (modal.open) $('#quickResults').innerHTML=listItems(el.value,true);
    else { filter.query=el.value; $('#results').innerHTML=listItems(el.value); }
  } else if (el.matches('[data-blank]')) {
    const box=el.closest('.codebox'), a=attempt(box.dataset.key);
    a.values[Number(el.dataset.blank)]=el.value;
    if (a.checked) {
      a.checked=false;
      box.querySelectorAll('.blank').forEach(x=>x.classList.remove('bad','good'));
      box.querySelector('.result').textContent='已修改，请重新核对。';
    }
  }
});
document.addEventListener('change',e=>{
  const el=e.target;
  if (el.id==='backupFile' && el.files[0]) {
    const field=$('#backup');
    el.files[0].text().then(text => {
      if (!field.isConnected) return;
      field.value = text;
      toast('文件已读取，请确认导入。');
    }).catch(()=>toast('文件读取失败'));
  }
  if (el.id==='font') { data.font=Number(el.value); saveProgress(); document.documentElement.style.setProperty('--font',data.font+'px'); }
  if (el.dataset.filter) {filter[el.dataset.filter]=el.value; render();}
});
document.addEventListener('keydown',e=>{
  if (e.defaultPrevented || e.isComposing || e.repeat) return;
  const el=e.target, k=e.key.toLowerCase();
  if (modal.open) {
    if (el.matches('.search') && k==='enter') $('#quickResults .name')?.click();
    if (['arrowup','arrowdown'].includes(k) && $('#quickResults')) {
      e.preventDefault();
      const rows = [...modal.querySelectorAll('.search,.name')];
      const nextIndex = rows.indexOf(el) + (k==='arrowup' ? -1 : 1);
      rows[Math.min(rows.length-1, Math.max(0,nextIndex))]?.focus();
    }
    return;
  }
  if (el.matches('[data-blank]') && k==='enter') {
    e.preventDefault();
    const box=el.closest('.codebox'), following=box.querySelector(`[data-blank="${Number(el.dataset.blank)+1}"]`);
    if (following && !e.metaKey && !e.ctrlKey) following.focus(); else box.querySelector('[data-action="check"]').click();
    return;
  }
  if (e.metaKey||e.ctrlKey||e.altKey||el.isContentEditable||el.closest('.cm-editor,input,textarea,select')||mock) return;
  if (k==='/'||k==='?') {
    e.preventDefault();
    if (k==='/') $('[data-action="search"]').click(); else shortcuts();
  }
  if (tab==='write'||(tab==='quiz'&&card.flipped)) {
    if (/^[123]$/.test(k)) document.querySelectorAll('.rating button')[Number(k)-1]?.click();
  }
  if (tab!=='quiz') return;
  if (k===' ' && !el.closest('button,a,summary')) {e.preventDefault(); card.flipped?next():flip(null);}
  if (k==='arrowright') next();
  if (k==='v' && card.flipped) $('[data-action="toggle"]').click();
  if (!card.flipped && /^[abcd]$/.test(k)) flip(card.options['abcd'.indexOf(k)].id);
});
modal.addEventListener('close',()=>{ if (!modal.open) { modal.replaceChildren(); resume(); } });
document.addEventListener('visibilitychange',()=>document.hidden?pause():resume());
$('[data-action="search"]').innerHTML=icon('search')+'<span>搜题</span><kbd>/</kbd>';
$('[data-action="settings"]').innerHTML=icon('settings');
theme((document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'))==='dark');
resetCard();
visit(p);
setInterval(tick,500);
// Refresh due counts even when a review becomes available while reading a card.
setInterval(() => {
  if (document.hidden || mock) return;
  const panel = $('.stats');
  if (panel && Number($('.review em').textContent) !== pool('due').length) panel.outerHTML = stats();
  if (tab === 'list' && filter.status === 'due') $('#results').innerHTML = listItems(filter.query);
}, 30000);
