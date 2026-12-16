// ==================== 16 大核心 Java 死模板 ====================
const TEMPLATES = [
  {
    id: 'hash',
    name: '哈希表与前缀和',
    short: '哈希 / 前缀和',
    when: '找补数、分组归类、O(1)查存在性、频次分桶、连续子数组/树路径和=k',
    mantra: '要找谁，就把历史存进 HashMap；看到「连续和=k」直接 preSum + Map.put(0,1)。',
    skeleton: `// 【套路A】边遍历边反查补数
Map<Integer, Integer> map = new HashMap<>();
for (int i = 0; i < nums.length; i++) {
    int need = target - nums[i];
    if (map.containsKey(need)) return new int[]{map.get(need), i};
    map.put(nums[i], i);
}

// 【套路B】前缀和 + HashMap（连续子数组和 = k）
Map<Integer, Integer> cnt = new HashMap<>();
cnt.put(0, 1); // 关键！空前缀和出现1次
int sum = 0, ans = 0;
for (int x : nums) {
    sum += x;
    ans += cnt.getOrDefault(sum - k, 0);
    cnt.merge(sum, 1, Integer::sum);
}`
  },
  {
    id: 'two_ptr',
    name: '对撞/快慢双指针 & 扩散',
    short: '双指针',
    when: '数组原地移动、盛水/接雨水、有序三数和、三路分区、回文中心扩散',
    mantra: '左右夹逼时先证明能排除哪一端，或快指针探路、慢指针写结果。',
    skeleton: `// 【套路A】左右对撞（三数和/盛水/接雨水）
int l = 0, r = nums.length - 1;
while (l < r) {
    if (condition) l++;
    else r--;
}

// 【套路B】快慢指针原地覆写（移动零）
int slow = 0;
for (int fast = 0; fast < nums.length; fast++) {
    if (nums[fast] != 0) swap(nums, slow++, fast);
}`
  },
  {
    id: 'sliding',
    name: '滑动窗口 (不定长/定长/单调队列)',
    short: '滑动窗口',
    when: '最长/最短连续子串、找字母异位词、固定窗口最值',
    mantra: '求最长无重复子串，先收缩到合法再更新。求最小覆盖子串，在窗口仍然合法时更新并收缩。',
    skeleton: `int[] cnt = new int[128];
int ans = 0;
for (int l = 0, r = 0; r < s.length(); r++) {
    char c = s.charAt(r);
    cnt[c]++;                 // 1. 右端进窗
    while (cnt[c] > 1) {
        cnt[s.charAt(l)]--;   // 2. 左端出窗
        l++;
    }
    ans = Math.max(ans, r - l + 1); // 3. 更新答案
}`
  },
  {
    id: 'array_mat',
    name: '区间/前后缀/原地哈希/矩阵模拟',
    short: '数组/矩阵',
    when: '合并区间、不能用除法的乘积、旋转/螺旋矩阵、Z字搜矩阵',
    mantra: '区间先按左端点排序；矩阵螺旋背四边界 u/d/l/r；顺时针90°=转置+左右翻。',
    skeleton: `// 【套路A】区间合并
Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));
List<int[]> res = new ArrayList<>();
for (int[] cur : intervals) {
    if (res.isEmpty() || res.get(res.size() - 1)[1] < cur[0]) res.add(cur);
    else res.get(res.size() - 1)[1] = Math.max(res.get(res.size() - 1)[1], cur[1]);
}

// 【套路B】螺旋矩阵四边界
int u = 0, d = m - 1, l = 0, r = n - 1;
while (true) {
    for (int j = l; j <= r; j++) res.add(mat[u][j]); if (++u > d) break;
    for (int i = u; i <= d; i++) res.add(mat[i][r]); if (--r < l) break;
    for (int j = r; j >= l; j--) res.add(mat[d][j]); if (--d < u) break;
    for (int i = d; i >= u; i--) res.add(mat[i][l]); if (++l > r) break;
}`
  },
  {
    id: 'll_ptr',
    name: '链表指针改造 (Dummy+反转+合并)',
    short: '链表操作',
    when: '反转/两两交换/K个翻转、合并有序链表、删倒数第N节点、排序链表',
    mantra: '头节点会变就必建 dummy；反转链表死背 4 行：存nxt → 改next → pre前移 → cur前移。',
    skeleton: `// 【套路A】反转链表死背4行
ListNode pre = null, cur = head;
while (cur != null) {
    ListNode nxt = cur.next; // 1. 存后继
    cur.next = pre;          // 2. 掉头
    pre = cur;               // 3. pre前移
    cur = nxt;               // 4. cur前移
}
return pre;

// 【套路B】Dummy 哨兵拼接
ListNode dummy = new ListNode(0), p = dummy;
while (l1 != null && l2 != null) { ... }
return dummy.next;`
  },
  {
    id: 'll_cycle',
    name: '链表快慢指针 (中点/判环/相交)',
    short: '链表快慢',
    when: '找中点、判环、找环入口、回文链表、相交链表',
    mantra: 'fast走两步slow走一步；有环相遇后把一指针放回head同速走，再遇即入口；相交就互相走对方路。',
    skeleton: `// 找中点 / 判环
ListNode slow = head, fast = head;
while (fast != null && fast.next != null) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow == fast) { // 有环：找入口
        ListNode p = head;
        while (p != slow) { p = p.next; slow = slow.next; }
        return p;
    }
}`
  },
  {
    id: 'tree_dfs',
    name: '二叉树递归（分治与后序）',
    short: '二叉树DFS',
    when: '深度、翻转、对称、直径、最大路径和、最近公共祖先、建树、验BST',
    mantra: '别试图人肉展开递归！只定好「函数返回值含义」，算完左右子树再在当前节点合并。',
    skeleton: `// 后序分治模板（深度 / 直径 / 最大路径和 / LCA）
int ans = 0;
int dfs(TreeNode root) {
    if (root == null) return 0;      // 1. 空节点出口
    int L = dfs(root.left);          // 2. 问左子树要答案
    int R = dfs(root.right);         // 3. 问右子树要答案
    ans = Math.max(ans, L + R);      // 4. 当前节点更新全局答案
    return Math.max(L, R) + 1;       // 5. 给父节点返回单边贡献
}`
  },
  {
    id: 'tree_bfs',
    name: '二叉树层序 BFS & BST中序',
    short: '树BFS/BST',
    when: '按层遍历、右视图、BST第K小元素',
    mantra: '层序遍历死记：先 int sz = q.size() 锁死当前层个数，再 for 循环弹 sz 次。',
    skeleton: `Queue<TreeNode> q = new ArrayDeque<>();
if (root != null) q.offer(root);
while (!q.isEmpty()) {
    int sz = q.size(); // 锁死本层节点数！
    List<Integer> level = new ArrayList<>();
    for (int i = 0; i < sz; i++) {
        TreeNode cur = q.poll();
        level.add(cur.val);
        if (cur.left != null) q.offer(cur.left);
        if (cur.right != null) q.offer(cur.right);
    }
    res.add(level);
}`
  },
  {
    id: 'graph',
    name: '网格DFS / 多源BFS / 拓扑排序',
    short: '图论三板斧',
    when: '岛屿连通块、最短扩散步数(烂橘子)、有向图判环/课程依赖',
    mantra: '岛屿走过就淹成0；多源BFS先把所有起点全塞队列；拓扑排序背「入度表+邻接表+队列剥洋葱」。',
    skeleton: `// 拓扑排序（课程表）
int[] indeg = new int[n];
List<List<Integer>> g = new ArrayList<>();
for (int i = 0; i < n; i++) g.add(new ArrayList<>());
for (int[] edge : prerequisites) {
    g.get(edge[1]).add(edge[0]);
    indeg[edge[0]]++;
}
Queue<Integer> q = new ArrayDeque<>();
for (int i = 0; i < n; i++) if (indeg[i] == 0) q.offer(i);
int seen = 0;
while (!q.isEmpty()) {
    int u = q.poll(); seen++;
    for (int v : g.get(u)) if (--indeg[v] == 0) q.offer(v);
}
return seen == n;`
  },
  {
    id: 'backtrack',
    name: '回溯与剪枝',
    short: '回溯DFS',
    when: '求所有排列/组合/子集/合法括号/分割回文/网格找词/N皇后',
    mantra: '选择、递归、撤销。收集时用 new ArrayList<>(path) 保存当前快照。',
    skeleton: `List<List<Integer>> res = new ArrayList<>();
List<Integer> path = new ArrayList<>();

void dfs(int[] nums, int start) {
    if (/* 达标 */) {
        res.add(new ArrayList<>(path)); // 必须拷贝！
        return;
    }
    for (int i = start; i < nums.length; i++) {
        path.add(nums[i]);              // 1. 做选择
        dfs(nums, i + 1);               // 2. 递归（可重复选就传 i）
        path.remove(path.size() - 1);   // 3. 撤销选择
    }
}`
  },
  {
    id: 'bsearch',
    name: '二分查找与边界定位',
    short: '二分查找',
    when: '有序数组查找、求首个/末个位置、旋转数组、要求 O(log n)',
    mantra: '先说明区间是否包含两端，再判断能排除哪一半。这里找首个大于等于 target 的位置。',
    skeleton: `// 万能 lowerBound：找第一个 >= target 的下标
int lowerBound(int[] nums, int target) {
    int l = 0, r = nums.length - 1;
    while (l <= r) {
        int mid = l + (r - l) / 2;
        if (nums[mid] >= target) r = mid - 1;
        else l = mid + 1;
    }
    return l; // 最终 l 就是第一个 >= target 的位置
}`
  },
  {
    id: 'stack',
    name: '括号栈 & 单调栈',
    short: '栈/单调栈',
    when: '括号匹配/解码、最小栈、下一个更大元素、柱状图最大矩形、最长有效括号',
    mantra: '找「左右最近更大/更小」秒用单调栈存下标：while(!stk.isEmpty() && 当前打破单调) 弹栈结算！',
    skeleton: `// 单调递减栈（找右边第一个更大的元素）
Deque<Integer> stk = new ArrayDeque<>();
int[] ans = new int[n];
for (int i = 0; i < n; i++) {
    while (!stk.isEmpty() && nums[i] > nums[stk.peek()]) {
        int idx = stk.pop();
        ans[idx] = i - idx; // 结算被弹出的元素
    }
    stk.push(i); // 存下标！
}`
  },
  {
    id: 'heap_design',
    name: '堆(PriorityQueue) & 数据结构设计',
    short: '堆/手写结构',
    when: '第 K 大、动态中位数、LRU缓存、Trie前缀树',
    mantra: '求第K大/前K大，用「大小为K的小顶堆」踢掉弱者！LRU必背 HashMap + 带哨兵双向链表。',
    skeleton: `// TopK 通用小顶堆模板（留住最大的 k 个）
PriorityQueue<Integer> pq = new PriorityQueue<>(); // 默认小顶堆
for (int x : nums) {
    pq.offer(x);
    if (pq.size() > k) pq.poll(); // 超过k就把最小的踢走
}
return pq.peek();`
  },
  {
    id: 'greedy',
    name: '贪心最远边界 & 数学/位技巧',
    short: '贪心/技巧',
    when: '股票一次买卖、跳跃游戏、划分字母区间、找唯一数/众数、下一个排列',
    mantra: '跳跃类统一维护「当前能跳到的最远下标 maxReach」；众数用抵消投票；单身狗用异或。',
    skeleton: `// 跳跃游戏系列通用：维护最远可达位置
int maxReach = 0;
for (int i = 0; i < nums.length; i++) {
    if (i > maxReach) return false;
    maxReach = Math.max(maxReach, i + nums[i]);
}
return true;`
  },
  {
    id: 'dp_1d',
    name: '一维线性 DP & 背包 DP',
    short: '一维/背包DP',
    when: '爬楼梯、打家劫舍、最大子数组和/积、LIS、零钱兑换、单词拆分、等和子集',
    mantra: '01背包容量倒序遍历，完全背包容量正序遍历；求最少硬币数时不可达状态初始化为超大值，dp[0]=0。',
    skeleton: `// 【套路A】完全背包求最小个数（零钱兑换 / 完全平方数）
int[] dp = new int[amount + 1];
Arrays.fill(dp, amount + 1);
dp[0] = 0;
for (int x : coins) {
    for (int j = x; j <= amount; j++) { // 完全背包：正序！
        dp[j] = Math.min(dp[j], dp[j - x] + 1);
    }
}

// 【套路B】01背包求能否凑出（分割等和子集）
boolean[] dp = new boolean[target + 1];
dp[0] = true;
for (int x : nums) {
    for (int j = target; j >= x; j--) { // 01背包：倒序！
        dp[j] = dp[j] || dp[j - x];
    }
}`
  },
  {
    id: 'dp_2d',
    name: '二维 DP (网格路径 & 双串对比)',
    short: '二维DP',
    when: '网格走法/最小路径、两字符串公共子序列/编辑距离',
    mantra: '双串DP一律开 dp[m+1][n+1]（留0行0列处理空串），字符相等取左上角，不等取左/上/左上最值。',
    skeleton: `// 最长公共子序列（编辑距离需要不同的初值和转移）
int m = s1.length(), n = s2.length();
int[][] dp = new int[m + 1][n + 1];
for (int i = 1; i <= m; i++) {
    for (int j = 1; j <= n; j++) {
        if (s1.charAt(i - 1) == s2.charAt(j - 1)) {
            dp[i][j] = dp[i - 1][j - 1] + 1; // 相等看左上
        } else {
            dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]); // 不等看左/上
        }
    }
}
return dp[m][n];`
  }
];

