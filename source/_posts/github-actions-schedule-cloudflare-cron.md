---
title: GitHub Actions 定时任务 0 触发？换 Cloudflare 免费救场
date: 2026-12-04 10:30:00
tags:
  - GitHub Actions
  - Cloudflare
  - 定时任务
  - 运维排查
categories:
  - 踩坑复盘
permalink: 2026/12/04/github-actions-schedule-cloudflare-cron/
---

12 月 3 日晚上 19:30，我做的 99 集英语邮件连载该发出第 1 集了。等到 19:35，邮箱里一点动静没有。点开 GitHub Actions 页面一看，干干净净：没有红叉失败，没有灰色跳过，连一条运行记录都没生成。

我用命令行查了一下仓库的定时事件记录：

```bash
gh api 'repos/OWNER/REPO/actions/runs?event=schedule&per_page=20' \
  --jq '{total_count, runs: [.workflow_runs[] | {id, created_at, status, conclusion}]}'
```

返回了一个刺眼的 `total_count: 0`。

尴尬的地方在于，五个小时前我才刚刚在同一个仓库、同一份工作流文件上手动点过试发和启用，每次都是几秒钟跑通，邮件排版也正常。手动点百发百中，轮到闹钟自己响，连个影子都看不见。

## 这套免费发信系统原本怎么转

这个项目的诉求很土：每周一到周五的北京时间 08:00 和 19:30，按顺序自动发一集邮件，发完 99 集为止。我自己的电脑不可能一直开着，也不想为了每天发两封邮件去租一台服务器，所以把整套东西挂到了 GitHub Actions 上免费跑。

工作原理分成三块。GitHub Actions 提供免费的 Linux 虚拟机和 Python 运行环境，到点后运行发信脚本，直连 QQ 邮箱的 `smtp.qq.com:465` 把邮件投出去。仓库里放了一个 `state/github-mail.json` 台账文件，发信前先写入 `pending` 并 commit 回主分支，QQ SMTP 确认收下后再改成 `sent` 和 `last_slot`（形如 `2026-12-03T19:30`）。这样就算机器中途挂掉，下次运行看到 `pending` 会直接停下来等人核对，不会把同一集连发两遍。

![原链路：闹钟、员工、台账是三件独立的事](/images/github-actions-schedule/01-original-chain.png)

*图 1｜左边的紫色方块是定时调度器，中间绿色是真正干活的执行器和 Python 脚本，底下橙色是防重台账。看这张图只抓一件事：最左边那条虚线断了，后面的机器、脚本和邮箱根本不知道自己该起床。*

这套方案一分钱没花，代价是各个组件各管各的。谁负责按时叫醒任务，谁负责执行，平时绑在同一个 YAML 里看不出区别，一出事全搅成一团。

## 五个最常见的错全排了一遍，结果还是 0

定时任务不跑，第一反应肯定是自己配错了。我把 GitHub Actions 定时任务最常翻车的五件事挨个过了一遍。

| 检查项 | 核对结果 | 依据 |
|---|---|---|
| cron 时区算错 | 排除 | GitHub 默认 UTC，北京 08:00 对应 `0 0 * * 1-5`，19:30 对应 `30 11 * * 1-5` |
| 文件没放默认分支 | 排除 | `schedule` 只认默认分支，我的 `daily.yml` 就在 `main` 上 |
| 仓库或工作流被暂停 | 排除 | 私有库、非 fork、未归档，当天还有提交，不存在 60 天无活动自动停用 |
| 整点半点太拥堵被丢单 | 做实验 | 临时加了错峰的 5 分钟探针 `2-57/5 * * * *` |
| 调度注册卡死 | 做实验 | 调 API 把工作流停用再重新启用，强迫重新注册 |

前三条核对完都没毛病，后两条只能上对照实验。19:47 到 20:25 这 38 分钟里，我除了在主工作流加错峰探针，还单独新建了一个极简对照文件：不读 Secrets，没有 `if` 判断，只打印一行当前时间，同样挂 5 分钟一次的 cron，后来又补测了带 `timezone` 的显式分钟规则。

