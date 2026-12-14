const ALT_TPLS = {
  // 链表两类与双指针互不干扰
  160: ['ll_ptr', 'two_ptr'], 141: ['ll_ptr', 'two_ptr'], 142: ['ll_ptr', 'two_ptr'], 234: ['ll_ptr', 'two_ptr'],
  206: ['ll_cycle'], 21: ['ll_cycle'], 2: ['ll_cycle'], 19: ['ll_cycle', 'two_ptr'],
  24: ['ll_cycle'], 25: ['ll_cycle'], 148: ['ll_cycle'], 23: ['ll_cycle', 'heap_design'],
  // 双指针与其他解法
  283: ['ll_cycle'], 11: ['ll_cycle', 'greedy'], 15: ['ll_cycle', 'hash'],
  42: ['ll_cycle', 'stack', 'dp_1d'], 75: ['ll_cycle'], 287: ['ll_cycle', 'hash'], 5: ['ll_cycle', 'dp_2d'],
  // 树/图/回溯/哈希交叉题
  138: ['ll_ptr'], 437: ['tree_dfs'], 560: ['sliding'],
  94: ['tree_bfs'], 98: ['tree_bfs'], 230: ['tree_dfs'], 102: ['tree_dfs', 'graph'], 199: ['tree_dfs', 'graph'],
  200: ['backtrack'], 994: ['tree_bfs'], 79: ['graph'],
  // 滑窗/二分/堆/贪心/DP交叉题
  239: ['stack', 'heap_design'], 347: ['heap_design'], 215: ['greedy'],
  74: ['array_mat'], 240: ['bsearch'], 53: ['greedy'], 152: ['greedy'],
  121: ['dp_1d'], 62: ['dp_1d'], 64: ['dp_1d'], 32: ['dp_1d']
};

const byId = new Map(PROBLEMS.map(p => [p.id, p]));
const templates = new Map(TEMPLATES.map(t => [t.id, t]));
const progressKey = 'hot100_practice_v2';
const statuses = {red: '不会', yellow: '不熟', green: '掌握'};
const scopes = {smart: '智能推荐', top: '精选 20', t0: 'T0 重点', wrong: '错题本', due: '到期复习', all: '全部'};
const modes = {fill:'核心填空', blind:'独立手写', acm:'ACM 笔试', io:'读写填空', full:'完整题解'};
const day = 86400000;

function validMap(m) {
  return !!m && typeof m === 'object' && !Array.isArray(m) && Object.keys(m).every(id => byId.has(+id) && String(+id) === id);
}

function readBackup(value) {
  const legacy = value?.version !== 2;
  const record = legacy ? {marks:value} : value;
  const data = {version:2, marks:{}, schedule:{}, mistakes:{}, notes:{}, stars:{}, drafts:{}, recent:[], hints:true, font:14};
  if (!validMap(record.marks) || !Object.values(record.marks).every(s => Object.hasOwn(statuses,s))) throw Error();
  data.marks = record.marks;
  if (legacy) return data;
  for (const [key, check] of Object.entries({
    mistakes:v => v === true, stars:v => v === true,
    notes:v => typeof v === 'string',
    drafts:v => !!v && typeof v === 'object' && !Array.isArray(v) && ['blind','acm'].every(k => v[k] == null || typeof v[k] === 'string'),
    schedule:v => v && Number.isFinite(v.due) && Number.isInteger(v.level) && v.level >= 0 && v.level <= 4
  })) {
    if (!validMap(record[key]) || !Object.values(record[key]).every(check)) throw Error();
    data[key] = record[key];
  }
  data.recent = Array.isArray(record.recent) ? record.recent.filter(id => byId.has(id)).slice(0,100) : [];
  data.hints = record.hints !== false;
  if ([13,14,16,18].includes(record.font)) data.font = record.font;
  return data;
}

function loadProgress() {
  try {
    return readBackup(JSON.parse(localStorage.getItem(progressKey) ?? localStorage.getItem('hot100_xiexiu_v1') ?? '{}'));
  } catch {
    document.querySelector('#warning').hidden = false;
    return readBackup({});
  }
}

function saveProgress() {
  try { localStorage.setItem(progressKey, JSON.stringify(data)); }
  catch { document.querySelector('#warning').hidden = false; }
}

function wrong(id) {
  return data.mistakes[id] || ['red','yellow'].includes(data.marks[id]);
}

function due(id) {
  const item = data.schedule[id];
  return data.mistakes[id] || (item ? item.due <= Date.now() : wrong(id));
}

function rate(id, mark) {
  if (!mark) {
    delete data.marks[id];
    delete data.schedule[id];
  } else {
    const old = data.schedule[id];
    const level = mark !== 'green' ? 0 : Math.min(4, old?.level ? old.level + Number(due(id)) : 1);
    const delay = mark === 'red' ? 600000 : [1, 3, 7, 14, 30][level] * day;
    data.marks[id] = mark;
    data.schedule[id] = {level, due:Date.now() + delay};
    delete data.mistakes[id];
  }
  saveProgress();
}

function pool(scope) {
  return PROBLEMS.filter(({id,tier}) => {
    if (scope === 'wrong') return wrong(id);
    if (scope === 'due') return due(id);
    if (scope === 'top') return TOP20_IDS.has(id);
    if (scope === 't0') return tier === 'T0';
    if (scope === 'smart') return due(id) || data.marks[id] !== 'green';
    return true;
  });
}

function recommend(scope, exclude) {
  const items = pool(scope);
  const candidates = items.length > 1 ? items.filter(p => p.id !== exclude) : items;
  function score({id,tier}) {
    const i = data.recent.indexOf(id);
    const priority = scope === 'smart' ? (due(id) ? 100 : !data.marks[id] ? 30 : 0)
      + (TOP20_IDS.has(id) ? 15 : tier === 'T0' ? 10 : tier === 'T1' ? 5 : 0) : 0;
    return priority + (i < 0 ? 0 : i < 5 ? -150 + i * 5 : -10 + i/10);
  }
  return candidates.sort((a,b) => score(b) - score(a))[0];
}

function optionsFor(p) {
  const shuffle = list => {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i],list[j]] = [list[j],list[i]];
    }
    return list;
  };
  const others = TEMPLATES.filter(t => t.id !== p.tpl && !ALT_TPLS[p.id]?.includes(t.id));
  return shuffle([templates.get(p.tpl), ...shuffle(others).slice(0,3)]);
}

function searchProblems(text) {
  const q = text.trim().toLowerCase();
  if (/^#?\d+$/.test(q)) return PROBLEMS.filter(p => p.id === Number(q.replace('#','')));
  return PROBLEMS.filter(p => {
    const hay = [p.title,p.brief,p.trigger,PROBLEM_DOCS[p.id].slug,templates.get(p.tpl).name,ACM_SPECS[p.id].fn,data.notes[p.id]].join(' ').toLowerCase();
    return q.split(/\s+/).every(k => hay.includes(k));
  });
}

const plain = code => code.replaceAll('§§','');
const signature = p => plain(p.code).split('\n').find(line => /^(public |class )/.test(line)) || '';
const blanks = code => code.split('§§').filter((_,i) => i % 2);
function normalized(code) {
  // Compare tokens, preserving quoted whitespace and distinguishing ++ from + +.
  return (code.trim().replace(/;$/, '').match(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[\w$]+|\+\+|--|==|!=|>=|<=|&&|\|\||->|::|[^\s]/g) || []).join(' ');
}