// ==================== HOT 100 全集 ====================
const PROBLEMS = [
  // ---------- 1. hash ----------
  {
    id: 1, title: '两数之和', tpl: 'hash', tier: 'T0',
    brief: '数组里找两个不同下标的数，相加等于 target，返回下标。',
    trigger: '找两数之和 / 找补数 → HashMap 反查',
    mantra: '边走边问 Map：你见过 target - x 吗？见过直接交卷，没见过就把自己存进去。',
    diff: '母题原版，零变化。',
    pitfall: '必须先查再 put，防止同一个元素被自己用两次。',
    talk: '时间 O(n) 空间 O(n)。先提一句暴力双重循环 O(n²)，再用哈希表降到 O(n)。',
    code: `public int[] twoSum(int[] nums, int target) {
    Map<Integer, Integer> map = new HashMap<>();
    for (int i = 0; i < nums.length; i++) {
        int need = §§target - nums[i]§§;
        if (§§map.containsKey(need)§§) {
            return new int[]{map.get(need), i};
        }
        §§map.put(nums[i], i)§§;
    }
    return new int[0];
}`
  },
  {
    id: 49, title: '字母异位词分组', tpl: 'hash', tier: 'T0',
    brief: '把字母组成完全相同、只是顺序不同的字符串分到同一组。',
    trigger: '异位词归类 → 排序后的字符串当 HashMap 的 Key',
    mantra: '异位词排完序长得一模一样！把排好序的串当桶名，原串全往桶里塞。',
    diff: 'Key 是 Arrays.sort 后的字符串，Value 是 List<String>。',
    pitfall: 'char[] 不能直接当 Map 的 Key（数组默认按引用判等），必须 new String(ca)！',
    talk: '时间 O(nk log k)（k为串长），空间 O(nk)。面试官追问优化可提用26字母频次串做 Key。',
    code: `public List<List<String>> groupAnagrams(String[] strs) {
    Map<String, List<String>> map = new LinkedHashMap<>();
    for (String s : strs) {
        char[] ca = s.toCharArray();
        §§Arrays.sort(ca)§§;
        String key = §§new String(ca)§§;
        §§map.computeIfAbsent(key, k -> new ArrayList<>()).add(s)§§;
    }
    return new ArrayList<>(map.values());
}`
  },
  {
    id: 128, title: '最长连续序列', tpl: 'hash', tier: 'T0',
    brief: '未排序数组中找数字连续的最长序列长度，要求 O(n)。',
    trigger: '不排序 + O(n) + 连续数字 → HashSet 只从起点数',
    mantra: '全塞 HashSet！只有当 x-1 不存在时（你是老大起点），才往后 x+1, x+2 数到底。',
    diff: '只从「没有前驱」的元素开始数，保证每个元素最多被访问 2 次。',
    pitfall: '外层必须遍历 set 而不是 nums，否则数组里有大量重复起点会超时！',
    talk: '时间 O(n) 空间 O(n)。关键点是向面试官解释为什么 while 套 for 依然是 O(n)。',
    code: `public int longestConsecutive(int[] nums) {
    Set<Integer> set = new HashSet<>();
    for (int x : nums) set.add(x);
    int ans = 0;
    for (int x : set) {
        if (§§set.contains(x - 1)§§) continue;
        int cur = x;
        while (§§set.contains(cur + 1)§§) cur++;
        ans = Math.max(ans, §§cur - x + 1§§);
    }
    return ans;
}`
  },
  {
    id: 560, title: '和为 K 的子数组', tpl: 'hash', tier: 'T0',
    brief: '统计数组中和为 k 的连续子数组个数（含负数）。',
    trigger: '连续子数组和=k（有负数不能滑窗）→ 前缀和 + HashMap',
    mantra: '有负数就别滑窗！维护当前前缀和 sum，查以前出现过几次 sum - k，开局先放 (0, 1)。',
    diff: '前缀和 Map 母题原版。',
    pitfall: '忘记 cnt.put(0, 1) 会漏掉从下标 0 开始的合法子数组；必须先累加 ans 再更新 map！',
    talk: '时间 O(n) 空间 O(n)。主动强调“数组有负数不具单调性，不能用滑动窗口”。',
    code: `public int subarraySum(int[] nums, int k) {
    Map<Integer, Integer> cnt = new HashMap<>();
    §§cnt.put(0, 1)§§;
    int sum = 0, ans = 0;
    for (int x : nums) {
        sum += x;
        ans += §§cnt.getOrDefault(sum - k, 0)§§;
        §§cnt.merge(sum, 1, Integer::sum)§§;
    }
    return ans;
}`
  },
  {
    id: 437, title: '路径总和 III', tpl: 'hash', tier: 'T2',
    brief: '二叉树中路径方向向下、节点值之和等于 targetSum 的路径条数（不必从根开始）。',
    trigger: '树上任意向下路径和=k → 560题搬到树上 + 回溯减1',
    mantra: '这就是 560 前缀和搬到二叉树！进节点前 +1，离开子树时把前缀和计数 -1 恢复现场。',
    diff: '比 560 多两处：sum 改用 long 防溢出，递归完左右子树后 cnt.merge(sum, -1, Integer::sum)。',
    pitfall: '节点值可达 10^9，sum 必须用 long，用 int 累加可能溢出！',
    talk: '时间 O(n) 空间 O(n)。保底可先说双层 DFS O(n²)，再说前缀和+回溯优化到 O(n)。',
    code: `int ans;
public int pathSum(TreeNode root, int targetSum) {
    ans = 0;
    Map<Long, Integer> cnt = new HashMap<>();
    cnt.put(0L, 1);
    dfs(root, 0L, targetSum, cnt);
    return ans;
}
void dfs(TreeNode node, long sum, int target, Map<Long, Integer> cnt) {
    if (node == null) return;
    sum += node.val;
    ans += §§cnt.getOrDefault(sum - target, 0)§§;
    cnt.merge(sum, 1, Integer::sum);
    dfs(node.left, sum, target, cnt);
    dfs(node.right, sum, target, cnt);
    §§cnt.merge(sum, -1, Integer::sum)§§;
}`
  },
  {
    id: 138, title: '随机链表的复制', tpl: 'hash', tier: 'T2',
    brief: '深拷贝一个每个节点额外带 random 指针的链表。',
    trigger: '带随机指针深拷贝 → HashMap 映射 旧节点->新节点',
    mantra: '邪修别背原地拆节点！HashMap 扫两遍：第一遍只造新节点，第二遍抄 next 和 random。',
    diff: 'Map 建立原节点到副本的映射，第二遍再设置 next 和 random。',
    pitfall: 'Java 的 map.get(null) 直接返回 null，不用额外判空，简洁无敌。',
    talk: '时间 O(n) 空间 O(n)。面试官若追问 O(1) 空间，口述“每个节点后插复制节点再拆分”即可。',
    code: `public Node copyRandomList(Node head) {
    if (head == null) return null;
    Map<Node, Node> map = new HashMap<>();
    for (Node cur = head; cur != null; cur = cur.next) {
        §§map.put(cur, new Node(cur.val))§§;
    }
    for (Node cur = head; cur != null; cur = cur.next) {
        §§map.get(cur).next = map.get(cur.next)§§;
        §§map.get(cur).random = map.get(cur.random)§§;
    }
    return map.get(head);
}`
  },

  // ---------- 2. two_ptr ----------
  {
    id: 283, title: '移动零', tpl: 'two_ptr', tier: 'T0',
    brief: '原地把所有 0 移到数组末尾，保持非零元素相对顺序不变。',
    trigger: '原地移动/保序过滤 → 快慢指针 swap',
    mantra: 'fast 负责找非零元素，找到就跟 slow 交换，slow 往前走一步，0 自然被挤到后面。',
    diff: '快慢指针模板原版。',
    pitfall: '一定要用 swap 而不是单向覆盖（或者覆盖完末尾补0），swap 一遍搞定最清爽。',
    talk: '时间 O(n) 空间 O(1)。',
    code: `public void moveZeroes(int[] nums) {
    int slow = 0;
    for (int fast = 0; fast < nums.length; fast++) {
        if (§§nums[fast] != 0§§) {
            int tmp = nums[slow];
            nums[slow] = nums[fast];
            nums[fast] = tmp;
            §§slow++§§;
        }
    }
}`
  },
  {
    id: 11, title: '盛最多水的容器', tpl: 'two_ptr', tier: 'T0',
    brief: '给定柱子高度数组，选两根柱子与 x 轴围成最大容积。',
    trigger: '两条线围最大面积 → 左右对撞，矮的那边往里移',
    mantra: '面积由短板决定！移动长板面积只会更小，所以永远把较矮的指针往中间挪。',
    diff: '左右对撞模板，每次结算后移动短板。',
    pitfall: '宽是 r - l，高是 min(h[l], h[r])，别写成 r - l + 1。',
    talk: '时间 O(n) 空间 O(1)。',
    code: `public int maxArea(int[] height) {
    int l = 0, r = height.length - 1, ans = 0;
    while (l < r) {
        int area = §§Math.min(height[l], height[r]) * (r - l)§§;
        ans = Math.max(ans, area);
        if (§§height[l] < height[r]§§) l++;
        else r--;
    }
    return ans;
}`
  },
  {
    id: 15, title: '三数之和', tpl: 'two_ptr', tier: 'T0',
    brief: '找出数组中所有和为 0 且不重复的三元组。',
    trigger: '三数之和 + 不重复 → 先排序 + 固定 i + 双指针 + 三处去重',
    mantra: '排序定老大 i，老二老三双指针夹逼；老大>0直接撤，找到答案后老二老三跳过重复值！',
    diff: '对撞双指针外包一层 for，重点在于 3 处去重。',
    pitfall: '去重必须写在找到答案之后（不能提前跳掉 [0,0,0]），且 i 去重是比 nums[i] == nums[i-1]。',
    talk: '时间 O(n²) 空间 O(log n)（排序栈）。',
    code: `public List<List<Integer>> threeSum(int[] nums) {
    Arrays.sort(nums);
    List<List<Integer>> res = new ArrayList<>();
    for (int i = 0; i < nums.length - 2; i++) {
        if (nums[i] > 0) break;
        if (§§i > 0 && nums[i] == nums[i - 1]§§) continue;
        int l = i + 1, r = nums.length - 1;
        while (l < r) {
            int sum = nums[i] + nums[l] + nums[r];
            if (sum == 0) {
                res.add(Arrays.asList(nums[i], nums[l], nums[r]));
                while (§§l < r && nums[l] == nums[l + 1]§§) l++;
                while (§§l < r && nums[r] == nums[r - 1]§§) r--;
                l++; r--;
            } else if (sum < 0) l++;
            else r--;
        }
    }
    return res;
}`
  },
  {
    id: 42, title: '接雨水', tpl: 'two_ptr', tier: 'T0',
    brief: '给定柱子高度数组，计算下雨后总共能接多少单位雨水。',
    trigger: '接雨水 → 双指针维护 lMax/rMax，哪边天花板矮结算哪边',
    mantra: '左扫最大 lMax，右扫最大 rMax；谁的天花板矮，谁脚下的水就彻底确定了，直接累加走人！',
    diff: '比单调栈代码短一半、空间 O(1)，面试装逼最稳写法。',
    pitfall: '先更新 lMax 和 rMax，再比较 lMax < rMax 来决定结算左边还是右边！',
    talk: '时间 O(n) 空间 O(1)。可顺嘴提一句前后缀数组 O(n) 空间，再用双指针压到 O(1)。',
    code: `public int trap(int[] height) {
    int l = 0, r = height.length - 1;
    int lMax = 0, rMax = 0, ans = 0;
    while (l < r) {
        lMax = §§Math.max(lMax, height[l])§§;
        rMax = §§Math.max(rMax, height[r])§§;
        if (§§lMax < rMax§§) {
            ans += lMax - height[l++];
        } else {
            ans += rMax - height[r--];
        }
    }
    return ans;
}`
  },
  {
    id: 75, title: '颜色分类', tpl: 'two_ptr', tier: 'T1',
    brief: '仅含 0, 1, 2 的数组原地一趟排序（荷兰国旗问题）。',
    trigger: '原地排 0/1/2 → 三指针 p0(扔左), p2(扔右), i(扫描)',
    mantra: '遇到 0 扔给 p0 一起走；遇到 2 扔给 p2 但 i 别动（换回来的还没看）；遇到 1 直接走。',
    diff: '快慢指针升级为三路分区（同快排三路划分）。',
    pitfall: 'swap(nums, i, p2--) 后绝对不能 i++，因为从右边换过来的数可能是 0 或 2！',
    talk: '时间 O(n) 空间 O(1) 一趟扫描。',
    code: `public void sortColors(int[] nums) {
    int p0 = 0, i = 0, p2 = nums.length - 1;
    while (§§i <= p2§§) {
        if (nums[i] == 0) {
            swap(nums, p0++, i++);
        } else if (nums[i] == 2) {
            §§swap(nums, i, p2--)§§;
        } else {
            i++;
        }
    }
}
void swap(int[] a, int i, int j) { int t = a[i]; a[i] = a[j]; a[j] = t; }`
  },
  {
    id: 287, title: '寻找重复数', tpl: 'two_ptr', tier: 'T2',
    brief: 'n+1 个数范围都在 [1, n]，仅有一个重复数，不改原数组 O(1) 空间找出它。',
    trigger: '数组范围 [1,n] + 不改数组 + O(1)空间 → 当链表看，套 142 环形链表II',
    mantra: '邪修神技：把下标看作节点、nums[i] 看作 next 指针！重复数就是环入口，直接抄 142 题！',
    diff: 'slow = nums[slow], fast = nums[nums[fast]]，和 142 一模一样。',
    pitfall: '第二阶段找入口时，其中一个指针必须归零到 0（头节点），不能归到 nums[0]。',
    talk: '时间 O(n) 空间 O(1)。保底提 HashSet O(n) 空间，再惊艳掏出快慢指针判环。',
    code: `public int findDuplicate(int[] nums) {
    int slow = nums[0], fast = §§nums[nums[0]]§§;
    while (slow != fast) {
        slow = nums[slow];
        fast = §§nums[nums[fast]]§§;
    }
    slow = §§0§§;
    while (slow != fast) {
        slow = nums[slow];
        fast = nums[fast];
    }
    return slow;
}`
  },
  {
    id: 5, title: '最长回文子串', tpl: 'two_ptr', tier: 'T0',
    brief: '找出字符串 s 中最长的回文子串。',
    trigger: '最长回文子串 → 中心扩散双指针（比 DP 短一半！）',
    mantra: '邪修别写二维 DP！枚举每个中心，分别按奇数(i,i)和偶数(i,i+1)往两边撑开就行。',
    diff: '从中心向外扩的双指针，空间 O(1) 比 DP 更优。',
    pitfall: 'while 退出时 l 和 r 各多扩了一步，所以实际起点是 l+1，长度是 r-l-1！',
    talk: '时间 O(n²) 空间 O(1)。',
    code: `int start, maxLen;
public String longestPalindrome(String s) {
    start = maxLen = 0;
    for (int i = 0; i < s.length(); i++) {
        expand(s, i, i);
        expand(s, §§i, i + 1§§);
    }
    return s.substring(start, start + maxLen);
}
void expand(String s, int l, int r) {
    while (l >= 0 && r < s.length() && §§s.charAt(l) == s.charAt(r)§§) {
        l--; r++;
    }
    if (§§r - l - 1 > maxLen§§) {
        maxLen = r - l - 1;
        start = l + 1;
    }
}`
  },

  // ---------- 3. sliding ----------
  {
    id: 3, title: '无重复字符的最长子串', tpl: 'sliding', tier: 'T0',
    brief: '求不含重复字符的最长连续子串的长度。',
    trigger: '最长无重复子串 → 滑动窗口 + int[128] 计数',
    mantra: '右指针进窗计数+1，只要刚进来的字符个数 > 1，左指针疯狂吐字符直到不重，更新最大长度。',
    diff: '滑动窗口绝对母题。',
    pitfall: '字符集含空格和符号，直接开 int[128] 比 HashMap 快且不易写错。',
    talk: '时间 O(n) 空间 O(1)（固定128数组）。',
    code: `public int lengthOfLongestSubstring(String s) {
    int[] cnt = new int[128];
    int ans = 0;
    for (int l = 0, r = 0; r < s.length(); r++) {
        char c = s.charAt(r);
        cnt[c]++;
        while (§§cnt[c] > 1§§) {
            cnt[s.charAt(l++)]--;
        }
        ans = Math.max(ans, §§r - l + 1§§);
    }
    return ans;
}`
  },
  {
    id: 438, title: '找到字符串中所有字母异位词', tpl: 'sliding', tier: 'T1',
    brief: '在 s 中找出所有是 p 的字母异位词的子串，返回起始下标列表。',
    trigger: '定长子串异位词 → 定长滑动窗口 + Arrays.equals(win, need)',
    mantra: '窗口大小焊死为 p.length()！右进一个左出一个，每次直接 Arrays.equals 比两个 26 数组。',
    diff: '定长滑窗：当 r >= m 时左端 s[r - m] 出窗，无需写 while。',
    pitfall: '先判 s.length() < p.length() 提前返回空列表；比较 26 长度数组是 O(26)=O(1)，大胆用！',
    talk: '固定 26 个字母，时间 O(|s| + |p|)，辅助空间 O(1)。',
    code: `public List<Integer> findAnagrams(String s, String p) {
    List<Integer> res = new ArrayList<>();
    int n = s.length(), m = p.length();
    if (n < m) return res;
    int[] need = new int[26], win = new int[26];
    for (int i = 0; i < p.length(); i++) need[p.charAt(i) - 'a']++;
    for (int r = 0; r < n; r++) {
        win[s.charAt(r) - 'a']++;
        if (§§r >= m§§) win[s.charAt(§§r - m§§) - 'a']--;
        if (§§Arrays.equals(win, need)§§) res.add(r - m + 1);
    }
    return res;
}`
  },
  {
    id: 76, title: '最小覆盖子串', tpl: 'sliding', tier: 'T2',
    brief: '在 s 中找涵盖 t 所有字符（含重复）的最短子串。',
    trigger: '涵盖 t 的最短子串 → 不定长滑窗 + missing 欠账计数器',
    mantra: '欠账法无敌好记：need[c]>0 表示还欠它，进窗减账，不欠时(missing==0)疯狂缩左边记最短！',
    diff: '用 missing 记录还差多少个字符没凑齐，比维护 valid 种类数少一半坑。',
    pitfall: '只有进窗前 need[c] > 0 才 missing--；只有出窗后 need[lc] > 0 才 missing++！',
    talk: '时间 O(|s| + |t|)，固定字符集下辅助空间 O(1)。',
    code: `public String minWindow(String s, String t) {
    int[] need = new int[128];
    for (int i = 0; i < t.length(); i++) need[t.charAt(i)]++;
    int missing = t.length(), bestL = 0, bestLen = Integer.MAX_VALUE;
    for (int l = 0, r = 0; r < s.length(); r++) {
        char c = s.charAt(r);
        if (§§need[c] > 0§§) missing--;
        need[c]--;
        while (§§missing == 0§§) {
            if (r - l + 1 < bestLen) { bestLen = r - l + 1; bestL = l; }
            char lc = s.charAt(l++);
            need[lc]++;
            if (§§need[lc] > 0§§) missing++;
        }
    }
    return bestLen == Integer.MAX_VALUE ? "" : s.substring(bestL, bestL + bestLen);
}`
  },
  {
    id: 239, title: '滑动窗口最大值', tpl: 'sliding', tier: 'T2',
    brief: '大小为 k 的窗口从左向右滑动，返回每个窗口内的最大值。',
    trigger: '滑动窗口最大值 → 单调递减双端队列 (Deque 存下标)',
    mantra: '新老大进场前先把队尾比自己弱的全部踢飞；队头过期的踢掉；队头永远是当前最强王者！',
    diff: 'Deque 维护严格单调递减的值对应的下标。',
    pitfall: '队列里必须存下标（为了判断队头是否滑出窗口 q.peekFirst() <= i - k），不能只存值！',
    talk: '时间 O(n) 空间 O(k)。保底可说大顶堆 O(n log n)，再写单调队列 O(n)。',
    code: `public int[] maxSlidingWindow(int[] nums, int k) {
    int n = nums.length;
    int[] res = new int[n - k + 1];
    Deque<Integer> q = new ArrayDeque<>();
    for (int i = 0; i < n; i++) {
        while (!q.isEmpty() && §§nums[q.peekLast()] <= nums[i]§§) q.pollLast();
        q.offerLast(i);
        if (§§q.peekFirst() <= i - k§§) q.pollFirst();
        if (i >= k - 1) res[i - k + 1] = §§nums[q.peekFirst()]§§;
    }
    return res;
}`
  },

  // ---------- 4. array_mat ----------
  {
    id: 56, title: '合并区间', tpl: 'array_mat', tier: 'T0',
    brief: '给定若干区间，合并所有重叠的区间。',
    trigger: '重叠区间合并 → 按左端点升序排序 + 比较尾和头',
    mantra: '按左端点排序！新区间头 > 上一个尾就另起炉灶，否则上一个尾取两个尾的 max。',
    diff: '区间合并母题原版。',
    pitfall: '最后 List<int[]> 转二维数组用 res.toArray(new int[res.size()][])。',
    talk: '时间 O(n log n) 空间 O(n)。',
    code: `public int[][] merge(int[][] intervals) {
    §§Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]))§§;
    List<int[]> res = new ArrayList<>();
    for (int[] cur : intervals) {
        if (res.isEmpty() || §§res.get(res.size() - 1)[1] < cur[0]§§) {
            res.add(cur);
        } else {
            int[] last = res.get(res.size() - 1);
            last[1] = §§Math.max(last[1], cur[1])§§;
        }
    }
    return res.toArray(new int[res.size()][]);
}`
  },
  {
    id: 189, title: '轮转数组', tpl: 'array_mat', tier: 'T1',
    brief: '把数组元素向右循环移动 k 个位置（原地 O(1) 空间）。',
    trigger: '数组右移 k 位原地实现 → 三次翻转大法',
    mantra: '先 k %= n！整体翻一次，前 k 个翻一次，后 n-k 个翻一次，完美归位！',
    diff: '背“全翻 → 翻前k → 翻后n-k”三连招。',
    pitfall: '必须先 k %= n，因为 k 可能大于数组长度 n！',
    talk: '时间 O(n) 空间 O(1)。',
    code: `public void rotate(int[] nums, int k) {
    int n = nums.length;
    §§k %= n§§;
    reverse(nums, 0, n - 1);
    reverse(nums, §§0, k - 1§§);
    reverse(nums, §§k, n - 1§§);
}
void reverse(int[] a, int l, int r) {
    while (l < r) { int t = a[l]; a[l++] = a[r]; a[r--] = t; }
}`
  },
  {
    id: 238, title: '除了自身以外数组的乘积', tpl: 'array_mat', tier: 'T1',
    brief: '返回每个位置除自己以外所有元素的乘积，不能用除法，要求 O(n)。',
    trigger: '不能用除法求其余乘积 → 左前缀积 × 右后缀积',
    mantra: '第一遍从左往右把左边乘积存进 res，第二遍从右往左用变量 R 累乘右边乘积直接乘进去！',
    diff: '直接拿输出数组 res 当左前缀积数组，达到额外空间 O(1)。',
    pitfall: 'res[0] 初始化为 1，R 初始化为 1，从右往左是先乘 res[i] 再更新 R *= nums[i]。',
    talk: '时间 O(n)，除返回数组外额外空间 O(1)。',
    code: `public int[] productExceptSelf(int[] nums) {
    int n = nums.length;
    int[] res = new int[n];
    res[0] = 1;
    for (int i = 1; i < n; i++) {
        res[i] = §§res[i - 1] * nums[i - 1]§§;
    }
    int R = 1;
    for (int i = n - 1; i >= 0; i--) {
        §§res[i] *= R§§;
        §§R *= nums[i]§§;
    }
    return res;
}`
  },
  {
    id: 41, title: '缺失的第一个正数', tpl: 'array_mat', tier: 'T2',
    brief: '未排序数组找没出现的最小正整数，要求 O(n) 时间、O(1) 空间。',
    trigger: '缺失最小正整数 + O(n)时间O(1)空间 → 原地哈希换座位',
    mantra: '把数字 x 换回它该坐的座位 x-1！换完从头巡检，谁座位上坐的不是 i+1 就缺谁！',
    diff: 'while 循环把范围 [1, n] 的数原地归位到 nums[x-1]。',
    pitfall: 'while 必须判 nums[nums[i] - 1] != nums[i]，否则遇到重复正数会死循环！',
    talk: '时间 O(n) 空间 O(1)。每次交换至少让一个数归位，总交换次数不超过 n。',
    code: `public int firstMissingPositive(int[] nums) {
    int n = nums.length;
    for (int i = 0; i < n; i++) {
        while (nums[i] > 0 && nums[i] <= n && §§nums[nums[i] - 1] != nums[i]§§) {
            int j = nums[i] - 1;
            int t = nums[i]; nums[i] = nums[j]; nums[j] = t;
        }
    }
    for (int i = 0; i < n; i++) {
        if (§§nums[i] != i + 1§§) return i + 1;
    }
    return §§n + 1§§;
}`
  },
  {
    id: 73, title: '矩阵置零', tpl: 'array_mat', tier: 'T2',
    brief: '矩阵里某元素为 0，则把它所在行和列全部原地置 0。',
    trigger: '矩阵原地置零 O(1)空间 → 借用首行首列做标记位',
    mantra: '先拿两个 boolean 记首行首列原本有没有 0，再把内部 0 投影到首行首列，最后按标记清零。',
    diff: '先处理内部 [1..m-1][1..n-1]，最后才清空第 0 行和第 0 列。',
    pitfall: '千万别一上来就改首行首列，那样会把原本的 0 信息冲掉！',
    talk: '时间 O(mn) 空间 O(1)。保底先写 O(m+n) 用两个 boolean[]，再提首行首列复用。',
    code: `public void setZeroes(int[][] mat) {
    int m = mat.length, n = mat[0].length;
    boolean r0 = false, c0 = false;
    for (int j = 0; j < n; j++) if (mat[0][j] == 0) r0 = true;
    for (int i = 0; i < m; i++) if (mat[i][0] == 0) c0 = true;
    for (int i = 1; i < m; i++)
        for (int j = 1; j < n; j++)
            if (mat[i][j] == 0) { §§mat[i][0] = 0; mat[0][j] = 0;§§ }
    for (int i = 1; i < m; i++)
        for (int j = 1; j < n; j++)
            if (§§mat[i][0] == 0 || mat[0][j] == 0§§) mat[i][j] = 0;
    if (r0) for (int j = 0; j < n; j++) mat[0][j] = 0;
    if (c0) for (int i = 0; i < m; i++) mat[i][0] = 0;
}`
  },
  {
    id: 54, title: '螺旋矩阵', tpl: 'array_mat', tier: 'T0',
    brief: '按顺时针螺旋顺序返回 m×n 矩阵中的所有元素。',
    trigger: '顺时针螺旋打印 → 四边界 u/d/l/r 走完一条边缩一条',
    mantra: '右→下→左→上四步走，每走完一条边立刻缩边界并判断越界就 break，永不重复打印！',
    diff: '四边界收缩母题原版。',
    pitfall: '每条边走完必须立刻 if (++u > d) break 等检查，否则单行/单列矩阵会重复扫！',
    talk: '时间 O(mn) 空间 O(1)。字节/腾讯极爱考的代码控制力题。',
    code: `public List<Integer> spiralOrder(int[][] mat) {
    List<Integer> res = new ArrayList<>();
    int u = 0, d = mat.length - 1, l = 0, r = mat[0].length - 1;
    while (true) {
        for (int j = l; j <= r; j++) res.add(mat[u][j]);
        if (§§++u > d§§) break;
        for (int i = u; i <= d; i++) res.add(mat[i][r]);
        if (§§--r < l§§) break;
        for (int j = r; j >= l; j--) res.add(mat[d][j]);
        if (§§--d < u§§) break;
        for (int i = d; i >= u; i--) res.add(mat[i][l]);
        if (§§++l > r§§) break;
    }
    return res;
}`
  },
  {
    id: 48, title: '旋转图像', tpl: 'array_mat', tier: 'T2',
    brief: '将 n×n 矩阵原地顺时针旋转 90 度。',
    trigger: '顺时针旋转 90° 原地 → 先主对角线转置 + 再每行左右翻转',
    mantra: '邪修死口诀：顺时针90° = 左上右下转置 + 左右镜像翻！别去推四个角坐标变换！',
    diff: '两步简单 swap 拼出旋转，0 推公式压力。',
    pitfall: '转置时内层 j 必须从 i + 1 开始，从 0 开始会翻两次等于没翻！',
    talk: '时间 O(n²) 空间 O(1)。',
    code: `public void rotate(int[][] mat) {
    int n = mat.length;
    for (int i = 0; i < n; i++) {
        for (int j = §§i + 1§§; j < n; j++) {
            int t = mat[i][j]; mat[i][j] = mat[j][i]; mat[j][i] = t;
        }
    }
    for (int i = 0; i < n; i++) {
        for (int l = 0, r = n - 1; l < r; l++, r--) {
            int t = mat[i][l]; §§mat[i][l] = mat[i][r]; mat[i][r] = t;§§
        }
    }
}`
  },
  {
    id: 240, title: '搜索二维矩阵 II', tpl: 'array_mat', tier: 'T2',
    brief: '每行升序、每列升序的矩阵中找 target（行尾不一定小于下行头）。',
    trigger: '行列各自递增搜数 → 右上角出发 Z 字走（像 BST！）',
    mantra: '站右上角往下看它就是一棵 BST：比 target 大就往左删一列，比 target 小就往下删一行！',
    diff: '右上角 (0, n-1) 每次淘汰一整行或一整列。',
    pitfall: '别跟 74 题搞混！74 题拉直整体有序用二分，240 题只能站右上角/左下角走 Z 字。',
    talk: '时间 O(m+n) 空间 O(1)。',
    code: `public boolean searchMatrix(int[][] mat, int target) {
    int r = 0, c = §§mat[0].length - 1§§;
    while (r < mat.length && c >= 0) {
        if (mat[r][c] == target) return true;
        if (§§mat[r][c] > target§§) c--;
        else r++;
    }
    return false;
}`
  },
  {
    id: 118, title: '杨辉三角', tpl: 'array_mat', tier: 'T1',
    brief: '生成杨辉三角的前 numRows 行。',
    trigger: '杨辉三角 → 每行头尾为1，中间 = 上行[j-1] + 上行[j]',
    mantra: '第 i 行有 i+1 个数，头尾塞 1，中间直接抄上一行肩上俩数相加。',
    diff: '基础模拟送分题。',
    pitfall: '注意 j == 0 || j == i 时填 1，防止越界。',
    talk: '时间 O(n²) 空间 O(1)（不计返回结果）。',
    code: `public List<List<Integer>> generate(int numRows) {
    List<List<Integer>> res = new ArrayList<>();
    for (int i = 0; i < numRows; i++) {
        List<Integer> row = new ArrayList<>();
        for (int j = 0; j <= i; j++) {
            if (§§j == 0 || j == i§§) row.add(1);
            else row.add(§§res.get(i - 1).get(j - 1) + res.get(i - 1).get(j)§§);
        }
        res.add(row);
    }
    return res;
}`
  },

  // ---------- 5. ll_ptr ----------
  {
    id: 206, title: '反转链表', tpl: 'll_ptr', tier: 'T0',
    brief: '反转单链表并返回新头节点。',
    trigger: '反转链表 → 死背 4 行（存nxt、掉头、pre移、cur移）',
    mantra: '口诀：存后继、指前驱、双双向前挪一步，最后返回 pre！',
    diff: '链表绝对母题，25/234 题的零部件。',
    pitfall: '最后 return 的是 pre，不是 cur（循环结束时 cur 已经是 null）。',
    talk: '时间 O(n) 空间 O(1)。',
    code: `public ListNode reverseList(ListNode head) {
    ListNode pre = null, cur = head;
    while (cur != null) {
        ListNode nxt = §§cur.next§§;
        §§cur.next = pre§§;
        pre = cur;
        cur = nxt;
    }
    return §§pre§§;
}`
  },
  {
    id: 21, title: '合并两个有序链表', tpl: 'll_ptr', tier: 'T0',
    brief: '把两个升序链表合并为一个新的升序链表。',
    trigger: '合并两个有序链表 → dummy 哨兵 + 谁小接谁 + 接尾巴',
    mantra: '建个 dummy 哑节点，谁小就挂 p.next 后面，出循环把剩下的非空那条整根接上！',
    diff: 'Dummy 拼接母题，148/23 题的零部件。',
    pitfall: '别忘了 p = p.next 推进尾指针，以及最后接剩余链表。',
    talk: '时间 O(m+n) 空间 O(1)。',
    code: `public ListNode mergeTwoLists(ListNode l1, ListNode l2) {
    ListNode dummy = new ListNode(0), p = dummy;
    while (l1 != null && l2 != null) {
        if (§§l1.val <= l2.val§§) { p.next = l1; l1 = l1.next; }
        else { p.next = l2; l2 = l2.next; }
        p = p.next;
    }
    §§p.next = l1 != null ? l1 : l2§§;
    return dummy.next;
}`
  },
  {
    id: 2, title: '两数相加', tpl: 'll_ptr', tier: 'T1',
    brief: '两个逆序存各位数字的链表相加，返回逆序结果链表。',
    trigger: '链表逐位相加 → dummy + carry 进位',
    mantra: 'while 条件写全 (l1!=null || l2!=null || carry!=0)，这样最高位多出的进位1自动处理掉！',
    diff: '三合一 while 条件省去循环后单独补进位节点。',
    pitfall: '条件漏写 || carry != 0 会把 99+1=100 的最高位 1 吞掉！',
    talk: '时间 O(max(m,n)) 空间 O(1)（不计返回结果）。',
    code: `public ListNode addTwoNumbers(ListNode l1, ListNode l2) {
    ListNode dummy = new ListNode(0), p = dummy;
    int carry = 0;
    while (§§l1 != null || l2 != null || carry != 0§§) {
        int sum = carry;
        if (l1 != null) { sum += l1.val; l1 = l1.next; }
        if (l2 != null) { sum += l2.val; l2 = l2.next; }
        p.next = new ListNode(§§sum % 10§§);
        carry = §§sum / 10§§;
        p = p.next;
    }
    return dummy.next;
}`
  },
  {
    id: 19, title: '删除链表的倒数第 N 个结点', tpl: 'll_ptr', tier: 'T0',
    brief: '一趟扫描删除链表倒数第 n 个节点并返回头节点。',
    trigger: '删倒数第 N 个 → dummy + fast 先走 n 步 + 同步走到末尾',
    mantra: '先挂 dummy 防删头节点！fast 先跑 n 步，然后俩人一起跑到 fast.next==null，slow 正好停在要删的前一个！',
    diff: 'Dummy + 间距为 n 的快慢指针。',
    pitfall: '不用 dummy 删头节点会空指针；同步走条件是 fast.next != null 这样 slow 才停在目标前驱。',
    talk: '时间 O(L) 空间 O(1) 一趟扫描。',
    code: `public ListNode removeNthFromEnd(ListNode head, int n) {
    ListNode dummy = new ListNode(0, head);
    ListNode slow = dummy, fast = dummy;
    for (int i = 0; i < n; i++) §§fast = fast.next§§;
    while (§§fast.next != null§§) {
        slow = slow.next;
        fast = fast.next;
    }
    §§slow.next = slow.next.next§§;
    return dummy.next;
}`
  },
  {
    id: 24, title: '两两交换链表中的节点', tpl: 'll_ptr', tier: 'T1',
    brief: '两两交换链表中相邻节点（不能只改值）。',
    trigger: '两两交换链表节点 → dummy + 每次操作 p 后面的 a 和 b',
    mantra: '画三个点 p→a→b：先连 p→b，再连 a→b.next，再连 b→a，最后 p 跳到 a！',
    diff: '3 根指针重定向 + p 移到交换后的第二个节点 a。',
    pitfall: '必须先改 a.next = b.next 再改 b.next = a，或者按顺序别断掉 b.next。',
    talk: '时间 O(n) 空间 O(1)。25 题 K 个一组翻转的简化版。',
    code: `public ListNode swapPairs(ListNode head) {
    ListNode dummy = new ListNode(0, head), p = dummy;
    while (p.next != null && p.next.next != null) {
        ListNode a = p.next, b = a.next;
        §§p.next = b§§;
        §§a.next = b.next§§;
        §§b.next = a§§;
        p = a;
    }
    return dummy.next;
}`
  },
  {
    id: 25, title: 'K 个一组翻转链表', tpl: 'll_ptr', tier: 'T0',
    brief: '每 k 个节点一组进行翻转，不足 k 个保持原样。',
    trigger: 'K 个一组翻转 → 切出一组 + 调 206 反转 + 重新缝合',
    mantra: '别搞原地头插法绕死自己！邪修切菜法：数 k 个找尾 end → 剪断 → 调 206 反转 → 缝回去！',
    diff: '直接复用 206 反转链表，逻辑拆得干干净净，面试零失误！',
    pitfall: '反转后原来的 start 变成了本组新尾巴，所以 start.next = nxt，且下一轮 pre = start！',
    talk: '时间 O(n) 空间 O(1)。',
    code: `public ListNode reverseKGroup(ListNode head, int k) {
    ListNode dummy = new ListNode(0, head), pre = dummy;
    while (true) {
        ListNode end = pre;
        for (int i = 0; i < k && end != null; i++) end = end.next;
        if (§§end == null§§) break;
        ListNode start = pre.next, nxt = end.next;
        §§end.next = null§§;
        pre.next = reverse(start);
        §§start.next = nxt§§;
        pre = start;
    }
    return dummy.next;
}
ListNode reverse(ListNode h) {
    ListNode p = null, c = h;
    while (c != null) { ListNode n = c.next; c.next = p; p = c; c = n; }
    return p;
}`
  },
  {
    id: 148, title: '排序链表', tpl: 'll_ptr', tier: 'T1',
    brief: '在 O(n log n) 时间内对链表升序排序。',
    trigger: '链表 O(n log n) 排序 → 快慢指针找中点断开 + 21 合并两个有序链表',
    mantra: '拼积木题！找中点剪两半 → 各自递归排好 → 直接调 21 题 mergeTwoLists！',
    diff: '组合技：找中点 + 21 合并。',
    pitfall: 'fast 必须从 head.next 开始（不是 head）！否则只有 2 个节点时 slow 停在尾节点导致无限递归！',
    talk: '时间 O(n log n) 空间 O(log n) 递归栈。面试官问 O(1) 空间再口述自底向上归并。',
    code: `public ListNode sortList(ListNode head) {
    if (head == null || head.next == null) return head;
    ListNode slow = head, fast = §§head.next§§;
    while (fast != null && fast.next != null) {
        slow = slow.next; fast = fast.next.next;
    }
    ListNode mid = §§slow.next§§;
    §§slow.next = null§§;
    return merge(sortList(head), sortList(mid));
}
ListNode merge(ListNode a, ListNode b) {
    ListNode d = new ListNode(0), p = d;
    while (a != null && b != null) {
        if (a.val <= b.val) { p.next = a; a = a.next; }
        else { p.next = b; b = b.next; }
        p = p.next;
    }
    p.next = a != null ? a : b;
    return d.next;
}`
  },
  {
    id: 23, title: '合并 K 个升序链表', tpl: 'll_ptr', tier: 'T1',
    brief: '把 k 个升序链表合并成一个升序链表。',
    trigger: '合并 K 个有序链表 → 小顶堆 PriorityQueue 每次弹最小头',
    mantra: '把 k 个头节点全丢小顶堆，每次弹最小的接在后面，顺手把它的 next 丢回堆里！',
    diff: 'Dummy + PriorityQueue<ListNode>，比写分治更短不易出错。',
    pitfall: '入堆前必须判 node != null！PriorityQueue 不允许塞 null 会直接 NPE。',
    talk: '时间 O(N log k) 空间 O(k)。可顺带提一句分治两两合并同样 O(N log k)。',
    code: `public ListNode mergeKLists(ListNode[] lists) {
    PriorityQueue<ListNode> pq = new PriorityQueue<>(§§(a, b) -> Integer.compare(a.val, b.val)§§);
    for (ListNode h : lists) if (h != null) pq.offer(h);
    ListNode dummy = new ListNode(0), p = dummy;
    while (!pq.isEmpty()) {
        ListNode cur = §§pq.poll()§§;
        p.next = cur; p = p.next;
        if (§§cur.next != null§§) pq.offer(cur.next);
    }
    return dummy.next;
}`
  },

  // ---------- 6. ll_cycle ----------
  {
    id: 160, title: '相交链表', tpl: 'll_cycle', tier: 'T0',
    brief: '找出两个单链表相交的起始节点，不相交返回 null。',
    trigger: '两链表交点 → 浪漫相遇：走完自己的路，再走对方的路',
    mantra: 'A 走到头跳去 B，B 走到头跳去 A！两人总路程都是 a+b，有交点必相遇，没交点同时变 null！',
    diff: '三元表达式 5 行搞定，无需算长度差。',
    pitfall: '必须写 a == null ? headB : a.next（判 a==null 而不是 a.next==null），否则不相交会死循环！',
    talk: '时间 O(m+n) 空间 O(1)。',
    code: `public ListNode getIntersectionNode(ListNode headA, ListNode headB) {
    ListNode a = headA, b = headB;
    while (§§a != b§§) {
        a = §§a == null ? headB : a.next§§;
        b = §§b == null ? headA : b.next§§;
    }
    return a;
}`
  },
  {
    id: 141, title: '环形链表', tpl: 'll_cycle', tier: 'T0',
    brief: '判断单链表中是否存在环。',
    trigger: '链表有没有环 → 快慢指针（操场套圈）',
    mantra: 'fast 走两步、slow 走一步，只要有环 fast 一定会在环里把 slow 套圈撞上！',
    diff: '快慢指针基础母题。',
    pitfall: '循环条件必须是 fast != null && fast.next != null，防空指针。',
    talk: '时间 O(n) 空间 O(1)。',
    code: `public boolean hasCycle(ListNode head) {
    ListNode slow = head, fast = head;
    while (§§fast != null && fast.next != null§§) {
        slow = slow.next;
        fast = §§fast.next.next§§;
        if (§§slow == fast§§) return true;
    }
    return false;
}`
  },
  {
    id: 142, title: '环形链表 II', tpl: 'll_cycle', tier: 'T0',
    brief: '如果链表有环，返回入环的第一个节点，否则返回 null。',
    trigger: '找链表环入口 → 相遇后一指针回 head，两人同速再相遇即入口',
    mantra: '背死结论别现场推数学：快慢相遇后，派个新指针从 head 出发和 slow 一人一步走，碰面就是入口！',
    diff: '在 141 基础上，相遇后多一个同步走循环。',
    pitfall: '新指针必须从 head 重新走，且此时两个指针都是每次走 1 步。',
    talk: '时间 O(n) 空间 O(1)。若被问原理：头到入口距离 a 等于相遇点再绕圈回入口的距离 c + k*圈长。',
    code: `public ListNode detectCycle(ListNode head) {
    ListNode slow = head, fast = head;
    while (fast != null && fast.next != null) {
        slow = slow.next;
        fast = fast.next.next;
        if (slow == fast) {
            ListNode p = §§head§§;
            while (§§p != slow§§) {
                p = p.next;
                slow = slow.next;
            }
            return p;
        }
    }
    return null;
}`
  },
  {
    id: 234, title: '回文链表', tpl: 'll_cycle', tier: 'T1',
    brief: '判断单链表是否是回文链表，要求 O(n) 时间 O(1) 空间。',
    trigger: '回文链表 O(1)空间 → 找中点 + 调 206 反转后半段 + 双头比对',
    mantra: '拼积木！快慢指针找中点 slow，从 slow 开始反转，然后从 head 和反转头同步比值！',
    diff: '快慢指针找中点 + 206 反转链表组合技。',
    pitfall: '比对循环条件以反转后的短半段 while (rev != null) 为准，奇偶长度都能通吃！',
    talk: '时间 O(n) 空间 O(1)。保底可先说存 ArrayList 双指针比对，再优化到原地反转后半段。',
    code: `public boolean isPalindrome(ListNode head) {
    ListNode slow = head, fast = head;
    while (fast != null && fast.next != null) {
        slow = slow.next; fast = fast.next.next;
    }
    ListNode rev = §§reverse(slow)§§;
    while (§§rev != null§§) {
        if (§§head.val != rev.val§§) return false;
        head = head.next; rev = rev.next;
    }
    return true;
}
ListNode reverse(ListNode h) {
    ListNode p = null, c = h;
    while (c != null) { ListNode n = c.next; c.next = p; p = c; c = n; }
    return p;
}`
  },

  // ---------- 7. tree_dfs ----------
  {
    id: 94, title: '二叉树的中序遍历', tpl: 'tree_dfs', tier: 'T0',
    brief: '返回二叉树的中序遍历（左-根-右）结果。',
    trigger: '二叉树中序遍历 → 递归 左-根-右（或栈模拟一路向左）',
    mantra: '递归 3 行：左、收、右；如果面试官逼写迭代：一路压左孩子到底，弹一个收一个再转右！',
    diff: '树遍历送分基础题。',
    pitfall: '若考迭代版，while 条件是 cur != null || !stk.isEmpty()。',
    talk: '时间 O(n) 空间 O(h)。先写递归秒杀，若追问迭代版立刻掏出栈一路压左。',
    code: `public List<Integer> inorderTraversal(TreeNode root) {
    List<Integer> res = new ArrayList<>();
    dfs(root, res);
    return res;
}
void dfs(TreeNode node, List<Integer> res) {
    if (node == null) return;
    §§dfs(node.left, res)§§;
    §§res.add(node.val)§§;
    §§dfs(node.right, res)§§;
}`
  },
  {
    id: 104, title: '二叉树的最大深度', tpl: 'tree_dfs', tier: 'T0',
    brief: '求二叉树从根节点到最远叶子节点的最长路径节点数。',
    trigger: '树最大深度 → 1 + max(左深度, 右深度)',
    mantra: '空树深度是 0，非空就是自己这 1 层加上左右子树更深的那一边！',
    diff: '后序分治最简母题，543/124 题的地基。',
    pitfall: '零坑点，注意空节点返回 0 即可。',
    talk: '时间 O(n) 空间 O(h)。',
    code: `public int maxDepth(TreeNode root) {
    if (root == null) return 0;
    return §§1 + Math.max(maxDepth(root.left), maxDepth(root.right))§§;
}`
  },
  {
    id: 226, title: '翻转二叉树', tpl: 'tree_dfs', tier: 'T0',
    brief: '左右镜像翻转整棵二叉树。',
    trigger: '翻转/镜像二叉树 → 交换左右指针 + 递归左右子树',
    mantra: '把当前节点的左孩子和右孩子互换，然后递归让左孩子、右孩子各自去换！',
    diff: '前序或后序交换左右引用即可。',
    pitfall: '直接写 root.left = invertTree(root.right) 会把原 root.left 覆盖掉！必须先用 tmp 存着！',
    talk: '时间 O(n) 空间 O(h)。经典热身题。',
    code: `public TreeNode invertTree(TreeNode root) {
    if (root == null) return null;
    TreeNode tmp = root.left;
    §§root.left = invertTree(root.right)§§;
    §§root.right = invertTree(tmp)§§;
    return root;
}`
  },
  {
    id: 101, title: '对称二叉树', tpl: 'tree_dfs', tier: 'T1',
    brief: '检查二叉树是否沿中心轴左右对称。',
    trigger: '轴对称二叉树 → 双节点递归：外侧对外侧，内侧对内侧',
    mantra: '写双参数 check(L, R)：值要相等，并且 L.left 对 R.right（外侧），L.right 对 R.left（内侧）！',
    diff: '双指针同步递归两棵子树。',
    pitfall: '必须先判都空返回 true，再判单空或值不等返回 false。',
    talk: '时间 O(n) 空间 O(h)。',
    code: `public boolean isSymmetric(TreeNode root) {
    return check(root.left, root.right);
}
boolean check(TreeNode l, TreeNode r) {
    if (l == null && r == null) return true;
    if (§§l == null || r == null || l.val != r.val§§) return false;
    return §§check(l.left, r.right) && check(l.right, r.left)§§;
}`
  },
  {
    id: 543, title: '二叉树的直径', tpl: 'tree_dfs', tier: 'T0',
    brief: '求二叉树任意两节点间最长路径的边数（路径可不过根）。',
    trigger: '树直径（任意两点最长路径）→ 在 104 求深度时顺手打擂台 ans = max(ans, L+R)',
    mantra: '在 104 求深度函数里只加 1 行全局打擂台：经过当前节点的最长拐弯路径 = 左深度 + 右深度！',
    diff: '比 104 最大深度只多 1 行 ans = Math.max(ans, L + R)。',
    pitfall: '直径算的是「边数」不是节点数，刚好等于 L + R（不用加 1）。',
    talk: '时间 O(n) 空间 O(h)。124 最大路径和的亲兄弟！',
    code: `int ans;
public int diameterOfBinaryTree(TreeNode root) {
    ans = 0;
    depth(root);
    return ans;
}
int depth(TreeNode node) {
    if (node == null) return 0;
    int L = depth(node.left), R = depth(node.right);
    §§ans = Math.max(ans, L + R)§§;
    return §§Math.max(L, R) + 1§§;
}`
  },
  {
    id: 124, title: '二叉树中的最大路径和', tpl: 'tree_dfs', tier: 'T0',
    brief: '求二叉树任意节点到任意节点路径的最大节点值之和（含负数）。',
    trigger: '树任意路径最大和 → 543 直径升级版：负子树贡献直接砍成 0！',
    mantra: '跟 543 一毛一样！只是节点有负数：左右子树给的贡献如果 < 0 就扔掉取 0，再加自己打擂台！',
    diff: '比 543 仅多两处：ans 初始化 Integer.MIN_VALUE，左右收益套 Math.max(0, dfs(...))。',
    pitfall: 'ans 千万不能初始化为 0！万一全树都是负数（如 [-3]）就错成 0 了！',
    talk: '时间 O(n) 空间 O(h)。',
    code: `int ans;
public int maxPathSum(TreeNode root) {
    ans = Integer.MIN_VALUE;
    gain(root);
    return ans;
}
int gain(TreeNode node) {
    if (node == null) return 0;
    int L = §§Math.max(0, gain(node.left))§§;
    int R = §§Math.max(0, gain(node.right))§§;
    ans = Math.max(ans, §§node.val + L + R§§);
    return §§node.val + Math.max(L, R)§§;
}`
  },
  {
    id: 236, title: '二叉树的最近公共祖先', tpl: 'tree_dfs', tier: 'T0',
    brief: '找二叉树中两个指定节点 p 和 q 的最近公共祖先 (LCA)。',
    trigger: '最近公共祖先 → 后序遍历：撞到 p/q 就返回，左右都非空我就是爹',
    mantra: '撞到 null、p、q 直接原路返回！左右两边都汇报非空说明 p/q 分居两边，当前节点就是答案！',
    diff: '后序模板，返回值代表「子树里有没有找到 p 或 q（或已找到的 LCA）」。',
    pitfall: '如果 p 本身就是 q 的祖先，撞到 p 直接返回也能正确向上传递，无需特判！',
    talk: '时间 O(n) 空间 O(h)。',
    code: `public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
    if (§§root == null || root == p || root == q§§) return root;
    TreeNode L = lowestCommonAncestor(root.left, p, q);
    TreeNode R = lowestCommonAncestor(root.right, p, q);
    if (§§L != null && R != null§§) return root;
    return §§L != null ? L : R§§;
}`
  },
  {
    id: 114, title: '二叉树展开为链表', tpl: 'tree_dfs', tier: 'T2',
    brief: '把二叉树原地按前序顺序拉成一条只用 right 指针串起来的链表。',
    trigger: '树按前序展平为右链表 → 邪修反前序 (右→左→根) + prev 头插',
    mantra: '邪修 6 行神技：正常前序是 根左右，倒过来按「右→左→根」遍历，每个节点 right 指向 prev，left 置空！',
    diff: '反前序从尾巴往前串，不用操心修改 right 会弄丢原右子树！',
    pitfall: '顺序一定是先 dfs(right) 再 dfs(left)，绝对不能反！',
    talk: '时间 O(n) 空间 O(h)。如果面试官要 O(1) 空间再口述 Morris 找左子树最右节点接右子树。',
    code: `TreeNode prev;
public void flatten(TreeNode root) {
    prev = null;
    visit(root);
}
void visit(TreeNode root) {
    if (root == null) return;
    §§visit(root.right)§§;
    §§visit(root.left)§§;
    root.right = §§prev§§;
    root.left = null;
    prev = root;
}`
  },
  {
    id: 105, title: '从前序与中序遍历序列构造二叉树', tpl: 'tree_dfs', tier: 'T1',
    brief: '给前序数组和中序数组（无重复值），还原出原始二叉树。',
    trigger: '前序+中序建树 → Map 存中序下标 + 算左子树长度 leftSize',
    mantra: '前序第一个是根！去中序 Map 里一查下标 k，算出左子树人数 leftSize = k - inL，按人数一刀切左右！',
    diff: '用 HashMap 把中序找根降到 O(1)，只传 preL, preR, inL 三个下标极简！',
    pitfall: '右子树的前序起点是 preL + leftSize + 1，中序起点是 k + 1，千万别算差 1。',
    talk: '时间 O(n) 空间 O(n)。',
    code: `Map<Integer, Integer> inMap = new HashMap<>();
public TreeNode buildTree(int[] pre, int[] in) {
    inMap.clear();
    for (int i = 0; i < in.length; i++) inMap.put(in[i], i);
    return build(pre, 0, pre.length - 1, 0);
}
TreeNode build(int[] pre, int preL, int preR, int inL) {
    if (preL > preR) return null;
    int rootVal = pre[preL];
    int k = §§inMap.get(rootVal)§§;
    int leftSize = §§k - inL§§;
    TreeNode root = new TreeNode(rootVal);
    root.left = build(pre, preL + 1, §§preL + leftSize§§, inL);
    root.right = build(pre, §§preL + leftSize + 1§§, preR, k + 1);
    return root;
}`
  },
  {
    id: 108, title: '将有序数组转换为二叉搜索树', tpl: 'tree_dfs', tier: 'T1',
    brief: '把升序数组转成一棵高度平衡的二叉搜索树 (BST)。',
    trigger: '有序数组建平衡 BST → 永远选正中间元素当根，递归建左右',
    mantra: '像二分一样永远拎正中间 mid 当根，左边递归建左树，右边递归建右树，天然平衡！',
    diff: '分治二分建树，10 行送分题。',
    pitfall: '出口是 if (l > r) return null。',
    talk: '时间 O(n) 空间 O(log n)。',
    code: `public TreeNode sortedArrayToBST(int[] nums) {
    return build(nums, 0, nums.length - 1);
}
TreeNode build(int[] nums, int l, int r) {
    if (§§l > r§§) return null;
    int mid = l + (r - l) / 2;
    TreeNode root = new TreeNode(nums[mid]);
    root.left = §§build(nums, l, mid - 1)§§;
    root.right = §§build(nums, mid + 1, r)§§;
    return root;
}`
  },
  {
    id: 98, title: '验证二叉搜索树', tpl: 'tree_dfs', tier: 'T0',
    brief: '判断给定二叉树是否是合法的二叉搜索树（左全小、右全大）。',
    trigger: '验证 BST → 递归往下传开区间 (lo, hi) 上下界',
    mantra: '只比父子节点会翻车！必须往下传合法范围 (lo, hi)：往左走收紧上界为 val，往右走收紧下界为 val！',
    diff: '前序传边界，用 long 扛住 Integer.MIN_VALUE/MAX_VALUE 极限用例。',
    pitfall: 'BST 要求严格大于/小于，所以 <= lo || >= hi 就判 false，且上下界必须用 Long！',
    talk: '时间 O(n) 空间 O(h)。也可以说中序遍历严格递增，但上下界写法最短最稳。',
    code: `public boolean isValidBST(TreeNode root) {
    return check(root, Long.MIN_VALUE, Long.MAX_VALUE);
}
boolean check(TreeNode node, long lo, long hi) {
    if (node == null) return true;
    if (§§node.val <= lo || node.val >= hi§§) return false;
    return §§check(node.left, lo, node.val) && check(node.right, node.val, hi)§§;
}`
  },

  // ---------- 8. tree_bfs ----------
  {
    id: 102, title: '二叉树的层序遍历', tpl: 'tree_bfs', tier: 'T0',
    brief: '逐层从左到右返回二叉树所有节点值。',
    trigger: '按层遍历树 → Queue + 锁死本层人数 sz = q.size()',
    mantra: '队列塞根，每轮开始先记死 sz = q.size()，for 弹 sz 个顺便把它们娃塞进队列！',
    diff: 'BFS 绝对母题，199/994 的地基。',
    pitfall: '必须先判 root != null 才能 offer；循环里千万别直接写 i < q.size()（队列在动态变长）！',
    talk: '时间 O(n) 空间 O(n)。',
    code: `public List<List<Integer>> levelOrder(TreeNode root) {
    List<List<Integer>> res = new ArrayList<>();
    if (root == null) return res;
    Queue<TreeNode> q = new ArrayDeque<>();
    q.offer(root);
    while (!q.isEmpty()) {
        int sz = §§q.size()§§;
        List<Integer> level = new ArrayList<>();
        for (int i = 0; i < sz; i++) {
            TreeNode cur = q.poll();
            level.add(cur.val);
            if (§§cur.left != null§§) q.offer(cur.left);
            if (§§cur.right != null§§) q.offer(cur.right);
        }
        res.add(level);
    }
    return res;
}`
  },
  {
    id: 199, title: '二叉树的右视图', tpl: 'tree_bfs', tier: 'T0',
    brief: '站在二叉树右侧往左看，返回从上到下能看到的节点值。',
    trigger: '树右视图 → 抄 102 层序遍历，只收每层最后一个 (i == sz - 1)',
    mantra: '直接照抄 102 层序遍历！每层走到最后一个节点 (i == sz - 1) 时加进结果就行！',
    diff: '比 102 还少一个 level 列表，只加一句 if (i == sz - 1)。',
    pitfall: '不要天真地只一直走 root.right，左子树比右子树深时右边也能看到左子树！',
    talk: '时间 O(n) 空间 O(n)。',
    code: `public List<Integer> rightSideView(TreeNode root) {
    List<Integer> res = new ArrayList<>();
    if (root == null) return res;
    Queue<TreeNode> q = new ArrayDeque<>();
    q.offer(root);
    while (!q.isEmpty()) {
        int sz = q.size();
        for (int i = 0; i < sz; i++) {
            TreeNode cur = q.poll();
            if (§§i == sz - 1§§) res.add(cur.val);
            if (cur.left != null) q.offer(cur.left);
            if (cur.right != null) q.offer(cur.right);
        }
    }
    return res;
}`
  },
  {
    id: 230, title: '二叉搜索树中第 K 小的元素', tpl: 'tree_bfs', tier: 'T1',
    brief: '找出二叉搜索树中第 k 小（从 1 开始计数）的节点值。',
    trigger: 'BST 第 K 小 → BST 中序遍历就是升序！数到第 k 个直接收工',
    mantra: 'BST 的中序遍历天生是从小到大排好序的！中序每访问一个节点 k--，减到 0 立刻记录答案！',
    diff: '在 94 中序遍历里加一个倒计时计数器 k。',
    pitfall: 'k <= 0 后可以提前 return 剪枝，别再浪费遍历后面的节点。',
    talk: '时间 O(h + k) 空间 O(h)。',
    code: `int ans = 0, k;
public int kthSmallest(TreeNode root, int k) {
    this.k = k;
    inorder(root);
    return ans;
}
void inorder(TreeNode node) {
    if (node == null || k <= 0) return;
    inorder(node.left);
    if (§§--k == 0§§) { §§ans = node.val§§; return; }
    inorder(node.right);
}`
  },

  // ---------- 9. graph ----------
  {
    id: 200, title: '岛屿数量', tpl: 'graph', tier: 'T0',
    brief: '0/1 二维网格中统计上下左右相连的 1 组成的岛屿个数。',
    trigger: '网格连通块数量 → 遇到 1 计数+1，然后 DFS 把整座岛淹成 0',
    mantra: '全图扫描，每撞到一块陆地 1 就 ans++，然后发动洪水 DFS 把跟它连着的陆地全淹成 0！',
    diff: '网格 DFS 绝对母题，无需额外 visited 数组，直接原地改 \'0\'！',
    pitfall: '注意 grid 是 char[][]，比较的是字符 \'1\' 和 \'0\' 不是整数 1 和 0！',
    talk: '时间 O(mn) 空间 O(mn) 递归栈。',
    code: `public int numIslands(char[][] grid) {
    int ans = 0;
    for (int i = 0; i < grid.length; i++) {
        for (int j = 0; j < grid[0].length; j++) {
            if (grid[i][j] == '1') {
                ans++;
                dfs(grid, i, j);
            }
        }
    }
    return ans;
}
void dfs(char[][] g, int r, int c) {
    if (r < 0 || r >= g.length || c < 0 || c >= g[0].length || §§g[r][c] != '1'§§) return;
    §§g[r][c] = '0'§§;
    dfs(g, r + 1, c); dfs(g, r - 1, c); dfs(g, r, c + 1); dfs(g, r, c - 1);
}`
  },
  {
    id: 994, title: '腐烂的橘子', tpl: 'graph', tier: 'T1',
    brief: '烂橘子(2)每分钟感染上下左右好橘子(1)，求全变烂的最少分钟数（无法全烂返回-1）。',
    trigger: '多起点同时扩散求最短时间 → 多源 BFS（开局把所有 2 全塞队列）',
    mantra: '先把所有 2 一起扔进队列并数清好橘子 fresh！只要队列非空且 fresh>0 就按层扩散 mins++！',
    diff: '102 层序遍历搬到二维网格 + 多起点同时出发。',
    pitfall: 'while 条件必须加 && fresh > 0！否则最后一层烂橘子全弹空还会白白多加 1 分钟！',
    talk: '时间 O(mn) 空间 O(mn)。',
    code: `public int orangesRotting(int[][] g) {
    int m = g.length, n = g[0].length, fresh = 0, mins = 0;
    Queue<int[]> q = new ArrayDeque<>();
    for (int i = 0; i < m; i++)
        for (int j = 0; j < n; j++)
            if (g[i][j] == 2) q.offer(new int[]{i, j});
            else if (g[i][j] == 1) fresh++;
    int[][] dirs = {{1,0},{-1,0},{0,1},{0,-1}};
    while (§§!q.isEmpty() && fresh > 0§§) {
        mins++;
        for (int sz = q.size(); sz > 0; sz--) {
            int[] cur = q.poll();
            for (int[] d : dirs) {
                int nr = cur[0] + d[0], nc = cur[1] + d[1];
                if (nr >= 0 && nr < m && nc >= 0 && nc < n && §§g[nr][nc] == 1§§) {
                    §§g[nr][nc] = 2; fresh--;§§
                    q.offer(new int[]{nr, nc});
                }
            }
        }
    }
    return fresh == 0 ? mins : -1;
}`
  },
  {
    id: 207, title: '课程表', tpl: 'graph', tier: 'T0',
    brief: 'n 门课有先修依赖 [a, b]（先学 b 再学 a），判断能否修完所有课（即有向图无环）。',
    trigger: '先修依赖 / 有向图判环 → 拓扑排序（入度表 + 邻接表 + 队列）',
    mantra: '背三步：建图算入度 → 把入度=0的课全塞队列 → 弹一门把后续课入度减1，归0再入队，看总弹出数==n！',
    diff: '拓扑排序标准死模板。',
    pitfall: '边方向别搞反：[a, b] 是 b -> a，所以 g.get(b).add(a)，indeg[a]++！',
    talk: '时间 O(V+E) 空间 O(V+E)。',
    code: `public boolean canFinish(int n, int[][] pre) {
    int[] indeg = new int[n];
    List<List<Integer>> g = new ArrayList<>();
    for (int i = 0; i < n; i++) g.add(new ArrayList<>());
    for (int[] p : pre) {
        §§g.get(p[1]).add(p[0])§§;
        §§indeg[p[0]]++§§;
    }
    Queue<Integer> q = new ArrayDeque<>();
    for (int i = 0; i < n; i++) if (indeg[i] == 0) q.offer(i);
    int seen = 0;
    while (!q.isEmpty()) {
        int u = q.poll(); seen++;
        for (int v : g.get(u)) {
            if (§§--indeg[v] == 0§§) q.offer(v);
        }
    }
    return seen == n;
}`
  },

  // ---------- 10. backtrack ----------
  {
    id: 46, title: '全排列', tpl: 'backtrack', tier: 'T0',
    brief: '返回不含重复数字数组的所有全排列。',
    trigger: '全排列 → 回溯三件套 + boolean[] used（不用 startIndex）',
    mantra: '排列讲究顺序！每次循环都从 0 开始，用 used[] 记谁已经进 path 了，凑满 n 个立刻拷贝收菜！',
    diff: '排列用 used[]，组合/子集用 start 下标。',
    pitfall: '往 res 里加答案必须 new ArrayList<>(path)，直接 add(path) 最后全变空数组！',
    talk: '时间 O(n · n!) 空间 O(n)。回溯第一母题！',
    code: `List<List<Integer>> res;
List<Integer> path = new ArrayList<>();
public List<List<Integer>> permute(int[] nums) {
    res = new ArrayList<>();
    dfs(nums, new boolean[nums.length]);
    return res;
}
void dfs(int[] nums, boolean[] used) {
    if (path.size() == nums.length) {
        §§res.add(new ArrayList<>(path))§§;
        return;
    }
    for (int i = 0; i < nums.length; i++) {
        if (§§used[i]§§) continue;
        used[i] = true; path.add(nums[i]);
        dfs(nums, used);
        §§path.remove(path.size() - 1); used[i] = false;§§
    }
}`
  },
  {
    id: 78, title: '子集', tpl: 'backtrack', tier: 'T0',
    brief: '返回不含重复数字数组的所有可能子集（含空集）。',
    trigger: '所有子集 → 回溯 + 进 dfs 第一行无条件收 path + start 递增',
    mantra: '子集每个节点都是答案！进 dfs 第一行不管三七二十一先 res.add(new ArrayList<>(path))，往下传 i+1！',
    diff: '比全排列少 used[]，多 start 参数，且不用等满长度、每层都收集。',
    pitfall: '递归下一层传 i + 1（不是 start + 1），防止重复选同一元素！',
    talk: '时间 O(n · 2^n) 空间 O(n)。',
    code: `List<List<Integer>> res;
List<Integer> path = new ArrayList<>();
public List<List<Integer>> subsets(int[] nums) {
    res = new ArrayList<>();
    dfs(nums, 0);
    return res;
}
void dfs(int[] nums, int start) {
    §§res.add(new ArrayList<>(path))§§;
    for (int i = start; i < nums.length; i++) {
        path.add(nums[i]);
        §§dfs(nums, i + 1)§§;
        path.remove(path.size() - 1);
    }
}`
  },
  {
    id: 17, title: '电话号码的字母组合', tpl: 'backtrack', tier: 'T1',
    brief: '给仅含 2-9 的数字串，返回九宫格键盘对应的所有字母组合。',
    trigger: '数字串对应字母组合 → 字典数组映射 + 按位 idx 回溯',
    mantra: '写死九宫格字符串数组 MAP，dfs(idx) 枚举第 idx 位数字对应的每个字母，拼进 StringBuilder！',
    diff: '每一层选的是不同集合（不同数字键），用 idx 推进层数，无需 start/used。',
    pitfall: '空字符串 "" 要特判直接返回空列表（否则会返回 [""] 踩坑）！',
    talk: '设 m、n 分别是对应 3、4 个字母的数字个数。计入复制，时间 O((m+n) · 3^m · 4^n)，辅助空间 O(m+n)。',
    code: `static final String[] MAP = {"","","abc","def","ghi","jkl","mno","pqrs","tuv","wxyz"};
List<String> res;
public List<String> letterCombinations(String digits) {
    res = new ArrayList<>();
    if (§§digits.isEmpty()§§) return res;
    dfs(digits, 0, new StringBuilder());
    return res;
}
void dfs(String d, int idx, StringBuilder sb) {
    if (idx == d.length()) { res.add(sb.toString()); return; }
    String letters = §§MAP[d.charAt(idx) - '0']§§;
    for (char c : letters.toCharArray()) {
        sb.append(c);
        dfs(d, §§idx + 1§§, sb);
        sb.deleteCharAt(sb.length() - 1);
    }
}`
  },
  {
    id: 39, title: '组合总和', tpl: 'backtrack', tier: 'T0',
    brief: '无重复正整数数组中选数凑出 target（同一数字可无限次重复选），求所有不重复组合。',
    trigger: '可重复选数凑 target → 回溯传 i（不是 i+1）+ remain 减法',
    mantra: '想防组合重复必须用 start，想允许同个数字重复选就在递归里传 i 而不是 i+1！',
    diff: '和子集 78 唯一区别：dfs 传 i（可重选），出口看 remain == 0 / < 0。',
    pitfall: '如果传 0 会出重复排列 [2,3] 和 [3,2]；传 i+1 不能重复选；必须刚好传 i！',
    talk: '设最小面值为 m，深度上界 d = ⌊target/m⌋ + 1。搜索时间随候选数和深度呈指数级增长，辅助空间 O(d)。',
    code: `List<List<Integer>> res;
List<Integer> path = new ArrayList<>();
public List<List<Integer>> combinationSum(int[] cand, int target) {
    res = new ArrayList<>();
    dfs(cand, 0, target);
    return res;
}
void dfs(int[] cand, int start, int rem) {
    if (rem == 0) { res.add(new ArrayList<>(path)); return; }
    if (§§rem < 0§§) return;
    for (int i = start; i < cand.length; i++) {
        path.add(cand[i]);
        §§dfs(cand, i, rem - cand[i])§§;
        path.remove(path.size() - 1);
    }
}`
  },
  {
    id: 22, title: '括号生成', tpl: 'backtrack', tier: 'T0',
    brief: '给定 n 对括号，生成所有合法的括号组合。',
    trigger: '生成合法括号 → 回溯记左右已用数 l, r：l < n 放左，r < l 放右',
    mantra: '死背两条铁律：左括号没用完 (l < n) 就能放左；右括号比左括号少 (r < l) 才能放右！',
    diff: '不用 for 循环，只有放 \'(\' 和放 \')\' 两个分支的极简回溯。',
    pitfall: '放右括号的条件一定是 r < l（不是 r < n），否则会生成 "())(" 非法串！',
    talk: '时间 O(4^n / √n)（卡特兰数）。',
    code: `List<String> res;
public List<String> generateParenthesis(int n) {
    res = new ArrayList<>();
    dfs(0, 0, n, new StringBuilder());
    return res;
}
void dfs(int l, int r, int n, StringBuilder sb) {
    if (sb.length() == 2 * n) { res.add(sb.toString()); return; }
    if (§§l < n§§) {
        sb.append('('); dfs(l + 1, r, n, sb); sb.deleteCharAt(sb.length() - 1);
    }
    if (§§r < l§§) {
        sb.append(')'); dfs(l, r + 1, n, sb); sb.deleteCharAt(sb.length() - 1);
    }
}`
  },
  {
    id: 79, title: '单词搜索', tpl: 'backtrack', tier: 'T1',
    brief: '在字符网格中上下左右连走，判断能否拼出目标单词（同一格子不能复用）。',
    trigger: '网格找单词路径 → 200 岛屿 DFS + 回溯恢复原字符',
    mantra: '跟 200 岛屿一样四方向 DFS，但不能永久淹死！走过先改成 \'#\'，试完四方向必须恢复原字母！',
    diff: '岛屿 DFS + 离开时撤销修改（回溯）。',
    pitfall: '别忘了在返回前把 board[r][c] = tmp 恢复，否则别的路径不能经过该格子！',
    talk: '时间 O(mn · 3^L) 空间 O(L)。',
    code: `public boolean exist(char[][] b, String word) {
    for (int i = 0; i < b.length; i++)
        for (int j = 0; j < b[0].length; j++)
            if (dfs(b, word, i, j, 0)) return true;
    return false;
}
boolean dfs(char[][] b, String w, int r, int c, int k) {
    if (k == w.length()) return true;
    if (r < 0 || r >= b.length || c < 0 || c >= b[0].length || §§b[r][c] != w.charAt(k)§§) return false;
    char tmp = b[r][c];
    §§b[r][c] = '#'§§;
    boolean ok = dfs(b,w,r+1,c,k+1) || dfs(b,w,r-1,c,k+1) || dfs(b,w,r,c+1,k+1) || dfs(b,w,r,c-1,k+1);
    §§b[r][c] = tmp§§;
    return ok;
}`
  },
  {
    id: 131, title: '分割回文串', tpl: 'backtrack', tier: 'T1',
    brief: '把字符串 s 分割成若干子串，使每个子串都是回文串，返回所有分割方案。',
    trigger: '所有回文分割方案 → 回溯枚举切割点 end，切下来是回文就往下切',
    mantra: '枚举这一刀切在哪 (end 从 start 到 n-1)：如果 [start..end] 是回文，收进 path 继续从 end+1 切！',
    diff: '把 78 子集里的“选一个元素”换成“切一段回文子串”。',
    pitfall: 'substring(start, end + 1) 右边界开区间别忘了 +1！',
    talk: '时间 O(n · 2^n) 空间 O(n)。',
    code: `List<List<String>> res;
List<String> path = new ArrayList<>();
public List<List<String>> partition(String s) {
    res = new ArrayList<>();
    dfs(s, 0); return res;
}
void dfs(String s, int start) {
    if (start == s.length()) { res.add(new ArrayList<>(path)); return; }
    for (int end = start; end < s.length(); end++) {
        if (!isPal(s, start, end)) continue;
        path.add(§§s.substring(start, end + 1)§§);
        §§dfs(s, end + 1)§§;
        path.remove(path.size() - 1);
    }
}
boolean isPal(String s, int l, int r) {
    while (l < r) if (s.charAt(l++) != s.charAt(r--)) return false;
    return true;
}`
  },
  {
    id: 51, title: 'N 皇后', tpl: 'backtrack', tier: 'T2',
    brief: '在 n×n 棋盘放 n 个皇后使彼此不同行、不同列、不同斜线，返回所有棋盘摆法。',
    trigger: 'N 皇后 → 按行回溯 + 3个 boolean[] O(1) 判列/主副对角线冲突',
    mantra: '一行只放一个皇后！用 col[c]、副斜线 d1[r+c]、主斜线 d2[r-c+n] 三个数组秒判冲不冲突！',
    diff: '全排列模板 + 斜线下标公式 r+c 与 r-c+n。',
    pitfall: '主对角线 r - c 可能为负，必须加偏移量 + n（数组开 2*n 长度）！',
    talk: '搜索时间上界 O(n · n!)，每个解另需 O(n²) 的复制开销。棋盘占 O(n²)，标记和递归栈占 O(n)。',
    code: `List<List<String>> res;
public List<List<String>> solveNQueens(int n) {
    res = new ArrayList<>();
    char[][] g = new char[n][n];
    for (char[] row : g) Arrays.fill(row, '.');
    dfs(0, n, g, new boolean[n], new boolean[2 * n], new boolean[2 * n]);
    return res;
}
void dfs(int r, int n, char[][] g, boolean[] col, boolean[] d1, boolean[] d2) {
    if (r == n) {
        List<String> ans = new ArrayList<>();
        for (char[] row : g) ans.add(new String(row));
        res.add(ans); return;
    }
    for (int c = 0; c < n; c++) {
        if (§§col[c] || d1[r + c] || d2[r - c + n]§§) continue;
        g[r][c] = 'Q'; col[c] = d1[r + c] = d2[r - c + n] = true;
        dfs(r + 1, n, g, col, d1, d2);
        §§g[r][c] = '.'; col[c] = d1[r + c] = d2[r - c + n] = false;§§
    }
}`
  },

  // ---------- 11. bsearch ----------
  {
    id: 35, title: '搜索插入位置', tpl: 'bsearch', tier: 'T1',
    brief: '有序无重复数组中找 target 下标，不存在则返回按顺序应插入的位置。',
    trigger: '找插入位置 / 第一个 >= target → 直接套 lowerBound 万能二分',
    mantra: '闭眼默写 lowerBound：左闭右闭 while(l<=r)，>= target 就 r=mid-1，否则 l=mid+1，最后返回 l！',
    diff: '二分万能母题原版，34 题也全靠它。',
    pitfall: '记住左闭右闭的出口永远是返回 l（不会越界或死循环）。',
    talk: '时间 O(log n) 空间 O(1)。',
    code: `public int searchInsert(int[] nums, int target) {
    int l = 0, r = nums.length - 1;
    while (§§l <= r§§) {
        int mid = l + (r - l) / 2;
        if (§§nums[mid] >= target§§) r = mid - 1;
        else l = mid + 1;
    }
    return §§l§§;
}`
  },
  {
    id: 74, title: '搜索二维矩阵', tpl: 'bsearch', tier: 'T1',
    brief: '每行升序且下行首元素大于上行尾元素的矩阵中查找 target。',
    trigger: '整张矩阵拉直严格有序 → 一维二分 + 坐标换算 [mid/n][mid%n]',
    mantra: '别做两次二分！把它当成长度为 m*n 的一维数组，下标 mid 对应行 mid/n、列 mid%n！',
    diff: '标准二分只改取数方式 mat[mid / n][mid % n]。',
    pitfall: '是除以列数 n 和模列数 n（不是行数 m）！',
    talk: '时间 O(log(mn)) 空间 O(1)。注意和 240 题（Z字走）区分！',
    code: `public boolean searchMatrix(int[][] mat, int target) {
    int m = mat.length, n = mat[0].length;
    int l = 0, r = §§m * n - 1§§;
    while (l <= r) {
        int mid = l + (r - l) / 2;
        int val = §§mat[mid / n][mid % n]§§;
        if (val == target) return true;
        if (val < target) l = mid + 1;
        else r = mid - 1;
    }
    return false;
}`
  },
  {
    id: 34, title: '在排序数组中查找元素的第一个和最后一个位置', tpl: 'bsearch', tier: 'T0',
    brief: '有序数组（含重复）中求 target 的起始和结束下标，不存在返回 [-1, -1]。',
    trigger: '找 target 首尾位置 → 调两次 lowerBound：target 和 target+1 减1！',
    mantra: '邪修神技：只背一个 lowerBound！起点 = lowerBound(target)，终点 = lowerBound(target + 1) - 1！',
    diff: '一个二分函数调用两次，彻底告别写两个不同边界二分把自己绕死！',
    pitfall: '查完 start 必须先验 start == nums.length || nums[start] != target 返回 {-1, -1}！',
    talk: '时间 O(log n) 空间 O(1)。',
    code: `public int[] searchRange(int[] nums, int target) {
    int start = lowerBound(nums, target);
    if (§§start == nums.length || nums[start] != target§§) return new int[]{-1, -1};
    int end = §§lowerBound(nums, (long) target + 1) - 1§§;
    return new int[]{start, end};
}
int lowerBound(int[] a, long t) {
    int l = 0, r = a.length - 1;
    while (l <= r) {
        int m = l + (r - l) / 2;
        if (a[m] >= t) r = m - 1; else l = m + 1;
    }
    return l;
}`
  },
  {
    id: 33, title: '搜索旋转排序数组', tpl: 'bsearch', tier: 'T0',
    brief: '升序数组在未知点旋转过，要求 O(log n) 找 target 下标。',
    trigger: '旋转排序数组找数 → 一刀切下去，左右必有一半完全有序！',
    mantra: '每次切 mid：先看 nums[l] <= nums[mid] 谁有序！再看 target 在不在有序那半边，不在就去另一半！',
    diff: '普通二分里套一层「哪边有序 + target在不在有序区间内」。',
    pitfall: '判断左半有序必须带等号 nums[l] <= nums[mid]（处理只剩2个元素时 l == mid 的情况）！',
    talk: '时间 O(log n) 空间 O(1)。',
    code: `public int search(int[] nums, int target) {
    int l = 0, r = nums.length - 1;
    while (l <= r) {
        int mid = l + (r - l) / 2;
        if (nums[mid] == target) return mid;
        if (§§nums[l] <= nums[mid]§§) {
            if (§§nums[l] <= target && target < nums[mid]§§) r = mid - 1;
            else l = mid + 1;
        } else {
            if (§§nums[mid] < target && target <= nums[r]§§) l = mid + 1;
            else r = mid - 1;
        }
    }
    return -1;
}`
  },
  {
    id: 153, title: '寻找旋转排序数组中的最小值', tpl: 'bsearch', tier: 'T1',
    brief: '升序旋转无重复数组中 O(log n) 找出最小元素。',
    trigger: '旋转数组最小值 → 永远拿 nums[mid] 跟最右端 nums[r] 比！',
    mantra: '死盯右端 nums[r]：mid 比 r 小说明 mid 已经在右半段（最小在左含 mid），r=mid；否则最小在右，l=mid+1！',
    diff: '左闭右闭逼近单个答案：while (l < r)，收缩用 r = mid 和 l = mid + 1。',
    pitfall: '千万别拿 nums[mid] 和 nums[l] 比（数组未旋转时容易翻车），跟 nums[r] 比通杀旋转和未旋转！',
    talk: '时间 O(log n) 空间 O(1)。',
    code: `public int findMin(int[] nums) {
    int l = 0, r = nums.length - 1;
    while (§§l < r§§) {
        int mid = l + (r - l) / 2;
        if (§§nums[mid] < nums[r]§§) r = mid;
        else l = mid + 1;
    }
    return nums[l];
}`
  },
  {
    id: 4, title: '寻找两个正序数组的中位数', tpl: 'bsearch', tier: 'T2',
    brief: '求两个有序数组合并后的中位数，要求 O(log(m+n))。',
    trigger: '两有序数组中位数 O(log) → 对短数组二分切一刀，使左半总人数=(m+n+1)/2',
    mantra: '背口诀：保证 A 短，在 A 上二分切 i，B 自动切 j=(m+n+1)/2-i；只要左上<=右下且左下<=右上就切对了！',
    diff: '边界越界直接用 MIN_VALUE / MAX_VALUE 哨兵，统一处理空切片。',
    pitfall: '必须保证 A 是较短的数组（否则 j 可能算成负数越界）！遇到这题先说归并 O(m+n) 保底！',
    talk: '时间 O(log(min(m,n) + 2)) 空间 O(1)。',
    code: `public double findMedianSortedArrays(int[] A, int[] B) {
    if (A.length > B.length) return findMedianSortedArrays(B, A);
    int m = A.length, n = B.length, half = §§(m + n + 1) / 2§§;
    int l = 0, r = m;
    while (l <= r) {
        int i = l + (r - l) / 2, j = §§half - i§§;
        int lA = i == 0 ? Integer.MIN_VALUE : A[i - 1];
        int rA = i == m ? Integer.MAX_VALUE : A[i];
        int lB = j == 0 ? Integer.MIN_VALUE : B[j - 1];
        int rB = j == n ? Integer.MAX_VALUE : B[j];
        if (§§lA <= rB && lB <= rA§§) {
            if ((m + n) % 2 == 1) return Math.max(lA, lB);
            return ((long) Math.max(lA, lB) + Math.min(rA, rB)) / 2.0;
        } else if (lA > rB) r = i - 1;
        else l = i + 1;
    }
    return 0;
}`
  },

  // ---------- 12. stack ----------
  {
    id: 20, title: '有效的括号', tpl: 'stack', tier: 'T0',
    brief: '判断仅含 ()[]{} 的字符串括号是否合法闭合。',
    trigger: '括号合法匹配 → 邪修压「期望右括号」入栈',
    mantra: '邪修别写 HashMap 映射表！看到左括号直接把对应的右括号压栈，看到右括号弹栈看等不等就行！',
    diff: '反手压右括号，代码短一半、零 Map 样板代码。',
    pitfall: '最后必须 return stk.isEmpty()！否则 "(((" 会漏判为 true！',
    talk: '时间 O(n) 空间 O(n)。经典送分题。',
    code: `public boolean isValid(String s) {
    Deque<Character> stk = new ArrayDeque<>();
    for (char c : s.toCharArray()) {
        if (c == '(') §§stk.push(')')§§;
        else if (c == '[') stk.push(']');
        else if (c == '{') stk.push('}');
        else if (§§stk.isEmpty() || stk.pop() != c§§) return false;
    }
    return §§stk.isEmpty()§§;
}`
  },
  {
    id: 155, title: '最小栈', tpl: 'stack', tier: 'T1',
    brief: '设计支持 push/pop/top 且 O(1) 获取最小元素的栈。',
    trigger: 'O(1) 查栈最小值 → 双栈同步压入（辅助栈永远同步存当前最小值）',
    mantra: '邪修别搞省空间差值法（容易 int 溢出）！老老实实双栈同步高度：每次 push 辅助栈压 min(val, 栈顶)，pop 一起弹！',
    diff: '双栈等高同步，绝不踩 Java Integer == 缓存坑！',
    pitfall: '如果用不等高辅助栈，pop 时比较 Integer == 会因为超过 -128~127 翻车！等高双栈彻底免疫此坑！',
    talk: '所有操作时间 O(1)，空间 O(n)。',
    code: `class MinStack {
    Deque<Integer> stk = new ArrayDeque<>(), minStk = new ArrayDeque<>();
    public void push(int val) {
        stk.push(val);
        int curMin = §§minStk.isEmpty() ? val : Math.min(val, minStk.peek())§§;
        §§minStk.push(curMin)§§;
    }
    public void pop() { §§stk.pop(); minStk.pop();§§ }
    public int top() { return stk.peek(); }
    public int getMin() { return minStk.peek(); }
}`
  },
  {
    id: 394, title: '字符串解码', tpl: 'stack', tier: 'T1',
    brief: '把形如 "3[a2[c]]" 的编码串解码成 "accaccacc"。',
    trigger: '嵌套括号倍数解码 → 双栈（数字栈 + 外层字符串栈）',
    mantra: '遇到 [ 就把当前的倍数 num 和外层串 cur 存进两个栈并清零；遇到 ] 弹出来重复拼回外层串！',
    diff: '处理四类字符：数字累加、\'[\'存档、\']\'读档拼接、字母追加。',
    pitfall: '数字可能是多位数如 100[a]，必须写 num = num * 10 + (c - \'0\')！',
    talk: '时间取决于输入长度和各层展开后的总复制量。栈中还保存各层前缀，空间随嵌套深度和展开结果增长。',
    code: `public String decodeString(String s) {
    Deque<Integer> numStk = new ArrayDeque<>();
    Deque<StringBuilder> strStk = new ArrayDeque<>();
    StringBuilder cur = new StringBuilder();
    int num = 0;
    for (char c : s.toCharArray()) {
        if (Character.isDigit(c)) num = §§num * 10 + (c - '0')§§;
        else if (c == '[') {
            §§numStk.push(num); strStk.push(cur);§§
            num = 0; cur = new StringBuilder();
        } else if (c == ']') {
            int k = numStk.pop();
            StringBuilder prev = §§strStk.pop()§§;
            for (int i = 0; i < k; i++) prev.append(cur);
            cur = prev;
        } else cur.append(c);
    }
    return cur.toString();
}`
  },
  {
    id: 739, title: '每日温度', tpl: 'stack', tier: 'T0',
    brief: '求每天还要等几天才会出现更暖和的温度，不存在则记 0。',
    trigger: '右边第一个比我大的元素 → 单调递减栈（存下标！）',
    mantra: '单调栈第一母题！栈里存还没等到升温的日子下标，今天比栈顶热就 while 疯狂弹出结算天数差 i - idx！',
    diff: '单调栈最纯正母题。',
    pitfall: '栈里存下标而不是温度值，这样才能算天数差 i - idx 并填入 ans[idx]！',
    talk: '时间 O(n) 空间 O(n)（每个元素最多入栈出栈各 1 次）。',
    code: `public int[] dailyTemperatures(int[] t) {
    int n = t.length;
    int[] ans = new int[n];
    Deque<Integer> stk = new ArrayDeque<>();
    for (int i = 0; i < n; i++) {
        while (!stk.isEmpty() && §§t[i] > t[stk.peek()]§§) {
            int idx = stk.pop();
            §§ans[idx] = i - idx§§;
        }
        §§stk.push(i)§§;
    }
    return ans;
}`
  },
  {
    id: 84, title: '柱状图中最大的矩形', tpl: 'stack', tier: 'T2',
    brief: '给定非负柱状图高度数组，求能勾勒出的最大矩形面积。',
    trigger: '找每根柱子左右第一个更矮的 → 单调递增栈 + 左右哨兵(-1 与 末尾0)',
    mantra: '栈底塞个 -1 当左墙，数组最后虚拟补个 0 当右墙！遇到矮柱子就弹高柱子结算：宽 = i - 新栈顶 - 1！',
    diff: '单调递增栈，用 -1 垫底 + 循环多跑一步 i==n 喂高度 0，彻底省去新开数组拷贝！',
    pitfall: '弹出栈顶后，宽度是 i - stk.peek() - 1（用弹出后的新栈顶做左边界）！',
    talk: '时间 O(n) 空间 O(n)。Hard 里的纯模板题，记住宽度公式 i - stk.peek() - 1 就秒了。',
    code: `public int largestRectangleArea(int[] heights) {
    int n = heights.length, ans = 0;
    Deque<Integer> stk = new ArrayDeque<>();
    §§stk.push(-1)§§;
    for (int i = 0; i <= n; i++) {
        int cur = (i == n) ? 0 : heights[i];
        while (stk.peek() != -1 && §§heights[stk.peek()] > cur§§) {
            int h = heights[stk.pop()];
            int w = §§i - stk.peek() - 1§§;
            ans = Math.max(ans, h * w);
        }
        stk.push(i);
    }
    return ans;
}`
  },
  {
    id: 32, title: '最长有效括号', tpl: 'stack', tier: 'T2',
    brief: '只含 ( 和 ) 的字符串中，求格式正确且连续的最长有效括号子串长度。',
    trigger: '最长有效括号子串 → 邪修栈存下标 + 栈底塞 -1 当断点！',
    mantra: '邪修千万别背 DP！栈底先垫 -1（最后一个没匹配上的右括号下标）：左括号压下标；右括号先弹，栈空就压自己当新断点，不空就算 i - stk.peek()！',
    diff: '9 行栈代码吊打 20 行极易写错边界的 DP！',
    pitfall: '遇到 \')\' 必须先 stk.pop() 再判 stk.isEmpty()！',
    talk: '时间 O(n) 空间 O(n)。',
    code: `public int longestValidParentheses(String s) {
    Deque<Integer> stk = new ArrayDeque<>();
    §§stk.push(-1)§§;
    int ans = 0;
    for (int i = 0; i < s.length(); i++) {
        if (s.charAt(i) == '(') {
            stk.push(i);
        } else {
            stk.pop();
            if (§§stk.isEmpty()§§) §§stk.push(i)§§;
            else ans = Math.max(ans, §§i - stk.peek()§§);
        }
    }
    return ans;
}`
  },

  // ---------- 13. heap_design ----------
  {
    id: 215, title: '数组中的第K个最大元素', tpl: 'heap_design', tier: 'T0',
    brief: '未排序数组中找第 k 大的元素。',
    trigger: '第 K 大元素 → 大小为 K 的小顶堆（面试 5 行稳赢）',
    mantra: '求第 K 大用「小顶堆」！把每个数塞进去，堆超了 k 个就把最小的踢掉，最后堆顶就是第 K 大！',
    diff: 'TopK 堆绝对母题。',
    pitfall: '容易记反大顶堆和小顶堆：留最大的 k 个，就要随时淘汰“最弱的”，所以用小顶堆！',
    talk: '时间 O(n log k) 空间 O(k)。还可以用随机快选 (QuickSelect) 平均 O(n)！',
    code: `public int findKthLargest(int[] nums, int k) {
    PriorityQueue<Integer> pq = new PriorityQueue<>();
    for (int x : nums) {
        pq.offer(x);
        if (§§pq.size() > k§§) §§pq.poll()§§;
    }
    return §§pq.peek()§§;
}`
  },
  {
    id: 347, title: '前 K 个高频元素', tpl: 'hash', tier: 'T1',
    brief: '返回数组中出现频率前 k 高的元素。',
    trigger: '频次最多为 n → 哈希计数 + 频次分桶',
    mantra: '先统计每个数出现几次，再把数放进对应频次的桶，从高到低取满 k 个。',
    diff: '第 215 题按值比大小，这题按频次分桶。小顶堆在 k 接近 n 时可能需要 O(n log n)。',
    pitfall: '同频元素要放在同一个列表里，桶下标要能取到 n。',
    talk: '平均时间 O(n)，空间 O(n)。每个不同的数只进一个桶，内外循环合计扫描 O(n) 个位置。',
    code: `public int[] topKFrequent(int[] nums, int k) {
    Map<Integer, Integer> cnt = new HashMap<>();
    for (int x : nums) §§cnt.merge(x, 1, Integer::sum)§§;
    List<List<Integer>> buckets = new ArrayList<>();
    for (int i = 0; i <= nums.length; i++) buckets.add(new ArrayList<>());
    for (int x : cnt.keySet()) §§buckets.get(cnt.get(x)).add(x)§§;
    int[] res = new int[k];
    int i = 0;
    for (int f = nums.length; f > 0; f--) {
        for (int x : buckets.get(f)) {
            res[i++] = x;
            if (§§i == k§§) return res;
        }
    }
    return res;
}`
  },
  {
    id: 295, title: '数据流的中位数', tpl: 'heap_design', tier: 'T2',
    brief: '设计支持动态 addNum 和 O(1) 查 findMedian 的数据结构。',
    trigger: '动态数据流中位数 → 对顶双堆：左大顶堆 lo + 右小顶堆 hi',
    mantra: '邪修 3 行倒腾法：来个数先塞左大顶堆 lo，把 lo 最大踢给右小顶堆 hi，若 lo 比 hi 少再从 hi 踢最小回 lo！',
    diff: '永远保持 lo.size() == hi.size() 或 hi.size() + 1，无需写任何 if 大小分支！',
    pitfall: '大顶堆比较器写 (a, b) -> Integer.compare(b, a) 防 b - a 整数溢出！',
    talk: 'addNum O(log n)，findMedian O(1)。两个堆共占 O(n) 空间。',
    code: `class MedianFinder {
    PriorityQueue<Integer> lo = new PriorityQueue<>((a, b) -> Integer.compare(b, a));
    PriorityQueue<Integer> hi = new PriorityQueue<>();
    public void addNum(int num) {
        §§lo.offer(num); hi.offer(lo.poll());§§
        if (§§lo.size() < hi.size()§§) lo.offer(hi.poll());
    }
    public double findMedian() {
        if (lo.size() > hi.size()) return lo.peek();
        return §§((long) lo.peek() + hi.peek()) / 2.0§§;
    }
}`
  },
  {
    id: 146, title: 'LRU 缓存', tpl: 'heap_design', tier: 'T0',
    brief: '实现 O(1) 的 get 和 put，超容量淘汰最久未使用的键。',
    trigger: 'LRU 缓存 → HashMap + 带头尾哨兵的双向链表（必手写！）',
    mantra: '只背两个 3 行小工具：remove(x) 拆节点、addFirst(x) 头插！get=拆+头插；put满容量=删 tail.prev 和 map.remove！',
    diff: '加 dummyHead 和 dummyTail 哨兵，彻底消灭所有 null 指针判断！',
    pitfall: '淘汰最久未用节点 tail.prev 时，千万别忘了同步 map.remove(lru.k)！节点里必须存 k！',
    talk: 'get 和 put 平均 O(1)，空间 O(capacity)。哈希表负责定位节点，双向链表负责维护访问顺序。',
    code: `class LRUCache {
    class Node { int k, v; Node pre, nxt; Node(int k, int v) { this.k = k; this.v = v; } }
    int cap;
    Map<Integer, Node> map = new HashMap<>();
    Node head = new Node(0, 0), tail = new Node(0, 0);
    public LRUCache(int capacity) {
        this.cap = capacity; head.nxt = tail; tail.pre = head;
    }
    public int get(int key) {
        Node n = map.get(key);
        if (n == null) return -1;
        §§remove(n); addFirst(n);§§
        return n.v;
    }
    public void put(int key, int val) {
        if (map.containsKey(key)) {
            Node n = map.get(key); n.v = val; remove(n); addFirst(n); return;
        }
        if (§§map.size() == cap§§) {
            Node lru = tail.pre; remove(lru); §§map.remove(lru.k)§§;
        }
        Node n = new Node(key, val); addFirst(n); map.put(key, n);
    }
    void remove(Node n) { §§n.pre.nxt = n.nxt; n.nxt.pre = n.pre;§§ }
    void addFirst(Node n) {
        n.nxt = head.nxt; n.pre = head; head.nxt.pre = n; head.nxt = n;
    }
}`
  },
  {
    id: 208, title: '实现 Trie (前缀树)', tpl: 'heap_design', tier: 'T1',
    brief: '实现前缀树的 insert、search（完整词）和 startsWith（前缀）。',
    trigger: '前缀树 / 字典树 → 26 叉子节点数组 Trie[26] + isEnd 标记',
    mantra: '节点就俩字段：Trie[26] 和 boolean isEnd！search 和 startsWith 复用同一个 find(s) 辅助函数！',
    diff: '把查找路径抽成 find(s)，search 判 node!=null && node.end，startsWith 判 node!=null！',
    pitfall: 'insert 结束别忘标 cur.end = true；search 必须检查 end 防止前缀误当成完整词。',
    talk: '每次操作 O(L)，L 为单词长度。总节点数取决于不同前缀的数量。',
    code: `class Trie {
    Trie[] next = new Trie[26];
    boolean end = false;
    public void insert(String word) {
        Trie cur = this;
        for (char c : word.toCharArray()) {
            int i = c - 'a';
            if (cur.next[i] == null) §§cur.next[i] = new Trie()§§;
            cur = cur.next[i];
        }
        §§cur.end = true§§;
    }
    public boolean search(String w) { Trie n = find(w); return §§n != null && n.end§§; }
    public boolean startsWith(String p) { return find(p) != null; }
    Trie find(String s) {
        Trie cur = this;
        for (char c : s.toCharArray()) {
            cur = cur.next[c - 'a'];
            if (cur == null) return null;
        }
        return cur;
    }
}`
  },

  // ---------- 14. greedy ----------
  {
    id: 121, title: '买卖股票的最佳时机', tpl: 'greedy', tier: 'T0',
    brief: '只能买卖一次股票，求能获得的最大利润。',
    trigger: '单次买卖股票最大利润 → 边走边记历史最低价 minPrice',
    mantra: '假设今天卖出，我只需要知道今天之前哪天最便宜！一路记 minPrice，一路算 p - minPrice 取最大！',
    diff: '5 行贪心送分题。',
    pitfall: 'minPrice 初始化为 Integer.MAX_VALUE（或 prices[0]），ans 初始化为 0。',
    talk: '时间 O(n) 空间 O(1)。',
    code: `public int maxProfit(int[] prices) {
    int minPrice = Integer.MAX_VALUE, ans = 0;
    for (int p : prices) {
        minPrice = §§Math.min(minPrice, p)§§;
        ans = Math.max(ans, §§p - minPrice§§);
    }
    return ans;
}`
  },
  {
    id: 55, title: '跳跃游戏', tpl: 'greedy', tier: 'T0',
    brief: '数组每个值代表当前最多能跳几步，判断能否到达最后一个下标。',
    trigger: '能否跳到终点 → 维护能覆盖的最远下标 maxReach',
    mantra: '不管怎么跳，只管当前最远能摸到哪！如果走到某个 i 已经超过 maxReach 说明断路了，直接 false！',
    diff: '跳跃系列母题。',
    pitfall: '必须先判 if (i > maxReach) return false 再更新 maxReach！',
    talk: '时间 O(n) 空间 O(1)。',
    code: `public boolean canJump(int[] nums) {
    int maxReach = 0;
    for (int i = 0; i < nums.length; i++) {
        if (§§i > maxReach§§) return false;
        maxReach = Math.max(maxReach, §§i + nums[i]§§);
    }
    return true;
}`
  },
  {
    id: 45, title: '跳跃游戏 II', tpl: 'greedy', tier: 'T1',
    brief: '保证一定能跳到终点，求到达最后一个下标的最少跳跃次数。',
    trigger: '最少跳几次到终点 → 记录当前这一跳边界 end 和下跳最远 farthest',
    mantra: '把每一跳看成加油：在当前油箱边界 end 内疯狂挑最远的下一跳 farthest，走到边界 i == end 才加 1 步！',
    diff: '比 55 多两个变量 end 和 steps，只遍历到 n - 2！',
    pitfall: '循环严格到 i < nums.length - 1！如果跑到最后一个元素刚好触发 i == end 会白多跳 1 次！',
    talk: '时间 O(n) 空间 O(1)。',
    code: `public int jump(int[] nums) {
    int steps = 0, end = 0, farthest = 0;
    for (int i = 0; i < §§nums.length - 1§§; i++) {
        farthest = Math.max(farthest, i + nums[i]);
        if (§§i == end§§) {
            steps++;
            §§end = farthest§§;
        }
    }
    return steps;
}`
  },
  {
    id: 763, title: '划分字母区间', tpl: 'greedy', tier: 'T2',
    brief: '把字符串划成尽量多的片段，使每个字母最多只出现在一个片段中，返回各段长度。',
    trigger: '同字母不能跨段 → 记录每个字母最后出现位置 last[26] + 像 45 题一样扩张右边界',
    mantra: '先扫一遍记每个字母最后在哪出现！再扫一遍不断把当前段右边界 end 撑大到 last[c]，走到 i==end 就切一刀！',
    diff: '本质就是 45 跳跃游戏的兄弟：end = max(end, last[c])，i == end 结算切段。',
    pitfall: '切完一刀后，下一段起点更新为 start = i + 1。',
    talk: '时间 O(n) 空间 O(1)（固定 26 数组）。',
    code: `public List<Integer> partitionLabels(String s) {
    int[] last = new int[26];
    for (int i = 0; i < s.length(); i++) last[s.charAt(i) - 'a'] = i;
    List<Integer> res = new ArrayList<>();
    int start = 0, end = 0;
    for (int i = 0; i < s.length(); i++) {
        end = Math.max(end, §§last[s.charAt(i) - 'a']§§);
        if (§§i == end§§) {
            res.add(§§end - start + 1§§);
            start = i + 1;
        }
    }
    return res;
}`
  },
  {
    id: 136, title: '只出现一次的数字', tpl: 'greedy', tier: 'T1',
    brief: '数组中其余数字都出现两次，仅一个出现一次，要求 O(n) 时间 O(1) 空间找出它。',
    trigger: '其余全成对，找唯一落单 → 全部异或 XOR (^)',
    mantra: '相同的数异或直接归零 (a ^ a = 0)，全数组异或一遍，成对的全消掉，剩下的就是单身狗！',
    diff: '3 行位运算送分题。',
    pitfall: '零坑点。',
    talk: '时间 O(n) 空间 O(1)。',
    code: `public int singleNumber(int[] nums) {
    int ans = 0;
    for (int x : nums) §§ans ^= x§§;
    return ans;
}`
  },
  {
    id: 169, title: '多数元素', tpl: 'greedy', tier: 'T1',
    brief: '找出数组中出现次数超过 ⌊n/2⌋ 的多数元素，要求 O(1) 空间。',
    trigger: '出现超过一半的元素 O(1)空间 → 摩尔投票（极限一换一）',
    mantra: '派系混战一换一！票数归 0 就换新老大，碰到自己人 cnt++，碰到敌人 cnt--，活到最后的一定是多数派！',
    diff: '4 行摩尔投票死背。',
    pitfall: '先判 if (cnt == 0) cand = x，再执行 cnt += (x == cand ? 1 : -1)。',
    talk: '时间 O(n) 空间 O(1)。',
    code: `public int majorityElement(int[] nums) {
    int cand = 0, cnt = 0;
    for (int x : nums) {
        if (§§cnt == 0§§) cand = x;
        cnt += §§(x == cand) ? 1 : -1§§;
    }
    return cand;
}`
  },
  {
    id: 31, title: '下一个排列', tpl: 'greedy', tier: 'T2',
    brief: '原地把数字数组改成字典序刚好更大的下一个排列（最大则变最小）。',
    trigger: '下一个更大字典序排列 → 死背三步：找右拐点 i → 右找刚大过它的 j 交换 → 翻转 i+1 后面',
    mantra: '口诀三步曲：从右找第一个升序拐点 nums[i]<nums[i+1]；从右找第一个比它大的 nums[j] 互换；把 i+1 到末尾全翻转！',
    diff: '纯背诵三步曲，别在面试现场临时推导！',
    pitfall: '如果整个数组本来就是降序（i == -1），跳过第二步直接翻转 [0, n-1] 就变最小排列了！',
    talk: '时间 O(n) 空间 O(1)。',
    code: `public void nextPermutation(int[] nums) {
    int n = nums.length, i = n - 2;
    while (i >= 0 && §§nums[i] >= nums[i + 1]§§) i--;
    if (i >= 0) {
        int j = n - 1;
        while (§§nums[j] <= nums[i]§§) j--;
        swap(nums, i, j);
    }
    for (int l = §§i + 1§§, r = n - 1; l < r; l++, r--) swap(nums, l, r);
}
void swap(int[] a, int i, int j) { int t = a[i]; a[i] = a[j]; a[j] = t; }`
  },

  // ---------- 15. dp_1d ----------
  {
    id: 70, title: '爬楼梯', tpl: 'dp_1d', tier: 'T0',
    brief: '每次可爬 1 或 2 级台阶，求爬到第 n 级有多少种方法。',
    trigger: '每次走 1/2 步方案数 → 斐波那契 f(n) = f(n-1) + f(n-2)',
    mantra: '到第 n 阶只能从 n-1 迈一步或从 n-2 迈两步！用两个滚动变量 a, b 滚 n 次就行！',
    diff: '一维 DP 启蒙送分题。',
    pitfall: 'n=1 返回 1，n=2 返回 2，开局 a=1, b=1 循环 i=2..n 完美对齐。',
    talk: '时间 O(n) 空间 O(1)。',
    code: `public int climbStairs(int n) {
    int a = 1, b = 1;
    for (int i = 2; i <= n; i++) {
        int c = §§a + b§§;
        a = b;
        b = c;
    }
    return b;
}`
  },
  {
    id: 198, title: '打家劫舍', tpl: 'dp_1d', tier: 'T0',
    brief: '沿街房屋有现金，不能偷相邻两间，求能偷到的最大金额。',
    trigger: '不能选相邻元素求最大和 → dp[i] = max(不偷 dp[i-1], 偷 dp[i-2]+x)',
    mantra: '每家就两个选择：不偷（继承上家 prev1）或者偷（隔一家 prev2 + 当前钱），取更大！',
    diff: '两个滚动变量 prev2, prev1 搞定 O(1) 空间。',
    pitfall: '顺序别写反：算完 cur 后先 prev2 = prev1 再 prev1 = cur。',
    talk: '时间 O(n) 空间 O(1)。',
    code: `public int rob(int[] nums) {
    int prev2 = 0, prev1 = 0;
    for (int x : nums) {
        int cur = §§Math.max(prev1, prev2 + x)§§;
        prev2 = prev1;
        prev1 = cur;
    }
    return prev1;
}`
  },
  {
    id: 53, title: '最大子数组和', tpl: 'dp_1d', tier: 'T0',
    brief: '找出具有最大和的连续非空子数组，返回其最大和。',
    trigger: '最大连续子数组和 → Kadane 算法：前面拖后腿就扔掉，从自己重新开始！',
    mantra: '一句话神功：以我结尾的最大和 = max(另起炉灶 x, 接着前面干 cur + x)，一路打擂台记最大！',
    diff: '4 行 Kadane 滚动 DP，152 题的亲爹。',
    pitfall: 'ans 必须初始化为 nums[0]（不能是 0），防止全负数数组错返 0！',
    talk: '时间 O(n) 空间 O(1)。',
    code: `public int maxSubArray(int[] nums) {
    int cur = 0, ans = §§nums[0]§§;
    for (int x : nums) {
        cur = §§Math.max(x, cur + x)§§;
        ans = Math.max(ans, cur);
    }
    return ans;
}`
  },
  {
    id: 152, title: '乘积最大子数组', tpl: 'dp_1d', tier: 'T2',
    brief: '找出乘积最大的非空连续子数组，返回该乘积。',
    trigger: '连续子数组最大乘积 → 53 题升级：同时记 maxP/minP，遇负数互换！',
    mantra: '负负得正！所以同时记最大积 maxP 和最小积 minP；一旦遇到负数，先把俩人身份互换再乘，爽到爆！',
    diff: '比 53 只多一个 minP 和「遇负数 swap(maxP, minP)」！',
    pitfall: '从 i = 1 开始循环（maxP/minP/ans 都初始化为 nums[0]），避免第一个数乘两次！',
    talk: '时间 O(n) 空间 O(1)。遇负互换写法比写三元 max/min 短且不易写错！',
    code: `public int maxProduct(int[] nums) {
    int maxP = nums[0], minP = nums[0], ans = nums[0];
    for (int i = 1; i < nums.length; i++) {
        int x = nums[i];
        if (§§x < 0§§) { int t = maxP; maxP = minP; minP = t; }
        maxP = §§Math.max(x, maxP * x)§§;
        minP = §§Math.min(x, minP * x)§§;
        ans = Math.max(ans, maxP);
    }
    return ans;
}`
  },
  {
    id: 300, title: '最长递增子序列', tpl: 'dp_1d', tier: 'T0',
    brief: '求数组中最长严格递增子序列 (LIS) 的长度（可不连续）。',
    trigger: '最长递增子序列 → dp[i] 表示以 nums[i] 结尾的最长长度，回头找比它小的接龙',
    mantra: '每个人初始自己算长度 1；回头看前面所有比自己小的 nums[j]，谁队最长就接谁屁股后面 +1！',
    diff: '经典子序列接龙 O(n²) DP，必背！',
    pitfall: '答案不是 dp[n-1]，而是整个 dp 数组里的最大值！且必须严格小于 nums[j] < nums[i]！',
    talk: '时间 O(n²) 空间 O(n)。先稳稳写出 O(n²)，再加分口述“贪心维护 tails 数组 + 二分可降到 O(n log n)”。',
    code: `public int lengthOfLIS(int[] nums) {
    int n = nums.length, ans = 1;
    int[] dp = new int[n];
    Arrays.fill(dp, 1);
    for (int i = 1; i < n; i++) {
        for (int j = 0; j < i; j++) {
            if (§§nums[j] < nums[i]§§) {
                dp[i] = Math.max(dp[i], §§dp[j] + 1§§);
            }
        }
        ans = Math.max(ans, dp[i]);
    }
    return ans;
}`
  },
  {
    id: 279, title: '完全平方数', tpl: 'dp_1d', tier: 'T2',
    brief: '给正整数 n，返回和为 n 的完全平方数的最少数量。',
    trigger: '用平方数凑 n 最少个数 → 完全背包（就是 322 零钱兑换，硬币换成 i*i！）',
    mantra: '直接把这题看成 322 零钱兑换！硬币面值是 1, 4, 9, 16...，完全背包正序刷 min！',
    diff: '和 322 一模一样，只是物品换成 i*i <= n。',
    pitfall: 'dp 初始化为 n + 1（或直接填 i），dp[0] = 0。',
    talk: '时间 O(n√n) 空间 O(n)。记住它就是零钱兑换的马甲，零额外记忆成本！',
    code: `public int numSquares(int n) {
    int[] dp = new int[n + 1];
    Arrays.fill(dp, n + 1);
    dp[0] = 0;
    for (int i = 1; i * i <= n; i++) {
        int sq = i * i;
        for (int j = §§sq; j <= n; j++§§) {
            dp[j] = Math.min(dp[j], §§dp[j - sq] + 1§§);
        }
    }
    return dp[n];
}`
  },
  {
    id: 322, title: '零钱兑换', tpl: 'dp_1d', tier: 'T0',
    brief: '给不同面额硬币（无限个）和总金额 amount，求凑出总金额的最少硬币数，凑不出返回 -1。',
    trigger: '无限硬币凑金额最少个数 → 完全背包母题（容量正序遍历！）',
    mantra: '开 dp[amount+1] 填满 amount+1 当无穷大，dp[0]=0；枚举每种硬币，容量 j 从 coin 正序刷到 amount！',
    diff: '完全背包绝对母题！',
    pitfall: '千万别用 Integer.MAX_VALUE 初始化，否则 dp[j-c] + 1 会溢出变成超大负数！用 amount + 1 绝不溢出！',
    talk: '时间 O(amount · len) 空间 O(amount)。',
    code: `public int coinChange(int[] coins, int amount) {
    int[] dp = new int[amount + 1];
    §§Arrays.fill(dp, amount + 1)§§;
    dp[0] = 0;
    for (int c : coins) {
        for (int j = §§c; j <= amount; j++§§) {
            dp[j] = Math.min(dp[j], §§dp[j - c] + 1§§);
        }
    }
    return dp[amount] > amount ? -1 : dp[amount];
}`
  },
  {
    id: 139, title: '单词拆分', tpl: 'dp_1d', tier: 'T1',
    brief: '判断字符串 s 能否被拆分成字典 wordDict 中出现的一个或多个单词（可重复用）。',
    trigger: '字符串能否由字典词拼出 → dp[i] 表示前 i 字符能拼出，枚举切点 j',
    mantra: '把字典塞 HashSet！dp[i] 只要存在一个切点 j，让前 j 个能拼出 (dp[j]) 且 s[j..i) 在字典里，就成了！',
    diff: '一维布尔 DP，外层枚举长度 i，内层枚举切点 j。',
    pitfall: 'dp 开 n+1 长度，dp[0] = true 表示空串合法；一旦 dp[i]=true 立刻 break 提速！',
    talk: '设 n 为串长，D 为字典总字符数。Java 子串复制和哈希有开销，最坏时间 O(n³ + D)，辅助空间 O(n + D)。',
    code: `public boolean wordBreak(String s, List<String> wordDict) {
    Set<String> set = new HashSet<>(wordDict);
    int n = s.length();
    boolean[] dp = new boolean[n + 1];
    dp[0] = true;
    for (int i = 1; i <= n; i++) {
        for (int j = 0; j < i; j++) {
            if (§§dp[j] && set.contains(s.substring(j, i))§§) {
                §§dp[i] = true; break;§§
            }
        }
    }
    return dp[n];
}`
  },
  {
    id: 416, title: '分割等和子集', tpl: 'dp_1d', tier: 'T2',
    brief: '判断正整数数组能否分成两个元素和相等的子集。',
    trigger: '分成两半和相等 → 01 背包：能否选若干数凑出 sum/2（容量倒序！）',
    mantra: '总和是奇数直接 false！否则变成容量 target = sum/2 的 01 背包：每个数只用一次，内层 j 必须倒序！',
    diff: '01 背包母题：内层 for (int j = target; j >= x; j--)。',
    pitfall: '内层 j 忘了倒序就会把同一个数字重复用多次，变成完全背包导致 WA！',
    talk: '时间 O(n · target) 空间 O(target)。',
    code: `public boolean canPartition(int[] nums) {
    int sum = 0;
    for (int x : nums) sum += x;
    if (§§sum % 2 != 0§§) return false;
    int target = sum / 2;
    boolean[] dp = new boolean[target + 1];
    dp[0] = true;
    for (int x : nums) {
        for (int j = §§target; j >= x; j--§§) {
            dp[j] = §§dp[j] || dp[j - x]§§;
        }
    }
    return dp[target];
}`
  },

  // ---------- 16. dp_2d ----------
  {
    id: 62, title: '不同路径', tpl: 'dp_2d', tier: 'T1',
    brief: 'm×n 网格从左上角走到右下角，每次只能向右或向下，求总路径数。',
    trigger: '网格左上到右下走法数 → 滚成一维数组 dp[j] += dp[j-1]！',
    mantra: '当前格走法 = 上边 + 左边！用一维数组滚着算，全填 1，每行从 j=1 开始 dp[j] += dp[j-1]，5 行结束！',
    diff: '二维网格 DP 空间压缩版，代码短到犯规。',
    pitfall: '第一行全为 1，外层循环跑 m - 1 次（i=1..m-1），内层 j=1..n-1。',
    talk: '时间 O(mn) 空间 O(n)。',
    code: `public int uniquePaths(int m, int n) {
    int[] dp = new int[n];
    Arrays.fill(dp, 1);
    for (int i = 1; i < m; i++) {
        for (int j = 1; j < n; j++) {
            §§dp[j] += dp[j - 1]§§;
        }
    }
    return §§dp[n - 1]§§;
}`
  },
  {
    id: 64, title: '最小路径和', tpl: 'dp_2d', tier: 'T1',
    brief: '非负 m×n 网格从左上到右下（只向右/向下），求路径数字总和最小值。',
    trigger: '网格最小路径和 → 直接原地改 grid：首行累加左，首列累加上，其余加 min(上, 左)',
    mantra: '懒得开新数组就直接原地改 grid！第 0 行只能从左来，第 0 列只能从上来，内部选上/左更小的加！',
    diff: '原地二维网格 DP，思路最直白。',
    pitfall: '记得先把第 0 行和第 0 列累加好，再扫内部 i>=1, j>=1。',
    talk: '时间 O(mn) 空间 O(1)（原地复用）。若不能改原数组就新开 int[m][n]。',
    code: `public int minPathSum(int[][] g) {
    int m = g.length, n = g[0].length;
    for (int i = 1; i < m; i++) g[i][0] += g[i - 1][0];
    for (int j = 1; j < n; j++) g[0][j] += g[0][j - 1];
    for (int i = 1; i < m; i++) {
        for (int j = 1; j < n; j++) {
            §§g[i][j] += Math.min(g[i - 1][j], g[i][j - 1])§§;
        }
    }
    return g[m - 1][n - 1];
}`
  },
  {
    id: 1143, title: '最长公共子序列', tpl: 'dp_2d', tier: 'T0',
    brief: '求两个字符串的最长公共子序列 (LCS) 长度（可不连续）。',
    trigger: '两字符串公共子序列 → 双串二维 DP[m+1][n+1] 母题',
    mantra: '死背双串模板：开 dp[m+1][n+1]，末尾字母一样就左上角+1，不一样就取左边和上边更大的！',
    diff: '双串 DP 绝对母题，72 编辑距离的亲兄弟。',
    pitfall: '因为 dp 多开了一行一列处理空串，取字符时下标要减 1：s1.charAt(i - 1)！',
    talk: '时间 O(mn) 空间 O(mn)。',
    code: `public int longestCommonSubsequence(String s1, String s2) {
    int m = s1.length(), n = s2.length();
    int[][] dp = new int[m + 1][n + 1];
    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            if (§§s1.charAt(i - 1) == s2.charAt(j - 1)§§) {
                dp[i][j] = §§dp[i - 1][j - 1] + 1§§;
            } else {
                dp[i][j] = §§Math.max(dp[i - 1][j], dp[i][j - 1])§§;
            }
        }
    }
    return dp[m][n];
}`
  },
  {
    id: 72, title: '编辑距离', tpl: 'dp_2d', tier: 'T0',
    brief: '求把 word1 变成 word2 所需的最少插入、删除、替换操作次数。',
    trigger: '增删改变另一个串最少步数 → 1143 升级：首行首列填 0..n，不等就 1 + min(上, 左, 左上)',
    mantra: '跟 1143 同一个架子！首行首列初始化为 0,1,2...；字符相等照抄左上角，不等就 1 + min(删上, 增左, 改左上)！',
    diff: '比 1143 只多两行初始化首行首列，以及不等时三方向取 min + 1。',
    pitfall: '千万别忘初始化 dp[i][0] = i 和 dp[0][j] = j（空串互转需要增/删这么多次）！',
    talk: '时间 O(mn) 空间 O(mn)。',
    code: `public int minDistance(String s1, String s2) {
    int m = s1.length(), n = s2.length();
    int[][] dp = new int[m + 1][n + 1];
    for (int i = 0; i <= m; i++) §§dp[i][0] = i§§;
    for (int j = 0; j <= n; j++) §§dp[0][j] = j§§;
    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            if (s1.charAt(i - 1) == s2.charAt(j - 1)) {
                dp[i][j] = §§dp[i - 1][j - 1]§§;
            } else {
                dp[i][j] = §§1 + Math.min(dp[i - 1][j - 1], Math.min(dp[i - 1][j], dp[i][j - 1]))§§;
            }
        }
    }
    return dp[m][n];
}`
  }
];