按理说 38 分钟里，5 分钟一次的探针至少该命中 7 次。结果 `event=schedule` 查下来依然是 0。

更有意思的是 20:14 我顺手做的另一个测试：给同一个极简对照文件加了一个 `push` 触发器，随便提交一行改动，几秒钟就自动跑绿了。同一份 YAML、同一个仓库、`push` 能秒级唤醒，`schedule` 却纹丝不动。

排查这类问题最省时间的做法，其实是先跑前面那条 `gh api` 命令，把故障切成上下两层。GitHub 有个很实在的机制：只要运行被创建出来，哪怕你 job 里的 `if` 条件没满足，哪怕 Python 第一行就语法报错，页面上也一定会留一条 `skipped` 或 `failure` 记录。页面全空、`total_count` 为 0，说明压根还没轮到你的代码出场，是调度层就没把单子派下来。

![先分清是哪一层没动](/images/github-actions-schedule/02-decision-tree.png)

*图 2｜排查时先看 `total_count` 落哪边。落左边就别再折腾 YAML 里的 `if` 和权限了，改十遍也不会多出一条记录；落右边再去翻运行日志。*

## 翻完社区才确认，坏的是平台闹钟，还顺手挖出自己埋的雷

既然极简对照文件都 0 触发，再盯着自己的配置文件看已经没意义。我去翻了 GitHub 官方社区（GitHub Community Discussions）同期几天的讨论帖，发现当天和那一周里，一大批开发者都在报一模一样的症状：手动 `workflow_dispatch` 和 `push` 秒级成功，`on: schedule` 返回 0 条，公有库和私有库都有。

有几位博主把自己仓库几个月的历史运行记录拉出来做了统计：原本稳定跑了两年的每日定时任务，延迟一路拉长到 9 到 17 小时，比如预定 `02:17 UTC` 的任务，直到 `19:21 UTC` 才被创建。更关键的一个细节是，那些延迟运行的 `createdAt` 和 `startedAt` 几乎重合。机器其实没怎么排队，是后端的定时调度器晚了十几个小时才把任务塞进队列。还有每小时跑一次的 cron，连续几天变成了 22 到 26 小时才触发一回。

这里得把口径说清楚：那几个 9 到 17 小时的数字，是社区里其他开发者统计自己仓库得出的，我没法核实样本范围，只能当排查方向，不能当官方定论。我手里能百分百坐实的证据，只有自己仓库那 38 分钟 0 命中，以及次日早上 08:00 原生 `schedule` 依然 0 条记录。而且事发时 GitHub 状态页上 Actions 一栏是绿的，仓库级 API 也不给任何拒绝原因。GitHub 文档本来就把 `schedule` 写明了是 best-effort（尽力而为，不保证准点），只是以前大家都把它当免责条款扫过去，落到自己头上才发现真会掉链子。

查到这里本来就能定案了，但我回头看自己写的 `src/github_delivery.py` 时，惊出一身冷汗。

脚本里有个 `schedule_slot()` 函数，负责判断这次触发属于早班还是晚班。我当时为了防止乱发，把晚班（19:30）的合法窗口卡死在了当天 19:30 到 23:59，只有 4 个半小时。一旦 GitHub 调度延迟超过 5 个小时，拖到次日凌晨 00:30 才创建运行，函数会判定跨天了直接返回 `None`，脚本打印一句“当前排期已过或已处理”，然后以退出码 0 正常结束。

那晚我确实判断错了：我以为自己只在修一个问题，其实系统里叠着两个坑。要是没有第一层 0 触发把我逼去细查代码，等哪天 GitHub 延迟 5 小时发过来，我自己写的代码也会把邮件静默吞掉，连个红叉都不会报。

## 员工没坏，只换一个免费云端闹钟

