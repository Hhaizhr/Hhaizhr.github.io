import {EditorState} from '@codemirror/state';
import {EditorView, lineNumbers, keymap, highlightActiveLine, placeholder} from '@codemirror/view';
import {history, historyKeymap, defaultKeymap, indentWithTab} from '@codemirror/commands';
import {bracketMatching, indentOnInput, indentUnit, syntaxHighlighting, syntaxTree} from '@codemirror/language';
import {java, javaLanguage} from '@codemirror/lang-java';
import {closeBrackets, closeBracketsKeymap, completionKeymap, autocompletion,
  completeAnyWord, snippetCompletion, acceptCompletion, closeCompletion} from '@codemirror/autocomplete';
import {classHighlighter, highlightTree} from '@lezer/highlight';

const words = (type, names) => names.split(' ').map(label => ({label, type}));
const base = [
  ...words('keyword', 'public private protected final static void int long boolean char double float byte short class return new if else while break continue switch case default true false null throw throws try catch import this implements extends'),
  ...words('class', 'String StringBuilder Integer Long Math Character Collections Comparator Arrays List ArrayList LinkedList Map HashMap LinkedHashMap TreeMap Set HashSet TreeSet Queue Deque ArrayDeque PriorityQueue Scanner BufferedReader InputStreamReader StringTokenizer System ListNode TreeNode'),
  snippetCompletion('for (int ${i} = 0; ${i} < ${n}; ${i}++) {\n\t${}\n}', {label:'for', detail:'下标循环'}),
  snippetCompletion('for (${int} ${x} : ${nums}) {\n\t${}\n}', {label:'foreach', detail:'增强 for'}),
  snippetCompletion('System.out.println(${});', {label:'sout', detail:'打印一行'}),
  snippetCompletion('public static void main(String[] args) {\n\t${}\n}', {label:'psvm', detail:'main 方法'})
];
const methods = words('method', 'get getOrDefault put putIfAbsent computeIfAbsent merge containsKey containsValue contains remove clear add addAll addLast addFirst size length isEmpty peek poll push pop offer offerLast offerFirst peekLast peekFirst pollLast pollFirst keySet values entrySet getKey getValue charAt substring toCharArray toString valueOf append deleteCharAt reverse split trim equals compare compareTo sort fill copyOf binarySearch asList max min abs sqrt parseInt hasNext hasNextInt nextInt nextLong nextLine next println print out in val left right');

function suggest(context) {
  if (/Comment|String|CharacterLiteral/.test(syntaxTree(context.state).resolveInner(context.pos, -1).name)) return null;
  const word = context.matchBefore(/[\w$]*/);
  if (!word) return null;
  const dot = context.state.sliceDoc(Math.max(0, word.from - 1), word.from) === '.';
  if (!dot && !context.explicit && word.text.length < 2) return null;
  const options = dot ? methods : base;
  const locals = completeAnyWord(context)?.options || [];
  return {from: word.from, options: options.concat(locals.filter(x => !options.some(o => o.label === x.label))), validFor: /^[\w$]*$/};
}

export function mount(parent, doc, enabled, onChange) {
  const view = new EditorView({parent, doc, extensions: [
    java(), lineNumbers(), history(), bracketMatching(), closeBrackets(), indentOnInput(),
    indentUnit.of('    '), EditorState.tabSize.of(4), highlightActiveLine(),
    EditorView.lineWrapping, syntaxHighlighting(classHighlighter), autocompletion({
      override: [context => enabled ? suggest(context) : null],
      defaultKeymap: false,
      activateOnTypingDelay: 110
    }),
    keymap.of([{key: 'Tab', run: acceptCompletion}, ...completionKeymap]),
    placeholder('在这里写 Java 代码…'),
    EditorView.contentAttributes.of({'aria-label':'Java 代码编辑器', spellcheck:'false', autocorrect:'off', autocapitalize:'off'}),
    keymap.of([...closeBracketsKeymap, ...defaultKeymap, ...historyKeymap, indentWithTab]),
    EditorView.updateListener.of(update => { if (update.docChanged) onChange(update.state.doc.toString()); })
  ]});
  return {
    text() { return view.state.doc.toString(); },
    goToLine(number) {
      const line = view.state.doc.line(Math.max(1, Math.min(number, view.state.doc.lines)));
      view.dispatch({selection:{anchor:line.from, head:line.to}, scrollIntoView:true});
      view.focus();
      parent.scrollIntoView({block:'nearest'});
    },
    setHints(on) {
      enabled = on;
      if (!on) closeCompletion(view);
      view.focus();
    },
    replace(text) {
      const indent = text.search(/ {4}\n/);
      const anchor = indent >= 0 ? indent + 4 : text.length;
      view.dispatch({changes:{from:0, to:view.state.doc.length, insert:text}, selection:{anchor}});
      view.focus();
    },
    destroy() { view.destroy(); }
  };
}

// Offsets refer to unmarked Java text. Callers can replace ranges with fill-in fields.
export function tokens(code) {
  const result = [];
  highlightTree(javaLanguage.parser.parse(code), classHighlighter, (from, to, cls) => result.push({from,to,cls}));
  return result;
}