// ==================== 必会 Java API & ACM 模式库 ====================
const TOP20_IDS = new Set([146, 206, 25, 21, 160, 142, 3, 15, 42, 53, 56, 54, 102, 236, 124, 200, 46, 33, 215, 322]);

const JAVA_API_GROUPS = [
  {
    id: 'map',
    title: 'HashMap / HashSet（计数、分组、反查）',
    tip: '哈希表常用操作：getOrDefault、merge 计数、computeIfAbsent 分组',
    code: `Map<Integer, Integer> map = new HashMap<>();
int v = §§map.getOrDefault(k, 0)§§;                     // 查不到给默认值
§§map.merge(k, 1, Integer::sum)§§;                      // 计数 +1（比 put+getOrDefault 短一半）
Map<String, List<String>> grp = new HashMap<>();
§§grp.computeIfAbsent(key, x -> new ArrayList<>()).add(s)§§; // 异位词/建图分组一行搞定
for (Map.Entry<Integer, Integer> e : map.entrySet()) {
    int key = e.getKey(), val = e.getValue();
}`
  },
  {
    id: 'deque',
    title: '栈 / 队列 / 双端队列（统一用 ArrayDeque！）',
    tip: 'ArrayDeque 可以作栈或队列，不能插入 null。pop 在空栈时抛异常，poll 返回 null。',
    code: `// 当栈用（括号、单调栈、DFS迭代）
Deque<Integer> stk = new ArrayDeque<>();
§§stk.push(x)§§; §§stk.pop()§§; stk.peek();

// 当普通队列用（层序 BFS、拓扑排序）
Queue<Integer> q = new ArrayDeque<>();
§§q.offer(x)§§; §§q.poll()§§; q.peek();

// 当双端队列用（239 滑动窗口最大值单调队列）
Deque<Integer> dq = new ArrayDeque<>();
§§dq.offerLast(x)§§; §§dq.pollLast()§§; dq.peekFirst(); dq.pollFirst();`
  },
  {
    id: 'heap',
    title: '堆 PriorityQueue（TopK、合并K链表、对顶堆）',
    tip: '默认小顶堆；大顶堆用 Integer.compare(b, a) 防 b - a 整数溢出！',
    code: `PriorityQueue<Integer> minH = new PriorityQueue<>(); // 默认小顶堆
PriorityQueue<Integer> maxH = new PriorityQueue<>(§§(a, b) -> Integer.compare(b, a)§§); // 安全大顶堆
// 或简写：new PriorityQueue<>(Collections.reverseOrder());
PriorityQueue<int[]> pq = new PriorityQueue<>(§§(a, b) -> Integer.compare(a[0], b[0])§§);
pq.offer(x); pq.poll(); pq.peek();`
  },
  {
    id: 'arr_list',
    title: '数组、排序与 List 互转（防回溯空数组坑）',
    tip: '回溯加答案必须 new ArrayList<>(path)；List<int[]> 转二维数组用 toArray(new int[0][])',
    code: `Arrays.sort(nums);
Arrays.sort(intervals, §§(a, b) -> Integer.compare(a[0], b[0])§§); // 区间按左端点排
§§Arrays.fill(dp, amount + 1)§§;
boolean same = §§Arrays.equals(win, need)§§;             // O(26) 比两个计数数组

List<List<Integer>> res = new ArrayList<>();
List<Integer> path = new ArrayList<>();
path.add(1);
res.add(§§new ArrayList<>(path)§§);                      // 必须拷贝！否则全变空
§§path.remove(path.size() - 1)§§;                        // 回溯撤销最后一个
int[][] ans = §§list.toArray(new int[0][])§§;            // List<int[]> 转 int[][]`
  },
  {
    id: 'str',
    title: '字符串 & StringBuilder（滑窗/回溯/解码必背）',
    tip: 'substring(l, r) 是左闭右开 [l, r)；StringBuilder 撤销末尾用 deleteCharAt',
    code: `char[] ca = §§s.toCharArray()§§;
Arrays.sort(ca);
String key = §§new String(ca)§§;                         // char[] 不能直接当 Map Key！
String sub = s.substring(l, r);                          // 左闭右开 [l, r)

StringBuilder sb = new StringBuilder();
sb.append('(');
§§sb.deleteCharAt(sb.length() - 1)§§;                    // 回溯撤销最后一个字符
sb.reverse();
boolean isNum = §§Character.isDigit(c)§§;
int[] cnt = new int[26]; cnt[c - 'a']++;`
  },
  {
    id: 'trap',
    title: 'Java 手撕防翻车铁律',
    tip: '提交前检查边界、溢出和对象比较',
    code: `int mid = §§l + (r - l) / 2§§;                           // 防 (l + r) 溢出
// 1) Integer 比较值用 equals()，别用 ==（不能依赖对象缓存）
// 2) 比较器使用 Integer.compare(a, b)，异号整数相减可能溢出
// 3) 437 路径总和/98 验证BST 必须用 long / Long.MIN_VALUE 防 int 溢出
// 4) 网格四方向统一背死：
int[][] dirs = §§{{1, 0}, {-1, 0}, {0, 1}, {0, -1}}§§;`
  }
];