把整件事拆开，GitHub Actions 干的其实是两份活：执行器（免费 Linux 机器、Python 环境、Secrets、自动 commit 台账）从头到尾都健健康康，坏掉的只有负责看表的原生 `schedule`。

那完全没必要把发信脚本整个搬家，只要换一个靠谱的外部闹钟，到点调一下 GitHub 的 `workflow_dispatch` 接口，把健康的工作流叫醒就行。

我按自己的条件（零成本、电脑关机能跑、不在公网留谁都能点的触发网址）比了四个常见方案。

| 方案 | 准点程度 | 费用 | 运维负担 | 是否暴露公网触发地址 |
|---|---|---|---|---|
| 本机 crontab | 电脑一关机就停 | 0 | 无 | 否 |
| 自购 VPS 跑 cron | 准 | 每月几十元 | 要管系统更新和重启 | 否 |
| cron-job.org 等免费网页定时 | 准 | 0 | 无 | 需把鉴权头托管在第三方页面 |
| Cloudflare Workers Cron Triggers | 准 | 0（免费每天 10 万次请求） | 无 | 否，HTTP 入口可直接写死 404 |

我选了 Cloudflare Workers。账很好算：我一天只触发 2 次，免费额度是每天 10 万次，用掉不到万分之一。更让我放心的是，Worker 里可以把对外响应 HTTP 请求的 `fetch` 函数直接写成返回 404，公网扫描器扫到了也按不动开关，只有 Cloudflare 内部的定时器能唤醒它。

![换完之后：两个闹钟，一个执行器](/images/github-actions-schedule/03-new-chain.png)

*图 3｜上面是 Cloudflare 新闹钟，下面留着 GitHub 原生 `schedule` 当兜底。两条路最后汇进同一个 job，靠 `concurrency` 排队，靠 `last_slot` 保证同一档位只发一封。*

## 三处核心改动，让两个闹钟安全共存

改造只动三个地方，代码都不长，核心思路是让外部触发和原生触发共享一套防重逻辑，并且把测试流量和正式收件人彻底隔开。

第一处改工作流 `.github/workflows/daily.yml`。在 `workflow_dispatch` 里补上两个选项：`scheduled` 用来跑正式排期，`cron_test` 专门用来做定时试发，只发给发件人自己的 QQ 邮箱、主题贴上试发时间标签、绝不碰正式台账。下面的 `concurrency` 很关键，`cancel-in-progress: false` 保证万一两个闹钟在同一秒撞车，后到的老老实实排队，不会把正在发信的那个掐死。

```yaml
  workflow_dispatch:
    inputs:
      mode:
        type: choice
        default: test
        options: [test, enable, scheduled, cron_test]
      trigger_source:
        type: string
        required: false
        default: ''

concurrency:
  group: youzi-email-delivery
  cancel-in-progress: false
```

第二处改发信脚本 `src/github_delivery.py`。外部触发时没有 `github.event.schedule` 字段，所以我补了个 `dispatch_slot()`，直接按北京时间当前时刻算出和原生调度一模一样的档位字符串（例如 `2026-12-04T08:00`）。这里特意留了 2 分钟提前容错，因为外部定时器偶尔会在 `07:59:58` 就把请求打过来，不留余量就会被当成未到点跳过。

```python
def dispatch_slot(now: datetime) -> str | None:
    local = now.astimezone(TIMEZONE)
    if local.weekday() >= 5:
        return None
    current = local.time()
    if time(7, 58) <= current < time(19, 28):
        return f"{local.date().isoformat()}T08:00"
    if current >= time(19, 28):
        return f"{local.date().isoformat()}T19:30"
    return None
```

这段逻辑和 `last_slot` 配合起来，把“多闹钟”变成了纯加分项：谁先叫醒谁发信，发完写 `last_slot` 提交回主分支；第二个排队进来一看 `slot <= last_slot`，打印一句“当前排期已过或已处理”就退出。

