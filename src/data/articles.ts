export type Tone = 'blue' | 'pink' | 'mint'

export type ArticleBlock =
  | { kind: 'p'; html: string }
  | { kind: 'h2'; text: string }
  | { kind: 'h3'; text: string }
  | { kind: 'ul'; items: string[] }
  | { kind: 'ol'; items: string[] }
  | { kind: 'code'; lang: string; code: string }
  | { kind: 'quote'; text: string }
  | { kind: 'callout'; tone: Tone; title: string; html: string }
  | { kind: 'table'; head: string[]; rows: string[][] }

export interface Article {
  slug: string
  title: string
  kicker: string
  summary: string
  date: string
  dateLabel: string
  reading: string
  tags: string[]
  tone: Tone
  demo: { name: string; href: string; label: string }
  body: ArticleBlock[]
}

export const articles: Article[] = [
  {
    slug: 'streaming-chat-pipeline',
    title: '流式对话不是打字机：把 1500 次更新压成 60 帧',
    kicker: 'D1 · streamChat',
    summary:
      '3000 字的回答，如果每来两个字就更新一次状态，会触发约 1500 次渲染。streamChat 真正做的，是把字节、事件、帧和状态分开管。',
    date: '2026-12-04',
    dateLabel: '2026.12.04',
    reading: '9 min',
    tags: ['Vue 3', 'SSE', '性能'],
    tone: 'blue',
    demo: {
      name: 'streamChat',
      href: 'https://sakurayae2.github.io/ai-work/d1/',
      label: '打开流式对话 demo',
    },
    body: [
      {
        kind: 'p',
        html: '这篇不是“怎么接一个 SSE 接口”的教程。接口谁都会接，难的是接上之后：字来得太快，浏览器会不会被自己拖死；用户点停止，界面是不是真的停干净；切会话的时候，上一个回答会不会串到新窗口里。',
      },
      {
        kind: 'callout',
        tone: 'blue',
        title: '一句话结论',
        html: '流式渲染的难点不在“把字显示出来”，而在“每秒变很多次的数据，怎么既实时、又不把浏览器累死”。所以整条管线按<strong>帧内合并、帧间对齐、跨层解耦</strong>来设计。',
      },
      {
        kind: 'h2',
        text: '一条回答要经过四层',
      },
      {
        kind: 'p',
        html: '在 streamChat 里，一次回答不是“请求回来一整个字符串”，而是下面这条链：',
      },
      {
        kind: 'code',
        lang: 'text',
        code: `mock provider（假服务端）
  │  controller.enqueue(UTF-8 字节)      data: {"delta":"武"}\\n\\n
  ▼
ReadableStream<Uint8Array>
  │  reader.read() 循环
  ▼
SSEParser.feed(bytes) → SSEEvent[]        字节 → 事件
  │  evt.data === '[DONE]' ? 收尾 : JSON.parse(evt.data).delta
  ▼
useChatStream 的 buffer（普通变量）
  │  本帧没排过 rAF 就排一个
  ▼
requestAnimationFrame → store：msg.content += delta
  │  triggerRef(messages)
  ▼
Vue 渲染一帧 → 用户看到字变多`,
      },
      {
        kind: 'p',
        html: '关键点：<strong>这条链上只有最后一步是响应式的</strong>。前面全是普通变量和普通对象，一次 Proxy 都不走。分层不是为了好看，而是为了故障可定位——乱码找解析器，一堆字一起蹦找引擎，出了字但界面不动找 store，界面动了但切会话串台找 runId。',
      },
      {
        kind: 'h2',
        text: '1500 次更新从哪里来',
      },
      {
        kind: 'p',
        html: '假设一条回答 3000 字，mock 按 2 个字一块吐，就是 1500 个 delta。最直接的写法是每收到一块就 <code>content += chunk</code>，然后让 Vue 去 diff。问题在于：1500 次里，很多次落在同一帧里，用户根本看不到中间态，但调度、diff、重算一次不少。',
      },
      {
        kind: 'p',
        html: '浏览器一帧最多画一次，所以正确的目标不是“每来一个字立即渲染”，而是“<strong>一帧最多渲染一次</strong>”。这就是 rAF 批处理：',
      },
      {
        kind: 'code',
        lang: 'ts',
        code: `let buffer = ''
let raf = 0

function onDelta(text: string) {
  buffer += text
  if (raf) return

  raf = requestAnimationFrame(() => {
    raf = 0
    const chunk = buffer
    buffer = ''          // 先清空，再交给 store
    store.append(chunk)  // 一帧只改一次
  })
}`,
      },
      {
        kind: 'p',
        html: '这段代码有两个容易被忽略的细节。第一，<code>buffer</code> 必须是普通变量，不能是 <code>ref</code>，否则每来一块字就先触发一次响应式。第二，flush 要覆盖 <code>done</code>、<code>error</code>、<code>abort</code> 三个分支——流结束时如果 buffer 里还剩字，必须补一次，否则最后几个字永远不显示。',
      },
      {
        kind: 'p',
        html: '为什么不是 <code>setTimeout(0)</code>？它的实际延迟是 4ms 起，而且后台标签页会被节流到 1 秒一次；rAF 在后台是直接暂停，但 buffer 还在攒，切回来一次性补齐，不丢字。看起来“暂停”更糟，实际上它省掉了后台偷偷渲染的电。',
      },
      {
        kind: 'h2',
        text: '为什么从 ref 换成 shallowRef',
      },
      {
        kind: 'p',
        html: '第二个坑是消息数组。用 <code>ref&lt;Message[]&gt;([])</code> 时，Vue 会递归把每条消息、每个字段都变成响应式对象。1000 条消息就是 1000 个对象加一堆 Proxy；流式期间你只改最后一条的 <code>content</code>，但每次访问数组里的元素都要过一次代理。',
      },
      {
        kind: 'code',
        lang: 'ts',
        code: `const messages = shallowRef<Message[]>([])

// 只代理最外层数组，内部对象保持原始
messages.value[idx].content += chunk

// 内部字段变了，shallowRef 不会自己通知
triggerRef(messages)`,
      },
      {
        kind: 'p',
        html: '代价是改内部字段后要手动 <code>triggerRef</code>，但这笔交换很划算：省掉 999 条消息的代理开销，只多写一行通知。反过来说，如果消息只有十几条，这个优化就没必要——不要为了“看起来专业”把简单页面写复杂。',
      },
      {
        kind: 'h2',
        text: '五态状态机：把“正在流”从布尔值里救出来',
      },
      {
        kind: 'p',
        html: '很多流式聊天用一个 <code>isStreaming</code> 布尔值打天下，结果就是“已经 done 了光标还在闪”“停止后又冒出一个字”“重试后旧请求把新回答覆盖了”。streamChat 把一条消息的状态收成五个值、六个事件：',
      },
      {
        kind: 'table',
        head: ['当前状态', '允许的事件', '下一状态'],
        rows: [
          ['pending', 'FIRST_DELTA / DONE / ABORT / FAIL', 'streaming / done / aborted / error'],
          ['streaming', 'DELTA / DONE / ABORT / FAIL', 'streaming / done / aborted / error'],
          ['done', '—', '终态，不再变'],
          ['error', 'RETRY', 'pending'],
          ['aborted', 'RETRY', 'pending'],
        ],
      },
      {
        kind: 'p',
        html: '迁移表是一个纯函数：<code>transition(state, event) =&gt; nextState</code>。表里没有的组合直接返回原对象（引用相等），调用方用 <code>next !== state</code> 就能判断“要不要通知视图”。重试不是把旧消息改回 <code>pending</code>，而是复用同一条消息、重新发一次请求——历史里不会多出一条空的 assistant 消息。',
      },
      {
        kind: 'callout',
        tone: 'pink',
        title: '一个真实的边界',
        html: '空回答也会收到 <code>[DONE]</code>。如果只允许 <code>streaming -&gt; done</code>，这条消息会永远卡在 pending。所以迁移表里 <code>pending</code> 也必须允许 <code>DONE</code>。',
      },
      {
        kind: 'h2',
        text: '长列表：滚动到底不是距离判断',
      },
      {
        kind: 'p',
        html: '消息多了以后，一次渲染几千条 DOM 会直接把主线程压住。这里用了窗口化：只渲染视口附近十几条，其余用“假总高”撑出滚动条。比“用不用虚拟列表”更难的，是下面这三个细节：',
      },
      {
        kind: 'ul',
        items: [
          '动态高度：消息有长有短，必须在渲染后测量真实高度，再回写偏移量；',
          '贴底判定：不能只看“离底部小于 120px”，用户往上翻的时候要停止自动跟随，否则会抢滚动；',
          '滚动锚定：在上面插入历史消息时，要保持用户当前看到的内容不动，而不是跳一下。',
        ],
      },
      {
        kind: 'p',
        html: '所以自动滚动同时看两个信号：<strong>方向</strong>（用户是不是在往上翻）和<strong>意图窗口</strong>（最近一次滚动是不是用户发起的）。只判断距离，迟早会遇到“用户在看上面，新消息把他拽回底部”的投诉。',
      },
      {
        kind: 'h2',
        text: '这套东西什么时候不值得',
      },
      {
        kind: 'p',
        html: '如果只是一个内部工具、回答不超过几百字、消息不超过几十条，rAF 批处理、虚拟列表、IndexedDB 全都是过度设计。streamChat 做这些，是因为它要证明的是“长回答、多会话、刷新不丢”的完整链路；真实项目里应该按数据量逐层加，而不是一上来就抄全套。',
      },
      {
        kind: 'quote',
        text: '先测量，再优化。没有性能数据支撑的“高级写法”，通常只是把复杂度从浏览器搬到了维护者脑子里。',
      },
    ],
  },
  {
    slug: 'agent-workflow-events',
    title: 'Agent 工作流的前端难点：把「跑完了」拆成 14 种事件',
    kicker: 'D2 · agentFlow',
    summary:
      'agentFlow 不是聊天框，而是一条有状态的事件流：14 种事件、7 个阶段、6 种步骤状态，以及一个必须放在运行时里的审批闸门。',
    date: '2026-12-04',
    dateLabel: '2026.12.04',
    reading: '10 min',
    tags: ['Agent', '状态机', '交互'],
    tone: 'pink',
    demo: {
      name: 'agentFlow',
      href: 'https://sakurayae2.github.io/ai-work/d2/',
      label: '打开智能体工作流 demo',
    },
    body: [
      {
        kind: 'p',
        html: 'D1 解决的是“一个字一个字冒出来”，D2 解决的是“一件多步骤的事怎么做完”。前者是流式渲染，后者是流程控制。面试里这两块经常被混在一起问，但它们的危险点完全不同：D1 怕 XSS，D2 怕越权改文件。',
      },
      {
        kind: 'callout',
        tone: 'pink',
        title: '一句话结论',
        html: 'agentFlow 的界面不知道“下一步会发生什么”，它只会把<strong>已经发生的事</strong>画出来。这个约束是刻意的：换后端（mock → 真模型）时，界面一行都不用改。',
      },
      {
        kind: 'h2',
        text: '不是聊天框，是一条事件流',
      },
      {
        kind: 'p',
        html: '用户给一句话，系统把它拆成 4 步，逐步调工具，把每一步的过程流式显示出来；要改文件时停下来等确认，确认后再写入，最后给结论。整条链路是：',
      },
      {
        kind: 'code',
        lang: 'text',
        code: `剧本 / 后端  ──事件──▶  状态机（纯函数）  ──状态──▶  界面
   ▲                      │
   └────用户动作（同意 / 停止）────┘`,
      },
      {
        kind: 'p',
        html: '这里有两个关键词。<strong>事件</strong>是“发生过的事实”，可以回放、记日志、发给别人；<strong>状态</strong>是“当前的样子”，由事件累加而来。界面只消费状态，不猜下一步，所以换数据源不需要重写组件。',
      },
      {
        kind: 'h2',
        text: '为什么先写剧本，不接真模型',
      },
      {
        kind: 'p',
        html: '拆计划本身不难，难的是“计划之外的事”：某步失败了怎么办、要改文件谁来点同意、用户中途点停止。这些跟模型无关。所以这个 demo 先把剧本写死，把审批、失败恢复、中止这些交互做扎实，接模型只是换一个事件来源。',
      },
      {
        kind: 'p',
        html: '剧本落地成一条 <code>plan:ready</code> 事件，带着步骤数组。界面拿到它就先画 4 张“排队”的卡；后面每一步的状态变化，只是改对应的卡片。这也是为什么“任务怎么拆”可以晚点再接——它是数据问题，不是交互问题。',
      },
      {
        kind: 'h2',
        text: '14 种事件、7 个阶段、6 种步骤状态',
      },
      {
        kind: 'p',
        html: '事件用可辨识联合定义，靠 <code>type</code> 字段区分。TypeScript 在 <code>switch</code> 里会自动缩窄；以后加事件时，漏写分支会直接编译报错。这是“让编译器帮忙守协议”的典型用法。',
      },
      {
        kind: 'code',
        lang: 'ts',
        code: `type AgentEvent =
  | { type: 'run:start'; taskId: string; task: string }
  | { type: 'plan:ready'; steps: StepPlan[] }
  | { type: 'step:start'; stepId: string }
  | { type: 'step:delta'; stepId: string; text: string }
  | { type: 'tool:call'; stepId: string; call: ToolCall }
  | { type: 'tool:result'; stepId: string; result: ToolResult }
  | { type: 'approval:request'; stepId: string; request: ApprovalRequest }
  | { type: 'approval:resolved'; stepId: string; approved: boolean }
  | { type: 'step:done'; stepId: string; durationMs: number }
  | { type: 'step:failed'; stepId: string; error: string }
  | { type: 'step:skipped'; stepId: string; reason: string }
  | { type: 'run:done'; stats: RunStats }
  | { type: 'run:error'; message: string }
  | { type: 'log'; entry: LogEntry }`,
      },
      {
        kind: 'p',
        html: '一次运行有 7 个阶段：<code>idle → planning → executing → awaiting_approval → done / error / aborted</code>；每一步又有 6 个状态：<code>queued / running / waiting / done / failed / skipped</code>。把“整次运行”和“某一步”分开，是为了避免一个布尔值同时表达两种粒度。',
      },
      {
        kind: 'table',
        head: ['粒度', '状态', '界面表现'],
        rows: [
          ['整次运行', 'planning', '输入框禁用，时间线还没出现'],
          ['整次运行', 'executing', '步骤卡逐张亮起'],
          ['整次运行', 'awaiting_approval', '审批卡出现，流程阻塞'],
          ['单步', 'waiting', '卡片显示“等你确认”'],
          ['单步', 'skipped', '打上“已跳过”，后续步骤继续'],
        ],
      },
      {
        kind: 'h2',
        text: '审批闸门必须在运行时，不在界面',
      },
      {
        kind: 'p',
        html: '这是整个 demo 最核心的设计。要写文件之前，运行时把 <code>approval:request</code> 推进通道，然后<strong>真的 await 住</strong>；用户点同意或拒绝，才继续往下走：',
      },
      {
        kind: 'code',
        lang: 'ts',
        code: `if (step.approvalSummary) {
  channel.push({ type: 'approval:request', stepId: step.id, request })
  const approved = await waitApproval()   // 整个流程停在这里
  if (aborted) break

  channel.push({ type: 'approval:resolved', stepId: step.id, approved })
  if (!approved) {
    channel.push({ type: 'step:skipped', stepId: step.id, reason: '用户拒绝' })
    continue                              // 拒绝不等于失败
  }
}`,
      },
      {
        kind: 'p',
        html: '为什么闸门不能放在界面？因为界面是可以被绕过的。只要“等确认”是流程里的一个 await，就算有人直接调 store，也写不进去文件。反过来，如果先 <code>tool:call</code> 再弹框，那就是产品事故——所以专门有一条单测守顺序：<code>approval:request</code> 必须出现在 <code>tool:call</code> 之前。',
      },
      {
        kind: 'p',
        html: '另一个容易被忽略的语义是：<strong>拒绝 ≠ 失败</strong>。用户拒绝一次写文件，不应该让整个任务白跑；跳过这一步，后面的步骤照常执行。这个选择看起来小，但直接决定了用户敢不敢点“拒绝”。',
      },
      {
        kind: 'h2',
        text: '点停止后又跑了 7 步：队列里的旧事件',
      },
      {
        kind: 'p',
        html: '这是我自己踩过的一个坑。最初 <code>abort()</code> 只做两件事：把 <code>aborted</code> 置真、关掉事件通道。测试期望停止后只收到 3 个事件，实际收到 13 个。',
      },
      {
        kind: 'p',
        html: '原因是队列。生产者把一个一个事件 <code>push</code> 进队列，消费者用 <code>for await</code> 一个个读；在高速回放里，生产者几个微任务就把整段塞满了队列。此时只 <code>close()</code>，队列里剩下的事件照样会被读出来——界面上就是“点了停止，它又跑了七八步”。',
      },
      {
        kind: 'code',
        lang: 'ts',
        code: `push(event) {
  if (closed) return       // 关了就别再往里塞
  queue.push(event)
  wake?.()
},

abortNow() {
  queue.length = 0         // 关键：把还没读的也丢掉
  closed = true
  wake?.()
}`,
      },
      {
        kind: 'p',
        html: '这条经验可以迁移到任何“生产者快、消费者慢”的流：WebSocket、SSE、worker 消息都一样。<strong>停止的语义不是“不再产生新的”，而是“不再消费旧的”</strong>。只关入口、不清队列，用户就会看到“停了还在跑”。',
      },
      {
        kind: 'h2',
        text: '纯函数 reducer 带来的三件事',
      },
      {
        kind: 'p',
        html: '所有事件最后由一个纯函数收口：<code>reduceEvent(state, event) =&gt; state</code>。它不 import Vue、不碰 DOM、不发请求。带来的好处很具体：',
      },
      {
        kind: 'ol',
        items: [
          '能脱离浏览器测：53 个单测直接跑在 Node 里，不用挂组件；',
          '能回放：把事件流存下来，重放一遍就能复现任何一次运行；',
          '能容错：找不到 stepId 的事件原样返回，不让一条迟到的事件把整个界面打崩。',
        ],
      },
      {
        kind: 'p',
        html: '代价是每次 delta 都新建一个 state 对象。这里步骤数不超过 10，代价可以忽略；D1 的消息可能上千条，所以那边用 <code>shallowRef</code> + 手动 <code>triggerRef</code>。两套取舍没有高下，只看数据规模。',
      },
      {
        kind: 'h2',
        text: '接真后端时要改哪一行',
      },
      {
        kind: 'p',
        html: '这个 demo 现在跑的是本地剧本，所以不需要 Key、不需要后端。接真模型时，变的只是事件来源：把剧本换成“消费后端 SSE / WebSocket 的事件”，<code>reduceEvent</code>、步骤卡、审批卡、日志面板都不动。',
      },
      {
        kind: 'p',
        html: '真正需要重新想的是三件事：工具白名单从哪来、审批策略是按工具还是按参数、失败重试由谁决定。这些是产品决策，不是前端换一个 <code>fetch</code> 就能解决的。',
      },
      {
        kind: 'quote',
        text: 'Agent 前端最难的不是把步骤画得好看，而是让“危险动作必须停下来”成为流程的一部分，而不是界面上的一个装饰按钮。',
      },
    ],
  },
]

export function getArticle(slug: string): Article | undefined {
  return articles.find((article) => article.slug === slug)
}

export function getAdjacent(slug: string): { prev?: Article; next?: Article } {
  const index = articles.findIndex((article) => article.slug === slug)
  if (index < 0) return {}
  return {
    prev: index > 0 ? articles[index - 1] : undefined,
    next: index < articles.length - 1 ? articles[index + 1] : undefined,
  }
}