const ACM_TEMPLATES = [
  {
    id: 'acm_interview',
    title: '面试自测 · 在 main 里构造输入',
    when: '用 main 调用自己写的解法，快速检查样例',
    pitfall: '将 twoSum 方法放进 Main 类，数组用 Arrays.toString 打印。',
    code: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        int[] res = new Main().twoSum(§§new int[]{2, 7, 11, 15}§§, 9);
        System.out.println(§§Arrays.toString(res)§§);
    }
}`
  },
  {
    id: 'acm_io',
    title: '笔试通用 Scanner 极简读入（读数组 / 矩阵 / 字符串）',
    when: '按题面读入 n、k 和 n 个整数。数据量大时可改用 BufferedReader。',
    pitfall: 'sc.nextInt() 后面如果紧跟 sc.nextLine() 会读到残留回车；纯读单词/字符串用 sc.next() 最稳！',
    code: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = §§new Scanner(System.in)§§;
        int n = §§sc.nextInt()§§, k = sc.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) nums[i] = §§sc.nextInt()§§;
        System.out.println(Arrays.toString(new Main().solve(nums, k)));
    }
    int[] solve(int[] nums, int k) { return nums; }
}`
  },
  {
    id: 'acm_list',
    title: '极简链表 ACM：1 行定义 + 2 行建链 + 1 行打印',
    when: '反转链表、K个一组翻转、删倒数第N节点等所有单链表题',
    pitfall: '用 while (sc.hasNextInt()) 直接读整条链表，for 循环 1 行打印，零冗余工具方法！',
    code: `static class ListNode { int val; ListNode next; ListNode(int v) { val = v; } ListNode(int v, ListNode n) { val = v; next = n; } }

public static void main(String[] args) {
    Scanner sc = new Scanner(System.in);
    ListNode d = new ListNode(0), p = d;
    while (§§sc.hasNextInt()§§) { p.next = §§new ListNode(sc.nextInt())§§; p = p.next; }
    for (ListNode r = new Main().reverseList(d.next); r != null; r = r.next) System.out.print(§§r.val + " "§§);
}`
  },
  {
    id: 'acm_tree',
    title: '极简二叉树 ACM：1 行定义 + 层序数组建树（支持 null）',
    when: '输入 "1 2 3 null 4" 建二叉树跑层序/LCA/最大路径和',
    pitfall: '按空格 split 后用队列逐个挂 left / right，遇到 "null" 跳过就行。',
    code: `static class TreeNode { int val; TreeNode left, right; TreeNode(int v) { val = v; } }

static TreeNode buildTree(String s) {
    String[] a = s.trim().split("\\\\s+");
    if (a.length == 0 || a[0].isEmpty() || a[0].equals("null")) return null;
    TreeNode root = new TreeNode(Integer.parseInt(a[0]));
    Queue<TreeNode> q = new ArrayDeque<>(); q.offer(root);
    for (int i = 1; i < a.length && !q.isEmpty(); ) {
        TreeNode c = §§q.poll()§§;
        if (!a[i].equals("null")) { c.left = new TreeNode(Integer.parseInt(a[i])); §§q.offer(c.left)§§; }
        if (++i < a.length && !a[i].equals("null")) { c.right = new TreeNode(Integer.parseInt(a[i])); §§q.offer(c.right)§§; }
        i++;
    }
    return root;
}`
  }
];