第三处是申请 GitHub 钥匙和写 Cloudflare Worker。千万别偷懒用全账号权限的 Classic Token，去 GitHub 建一把 Fine-grained PAT：仓库范围只勾这一个仓库，权限只开 `Actions: Read and write`，其他全部留空。

拿到 PAT 后，我有个零副作用的验权土办法：用它往 `dispatches` 接口发一次 POST，故意把分支名写成一个不存在的假名字 `{"ref": "__pat_dry_run__"}`。如果 GitHub 返回 `422 No ref found`，说明鉴权过了，只是找不到这个假分支，权限 100% 没问题；返回 `403` 才是权限没勾对。不用真发邮件，两秒就能验完。

Cloudflare Worker 的核心逻辑不到 30 行，把 PAT 存进 Cloudflare 加密 Secret（叫 `GITHUB_TOKEN`），别写进代码里。GitHub 的 dispatch 接口成功时返回状态码 `204`（不是 200），我另外加了遇到 5xx 或 429 时等 3 秒重试一次的兜底。

```javascript
export default {
  async fetch() {
    return new Response("Not Found", { status: 404 });
  },

  async scheduled(controller, env) {
    const scheduledIso = new Date(controller.scheduledTime).toISOString();
    const url = `https://api.github.com/repos/${env.GITHUB_OWNER}/${env.GITHUB_REPO}`
      + `/actions/workflows/${env.GITHUB_WORKFLOW}/dispatches`;
    const res = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.GITHUB_TOKEN}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
        "User-Agent": "youzi-daily-english-cron",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ref: env.GITHUB_REF || "main",
        inputs: {
          mode: env.DISPATCH_MODE || "scheduled",
          trigger_source: `cloudflare-cron:${controller.cron}@${scheduledIso}`,
        },
      }),
    });
    if (res.status !== 204) throw new Error(`HTTP ${res.status}`);
  },
};
```

## 实测误差 2 秒，结果第二天周五早上又翻车了

写完代码只是开始，真正上线验收那十几个小时里，我一连踩了四个实打实的坑。

第一个坑是 Cloudflare 改完 Cron 规则不会秒生效。我一开始兴冲冲设了一个 3 分钟后的测试点，到点没响，差点以为 Cloudflare 也抽风了。翻文档加实测才知道，Cloudflare 的 Cron 修改需要全球边缘节点同步，官方说最长 15 分钟，我实测大概是 10 分钟。熬过前 10 分钟后，我挂的每 2 分钟测试规则瞬间稳得像块瑞士表：22:06:40、22:10:40、22:12:40、22:14:40、22:16:40 连续 5 次精准触发。为了求稳，我又单独设了一个 15 分钟后的定点测试 `22:37:00`，结果 Cloudflare 在 `22:37:00` 触发，GitHub Actions 仅 2 秒后（`22:37:02`）启动，17 秒后测试邮件稳稳进了 QQ 邮箱。

![12 月 3 日那天：人在补，机器在空转](/images/github-actions-schedule/04-timeline.png)

*图 4｜红条那 1 小时 42 分里，GitHub 原生 `schedule` 一直是 0；右边绿点是熬过 10 分钟同步期后，Cloudflare 外部闹钟连续 5 次精确到秒的实测记录。*

第二个坑和第三个坑都在 Cloudflare 部署细节上。我是直接调 REST API 上传 Worker 的，默认不会打开 Observability 持久化日志，也没启用 `workers.dev` 子域，排查时查回来的日志数是 0，后来把 `observability.enabled` 补进上传元数据里才看到完整调用轨迹。另外创建部署用的 Cloudflare API Token 时，我顺手在最底下勾了“只允许当前本机 IPv6 访问”，结果家里网络每隔十几分钟轮换一次 IPv6，部署到一半突然报 `Cannot use the access token from location`。这不影响云端已经跑起来的 Worker，但以后真没必要绑动态 IP，验收完直接把部署用的 Cloudflare Token 删掉更干脆（记得保留给 Worker 用的 GitHub PAT）。

真正让我拍大腿的是第四个坑。昨晚 `22:37` 验收完，我高高兴兴切回正式配置睡觉去了。结果第二天（12 月 4 日，周五）早上 08:00，第 2 集竟然又没发出去！

打开 Cloudflare 后台和日志一看，执行记录还是 0，但配置的 Cron 赫然写着 `0 0 * * 1-5`。查了一秒钟 Cloudflare 文档，我直接气笑了：在 Linux crontab 和 GitHub Actions 里，星期是 `0=周日、1=周一 …… 5=周五`，所以我顺手把 `1-5` 原样抄了过去。**但 Cloudflare Workers Cron 的星期数字是从 `1=周日` 到 `7=周六`**，`1-5` 对应的是周日到周四，周五是 `6`，直接被跳过。

这个错完完全全是我自己带过去的思维惯性。在 Cloudflare 里写工作日 Cron，永远用英文缩写 `mon-fri`：

```toml
[triggers]
# Cloudflare 的数字星期是 1=周日、7=周六，务必写 mon-fri
crons = [
  "0 0 * * mon-fri",
  "30 11 * * mon-fri",
]
```

改完规则后，我趁着上午还在早班档期内，手动触发了一次 `mode: scheduled` 把第 2 集补发出去，15 秒完成，台账记到 `2026-12-04T08:00`。

补发完准备收工时，顺手瞄了一眼 GitHub PAT 的列表，又拦住了一颗两个月后才会炸的雷：昨晚申请 PAT 时默认选了 60 天有效期，2027 年 2 月 1 日到期。按每周 10 集算，99 集要发到 2027 年 2 月 10 日（周三）晚上 19:30，差 10 天，正好会在第 84 集左右断更。当场重新生成了一把 90 天有效期的新 PAT，调 Cloudflare 的 Secret 接口无缝替换掉 `GITHUB_TOKEN`（只改 Secret 不会重置已经同步好的 Cron 规则），再用新 PAT 跑了一次 `cron_test` 确认 14 秒进箱。

## 还没补上的一块

这套“Cloudflare 看表 + GitHub 干活 + JSON 台账防重”跑顺之后，我发现整件事暴露出来最要命的短板，其实不在调度器，在我没有任何“没发出去”的告警。

12 月 3 日 19:30 没发，是我自己刷邮箱发现的；12 月 4 日 08:00 没发，还是我自己看手机发现的。现在这套系统只有在“跑起来但发信失败”时才会留下红色 failure 记录，一旦上游压根没触发，整个世界就悄无声息。

下一步我打算给同一个 Worker 加一条每天中午的反向检查：去读仓库里 `state/github-mail.json` 的 `last_slot`，如果到了工作日上午 09:00 还没出现当天的 `08:00` 记录，或者晚上 20:30 还没出现 `19:30` 记录，就直接给我自己发一封告警通知。趁着这几天先盯着今晚周五 19:30 的第 3 集准点落地，再把这道反向监控补上。

## 参考文献

1. GitHub Docs, Events that trigger workflows — `schedule`：<https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule>
2. GitHub Docs, Troubleshooting workflows — Scheduled workflows running at unexpected times：<https://docs.github.com/en/actions/how-tos/troubleshoot-workflows#scheduled-workflows-running-at-unexpected-times>
3. GitHub REST API, Create a workflow dispatch event：<https://docs.github.com/en/rest/actions/workflows#create-a-workflow-dispatch-event>
4. Cloudflare Docs, Cron Triggers：<https://developers.cloudflare.com/workers/configuration/cron-triggers/>
5. GitHub Community Discussions，`on: schedule` 未触发与延迟反馈（#206019、#214219、#214462、#214540、#214650）：<https://github.com/orgs/community/discussions?discussions_q=schedule+not+running>
