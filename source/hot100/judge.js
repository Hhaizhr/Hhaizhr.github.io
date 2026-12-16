// Browser-side judging rules. The local runner receives only the code and stdin.
const Hot100Judge = (() => {
  const labels = {
    ok: '通过', skipped: '未运行', wrong: '答案错误', compile: '编译错误', runtime: '运行错误',
    timeout: '运行超时', 'compile-timeout': '编译超时', output: '输出超限', runner: '判题器不可用'
  };
  const extra = {
    1: ['5 1\n7 -3 8 -4 5', '[3, 4]'],
    3: ['abba', '2'],
    11: ['5\n5 1 1 1 5', '20'],
    15: ['5\n-2 0 0 2 2', '[[-2, 0, 2]]'],
    20: ['{[()]}', 'true'],
    21: ['1 4\n2 3', '1 2 3 4'],
    33: ['5 3\n6 8 1 2 4', '-1'],
    42: ['6\n0 2 0 2 0 3', '4'],
    46: ['1\n-2', '[[-2]]'],
    53: ['4\n-9 -5 -7 -1', '-1'],
    56: ['4\n4 6\n1 2\n2 3\n9 10', '[[1, 3], [4, 6], [9, 10]]'],
    76: ['ABC\nZZ', ''],
    94: ['2 1 3', '[1, 2, 3]'],
    98: ['5 1 6 null null 3 7', 'false'],
    104: ['1 2 null 3 null 4', '4'],
    121: ['5\n9 7 4 3 1', '0'],
    128: ['5\n-2 3 2 -1 0', '3'],
    146: ['1\nput 1 3\nput 2 7\nget 1\nput 2 9\nget 2', '-1\n9'],
    206: ['1', '1'],
    200: ['3 3\n101\n010\n101', '5'],
    215: ['5 3\n4 2 4 9 1', '4'],
    239: ['5 3\n5 4 3 2 1', '[5, 4, 3]'],
    283: ['5\n1 0 -2 0 3', '[1, -2, 3, 0, 0]'],
    300: ['5\n5 4 3 2 1', '1'],
    322: ['2 7\n2 4', '-1'],
    560: ['4 -2\n-1 -1 -1 2', '2']
  };
  const unordered = new Set([15, 17, 22, 39, 46, 49, 51, 78, 131, 347]);
  const trimmed = s => s.replace(/\r\n/g, '\n').trimEnd();
  const list = s => {
    // Arrays.toString / List.toString notation, including unquoted words.
    const tokens = s.match(/\[|\]|,|[^\[\],]+/g) || [];
    let i = 0;
    function take() {
      if (tokens[i++] !== '[') throw new Error();
      const result = [];
      if (tokens[i]?.trim() !== ']') while (i < tokens.length) {
        const token = tokens[i].trim();
        if (token === '[') result.push(take());
        else {
          if (!token || token === ',' || token === ']') throw new Error();
          result.push(token);
          i++;
        }
        if (tokens[i]?.trim() !== ',') break;
        i++;
      }
      if (tokens[i++]?.trim() !== ']') throw new Error();
      return result;
    }
    try {
      const result = take();
      return i === tokens.length ? result : null;
    } catch { return null; }
  };
  function balancedBst(input, output) {
    const values = input.trim().split(/\s+/).map(Number).slice(1);
    const tokens = output.trim().split(/\s+/);
    // The problem's printTree skips null children. Reconstruct such a BST by
    // checking each next value against the bounds of the remaining BFS slots.
    const compact = !tokens.includes('null');
    const node = token => token == null || token === 'null' ? null :
      /^-?\d+$/.test(token) ? { value: Number(token), children: [] } : undefined;
    const root = node(tokens[0]), queue = [[root,-Infinity,Infinity]], seen = new Set();
    if (!root) return false;
    let index = 1;
    for (let i = 0; i < queue.length; i++) {
      const [current,min,max] = queue[i];
      if (seen.has(current.value)) return false;
      seen.add(current.value);
      for (let side = 0; side < 2; side++) {
        const low = side ? current.value : min, high = side ? max : current.value;
        let child = node(tokens[index]);
        if (child === undefined) return false;
        if (compact && child && (child.value <= low || child.value >= high)) child = null;
        else index++;
        current.children.push(child);
        if (child !== null) queue.push([child,low,high]);
      }
      if (queue.length > values.length) return false;
    }
    if (tokens.slice(index).some(token => token !== 'null')) return false;
    const sorted = [];
    function walk(current) {
      if (!current) return 0;
      const left = walk(current.children[0]);
      sorted.push(current.value);
      const right = walk(current.children[1]);
      return left < 0 || right < 0 || Math.abs(left-right) > 1 ? -1 : 1 + Math.max(left,right);
    }
    return walk(root) >= 0 && values.length === sorted.length &&
      values.every((value, i) => value === sorted[i]);
  }
  function equivalent(id, input, expected, actual) {
    const want = trimmed(expected), got = trimmed(actual);
    if (want === got) return true;
    if (id === 108) return balancedBst(input, got);
    if (id === 5) return got.length === want.length &&
      got === [...got].reverse().join('') && input.includes(got);
    if (id === 76) {
      const [s, t] = input.split('\n');
      if (got.length !== want.length || !s.includes(got)) return false;
      const counts = new Map();
      for (const c of got) counts.set(c, (counts.get(c) || 0) + 1);
      for (const c of t) counts.set(c, (counts.get(c) || 0) - 1);
      return [...counts.values()].every(n => n >= 0);
    }
    if ([4, 295].includes(id)) {
      const nums = s => s.split('\n').map(v => /^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[-+]?\d+)?$/i.test(v.trim()) ? Number(v) : NaN);
      const a = nums(want), b = nums(got);
      return a.length === b.length && a.every((n, i) => Number.isFinite(n) && n === b[i]);
    }
    // Treat spacing around list separators as formatting, not as part of the answer.
    if (want.startsWith('[') && id !== 394) {
      const a = list(want.replace(/\s*(\[|\]|,)\s*/g, '$1'));
      const b = list(got.trim().replace(/\s*(\[|\]|,)\s*/g, '$1'));
      if (!a || !b) return false;
      const canonical = arr => {
        if (id === 1) return JSON.stringify([...arr].sort());
        if (!unordered.has(id)) return JSON.stringify(arr);
        return JSON.stringify(arr.map(row => JSON.stringify(
          [15, 39, 49, 78].includes(id) && Array.isArray(row) ? [...row].sort() : row
        )).sort());
      };
      return canonical(a) === canonical(b);
    }
    return false;
  }
  function cases(id, spec, drill) {
    return [[spec.in, spec.out, '题目样例'], [drill[0], drill[1], '边界用例'],
      ...(extra[id] ? [[...extra[id], '补充用例']] : [])];
  }
  return { equivalent, cases, labels };
})();
if (typeof module !== 'undefined') module.exports = Hot100Judge;