// ==================== 100 题 极简 Scanner 邪修 ACM 生成器 ====================
const ACM_SPECS = {
  1:   { kind: 'arr_k', fn: 'twoSum', ret: 'arr', desc: '第1行 n target；第2行 n 个整数；输出两数下标', in: '4 9\n2 7 11 15', out: '[0, 1]' },
  49:  { kind: 'str_arr', fn: 'groupAnagrams', ret: 'val', desc: '1行空格分隔的字符串；输出分组结果', in: 'eat tea tan ate nat bat', out: '[[eat, tea, ate], [tan, nat], [bat]]' },
  128: { kind: 'arr', fn: 'longestConsecutive', ret: 'val', desc: '第1行 n；第2行 n 个整数；输出最长连续长度', in: '6\n100 4 200 1 3 2', out: '4' },
  560: { kind: 'arr_k', fn: 'subarraySum', ret: 'val', desc: '第1行 n k；第2行 n 个整数；输出子数组个数', in: '3 2\n1 1 1', out: '2' },
  437: { kind: 'tree_k', fn: 'pathSum', ret: 'val', desc: '第1行 targetSum；第2行层序二叉树(null表空)；输出路径数', in: '8\n10 5 -3 3 2 null 11 3 -2 null 1', out: '3' },
  138: { kind: 'list_random', fn: 'copyRandomList', ret: 'custom', desc: '第1行 n；后 n 行每行 val randomIdx(-1表空)；输出复制后 val:randomVal', in: '3\n7 -1\n13 0\n11 2', out: '7:null 13:7 11:11' },
  283: { kind: 'arr', fn: 'moveZeroes', ret: 'void_arr', desc: '第1行 n；第2行 n 个整数；输出移动零后的数组', in: '5\n0 1 0 3 12', out: '[1, 3, 12, 0, 0]' },
  11:  { kind: 'arr', fn: 'maxArea', ret: 'val', desc: '第1行 n；第2行 n 个柱高；输出最大盛水量', in: '9\n1 8 6 2 5 4 8 3 7', out: '49' },
  15:  { kind: 'arr', fn: 'threeSum', ret: 'val', desc: '第1行 n；第2行 n 个整数；输出和为0的三元组', in: '6\n-1 0 1 2 -1 -4', out: '[[-1, -1, 2], [-1, 0, 1]]' },
  42:  { kind: 'arr', fn: 'trap', ret: 'val', desc: '第1行 n；第2行 n 个柱高；输出接雨水总量', in: '12\n0 1 0 2 1 0 1 3 2 1 2 1', out: '6' },
  75:  { kind: 'arr', fn: 'sortColors', ret: 'void_arr', desc: '第1行 n；第2行仅含0/1/2的数组；输出排序后数组', in: '6\n2 0 2 1 1 0', out: '[0, 0, 1, 1, 2, 2]' },
  287: { kind: 'arr', fn: 'findDuplicate', ret: 'val', desc: '第1行 n+1；第2行 n+1 个数；输出唯一重复数', in: '5\n1 3 4 2 2', out: '2' },
  5:   { kind: 'str', fn: 'longestPalindrome', ret: 'val', desc: '1行字符串 s；输出最长回文子串', in: 'babad', out: 'bab' },
  3:   { kind: 'str', fn: 'lengthOfLongestSubstring', ret: 'val', desc: '1 行 ASCII 字符串，保留首尾空格。输出无重复最长子串长度', in: 'abcabcbb', out: '3' },
  438: { kind: 'two_str', fn: 'findAnagrams', ret: 'val', desc: '第1行 s；第2行 p；输出所有异位词起始下标', in: 'cbaebabacd\nabc', out: '[0, 6]' },
  76:  { kind: 'two_str', fn: 'minWindow', ret: 'val', desc: '第1行 s；第2行 t；输出最小覆盖子串', in: 'ADOBECODEBANC\nABC', out: 'BANC' },
  239: { kind: 'arr_k', fn: 'maxSlidingWindow', ret: 'arr', desc: '第1行 n k；第2行 n 个整数；输出各窗口最大值', in: '8 3\n1 3 -1 -3 5 3 6 7', out: '[3, 3, 5, 5, 6, 7]' },
  56:  { kind: 'intervals', fn: 'merge', ret: 'mat', desc: '第1行区间数 n；后 n 行每行 l r；输出合并后区间', in: '4\n1 3\n2 6\n8 10\n15 18', out: '[[1, 6], [8, 10], [15, 18]]' },
  189: { kind: 'arr_k', fn: 'rotate', ret: 'void_arr', desc: '第1行 n k；第2行 n 个整数；输出右移 k 位结果', in: '7 3\n1 2 3 4 5 6 7', out: '[5, 6, 7, 1, 2, 3, 4]' },
  238: { kind: 'arr', fn: 'productExceptSelf', ret: 'arr', desc: '第1行 n；第2行 n 个整数；输出除自身外乘积', in: '4\n1 2 3 4', out: '[24, 12, 8, 6]' },
  41:  { kind: 'arr', fn: 'firstMissingPositive', ret: 'val', desc: '第1行 n；第2行 n 个整数；输出缺失最小正整数', in: '4\n3 4 -1 1', out: '2' },
  73:  { kind: 'mat_int', fn: 'setZeroes', ret: 'void_mat', desc: '第1行 m n；后 m 行矩阵；输出置零后矩阵', in: '3 3\n1 1 1\n1 0 1\n1 1 1', out: '[[1, 0, 1], [0, 0, 0], [1, 0, 1]]' },
  54:  { kind: 'mat_int', fn: 'spiralOrder', ret: 'val', desc: '第1行 m n；后 m 行矩阵；输出顺时针螺旋序', in: '3 3\n1 2 3\n4 5 6\n7 8 9', out: '[1, 2, 3, 6, 9, 8, 7, 4, 5]' },
  48:  { kind: 'mat_int', fn: 'rotate', ret: 'void_mat', desc: '第1行 n n；后 n 行矩阵；输出顺时针旋转90°矩阵', in: '3 3\n1 2 3\n4 5 6\n7 8 9', out: '[[7, 4, 1], [8, 5, 2], [9, 6, 3]]' },
  240: { kind: 'mat_int_t', fn: 'searchMatrix', ret: 'val', desc: '第1行 m n target；后 m 行矩阵；输出 true/false', in: '3 3 5\n1 4 7\n2 5 8\n3 6 9', out: 'true' },
  118: { kind: 'one_int', fn: 'generate', ret: 'val', desc: '1行整数 numRows；输出杨辉三角前 n 行', in: '4', out: '[[1], [1, 1], [1, 2, 1], [1, 3, 3, 1]]' },
  206: { kind: 'list1', fn: 'reverseList', ret: 'list', desc: '1行空格分隔的链表值；输出反转后的链表', in: '1 2 3 4 5', out: '5 4 3 2 1' },
  21:  { kind: 'list2', fn: 'mergeTwoLists', ret: 'list', desc: '第1行链表1；第2行链表2；输出合并后升序链表', in: '1 2 4\n1 3 4', out: '1 1 2 3 4 4' },
  2:   { kind: 'list2', fn: 'addTwoNumbers', ret: 'list', desc: '第1行逆序数1；第2行逆序数2；输出相加后链表', in: '2 4 3\n5 6 4', out: '7 0 8' },
  19:  { kind: 'list1_k', fn: 'removeNthFromEnd', ret: 'list', desc: '第1行 n；第2行链表值；输出删除倒数第 n 节点后链表', in: '2\n1 2 3 4 5', out: '1 2 3 5' },
  24:  { kind: 'list1', fn: 'swapPairs', ret: 'list', desc: '1行链表值；输出两两交换后的链表', in: '1 2 3 4', out: '2 1 4 3' },
  25:  { kind: 'list1_k', fn: 'reverseKGroup', ret: 'list', desc: '第1行 k；第2行链表值；输出 K 个一组翻转后链表', in: '2\n1 2 3 4 5', out: '2 1 4 3 5' },
  148: { kind: 'list1', fn: 'sortList', ret: 'list', desc: '1行无序链表值；输出升序排序后链表', in: '4 2 1 3', out: '1 2 3 4' },
  23:  { kind: 'list_k', fn: 'mergeKLists', ret: 'list', desc: '第1行链表个数 k；后 k 行每行一条升序链表；输出合并结果', in: '3\n1 4 5\n1 3 4\n2 6', out: '1 1 2 3 4 4 5 6' },
  160: { kind: 'list_inter', fn: 'getIntersectionNode', ret: 'custom', desc: '第1行A独有段；第2行B独有段；第3行公共尾段；输出交点值', in: '4 1\n5 6 1\n8 4 5', out: '8' },
  141: { kind: 'list_cycle', fn: 'hasCycle', ret: 'val', desc: '第1行环入口下标 pos(-1表无环)；第2行链表值；输出是否有环', in: '1\n3 2 0 -4', out: 'true' },
  142: { kind: 'list_cycle', fn: 'detectCycle', ret: 'node_val', desc: '第1行环入口下标 pos(-1表无环)；第2行链表值；输出入口节点值，无环输出 -1', in: '1\n3 2 0 -4', out: '2' },
  234: { kind: 'list1', fn: 'isPalindrome', ret: 'val', desc: '1行链表值；输出是否为回文链表', in: '1 2 2 1', out: 'true' },
  94:  { kind: 'tree', fn: 'inorderTraversal', ret: 'val', desc: '1行层序二叉树(null表空)；输出中序遍历', in: '1 null 2 3', out: '[1, 3, 2]' },
  104: { kind: 'tree', fn: 'maxDepth', ret: 'val', desc: '1行层序二叉树；输出最大深度', in: '3 9 20 null null 15 7', out: '3' },
  226: { kind: 'tree', fn: 'invertTree', ret: 'tree', desc: '1行层序二叉树；输出翻转后的层序遍历（省略空节点）', in: '4 2 7 1 3 6 9', out: '4 7 2 9 6 3 1' },
  101: { kind: 'tree', fn: 'isSymmetric', ret: 'val', desc: '1行层序二叉树；输出是否轴对称', in: '1 2 2 3 4 4 3', out: 'true' },
  543: { kind: 'tree', fn: 'diameterOfBinaryTree', ret: 'val', desc: '1行层序二叉树；输出树的直径(边数)', in: '1 2 3 4 5', out: '3' },
  124: { kind: 'tree', fn: 'maxPathSum', ret: 'val', desc: '1行层序二叉树；输出最大路径和', in: '-10 9 20 null null 15 7', out: '42' },
  236: { kind: 'tree_pq', fn: 'lowestCommonAncestor', ret: 'custom', desc: '第1行 pVal qVal；第2行层序二叉树；输出最近公共祖先值', in: '5 1\n3 5 1 6 2 0 8 null null 7 4', out: '3' },
  114: { kind: 'tree', fn: 'flatten', ret: 'tree_right', desc: '1行层序二叉树；输出展平后的右链序列', in: '1 2 5 3 4 null 6', out: '1 2 3 4 5 6' },
  105: { kind: 'two_arr_same', fn: 'buildTree', ret: 'tree', desc: '第1行 n；第2行前序；第3行中序；输出建树后的层序（省略空节点）', in: '5\n3 9 20 15 7\n9 3 15 20 7', out: '3 9 20 15 7' },
  108: { kind: 'arr', fn: 'sortedArrayToBST', ret: 'tree', desc: '第1行 n；第2行升序数组；输出平衡BST层序（省略空节点）', in: '5\n-10 -3 0 5 9', out: '0 -10 5 -3 9' },
  98:  { kind: 'tree', fn: 'isValidBST', ret: 'val', desc: '1行层序二叉树；输出是否为合法BST', in: '2 1 3', out: 'true' },
  102: { kind: 'tree', fn: 'levelOrder', ret: 'val', desc: '1行层序二叉树；输出分层遍历结果', in: '3 9 20 null null 15 7', out: '[[3], [9, 20], [15, 7]]' },
  199: { kind: 'tree', fn: 'rightSideView', ret: 'val', desc: '1行层序二叉树；输出右视图列表', in: '1 2 3 null 5 null 4', out: '[1, 3, 4]' },
  230: { kind: 'tree_k', fn: 'kthSmallest', ret: 'val', desc: '第1行 k；第2行层序BST；输出第 k 小元素', in: '1\n3 1 4 null 2', out: '1' },
  200: { kind: 'mat_char', fn: 'numIslands', ret: 'val', desc: '第1行 m n；后 m 行每行连续0/1字符；输出岛屿数', in: '4 5\n11110\n11010\n11000\n00000', out: '1' },
  994: { kind: 'mat_int', fn: 'orangesRotting', ret: 'val', desc: '第1行 m n；后 m 行 0/1/2 网格；输出最少腐烂分钟数', in: '3 3\n2 1 1\n1 1 0\n0 1 1', out: '4' },
  207: { kind: 'course', fn: 'canFinish', ret: 'val', desc: '第1行课程数 n 与依赖边数 m；后 m 行每行 a b；输出能否修完', in: '2 1\n1 0', out: 'true' },
  46:  { kind: 'arr', fn: 'permute', ret: 'val', desc: '第1行 n；第2行 n 个不同整数；输出所有全排列', in: '2\n1 2', out: '[[1, 2], [2, 1]]' },
  78:  { kind: 'arr', fn: 'subsets', ret: 'val', desc: '第1行 n；第2行 n 个不同整数；输出所有子集', in: '2\n1 2', out: '[[], [1], [1, 2], [2]]' },
  17:  { kind: 'str', fn: 'letterCombinations', ret: 'val', desc: '1行数字串；输出所有字母组合', in: '23', out: '[ad, ae, af, bd, be, bf, cd, ce, cf]' },
  39:  { kind: 'arr_k', fn: 'combinationSum', ret: 'val', desc: '第1行 n target；第2行候选数组；输出所有组合', in: '4 7\n2 3 6 7', out: '[[2, 2, 3], [7]]' },
  22:  { kind: 'one_int', fn: 'generateParenthesis', ret: 'val', desc: '1行整数 n；输出所有合法括号组合', in: '2', out: '[(()), ()()]' },
  79:  { kind: 'mat_char_w', fn: 'exist', ret: 'val', desc: '第1行 m n；第2行目标词 word；后 m 行字符网格；输出 true/false', in: '3 4\nABCCED\nABCE\nSFCS\nADEE', out: 'true' },
  131: { kind: 'str', fn: 'partition', ret: 'val', desc: '1行字符串 s；输出所有回文分割方案', in: 'aab', out: '[[a, a, b], [aa, b]]' },
  51:  { kind: 'one_int', fn: 'solveNQueens', ret: 'val', desc: '1行整数 n；输出所有 N 皇后棋盘摆法', in: '4', out: '[[.Q.., ...Q, Q..., ..Q.], [..Q., Q..., ...Q, .Q..]]' },
  35:  { kind: 'arr_k', fn: 'searchInsert', ret: 'val', desc: '第1行 n target；第2行升序数组；输出插入下标', in: '4 5\n1 3 5 6', out: '2' },
  74:  { kind: 'mat_int_t', fn: 'searchMatrix', ret: 'val', desc: '第1行 m n target；后 m 行有序矩阵；输出 true/false', in: '3 4 3\n1 3 5 7\n10 11 16 20\n23 30 34 60', out: 'true' },
  34:  { kind: 'arr_k', fn: 'searchRange', ret: 'arr', desc: '第1行 n target；第2行升序数组；输出首尾下标', in: '6 8\n5 7 7 8 8 10', out: '[3, 4]' },
  33:  { kind: 'arr_k', fn: 'search', ret: 'val', desc: '第1行 n target；第2行旋转有序数组；输出 target 下标', in: '7 0\n4 5 6 7 0 1 2', out: '4' },
  153: { kind: 'arr', fn: 'findMin', ret: 'val', desc: '第1行 n；第2行旋转有序数组；输出最小值', in: '5\n3 4 5 1 2', out: '1' },
  4:   { kind: 'two_arr', fn: 'findMedianSortedArrays', ret: 'val', desc: '第1行 m n；第2行有序数组A；第3行有序数组B；输出中位数', in: '2 1\n1 3\n2', out: '2.0' },
  20:  { kind: 'str', fn: 'isValid', ret: 'val', desc: '1行括号字符串；输出是否有效', in: '()[]{}', out: 'true' },
  155: { kind: 'design_minstack', fn: 'MinStack', ret: 'custom', desc: '每行一条指令：push x / pop / top / getMin；输出查询结果', in: 'push -2\npush 0\npush -3\ngetMin\npop\ntop\ngetMin', out: '-3\n0\n-2' },
  394: { kind: 'str', fn: 'decodeString', ret: 'val', desc: '1行编码字符串；输出解码后字符串', in: '3[a2[c]]', out: 'accaccacc' },
  739: { kind: 'arr', fn: 'dailyTemperatures', ret: 'arr', desc: '第1行 n；第2行每日温度；输出等待升温天数', in: '8\n73 74 75 71 69 72 76 73', out: '[1, 1, 4, 2, 1, 1, 0, 0]' },
  84:  { kind: 'arr', fn: 'largestRectangleArea', ret: 'val', desc: '第1行 n；第2行柱子高度；输出最大矩形面积', in: '6\n2 1 5 6 2 3', out: '10' },
  32:  { kind: 'str', fn: 'longestValidParentheses', ret: 'val', desc: '1行括号串；输出最长有效括号长度', in: ')()())', out: '4' },
  215: { kind: 'arr_k', fn: 'findKthLargest', ret: 'val', desc: '第1行 n k；第2行数组；输出第 k 大元素', in: '6 2\n3 2 1 5 6 4', out: '5' },
  347: { kind: 'arr_k', fn: 'topKFrequent', ret: 'arr_sorted', desc: '第1行 n k；第2行数组；输出前 k 高频元素(升序打印)', in: '6 2\n1 1 1 2 2 3', out: '[1, 2]' },
  295: { kind: 'design_median', fn: 'MedianFinder', ret: 'custom', desc: '每行指令：add x / median；输出每次查询的中位数', in: 'add 1\nadd 2\nmedian\nadd 3\nmedian', out: '1.5\n2.0' },
  146: { kind: 'design_lru', fn: 'LRUCache', ret: 'custom', desc: '第1行容量 cap；后每行 put k v 或 get k；输出每次 get 结果', in: '2\nput 1 1\nput 2 2\nget 1\nput 3 3\nget 2', out: '1\n-1' },
  208: { kind: 'design_trie', fn: 'Trie', ret: 'custom', desc: '每行指令：insert w / search w / startsWith p；输出查询布尔值', in: 'insert apple\nsearch apple\nsearch app\nstartsWith app\ninsert app\nsearch app', out: 'true\nfalse\ntrue\ntrue' },
  121: { kind: 'arr', fn: 'maxProfit', ret: 'val', desc: '第1行 n；第2行每日股价；输出单次买卖最大利润', in: '6\n7 1 5 3 6 4', out: '5' },
  55:  { kind: 'arr', fn: 'canJump', ret: 'val', desc: '第1行 n；第2行每格最大步长；输出能否到达终点', in: '5\n2 3 1 1 4', out: 'true' },
  45:  { kind: 'arr', fn: 'jump', ret: 'val', desc: '第1行 n；第2行每格最大步长；输出最少跳跃次数', in: '5\n2 3 1 1 4', out: '2' },
  763: { kind: 'str', fn: 'partitionLabels', ret: 'val', desc: '1行小写字符串；输出划分各段长度', in: 'ababcbacadefegdehijhklij', out: '[9, 7, 8]' },
  136: { kind: 'arr', fn: 'singleNumber', ret: 'val', desc: '第1行 n；第2行数组；输出唯一只出现一次的数', in: '5\n4 1 2 1 2', out: '4' },
  169: { kind: 'arr', fn: 'majorityElement', ret: 'val', desc: '第1行 n；第2行数组；输出多数元素', in: '7\n2 2 1 1 1 2 2', out: '2' },
  31:  { kind: 'arr', fn: 'nextPermutation', ret: 'void_arr', desc: '第1行 n；第2行排列数组；输出下一个更大排列', in: '3\n1 2 3', out: '[1, 3, 2]' },
  70:  { kind: 'one_int', fn: 'climbStairs', ret: 'val', desc: '1行整数 n；输出爬到第 n 阶方法数', in: '5', out: '8' },
  198: { kind: 'arr', fn: 'rob', ret: 'val', desc: '第1行 n；第2行每间房金额；输出最高偷窃金额', in: '4\n2 7 9 3', out: '11' },
  53:  { kind: 'arr', fn: 'maxSubArray', ret: 'val', desc: '第1行 n；第2行数组；输出最大连续子数组和', in: '9\n-2 1 -3 4 -1 2 1 -5 4', out: '6' },
  152: { kind: 'arr', fn: 'maxProduct', ret: 'val', desc: '第1行 n；第2行数组；输出最大连续子数组乘积', in: '4\n2 3 -2 4', out: '6' },
  300: { kind: 'arr', fn: 'lengthOfLIS', ret: 'val', desc: '第1行 n；第2行数组；输出最长递增子序列长度', in: '8\n10 9 2 5 3 7 101 18', out: '4' },
  279: { kind: 'one_int', fn: 'numSquares', ret: 'val', desc: '1行正整数 n；输出最少完全平方数个数', in: '12', out: '3' },
  322: { kind: 'arr_k', fn: 'coinChange', ret: 'val', desc: '第1行硬币种数 n 和 amount；第2行各硬币面额；输出最少硬币数', in: '3 11\n1 2 5', out: '3' },
  139: { kind: 'str_dict', fn: 'wordBreak', ret: 'val', desc: '第1行字符串 s；第2行空格分隔字典词；输出能否拆分', in: 'leetcode\nleet code', out: 'true' },
  416: { kind: 'arr', fn: 'canPartition', ret: 'val', desc: '第1行 n；第2行正整数数组；输出能否等和分割', in: '4\n1 5 11 5', out: 'true' },
  62:   { kind: 'two_int', fn: 'uniquePaths', ret: 'val', desc: '1行 m n；输出 m×n 网格左上到右下路径数', in: '3 7', out: '28' },
  64:   { kind: 'mat_int', fn: 'minPathSum', ret: 'val', desc: '第1行 m n；后 m 行网格；输出最小路径和', in: '3 3\n1 3 1\n1 5 1\n4 2 1', out: '7' },
  1143: { kind: 'two_str', fn: 'longestCommonSubsequence', ret: 'val', desc: '第1行 s1；第2行 s2；输出最长公共子序列长度', in: 'abcde\nace', out: '3' },
  72:   { kind: 'two_str', fn: 'minDistance', ret: 'val', desc: '第1行 word1；第2行 word2；输出最少编辑距离', in: 'horse\nros', out: '3' }
};

function indentBlock(code, spaces) {
  const pad = ' '.repeat(spaces);
  return code.split('\n').map(l => (l.length ? pad + l : '')).join('\n');
}

function buildAcmProgram(p, submission) {
  const sp = ACM_SPECS[p.id];
  const receiver = submission === undefined ? "Main" : "Solution";
  const helpers = [];
  const addHelper = (h) => { if (!helpers.includes(h)) helpers.push(h); };
  let mainBody = '';

  const printCall = (callExpr, ret) => {
    if (ret === 'val') return `System.out.println(§§${callExpr}§§);`;
    if (ret === 'arr') return `System.out.println(§§Arrays.toString(${callExpr})§§);`;
    if (ret === 'arr_sorted') return `int[] res = §§${callExpr}§§;\n        Arrays.sort(res);\n        System.out.println(Arrays.toString(res));`;
    if (ret === 'void_arr') return `§§${callExpr}§§;\n        System.out.println(Arrays.toString(nums));`;
    if (ret === 'mat') return `System.out.println(§§Arrays.deepToString(${callExpr})§§);`;
    if (ret === 'void_mat') return `§§${callExpr}§§;\n        System.out.println(Arrays.deepToString(mat));`;
    if (ret === 'list') return `for (ListNode r = §§${callExpr}§§; r != null; r = r.next) System.out.print(r.val + " ");`;
    if (ret === 'node_val') return `ListNode r = §§${callExpr}§§;\n        System.out.println(r == null ? -1 : r.val);`;
    if (ret === 'tree') return `printTree(§§${callExpr}§§);`;
    if (ret === 'tree_right') return `§§${callExpr}§§;\n        for (TreeNode p = root; p != null; p = p.right) System.out.print(p.val + " ");`;
    return `${callExpr};`;
  };

  const call = (args) => `new ${receiver}().${sp.fn}(${args})`;
  const k = sp.kind;

  if (k === 'arr') {
    mainBody = `int n = §§sc.nextInt()§§;
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) nums[i] = §§sc.nextInt()§§;
        ${printCall(call('nums'), sp.ret)}`;
  } else if (k === 'arr_k') {
    mainBody = `int n = sc.nextInt(), k = §§sc.nextInt()§§;
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) nums[i] = §§sc.nextInt()§§;
        ${printCall(call('nums, k'), sp.ret)}`;
  } else if (k === 'two_arr') {
    mainBody = `int m = sc.nextInt(), n = §§sc.nextInt()§§;
        int[] a = new int[m], b = new int[n];
        for (int i = 0; i < m; i++) a[i] = sc.nextInt();
        for (int i = 0; i < n; i++) b[i] = §§sc.nextInt()§§;
        ${printCall(call('a, b'), sp.ret)}`;
  } else if (k === 'two_arr_same') {
    mainBody = `int n = sc.nextInt();
        int[] pre = new int[n], in = new int[n];
        for (int i = 0; i < n; i++) pre[i] = §§sc.nextInt()§§;
        for (int i = 0; i < n; i++) in[i] = §§sc.nextInt()§§;
        ${printCall(call('pre, in'), sp.ret)}`;
  } else if (k === 'str') {
    mainBody = `String s = §§sc.nextLine()§§;
        ${printCall(call('s'), sp.ret)}`;
  } else if (k === 'two_str') {
    mainBody = `String s1 = §§sc.nextLine()§§, s2 = §§sc.nextLine()§§;
        ${printCall(call('s1, s2'), sp.ret)}`;
  } else if (k === 'str_arr') {
    mainBody = `String[] strs = §§sc.nextLine().trim().split("\\\\s+")§§;
        ${printCall(call('strs'), sp.ret)}`;
  } else if (k === 'str_dict') {
    mainBody = `String s = sc.nextLine().trim();
        List<String> dict = §§Arrays.asList(sc.nextLine().trim().split("\\\\s+"))§§;
        ${printCall(call('s, dict'), sp.ret)}`;
  } else if (k === 'one_int') {
    mainBody = `int n = §§sc.nextInt()§§;
        ${printCall(call('n'), sp.ret)}`;
  } else if (k === 'two_int') {
    mainBody = `int m = §§sc.nextInt()§§, n = §§sc.nextInt()§§;
        ${printCall(call('m, n'), sp.ret)}`;
  } else if (k === 'intervals') {
    mainBody = `int n = sc.nextInt();
        int[][] intervals = new int[n][2];
        for (int i = 0; i < n; i++) { intervals[i][0] = §§sc.nextInt()§§; intervals[i][1] = sc.nextInt(); }
        ${printCall(call('intervals'), sp.ret)}`;
  } else if (k === 'mat_int') {
    mainBody = `int m = sc.nextInt(), n = sc.nextInt();
        int[][] mat = new int[m][n];
        for (int i = 0; i < m; i++) for (int j = 0; j < n; j++) mat[i][j] = §§sc.nextInt()§§;
        ${printCall(call('mat'), sp.ret)}`;
  } else if (k === 'mat_int_t') {
    mainBody = `int m = sc.nextInt(), n = sc.nextInt(), target = §§sc.nextInt()§§;
        int[][] mat = new int[m][n];
        for (int i = 0; i < m; i++) for (int j = 0; j < n; j++) mat[i][j] = §§sc.nextInt()§§;
        ${printCall(call('mat, target'), sp.ret)}`;
  } else if (k === 'mat_char') {
    mainBody = `int m = sc.nextInt(), n = sc.nextInt();
        char[][] grid = new char[m][n];
        for (int i = 0; i < m; i++) grid[i] = §§sc.next().toCharArray()§§;
        ${printCall(call('grid'), sp.ret)}`;
  } else if (k === 'mat_char_w') {
    mainBody = `int m = sc.nextInt(), n = sc.nextInt();
        String word = §§sc.next()§§;
        char[][] board = new char[m][n];
        for (int i = 0; i < m; i++) board[i] = §§sc.next().toCharArray()§§;
        ${printCall(call('board, word'), sp.ret)}`;
  } else if (k === 'course') {
    mainBody = `int n = sc.nextInt(), m = sc.nextInt();
        int[][] pre = new int[m][2];
        for (int i = 0; i < m; i++) { pre[i][0] = §§sc.nextInt()§§; pre[i][1] = sc.nextInt(); }
        ${printCall(call('n, pre'), sp.ret)}`;
  } else if (k === 'list1') {
    mainBody = `ListNode d = new ListNode(0), p = d;
        while (§§sc.hasNextInt()§§) { p.next = new ListNode(sc.nextInt()); p = p.next; }
        ${printCall(call('d.next'), sp.ret)}`;
    addHelper('ListNode');
  } else if (k === 'list1_k') {
    mainBody = `int k = sc.nextInt();
        ListNode d = new ListNode(0), p = d;
        while (§§sc.hasNextInt()§§) { p.next = new ListNode(sc.nextInt()); p = p.next; }
        ${printCall(call('d.next, k'), sp.ret)}`;
    addHelper('ListNode');
  } else if (k === 'list2') {
    mainBody = `ListNode l1 = §§buildList(sc.nextLine())§§;
        ListNode l2 = §§buildList(sc.nextLine())§§;
        ${printCall(call('l1, l2'), sp.ret)}`;
    addHelper('ListNode'); addHelper('buildList');
  } else if (k === 'list_k') {
    mainBody = `int k = Integer.parseInt(sc.nextLine().trim());
        ListNode[] lists = new ListNode[k];
        for (int i = 0; i < k; i++) lists[i] = §§buildList(sc.nextLine())§§;
        ${printCall(call('lists'), sp.ret)}`;
    addHelper('ListNode'); addHelper('buildList');
  } else if (k === 'list_cycle') {
    mainBody = `int pos = sc.nextInt();
        ListNode d = new ListNode(0), p = d, entry = null;
        for (int i = 0; §§sc.hasNextInt()§§; i++) {
            p.next = new ListNode(sc.nextInt()); p = p.next;
            if (i == pos) entry = p;
        }
        if (pos >= 0) §§p.next = entry§§;
        ${printCall(call('d.next'), sp.ret)}`;
    addHelper('ListNode');
  } else if (k === 'list_inter') {
    mainBody = `ListNode a = buildList(sc.nextLine()), b = buildList(sc.nextLine()), c = §§buildList(sc.nextLine())§§;
        a = link(a, c); b = §§link(b, c)§§;
        ListNode r = new ${receiver}().getIntersectionNode(a, b);
        System.out.println(r == null ? "null" : r.val);`;
    addHelper('ListNode'); addHelper('buildList'); addHelper('link');
  } else if (k === 'list_random') {
    mainBody = `int n = sc.nextInt();
        Node[] a = new Node[n]; int[] ri = new int[n];
        for (int i = 0; i < n; i++) { a[i] = §§new Node(sc.nextInt())§§; ri[i] = sc.nextInt(); }
        for (int i = 0; i < n; i++) {
            if (i + 1 < n) a[i].next = a[i + 1];
            if (ri[i] >= 0) §§a[i].random = a[ri[i]]§§;
        }
        for (Node c = new ${receiver}().copyRandomList(n == 0 ? null : a[0]); c != null; c = c.next)
            System.out.print(c.val + ":" + (c.random == null ? "null" : c.random.val) + " ");`;
    addHelper('RandomNode');
  } else if (k === 'tree') {
    mainBody = `TreeNode root = §§buildTree(sc.nextLine())§§;
        ${printCall(call('root'), sp.ret)}`;
    addHelper('TreeNode'); addHelper('buildTree');
  } else if (k === 'tree_k') {
    mainBody = `int k = Integer.parseInt(sc.nextLine().trim());
        TreeNode root = §§buildTree(sc.nextLine())§§;
        ${printCall(call('root, k'), sp.ret)}`;
    addHelper('TreeNode'); addHelper('buildTree');
  } else if (k === 'tree_pq') {
    mainBody = `String[] pq = sc.nextLine().trim().split("\\\\s+");
        TreeNode root = §§buildTree(sc.nextLine())§§;
        TreeNode p = find(root, Integer.parseInt(pq[0])), q = §§find(root, Integer.parseInt(pq[1]))§§;
        System.out.println(new ${receiver}().lowestCommonAncestor(root, p, q).val);`;
    addHelper('TreeNode'); addHelper('buildTree'); addHelper('find');
  } else if (k === 'design_lru') {
    mainBody = `LRUCache lru = §§new LRUCache(sc.nextInt())§§;
        while (sc.hasNext()) {
            String op = sc.next();
            if (op.equals("put")) §§lru.put(sc.nextInt(), sc.nextInt())§§;
            else System.out.println(§§lru.get(sc.nextInt())§§);
        }`;
  } else if (k === 'design_minstack') {
    mainBody = `MinStack stk = §§new MinStack()§§;
        while (sc.hasNext()) {
            String op = sc.next();
            if (op.equals("push")) §§stk.push(sc.nextInt())§§;
            else if (op.equals("pop")) stk.pop();
            else if (op.equals("top")) System.out.println(stk.top());
            else System.out.println(§§stk.getMin()§§);
        }`;
  } else if (k === 'design_median') {
    mainBody = `MedianFinder mf = §§new MedianFinder()§§;
        while (sc.hasNext()) {
            if (sc.next().equals("add")) §§mf.addNum(sc.nextInt())§§;
            else System.out.println(§§mf.findMedian()§§);
        }`;
  } else if (k === 'design_trie') {
    mainBody = `Trie trie = §§new Trie()§§;
        while (sc.hasNext()) {
            String op = sc.next(), w = sc.next();
            if (op.equals("insert")) §§trie.insert(w)§§;
            else if (op.equals("search")) System.out.println(§§trie.search(w)§§);
            else System.out.println(trie.startsWith(w));
        }`;
  }

  if (sp.ret === 'tree') { addHelper('TreeNode'); addHelper('printTree'); }
  if (sp.ret === 'tree_right') addHelper('TreeNode');

  const helperCodeMap = {
    ListNode: `static class ListNode { int val; ListNode next; ListNode() {} ListNode(int v) { val = v; } ListNode(int v, ListNode n) { val = v; next = n; } }`,
    TreeNode: `static class TreeNode { int val; TreeNode left, right; TreeNode() {} TreeNode(int v) { val = v; } TreeNode(int v, TreeNode l, TreeNode r) { val = v; left = l; right = r; } }`,
    RandomNode: `static class Node { int val; Node next, random; Node(int v) { val = v; } }`,
    buildList: `static ListNode buildList(String s) {\n    ListNode d = new ListNode(0), p = d;\n    for (String x : s.trim().split("\\\\s+")) if (!x.isEmpty()) { p.next = new ListNode(Integer.parseInt(x)); p = p.next; }\n    return d.next;\n}`,
    link: `static ListNode link(ListNode h, ListNode t) {\n    if (h == null) return t;\n    ListNode p = h; while (p.next != null) p = p.next; p.next = t; return h;\n}`,
    buildTree: `static TreeNode buildTree(String s) {\n    String[] a = s.trim().split("\\\\s+");\n    if (a.length == 0 || a[0].isEmpty() || a[0].equals("null")) return null;\n    TreeNode root = new TreeNode(Integer.parseInt(a[0]));\n    Queue<TreeNode> q = new ArrayDeque<>(); q.offer(root);\n    for (int i = 1; i < a.length && !q.isEmpty(); ) {\n        TreeNode c = q.poll();\n        if (!a[i].equals("null")) { c.left = new TreeNode(Integer.parseInt(a[i])); q.offer(c.left); }\n        if (++i < a.length && !a[i].equals("null")) { c.right = new TreeNode(Integer.parseInt(a[i])); q.offer(c.right); }\n        i++;\n    }\n    return root;\n}`,
    find: `static TreeNode find(TreeNode r, int v) { if (r == null || r.val == v) return r; TreeNode l = find(r.left, v); return l != null ? l : find(r.right, v); }`,
    printTree: `static void printTree(TreeNode root) {\n    if (root == null) return;\n    Queue<TreeNode> q = new ArrayDeque<>(); q.offer(root);\n    while (!q.isEmpty()) {\n        TreeNode c = q.poll(); System.out.print(c.val + " ");\n        if (c.left != null) q.offer(c.left); if (c.right != null) q.offer(c.right);\n    }\n}`
  };

  const helperBlocks = helpers.map(h => indentBlock(helperCodeMap[h], 4)).join('\n');
  const driver = `import java.util.*;

public class Main {
${helperBlocks ? helperBlocks + '\n\n' : ''}    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        ${mainBody}
    }

  `;
  if (submission !== undefined) {
    // Only the driver is generated. Keep the user's text and original line breaks intact.
    const imports = [];
    const body = submission.replace(/^[ \t]*import[ \t]+(?:static[ \t]+)?[\w.$*]+[ \t]*;/gm, line => {
      imports.push(line);
      return '';
    });
    const wrapped = k.startsWith('design_') || /^(?:\s|\/\/[^\n]*\n|\/\*[\s\S]*?\*\/)*(?:(?:public|final)\s+)*class\s+Solution\b/.test(body);
    const prefix = imports.join('\n') + '\n' + driver.replaceAll('§§', '') +
      (wrapped ? 'static\n' : 'static class Solution {\n');
    return { code: prefix + body + (wrapped ? '\n}' : '\n    }\n}'), offset: prefix.split('\n').length - 1 };
  }
  const core = p.code.replaceAll('§§', '').trim();
  const coreBlock = indentBlock(core.startsWith('class ') ? 'static ' + core : core, 4);
  return `${driver}  // ===== 核心题解 =====
${coreBlock}
}`;
}

// ==================== 16大模板场景示例 & 全部100题完整题面/示例/力扣原题链接 ====================
const TPL_DEMOS = {
  hash: '例：给数组 [2,7,11,15] 和 target=9，O(n) 找两数下标；或给 [1,1,1] 和 k=2，求有多少个连续子数组和等于 k。',
  two_ptr: '例：给数组 [0,1,0,3,12] 原地把 0 移到末尾；或给 [-1,0,1,2,-1,-4] 找出所有和为 0 且不重复的三元组。',
  sliding: '例：给字符串 "abcabcbb"，求不含重复字符的最长连续子串长度；或给 s="ADOBECODEBANC"、t="ABC"，求最短覆盖子串。',
  array_mat: '例：给重叠区间 [[1,3],[2,6],[8,10]] 合并成 [[1,6],[8,10]]；或顺时针螺旋打印 m×n 矩阵所有元素。',
  ll_ptr: '例：给单链表 1→2→3→4→5，原地反转为 5→4→3→2→1；或每 k 个一组翻转、合并两个/K个升序链表。',
  ll_cycle: '例：判断单链表里有没有环、有环时找出入环第一个节点、找两条链表的交点、O(1) 空间判断回文链表。',
  tree_dfs: '例：给二叉树根节点 root，求最大深度、翻转左右子树、求任意两节点最长路径（直径/最大路径和）、求最近公共祖先 LCA。',
  tree_bfs: '例：给二叉树根节点 root，按层从上到下输出每一层的节点值（层序遍历），或输出站在右侧能看到的右视图。',
  graph: '例：给 0/1 网格统计相连 1 的岛屿块数；或给多门课的先修依赖关系，判断能否不出现死循环把所有课修完。',
  backtrack: '例：给数组 [1,2,3] 输出全部排列 [[1,2,3],[1,3,2],...]、全部子集、凑 target 的所有组合、合法括号组合或 N 皇后摆法。',
  bsearch: '例：在升序数组 [1,3,5,6] 中用 O(log n) 找第一个 >= target 的位置（插入位置/首尾范围），或在旋转排序数组 [4,5,6,7,0,1,2] 中找目标值。',
  stack: '例：判断 "()[]{}" 括号是否合法；或给每日温度 [73,74,75,71,69,72,76,73]，求每天还要等几天才升温（右边第一个更大值）。',
  heap_design: '例：未排序数组找第 k 大/前 k 高频元素；或手写 O(1) 的 LRU 缓存（get/put 超容量淘汰最久未用）与前缀树 Trie。',
  greedy: '例：给每日股价 [7,1,5,3,6,4] 求买卖一次最大利润；或给跳跃数组 [2,3,1,1,4] 判断能否跳到终点/最少跳几步。',
  dp_1d: '例：爬楼梯/打家劫舍/最大连续子数组和；或给硬币 [1,2,5] 凑总额 11 求最少硬币数（完全背包）、能否平分数组和（01背包）。',
  dp_2d: '例：m×n 网格从左上走到右下的路径数/最小路径和；或给两字符串 "horse" 和 "ros"，求最少增删改几步能互相转换（编辑距离）。'
};

const PROBLEM_DOCS = {
  1: {
    slug: 'two-sum',
    detail: '给定整数数组 nums 和整数目标值 target，请你在数组中找出和为 target 的那两个整数，并返回它们的数组下标。假设每种输入只会对应一个答案，且不能重复使用同一个元素。',
    ex: '输入：nums = [2, 7, 11, 15], target = 9\n输出：[0, 1]  （nums[0] + nums[1] = 2 + 7 = 9）'
  },
  49: {
    slug: 'group-anagrams',
    detail: '给定一个字符串数组 strs，请将「字母异位词」（字母种类和个数完全相同，只是排列顺序不同的字符串）组合在一起，按任意顺序返回分组列表。',
    ex: '输入：strs = ["eat","tea","tan","ate","nat","bat"]\n输出：[["bat"],["nat","tan"],["ate","eat","tea"]]'
  },
  128: {
    slug: 'longest-consecutive-sequence',
    detail: '给定一个未排序的整数数组 nums（可能含重复数字），找出数字连续的最长序列的长度（序列元素不要求在原数组中连续）。要求时间复杂度 O(n)。',
    ex: '输入：nums = [100, 4, 200, 1, 3, 2]\n输出：4  （最长连续序列是 [1, 2, 3, 4]，长度为 4）'
  },
  560: {
    slug: 'subarray-sum-equals-k',
    detail: '给定一个整数数组 nums（可包含负数和 0）和一个整数 k，请统计并返回该数组中和为 k 的「连续非空子数组」的个数。',
    ex: '输入：nums = [1, 1, 1], k = 2\n输出：2  （前两个 [1,1] 和后两个 [1,1]）'
  },
  437: {
    slug: 'path-sum-iii',
    detail: '给定一棵二叉树的根节点 root 和整数 targetSum，求该二叉树里节点值之和等于 targetSum 的路径数目。路径不需要从根节点开始，也不需要在叶子节点结束，但必须一直向下（父→子）。',
    ex: '输入：root = [10,5,-3,3,2,null,11,3,-2,null,1], targetSum = 8\n输出：3  （路径 5→3、5→2→1、-3→11 的和均为 8）'
  },
  138: {
    slug: 'copy-list-with-random-pointer',
    detail: '给你一个长度为 n 的链表，每个节点除 next 指针外还包含一个 random 指针，它可以指向链表中的任意节点或 null。请构造这个链表的深拷贝并返回新头节点。',
    ex: '输入：head = [[7,null],[13,0],[11,2]]  （[值, random指向下标]）\n输出：全新节点构成的深拷贝链表，val/next/random 结构完全一致'
  },
  283: {
    slug: 'move-zeroes',
    detail: '给定一个数组 nums，编写函数将所有 0 移动到数组的末尾，同时保持所有非零元素的相对顺序不变。必须在原数组上原地操作，不能复制新数组。',
    ex: '输入：nums = [0, 1, 0, 3, 12]\n输出：[1, 3, 12, 0, 0]'
  },
  11: {
    slug: 'container-with-most-water',
    detail: '给定长度为 n 的整数数组 height，第 i 条垂线高度为 height[i]。找出其中两条线，使它们与 x 轴共同构成的容器可以容纳最多的水（面积 = 间距 × 两线较矮高度），返回最大水量。',
    ex: '输入：height = [1, 8, 6, 2, 5, 4, 8, 3, 7]\n输出：49  （下标 1 的 8 与下标 8 的 7 围成 (8-1)*min(8,7) = 49）'
  },
  15: {
    slug: '3sum',
    detail: '给你一个整数数组 nums，判断是否存在三元组 [nums[i], nums[j], nums[k]] 满足下标互不相同且三数之和为 0。返回所有和为 0 且「不重复」的三元组。',
    ex: '输入：nums = [-1, 0, 1, 2, -1, -4]\n输出：[[-1, -1, 2], [-1, 0, 1]]'
  },
  42: {
    slug: 'trapping-rain-water',
    detail: '给定 n 个非负整数表示每个宽度为 1 的柱子的高度图，计算按此排列的柱子，下雨之后一共能接多少单位雨水。',
    ex: '输入：height = [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]\n输出：6  （各凹槽累计可接 6 单位雨水）'
  },
  75: {
    slug: 'sort-colors',
    detail: '给定一个仅包含红色(0)、白色(1)和蓝色(2)的数组 nums，原地对它们排序，使相同颜色相邻并按 0、1、2 顺序排列。不能直接调用库排序，要求 O(1) 空间一趟扫描。',
    ex: '输入：nums = [2, 0, 2, 1, 1, 0]\n输出：[0, 0, 1, 1, 2, 2]'
  },
  287: {
    slug: 'find-the-duplicate-number',
    detail: '给定包含 n+1 个整数的数组 nums，所有数字都在 [1, n] 范围内，可知至少存在一个重复整数。假设只有一个重复整数，要求不修改原数组且仅用 O(1) 额外空间找出这个重复数。',
    ex: '输入：nums = [1, 3, 4, 2, 2]\n输出：2'
  },
  5: {
    slug: 'longest-palindromic-substring',
    detail: '给你一个字符串 s，找到 s 中最长的回文子串（正读反读完全相同的连续子串）并返回。',
    ex: '输入：s = "babad"\n输出："bab"  （"aba" 同样是合法答案）'
  },
  3: {
    slug: 'longest-substring-without-repeating-characters',
    detail: '给定一个 ASCII 字符串 s（包括空格和符号），请你找出其中「不含有重复字符」的最长连续子串的长度。',
    ex: '输入：s = "abcabcbb"\n输出：3  （无重复最长子串为 "abc"，长度为 3）'
  },
  438: {
    slug: 'find-all-anagrams-in-a-string',
    detail: '给定两个小写字母字符串 s 和 p，找到 s 中所有是 p 的「字母异位词」的子串，返回这些子串的起始索引列表。',
    ex: '输入：s = "cbaebabacd", p = "abc"\n输出：[0, 6]  （下标 0 的 "cba" 和下标 6 的 "bac" 都是 "abc" 的异位词）'
  },
  76: {
    slug: 'minimum-window-substring',
    detail: '给你两个由英文字母组成的非空字符串 s 和 t。返回 s 中涵盖 t 所有字符（包括 t 中重复字符的个数）的最小连续子串；如果不存在这样的子串，返回空字符串 ""。',
    ex: '输入：s = "ADOBECODEBANC", t = "ABC"\n输出："BANC"  （包含 A、B、C 的最短子串）'
  },
  239: {
    slug: 'sliding-window-maximum',
    detail: '给你一个整数数组 nums，有一个大小为 k 的滑动窗口从数组最左侧每次向右移动 1 位，返回每个滑动窗口中的最大值组成的数组。',
    ex: '输入：nums = [1, 3, -1, -3, 5, 3, 6, 7], k = 3\n输出：[3, 3, 5, 5, 6, 7]'
  },
  56: {
    slug: 'merge-intervals',
    detail: '以数组 intervals 表示若干个区间的集合，其中单个区间为 intervals[i] = [start_i, end_i]。请合并所有重叠的区间（端点相接如 [1,4] 和 [4,5] 也算重叠），返回不重叠区间数组。',
    ex: '输入：intervals = [[1,3],[2,6],[8,10],[15,18]]\n输出：[[1,6],[8,10],[15,18]]'
  },
  189: {
    slug: 'rotate-array',
    detail: '给定一个整数数组 nums，将数组中的元素向右循环轮转 k 个位置（k 为非负数，可能大于数组长度），要求原地 O(1) 额外空间完成。',
    ex: '输入：nums = [1, 2, 3, 4, 5, 6, 7], k = 3\n输出：[5, 6, 7, 1, 2, 3, 4]'
  },
  238: {
    slug: 'product-of-array-except-self',
    detail: '给你一个整数数组 nums，返回数组 answer，其中 answer[i] 等于 nums 中除 nums[i] 之外其余所有元素的乘积。要求时间复杂度 O(n) 且「不能使用除法」。',
    ex: '输入：nums = [1, 2, 3, 4]\n输出：[24, 12, 8, 6]'
  },
  41: {
    slug: 'first-missing-positive',
    detail: '给你一个未排序的整数数组 nums（可能包含负数、0 和重复数），请你找出其中没有出现的最小正整数（>= 1）。要求时间复杂度 O(n) 且额外空间复杂度 O(1)。',
    ex: '输入：nums = [3, 4, -1, 1]\n输出：2  （1 在数组中，最小缺失正整数是 2）'
  },
  73: {
    slug: 'set-matrix-zeroes',
    detail: '给定一个 m×n 的整数矩阵，如果一个元素为 0，则将其所在整行和整列的所有元素都设为 0。请使用原地算法（O(1) 额外空间）。',
    ex: '输入：[[1,1,1],[1,0,1],[1,1,1]]\n输出：[[1,0,1],[0,0,0],[1,0,1]]'
  },
  54: {
    slug: 'spiral-matrix',
    detail: '给你一个 m 行 n 列的矩阵 matrix，请按照顺时针螺旋顺序（右→下→左→上循环向内），返回矩阵中的所有元素。',
    ex: '输入：[[1,2,3],[4,5,6],[7,8,9]]\n输出：[1, 2, 3, 6, 9, 8, 7, 4, 5]'
  },
  48: {
    slug: 'rotate-image',
    detail: '给定一个 n×n 的二维矩阵表示一幅图像，请你将图像原地顺时针旋转 90 度（不能额外开一个新二维矩阵来复制）。',
    ex: '输入：[[1,2,3],[4,5,6],[7,8,9]]\n输出：[[7,4,1],[8,5,2],[9,6,3]]'
  },
  240: {
    slug: 'search-a-2d-matrix-ii',
    detail: '编写高效算法搜索 m×n 矩阵 matrix 中的目标值 target。该矩阵每行从左到右升序，每列从上到下升序（注意：下一行首元素不一定大于上一行尾元素）。',
    ex: '输入：matrix = [[1,4,7],[2,5,8],[3,6,9]], target = 5\n输出：true'
  },
  118: {
    slug: 'pascals-triangle',
    detail: '给定一个非负整数 numRows，生成杨辉三角的前 numRows 行。在杨辉三角中，每个数是它左上方和右上方的数之和。',
    ex: '输入：numRows = 4\n输出：[[1],[1,1],[1,2,1],[1,3,3,1]]'
  },
  206: {
    slug: 'reverse-linked-list',
    detail: '给你单链表的头节点 head，请你反转整个链表，并返回反转后的新头节点。',
    ex: '输入：head = 1 → 2 → 3 → 4 → 5\n输出：5 → 4 → 3 → 2 → 1'
  },
  21: {
    slug: 'merge-two-sorted-lists',
    detail: '将两个升序链表合并为一个新的升序链表并返回。新链表是通过拼接给定的两个链表的所有节点组成的。',
    ex: '输入：l1 = 1 → 2 → 4,  l2 = 1 → 3 → 4\n输出：1 → 1 → 2 → 3 → 4 → 4'
  },
  2: {
    slug: 'add-two-numbers',
    detail: '给你两个非空链表，分别表示两个非负整数，它们的每位数字都是按照「逆序」方式存储的（个位在表头）。请将两数相加，并以相同逆序形式返回一个表示和的链表。',
    ex: '输入：l1 = [2,4,3] (342),  l2 = [5,6,4] (465)\n输出：[7,0,8]  （342 + 465 = 807）'
  },
  19: {
    slug: 'remove-nth-node-from-end-of-list',
    detail: '给你一个链表，删除链表的倒数第 n 个结点，并且返回链表的头结点（可能删除的正好是头节点）。要求一趟扫描实现。',
    ex: '输入：head = 1 → 2 → 3 → 4 → 5,  n = 2\n输出：1 → 2 → 3 → 5'
  },
  24: {
    slug: 'swap-nodes-in-pairs',
    detail: '给你一个链表，两两交换其中相邻的节点，并返回交换后链表的头节点。必须修改节点指针本身，不能只修改节点内部的值。',
    ex: '输入：head = 1 → 2 → 3 → 4\n输出：2 → 1 → 4 → 3'
  },
  25: {
    slug: 'reverse-nodes-in-k-group',
    detail: '给你链表的头节点 head，每 k 个节点一组进行翻转，返回修改后的链表。如果最后剩余节点总数不是 k 的整数倍，则剩余节点保持原有顺序不翻转。',
    ex: '输入：head = 1 → 2 → 3 → 4 → 5,  k = 2\n输出：2 → 1 → 4 → 3 → 5'
  },
  148: {
    slug: 'sort-list',
    detail: '给你链表的头结点 head，请将其按升序排列并返回排序后的链表，要求时间复杂度 O(n log n)。',
    ex: '输入：head = 4 → 2 → 1 → 3\n输出：1 → 2 → 3 → 4'
  },
  23: {
    slug: 'merge-k-sorted-lists',
    detail: '给你一个链表数组 lists，每个链表都已经按升序排列。请你将所有 k 条链表合并到一个升序链表中，返回合并后的链表。',
    ex: '输入：lists = [1→4→5, 1→3→4, 2→6]\n输出：1 → 1 → 2 → 3 → 4 → 4 → 5 → 6'
  },
  160: {
    slug: 'intersection-of-two-linked-lists',
    detail: '给你两个单链表的头节点 headA 和 headB，请找出并返回两个单链表相交的起始节点（指引用地址相同，而非仅 val 相同）。如果不存在交点，返回 null。要求 O(1) 空间。',
    ex: '输入：A = 4→1→[8→4→5],  B = 5→6→1→[8→4→5]\n输出：节点 8'
  },
  141: {
    slug: 'linked-list-cycle',
    detail: '给你一个链表的头节点 head，判断链表中是否存在环（某个节点的 next 指向了之前的某个节点），返回 true 或 false。要求 O(1) 空间。',
    ex: '输入：head = 3 → 2 → 0 → -4（-4 的 next 指向 2）\n输出：true'
  },
  142: {
    slug: 'linked-list-cycle-ii',
    detail: '给定一个链表的头节点 head，返回链表开始入环的第一个节点；如果链表无环，则返回 null。要求 O(1) 空间且不允许修改链表。',
    ex: '输入：head = 3 → 2 → 0 → -4（-4 的 next 指向 2）\n输出：节点 2'
  },
  234: {
    slug: 'palindrome-linked-list',
    detail: '给你一个单链表的头节点 head，请你判断该链表是否为回文链表（正着读与倒着读值序列相同）。要求 O(n) 时间和 O(1) 空间。',
    ex: '输入：head = 1 → 2 → 2 → 1\n输出：true'
  },
  94: {
    slug: 'binary-tree-inorder-traversal',
    detail: '给定一个二叉树的根节点 root，返回它的中序遍历（左子树 → 根节点 → 右子树）节点值列表。',
    ex: '输入：root = [1, null, 2, 3]\n输出：[1, 3, 2]'
  },
  104: {
    slug: 'maximum-depth-of-binary-tree',
    detail: '给定一个二叉树 root，返回其最大深度（即从根节点到最远叶子节点的最长路径上的节点总数）。',
    ex: '输入：root = [3, 9, 20, null, null, 15, 7]\n输出：3'
  },
  226: {
    slug: 'invert-binary-tree',
    detail: '给你一棵二叉树的根节点 root，翻转这棵二叉树（所有节点的左右子树互换），并返回其根节点。',
    ex: '输入：root = [4, 2, 7, 1, 3, 6, 9]\n输出：[4, 7, 2, 9, 6, 3, 1]'
  },
  101: {
    slug: 'symmetric-tree',
    detail: '给你一个二叉树的根节点 root，检查它是否轴对称（左子树和右子树互为镜像）。',
    ex: '输入：root = [1, 2, 2, 3, 4, 4, 3]\n输出：true'
  },
  543: {
    slug: 'diameter-of-binary-tree',
    detail: '给你一棵二叉树的根节点，返回该树的「直径」长度。直径是指树中任意两个节点之间最长路径的「边数」（这条路径可以不经过根节点）。',
    ex: '输入：root = [1, 2, 3, 4, 5]\n输出：3  （路径 4→2→1→3 或 5→2→1→3，共 3 条边）'
  },
  124: {
    slug: 'binary-tree-maximum-path-sum',
    detail: '二叉树中的路径指任意节点出发沿着父子边走的不重复节点序列（至少含 1 个节点，可不经根节点，节点值可为负）。返回最大路径和。',
    ex: '输入：root = [-10, 9, 20, null, null, 15, 7]\n输出：42  （最优路径 15 → 20 → 7，和为 42）'
  },
  236: {
    slug: 'lowest-common-ancestor-of-a-binary-tree',
    detail: '给定一棵二叉树和其中两个指定节点 p 和 q，找到它们深度最深的最近公共祖先 (LCA)。注意：一个节点也可以是它自己的祖先。',
    ex: '输入：root = [3,5,1,6,2,0,8,null,null,7,4], p = 5, q = 1\n输出：节点 3'
  },
  114: {
    slug: 'flatten-binary-tree-to-linked-list',
    detail: '给你二叉树的根结点 root，请原地将其展开为一个单链表：展开后的单链表与二叉树「前序遍历」顺序相同，用 right 指针指向下一个节点，所有 left 指针置为 null。',
    ex: '输入：root = [1, 2, 5, 3, 4, null, 6]\n输出：1 → 2 → 3 → 4 → 5 → 6（全挂在 right 上）'
  },
  105: {
    slug: 'construct-binary-tree-from-preorder-and-inorder-traversal',
    detail: '给定两个整数数组 preorder 和 inorder（均无重复元素），分别是同一棵二叉树的前序遍历和中序遍历，请构造这棵二叉树并返回根节点。',
    ex: '输入：preorder = [3,9,20,15,7], inorder = [9,3,15,20,7]\n输出：层序为 [3, 9, 20, null, null, 15, 7] 的二叉树'
  },
  108: {
    slug: 'convert-sorted-array-to-binary-search-tree',
    detail: '给你一个严格递增的整数数组 nums，请你将其转换为一棵「高度平衡」的二叉搜索树（任意节点左右子树高度差不超过 1）。',
    ex: '输入：nums = [-10, -3, 0, 5, 9]\n输出：根为 0、左子树 [-10,-3]、右子树 [5,9] 的平衡 BST'
  },
  98: {
    slug: 'validate-binary-search-tree',
    detail: '给你一个二叉树的根节点 root，判断其是否是一个有效的二叉搜索树（左子树所有节点值严格小于根，右子树所有节点值严格大于根，且左右子树也都是 BST）。',
    ex: '输入：root = [2, 1, 3]\n输出：true  （若 [5,1,4,null,null,3,6] 则为 false）'
  },
  102: {
    slug: 'binary-tree-level-order-traversal',
    detail: '给你二叉树的根节点 root，返回其节点值的层序遍历结果（逐层从左到右访问所有节点，每层一个 List）。',
    ex: '输入：root = [3, 9, 20, null, null, 15, 7]\n输出：[[3], [9, 20], [15, 7]]'
  },
  199: {
    slug: 'binary-tree-right-side-view',
    detail: '给定一棵二叉树的根节点 root，想象自己站在它的右侧，按照从顶部到底部的顺序，返回从右侧所能看到的节点值列表（即每一层最右边的节点）。',
    ex: '输入：root = [1, 2, 3, null, 5, null, 4]\n输出：[1, 3, 4]'
  },
  230: {
    slug: 'kth-smallest-element-in-a-bst',
    detail: '给定一个二叉搜索树的根节点 root 和一个整数 k（从 1 开始计数），请找出其中第 k 小的元素值。',
    ex: '输入：root = [3, 1, 4, null, 2], k = 1\n输出：1'
  },
  200: {
    slug: 'number-of-islands',
    detail: '给你一个由 \'1\'（陆地）和 \'0\'（水）组成的二维网格，请你计算网格中岛屿的数量。岛屿总是被水包围，并且每座岛屿只能由水平方向和竖直方向上相邻的陆地连接形成。',
    ex: '输入：4×5 网格，左上角连成一片 \'1\'\n输出：1'
  },
  994: {
    slug: 'rotting-oranges',
    detail: '在 m×n 网格中：0 代表空，1 代表新鲜橘子，2 代表腐烂橘子。每分钟，腐烂橘子上下左右相邻的新鲜橘子都会腐烂。返回直到没有新鲜橘子所需的最小分钟数；如果不可能返回 -1。',
    ex: '输入：[[2,1,1],[1,1,0],[0,1,1]]\n输出：4'
  },
  207: {
    slug: 'course-schedule',
    detail: '你这个学期必须选修 numCourses 门课程（编号 0 到 n-1）。先修关系 prerequisites[i] = [a, b] 表示想学课程 a 必须先学课程 b。判断是否可能完成所有课程的学习（即依赖图无环）。',
    ex: '输入：numCourses = 2, prerequisites = [[1, 0]]\n输出：true  （先学 0 再学 1；若 [[1,0],[0,1]] 互为先修则 false）'
  },
  46: {
    slug: 'permutations',
    detail: '给定一个不含重复数字的数组 nums，返回其所有可能的全排列，按任意顺序返回。',
    ex: '输入：nums = [1, 2, 3]\n输出：[[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]]'
  },
  78: {
    slug: 'subsets',
    detail: '给你一个整数数组 nums（元素互不相同），返回该数组所有可能的子集（幂集，包含空集），解集不能包含重复的子集。',
    ex: '输入：nums = [1, 2, 3]\n输出：[[],[1],[2],[1,2],[3],[1,3],[2,3],[1,2,3]]'
  },
  17: {
    slug: 'letter-combinations-of-a-phone-number',
    detail: '给定一个仅包含数字 2-9 的字符串 digits，返回所有它能表示的九宫格手机按键字母组合（2→abc, 3→def ... 9→wxyz）。若输入空串返回空列表。',
    ex: '输入：digits = "23"\n输出：["ad","ae","af","bd","be","bf","cd","ce","cf"]'
  },
  39: {
    slug: 'combination-sum',
    detail: '给你一个无重复正整数数组 candidates 和一个目标整数 target，找出 candidates 中可以使数字和为 target 的所有不同组合。candidates 中的同一个数字可以「无限制重复被选取」。',
    ex: '输入：candidates = [2, 3, 6, 7], target = 7\n输出：[[2, 2, 3], [7]]'
  },
  22: {
    slug: 'generate-parentheses',
    detail: '数字 n 代表生成括号的对数，请你设计一个函数，用于能够生成所有可能的并且「有效闭合」的括号组合。',
    ex: '输入：n = 3\n输出：["((()))","(()())","(())()","()(())","()()()"]'
  },
  79: {
    slug: 'word-search',
    detail: '给定一个 m×n 二维字符网格 board 和一个字符串单词 word。如果 word 存在于网格中（按上下左右相邻格子连成，同一单元格不能重复使用），返回 true，否则返回 false。',
    ex: '输入：board = [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], word = "ABCCED"\n输出：true'
  },
  131: {
    slug: 'palindrome-partitioning',
    detail: '给你一个字符串 s，请你将 s 分割成一些子串，使每个子串都是回文串。返回 s 所有可能的分割方案。',
    ex: '输入：s = "aab"\n输出：[["a","a","b"], ["aa","b"]]'
  },
  51: {
    slug: 'n-queens',
    detail: '将 n 个皇后放置在 n×n 的棋盘上，使得皇后彼此之间不能相互攻击（任意两个皇后不能同行、同列、同斜线）。返回所有不同解决方案的棋盘字符串表示（Q 表皇后，. 表空位）。',
    ex: '输入：n = 4\n输出：[[".Q..","...Q","Q...","..Q."], ["..Q.","Q...","...Q",".Q.."]]'
  },
  35: {
    slug: 'search-insert-position',
    detail: '给定一个排序数组（无重复元素）和一个目标值 target，在数组中找到目标值并返回其索引；如果目标值不存在于数组中，返回它将会被按顺序插入的位置。要求时间复杂度 O(log n)。',
    ex: '输入：nums = [1, 3, 5, 6], target = 5  →  输出：2\n输入：nums = [1, 3, 5, 6], target = 2  →  输出：1'
  },
  74: {
    slug: 'search-a-2d-matrix',
    detail: '给你一个 m×n 整数矩阵，每行从左到右非严格递增，且「每行的第一个整数大于前一行的最后一个整数」（拉直整体有序）。判断 target 是否在矩阵中，要求 O(log(mn))。',
    ex: '输入：matrix = [[1,3,5,7],[10,11,16,20],[23,30,34,60]], target = 3\n输出：true'
  },
  34: {
    slug: 'find-first-and-last-position-of-element-in-sorted-array',
    detail: '给你一个按非递减顺序排列的整数数组 nums（可能含重复值）和一个目标值 target。请你找出 target 在数组中的开始位置和结束位置，不存在则返回 [-1, -1]。要求 O(log n)。',
    ex: '输入：nums = [5, 7, 7, 8, 8, 10], target = 8\n输出：[3, 4]'
  },
  33: {
    slug: 'search-in-rotated-sorted-array',
    detail: '升序无重复数组 nums 在某个未知下标 k 处进行了旋转（如 [0,1,2,4,5,6,7] 变为 [4,5,6,7,0,1,2]）。给定目标值 target，若存在返回其下标，否则返回 -1。要求 O(log n)。',
    ex: '输入：nums = [4, 5, 6, 7, 0, 1, 2], target = 0\n输出：4'
  },
  153: {
    slug: 'find-minimum-in-rotated-sorted-array',
    detail: '长度为 n 的互不相同升序数组经过 1 到 n 次旋转后得到 nums，请找出并返回数组中的最小元素。要求时间复杂度 O(log n)。',
    ex: '输入：nums = [3, 4, 5, 1, 2]\n输出：1'
  },
  4: {
    slug: 'median-of-two-sorted-arrays',
    detail: '给定两个大小分别为 m 和 n 的正序（从小到大）数组 nums1 和 nums2，请你找出并返回这两个正序数组合并后的中位数。要求时间复杂度 O(log(m+n))。',
    ex: '输入：nums1 = [1, 3], nums2 = [2]  →  输出：2.0\n输入：nums1 = [1, 2], nums2 = [3, 4]  →  输出：2.5'
  },
  20: {
    slug: 'valid-parentheses',
    detail: '给定一个只包括 \'(\'、\')\'、\'{\'、\'}\'、\'[\'、\']\' 的字符串 s，判断字符串是否有效（左括号必须用相同类型的右括号以正确顺序闭合）。',
    ex: '输入：s = "()[]{}"  →  输出：true\n输入：s = "(]"  →  输出：false'
  },
  155: {
    slug: 'min-stack',
    detail: '设计一个支持 push、pop、top 操作，并能在常数时间 O(1) 内检索到当前栈中最小元素的栈（getMin）。',
    ex: '操作：push(-2), push(0), push(-3), getMin()→-3, pop(), top()→0, getMin()→-2'
  },
  394: {
    slug: 'decode-string',
    detail: '给定一个经过编码的字符串，编码规则为 k[encoded_string]，表示其中方括号内部的 encoded_string 正好重复 k 次（支持多层嵌套），返回解码后的字符串。',
    ex: '输入：s = "3[a2[c]]"\n输出："accaccacc"'
  },
  739: {
    slug: 'daily-temperatures',
    detail: '给定一个整数数组 temperatures 表示每天的温度，返回一个数组 answer，其中 answer[i] 是指对于第 i 天，下一个更高温度出现在几天后；如果气温在这之后都不会升高，则填 0。',
    ex: '输入：temperatures = [73, 74, 75, 71, 69, 72, 76, 73]\n输出：[1, 1, 4, 2, 1, 1, 0, 0]'
  },
  84: {
    slug: 'largest-rectangle-in-histogram',
    detail: '给定 n 个非负整数表示柱状图中各个柱子的高度，每个柱子彼此相邻且宽度为 1。求在该柱状图中，能够勾勒出来的最大矩形的面积。',
    ex: '输入：heights = [2, 1, 5, 6, 2, 3]\n输出：10  （下标 2、3 的柱子 5 和 6 组成 2×5 = 10）'
  },
  32: {
    slug: 'longest-valid-parentheses',
    detail: '给你一个只包含 \'(\' 和 \')\' 的字符串，找出最长有效（格式正确且连续）括号子串的长度。',
    ex: '输入：s = ")()())"\n输出：4  （最长有效括号子串是 "()()"）'
  },
  215: {
    slug: 'kth-largest-element-in-an-array',
    detail: '给定整数数组 nums 和整数 k，请返回数组中第 k 个最大的元素（排序后的第 k 个最大元素，不是第 k 个不同的元素）。',
    ex: '输入：nums = [3, 2, 1, 5, 6, 4], k = 2\n输出：5'
  },
  347: {
    slug: 'top-k-frequent-elements',
    detail: '给你一个整数数组 nums 和一个整数 k，请你返回其中出现频率前 k 高的元素，可以按任意顺序返回答案。要求时间复杂度优于 O(n log n)。',
    ex: '输入：nums = [1, 1, 1, 2, 2, 3], k = 2\n输出：[1, 2]'
  },
  295: {
    slug: 'find-median-from-data-stream',
    detail: '设计一个数据结构支持从数据流中动态添加整数 addNum(int num) 并随时返回当前所有元素的中位数 findMedian()（偶数个数返回中间两数平均值）。',
    ex: '操作：addNum(1), addNum(2), findMedian()→1.5, addNum(3), findMedian()→2.0'
  },
  146: {
    slug: 'lru-cache',
    detail: '设计并实现满足 LRU（最近最少使用）缓存约束的数据结构 LRUCache(capacity)：get(key) 不存在返回 -1，put(key, val) 超过容量时逐出最久未使用的关键字。要求 get 和 put 均达到 O(1) 平均时间复杂度。',
    ex: '容量=2：put(1,1), put(2,2), get(1)→1, put(3,3)淘汰key=2, get(2)→-1'
  },
  208: {
    slug: 'implement-trie-prefix-tree',
    detail: '实现前缀树 Trie，支持：insert(word) 插入单词、search(word) 判断完整单词是否存在、startsWith(prefix) 判断是否有已插入单词以 prefix 为前缀（仅含小写字母）。',
    ex: 'insert("apple"), search("apple")→true, search("app")→false, startsWith("app")→true'
  },
  121: {
    slug: 'best-time-to-buy-and-sell-stock',
    detail: '给定数组 prices 表示股票第 i 天的价格。你只能选择某一天买入这只股票，并选择在未来的某一天卖出，返回你能获取的最大利润；如果不能获取利润返回 0。',
    ex: '输入：prices = [7, 1, 5, 3, 6, 4]\n输出：5  （第 2 天价格 1 买入，第 5 天价格 6 卖出，利润 6-1 = 5）'
  },
  55: {
    slug: 'jump-game',
    detail: '给你一个非负整数数组 nums，你最初位于数组的第一个下标 0。数组中的每个元素代表你在该位置可以跳跃的最大长度。判断你是否能够到达最后一个下标。',
    ex: '输入：nums = [2, 3, 1, 1, 4]  →  输出：true\n输入：nums = [3, 2, 1, 0, 4]  →  输出：false'
  },
  45: {
    slug: 'jump-game-ii',
    detail: '给定长度为 n 的非负整数数组 nums，初始位于下标 0，每个元素 nums[i] 表示从 i 向前跳转的最大长度。题目保证总能到达末尾，求到达 nums[n-1] 的最少跳跃次数。',
    ex: '输入：nums = [2, 3, 1, 1, 4]\n输出：2  （下标 0→1 跳 1 步，再 1→4 跳 3 步）'
  },
  763: {
    slug: 'partition-labels',
    detail: '给你一个小写字母字符串 s，我们要把这个字符串划分为尽可能多的片段，同一字母最多出现在一个片段中。返回一个表示每个字符串片段长度的列表。',
    ex: '输入：s = "ababcbacadefegdehijhklij"\n输出：[9, 7, 8]  （划分为 "ababcbaca" / "defegde" / "hijhklij"）'
  },
  136: {
    slug: 'single-number',
    detail: '给你一个非空整数数组 nums，除了某个元素只出现一次以外，其余每个元素均出现两次。找出那个只出现了一次的元素，要求 O(n) 时间和 O(1) 空间。',
    ex: '输入：nums = [4, 1, 2, 1, 2]\n输出：4'
  },
  169: {
    slug: 'majority-element',
    detail: '给定一个大小为 n 的数组 nums，返回其中的多数元素（在数组中出现次数严格大于 ⌊n/2⌋ 的元素，假设多数元素总是存在）。要求 O(n) 时间和 O(1) 空间。',
    ex: '输入：nums = [2, 2, 1, 1, 1, 2, 2]\n输出：2'
  },
  31: {
    slug: 'next-permutation',
    detail: '整数数组的「下一个排列」是指其整数的下一个字典序更大的排列。如果不存在下一个更大的排列（已是最大降序），则原地重排为最小升序排列。要求原地 O(1) 空间修改。',
    ex: '输入：[1, 2, 3] → [1, 3, 2]；输入：[3, 2, 1] → [1, 2, 3]'
  },
  70: {
    slug: 'climbing-stairs',
    detail: '假设你正在爬楼梯，需要 n 阶才能到达楼顶。每次你可以爬 1 或 2 个台阶，问有多少种不同的方法可以爬到楼顶？',
    ex: '输入：n = 3\n输出：3  （1+1+1、1+2、2+1）'
  },
  198: {
    slug: 'house-robber',
    detail: '给定代表每个房屋存放金额的非负整数数组 nums，如果两间相邻的房屋在同一晚上被偷就会触发报警。计算不触动警报的前提下，一夜之内能够偷窃到的最高金额。',
    ex: '输入：nums = [2, 7, 9, 3, 1]\n输出：12  （偷 2 + 9 + 1 = 12）'
  },
  53: {
    slug: 'maximum-subarray',
    detail: '给你一个整数数组 nums（可能全为负数），请你找出一个具有最大和的「连续非空子数组」，返回其最大和。',
    ex: '输入：nums = [-2, 1, -3, 4, -1, 2, 1, -5, 4]\n输出：6  （连续子数组 [4, -1, 2, 1] 的和最大，为 6）'
  },
  152: {
    slug: 'maximum-product-subarray',
    detail: '给你一个整数数组 nums（可包含正数、负数和 0），请你找出数组中乘积最大的非空连续子数组，并返回该子数组所对应的最大乘积。',
    ex: '输入：nums = [2, 3, -2, 4]\n输出：6  （子数组 [2, 3] 有最大乘积 6）'
  },
  300: {
    slug: 'longest-increasing-subsequence',
    detail: '给你一个整数数组 nums，找到其中最长「严格递增子序列」的长度。子序列可由原数组删除部分元素得到，不要求连续，但必须保持原有先后顺序。',
    ex: '输入：nums = [10, 9, 2, 5, 3, 7, 101, 18]\n输出：4  （如 [2, 3, 7, 101]）'
  },
  279: {
    slug: 'perfect-squares',
    detail: '给你一个正整数 n，返回和为 n 的完全平方数（如 1, 4, 9, 16...，可重复使用）的最少数量。',
    ex: '输入：n = 12\n输出：3  （12 = 4 + 4 + 4）'
  },
  322: {
    slug: 'coin-change',
    detail: '给你一个整数数组 coins 表示不同面额的硬币（每种硬币数量无限）和一个整数 amount 表示总金额。计算并返回可以凑成总金额所需的「最少硬币个数」；凑不出返回 -1。',
    ex: '输入：coins = [1, 2, 5], amount = 11\n输出：3  （11 = 5 + 5 + 1）'
  },
  139: {
    slug: 'word-break',
    detail: '给你一个字符串 s 和一个字符串列表 wordDict 作为字典。如果可以利用字典中出现的一个或多个单词（字典中的单词可重复使用）拼接出 s，则返回 true。',
    ex: '输入：s = "leetcode", wordDict = ["leet", "code"]\n输出：true'
  },
  416: {
    slug: 'partition-equal-subset-sum',
    detail: '给你一个只包含正整数的非空数组 nums，请你判断是否可以将这个数组分割成两个子集，使得两个子集的元素和相等。',
    ex: '输入：nums = [1, 5, 11, 5]\n输出：true  （可分割为 [1, 5, 5] 和 [11]）'
  },
  62: {
    slug: 'unique-paths',
    detail: '一个机器人位于 m×n 网格的左上角，每次只能向下或者向右移动一步。问机器人试图到达网格右下角，总共有多少条不同的路径？',
    ex: '输入：m = 3, n = 7\n输出：28'
  },
  64: {
    slug: 'minimum-path-sum',
    detail: '给定一个包含非负整数的 m×n 网格 grid，请找出一条从左上角到右下角的路径（每次只能向下或向右移动一步），使得路径上的数字总和为最小。',
    ex: '输入：grid = [[1,3,1],[1,5,1],[4,2,1]]\n输出：7  （路径 1→3→1→1→1 的总和最小）'
  },
  1143: {
    slug: 'longest-common-subsequence',
    detail: '给定两个字符串 text1 和 text2，返回这两个字符串的「最长公共子序列」的长度（子序列不要求连续，但相对顺序不变）；如果不存在返回 0。',
    ex: '输入：text1 = "abcde", text2 = "ace"\n输出：3  （最长公共子序列是 "ace"）'
  },
  72: {
    slug: 'edit-distance',
    detail: '给你两个单词 word1 和 word2，你可以对一个单词进行插入一个字符、删除一个字符、替换一个字符三种操作。请计算将 word1 转换成 word2 所使用的最少操作数。',
    ex: '输入：word1 = "horse", word2 = "ros"\n输出：3  （horse → rorse → rose → ros）'
  }
};
