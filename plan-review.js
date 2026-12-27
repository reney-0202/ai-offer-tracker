'use strict';
(function(){
const officialDate='2026-11-29';
const wokey=['Wokey 原始实测','https://wokey.ai/coding-plan-comparison'];
const correction=['11 月 26 日邮件截图','https://community.openai.com/t/codex-used-less-of-your-allowance-than-intended/1420514/5'];
const rows=[
 {
  id:'cl-pro', name:'Claude Pro', price:'US$20／月', fit:'Claude Code 原生支持插件、MCP、hooks 和子代理，适合持续开发与仓库维护。',
  official:['Claude Chat 与 Claude Code 共用用量。5 小时会话窗及周限额按实际消耗计。套内含 Opus 5.5 和 Sonnet 5.5。Fable 5.2 走额外用量积分。',['Pro 官方说明','https://support.claude.com/en/articles/8325606-what-is-the-pro-plan'],['共享规则','https://support.claude.com/en/articles/11647753-how-do-usage-and-length-limits-work'],['Fable 权益','https://support.claude.com/en/articles/15424964-claude-fable-models-on-your-plan']],
  observed:[
   ['2026-11-23','134 个实账账户。满窗中位折算约 US$13／5 小时、US$163／周。排除缓存读取后，每周约 2,130 万 token。',wokey],
   ['2026-10-22','Opus 5.5 xhigh 单账号两轮周窗读数约 US$40／5 小时、US$270／周。缓存和任务组成未完整披露。',['用户原帖','https://linux.do/t/topic/3060438']]
  ],
  models:['Opus 5.5','Sonnet 5.5'],
  estimateNote:'Opus 月值采用 SemiAnalysis 的 Agent 负载，两款模型共用套内额度。',
  estimateSources:[['Opus 上游实验','https://newsletter.semianalysis.com/p/anthropic-subscriptions-offer-5x']]
 },
 {
  id:'gem-pro', name:'Google AI Pro', price:'US$19.99／月', fit:'Antigravity 提供桌面、CLI 和 IDE，可用 Neon 规划、Hydrogen 执行，适合集中做原型。',
  official:['付费 Antigravity 有 5 小时刷新和周上限。Gemini 模型走共享池，实际消耗随任务变化。试用档的配额与模型范围依资格而异。',['Antigravity 套餐','https://antigravity.google/docs/plans?hl=en'],['Neon 与 Orchestrator','https://antigravity.google/blog/gemini-4-neon-in-google-antigravity']],
  observed:[['2026-11-19','80 次 Antigravity CLI 调用，以前后表计折算。Gemini 共享池约 US$30／5 小时、US$105／周。',['Subvalue 原始测试','https://subvalue.app/plans/']]],
  models:['Gemini 4 Neon'], estimateNote:'按 Antigravity 的 Gemini 共享池折算，Gemini 网页和 Flow 另有规则。'
 },
 {
  id:'gpt-plus', name:'ChatGPT Plus', price:'US$20／月', fit:'Codex 桌面端、CLI、IDE、Git worktree、云端任务和代码审查适合本地项目并行推进。',
  official:['Codex 有 5 小时及周限。官页估计每 5 小时本地消息数为 GPT‑6.2 Sol 17–180、Astra 6–50。12 月起 ChatGPT 与 Codex 开始共用用量，Instant 对话免扣。',['官方消息估算','https://learn.chatgpt.com/docs/pricing'],['12 月共享规则','https://help.openai.com/en/articles/20001625-understanding-chatgpt-and-codex-usage-limits'],['Codex 工作环境','https://learn.chatgpt.com/docs/environments/modes']],
  observed:[
   ['2026-11-23','5 个实账账户。满窗中位折算约 US$7.1／5 小时、US$44／周。排除缓存读取后，每周约 610 万 token。样本较小。',wokey],
   ['2026-11-26','修正后单账号报告 GPT‑6.2 Sol 约 US$7.80／5 小时，按 API 标价折算。邮件称 Sol、Astra 分别较上线当周快 25%、40% 触顶。',['用户原帖','https://www.reddit.com/r/codex/comments/1y62rne/psa_after_the_second_email_allowance_has_been/'],correction]
  ],
  models:['GPT-6.2 Sol','GPT-6.2 Astra'],
  estimateNote:'11 月 25 日快照早于扣量修正。两行是同一套餐的替代用法，修正后的月量需重新实测。'
 },
 {
  id:'droid-pro', name:'Factory Droid Pro', price:'US$20／月', fit:'App、Droid CLI、SDK 和本地或云端后台任务齐全。',
  official:['5 小时、7 天、30 天各有独立滚动窗。标准池用尽后可使用独立的 Droid Core 开放权重模型池。',['Factory 个人套餐','https://docs.factory.ai/pricing/individuals']],
  models:['Opus 5.5','Grok 4.7'], estimateNote:'分别按单模型满额估算，标准池和 Droid Core 各自计量。'
 },
 {
  id:'kiro-1', name:'Kiro Pro', price:'US$20／月', fit:'Kiro IDE 与 CLI 适合先定义需求和设计、再分步骤实现的工作流。',
  official:['1,000 积分／月。选用 Opus 5.5 时，官方列出 2.0× 积分倍率。',['Kiro 定价','https://kiro.dev/pricing/'],['Opus 5.5 倍率','https://kiro.dev/changelog/models/claude-opus-5-5/']],
  observed:[['2026 年秋（具体发帖日待核）','Sonnet 5.5 单账号的两次短请求分别扣 1.87 和 1.82 积分，另一次持续任务扣 13.83 积分。这些是单请求读数。',['用户原帖','https://www.reddit.com/r/kiroIDE/comments/1xjfl34/kiro_usage/']]],
  models:['Opus 5.5'], estimateNote:'源表按各档积分线性折算，任务长度和上下文影响每次扣量。'
 },
 {
  id:'md-glm-cn-lite', name:'智谱 GLM Coding Plan Lite', price:'国内 ¥118／月，国际参考 US$18／月', fit:'GLM‑5.4 可用 ZCode 或兼容的 Claude Code 等工具。GLM‑5.3‑Flash 适合轻任务。',
  official:['国内 Lite 每 5 小时 2,000 积分、每周 10,000 积分。Lite 已含 GLM‑5.4，非高峰时段适用官方折扣。',['智谱官方积分与模型','https://docs.bigmodel.cn/cn/coding-plan/overview'],['国际档入口','https://z.ai/subscribe']],
  observed:[['2026-11-23（汇总更新）','国内 Lite 的 GLM‑5.3‑Flash 约 3,000 万–6,000 万 token／5 小时，计入缓存读取。GLM‑5.4 同口径样本待补。',wokey]],
  models:['GLM-5.3-Flash','GLM-5.3'], estimateNote:'旧模型快照。国内和国际参考行沿用同一组样本，GLM‑5.4 须用自己的积分费率与实测。'
 },
 {
  id:'md-kimi-plus', name:'Kimi Plus', price:'国内 ¥99／月', fit:'Kimi Code 支持 CLI、VS Code、桌面和第三方工具。套餐也可用于研究和文档。',
  official:['新会员的 Kimi Code 有滚动 5 小时限额，和研究、文档等功能共用月池。Plus 起可用 K3.1 Pro。',['国内官方定价','https://www.kimi.com/help/membership/membership-pricing'],['Kimi Code 权益','https://www.kimi.com/code/docs/en/kimi-code/membership.html']],
  models:['K3.1 Pro'], estimateNote:'国内新档的单模型满额参考，其他会员功能也会消耗月池。'
 },
 {
  id:'md-minimax-intl-go', name:'MiniMax Code Go', price:'国际版 US$22／月', fit:'M3.1 Flash 适合大量常规改动与短迭代。国内 Explore 采用独立报价和用量口径。',
  official:['国际 Go 定价 US$22／月，可在 MiniMax Code 中使用 M3.1 Flash。官方公开资料列档位及相对用量。',['MiniMax Code 官方定价','https://agent.minimax.io/download'],['M3.1 Flash 官方说明','https://www.minimax.io/blog/minimax-m31f']],
  models:['MiniMax M3.1 Flash'], estimateNote:'国际样本的缓存命中约 97.3%。总 token 很大，任务产出要结合缓存和模型能力判断。'
 },
 {
  id:'md-devin-pro', name:'Devin Pro', price:'US$20／月', fit:'偏异步委派和云端执行，涵盖多家模型。',
  official:['官方列较高的套内用量和云端能力。可用量依模型和功能变化，绝对额度待公布。',['Devin 官方定价','https://devin.ai/pricing'],['Devin 官方用量','https://docs.devin.ai/desktop/accounts/quota'],['Devin × ChatGPT 额度规则','https://docs.devin.ai/admin/billing/chatgpt']],
  models:['Opus 5.5'], estimateNote:'Opus 5.5 走 Devin 额度。个人 ChatGPT Go／Plus／Pro 可与 Devin 自助 Pro／Max／Teams 共享符合条件的 GPT 用量；ChatGPT Business 不支持，云机器时间、Fast／priority 和代码扫描仍由 Devin 计费。'
 },
 {
  id:'md-ollama-pro', name:'Ollama Cloud Pro', price:'US$20／月', fit:'偏云模型接入，适合已有本地客户端或编程工具的用户。',
  official:['每月含 US$60 云用量积分，按模型及适用时段扣减。',['Ollama 官方定价与费率','https://ollama.com/pricing']],
  models:['DeepSeek V4.1 Flash 1017'], estimateNote:'此处给出特定样本下的 token 折算，实际扣费取决于模型和时段。'
 },
 {
  id:'od-plus', name:'OpenDesign Go Plus', price:'US$20／工作区／月', fit:'设计和多模型服务，可接兼容的外部编程工具。',
  official:['每月最高 US$310 组合用量，由 US$20 Top Model Credits 和最高 US$290 Coding Plan 用量组成。标准 DeepSeek Flash 的月／7 天上限为 $160／$40 口径，无 5 小时上限。$20 Top 池由旗舰文本、图、视频及音频共享，不是另外送媒体额度。成员与 API 共用。',['OpenDesign 官方账单说明','https://open-design.ai/help/billing/']]
 },
 {
  id:'ok-pro', name:'OpenKodo Pro', price:'US$19.90／月', fit:'独立模型 API 订阅，不是 OpenCode Go；可在 OpenCode 或 magpie 接入。',
  official:['最高 $250 为单模型用量等值，5 小时 20%、7 天 40%。MiniMax M4 单用最高 $30、Haiku 5.5 $50，按各模型上限比例共扣同一池。',['OpenKodo 官方定价','https://openkodo.ai/pricing'],['接入与共池规则','https://openkodo.ai/docs/faq']]
 },
 {
  id:'manus-pro-20', name:'Manus Pro', price:'US$20／月', fit:'主要比较网页任务、文档生成与自动化。',
  official:['4,000 积分／月，按任务步骤和工具消耗。',['Manus 官方积分规则','https://help.manus.im/en/articles/11711097-what-are-the-rules-for-credits-consumption-and-how-can-i-obtain-them']]
 },
 {
  id:'pplx-pro', name:'Perplexity Pro', price:'US$20／月', fit:'主要比较带引用的搜索、研究与 Computer 任务。',
  official:['2026-11-25 公告起，Pro 包含 Computer 周用量。具体数值待公布，超过包含用量后可用账户积分。',['Perplexity 11 月 25 日公告','https://www.perplexity.ai/ml/hub/blog/perplexity-pro-now-includes-weekly-computer-usage']],
  observed:[['2026 年秋（11 月 25 日新规则前）','单个未完成的报告任务耗尽用户加购的 2,500 积分。样本来自旧规则，当前周额度待测。',['用户原帖','https://www.reddit.com/r/perplexity_ai/comments/1wixpvg/computer_exceeds_credit_limit_without_producing_a/']]]
 }
];

const arkPrices=['方舟官方定价','https://docs.volcengine.com/docs/ark/model-pricing?lang=zh'];
const arkWokey=['Wokey 原始账户读数与方法','https://wokey.ai/volcengine-coding-plan-limits?lang=zh'];
const aliyun=['百炼个人版权益','https://help.aliyun.com/zh/model-studio/token-plan-personal-overview'];
const glmRules=['智谱官方积分与模型','https://docs.bigmodel.cn/cn/coding-plan/overview'];
const domestic=[
 {
  id:'md-bailian-standard', name:'百炼 Token Plan Standard', price:'¥139／月（官网价）', fit:'日常任务用 DeepSeek V4.1 Flash 或千问，复杂任务可以切换 Qwen4-Max 或 DeepSeek V4 Pro。可接 Qoder、Claude Code 等工具。',
  official:['自 2026-11-09 起 80,000 Credits／订阅月，原为 45,000。模型用量按月重置，官方另列 3–4 个并发 Agent 和 Harness 权益。夜间指定 DeepSeek 5 折、Qwen3.8 Max／Flash 4 折。',aliyun,['11 月 9 日提额公告','https://www.aliyun.com/notice/118815'],['用量与抵扣规则','https://www.alibabacloud.com/help/zh/model-studio/token-plan-usage-quota']],
  observed:[['2026-07-19 · 同档历史样本','¥139 档单账号跑 Qwen3.8 Max Preview 两次，合计约 365.3 万 token（缓存 313.4 万），占当时 5 小时窗约 5%。预览折扣和窗口均属旧规则，11 月提额后的 Standard 同档读数待补。',['原始用量帖','https://linux.do/t/topic/2614659']]],
  derived:[['2026-11-19 · Lite 实测锚点','同计费口径的 Lite 账户，DeepSeek V4.1 Flash 1017 在 18:00–22:00（北京时间）跑了 788.67 万 token、扣 167.93 Credits。按相同负载换算 80,000 Credits，Standard 约 37.57 亿 token／月。',['原始遥测、账单读数与模型','https://github.com/Fei-Craft/real-api-pricing/issues/247']]],
  estimateNote:'同一模型在不同时段、缓存比例和工具下会改变扣量。这里用当日忙时读数外推，未计额外 Harness。'
 },
 {
  id:'md-glm-cn-lite', name:'智谱 GLM Coding Plan Lite', price:'¥118／月', fit:'GLM‑5.4 是选这个档的主要理由。ZCode 和兼容的 Claude Code 等工具可用，GLM‑5.3‑Flash 适合轻任务。',
  official:['每 5 小时 2,000 积分、每周 10,000 积分。按模型及普通输入、缓存读、输出分别扣量。工作日北京时间 14:00–18:00 以外按官方非高峰规则抵扣。Lite 含 GLM‑5.4。',glmRules],
  observed:[['2026-11-14 · 同档实测负载折算','Wokey 用真实编码流量构成套官方积分公式。GLM‑5.3 的 5 小时值约 610 万–1,200 万，GLM‑5.3‑Flash 约 3,000 万–6,000 万 token，均为高峰至非高峰。Flash 取 11 月 24 日折扣前的系数。',['Wokey 原始负载与权重','https://wokey.ai/glm-coding-plan-limits?lang=zh']]],
  derived:[['2026-11-29 · 官方规则核验','GLM‑5.4 的普通输入、缓存读、输出系数分别为 4.6、1.1、16。按同一负载较 GLM‑5.3 约省三分之一积分。国内 Lite 的 GLM‑5.4 同档表计样本待补。',glmRules]]
 },
 {
  id:'md-minimax-cn-explore', name:'MiniMax M Plan Explore', price:'¥119／月', fit:'M3.1 Flash 适合短而多的改动和批量任务。可用 MiniMax Code，也可以用订阅 Key 接兼容工具。',
  official:['Explore 为国内 Go 的 3 倍用量。文本受 5 小时、7 天双窗约束。MiniMax Code 和外部客户端共池，H3 视频也会消耗周用量。',['MiniMax 国内月付','https://www.minimax.cn/m-plan?tab=individual__monthly'],['MiniMax 用量说明','https://platform.minimax.cn/docs/m-plan/usage-rules']],
  measurementGap:'Explore 本档的可复核满窗读数待补。已找到的直接样本属于国内 Go。',
  derived:[
   ['2026-10-24 · 国内 Go 烧窗 ×3','国内 Go 用 M3.1 Flash（Max）实际跑满 5 小时约 1,919 万 token，周表走 10%。按 Explore 3 倍，约 5,757 万／5 小时、5.76 亿／周，30 天约 24.67 亿。周值来自取整后的进度条。',['烧窗原文与三档换算','https://witchery.cc/article-witchery-474.html']],
   ['2026-10-01 · 另一组国内 Go 锚点','记录 2,397 万 token、周进度走 6%。按 4 周及 3 倍推算 Explore 约 47.94 亿 token，采用另一组负载和月份口径。',['原始项目的采样与裁定','https://github.com/Fei-Craft/real-api-pricing/blob/main/DECISIONS.md']]
  ],
  estimateNote:'两组样本之间有明显差异。选择时可参考保守的短窗读数，并观察自己的缓存比例与周表。'
 },
 {
  id:'ark-coding-cn-pro', name:'方舟 Coding Plan Pro', price:'¥200／月', fit:'适合 5 小时内集中跑很多任务。支持 Claude Code、OpenCode、TraeCode、Cline、Cursor 等。',
  official:['官方列 5 小时、周、订阅月三道窗，支持豆包、GLM、DeepSeek、Kimi 等模型。文档没有单列各窗的绝对 token 数。',arkPrices,['Coding Plan 官方规则','https://console.volcengine.com/ark/region:cn-beijing/docs/coding-plan-personal-plan-overview']],
  observed:[['2026-11-07 至 11-14 · 同档直接读数','5 个 Pro 账户一致：5 小时 10,000、周 35,000、月 100,000 个表计单位。抽样测得 GLM‑5.3‑Flash 与 DeepSeek‑V4‑Flash 约 2 万 token／单位，豆包 Seed 2.1 Pro 约 4,000。计入缓存输入。',arkWokey]],
  derived:[['按 11 月同档样本折算','只用其中一个 Flash：约 2 亿／5 小时、7 亿／周、20 亿／月。只用 Seed 2.1 Pro：约 4,000 万／5 小时、4 亿／月。样本不覆盖 DeepSeek V4.1 Flash 或 GLM‑5.4。',arkWokey]]
 },
 {
  id:'ark-agent-cn-medium', name:'方舟 Agent Plan Medium', price:'¥200／月（刊例）', fit:'可切 GLM‑5.4、DeepSeek 和豆包，也包含托管 Agent 工具。适合想同时用方舟模型与 Harness 的人。',
  official:['10,000 AFP／5 小时、35,000／周、100,000／月。部分能力另有 50,000 日上限。GLM‑5.4 的 3.6 系数活动截至 2026-12-07 23:59:59（北京时间），常规为 4.5。',arkPrices,['Agent Plan 额度','https://docs.volcengine.com/docs/ark/agent-plan-personal-plan-overview?lang=zh'],['抵扣系数及活动','https://ark.volcengine.com/region:cn-beijing/docs/agent-plan-personal-model-discount']],
  observed:[['2026-06-29 · 同档历史样本','¥49.9 活动期 Medium 用户跑 GLM‑5.2，CC Switch 共记录 2,067.71 万 token，方舟表计扣 3,251.746 AFP。当时模型处于历史折扣期。',['原始用户实测','https://linux.do/t/topic/2494754']]],
  derived:[['2026-11-27 · 按官方系数计算','GLM‑5.3 以 4.5 系数计，约 2,222 万／5 小时、7,778 万／周、2.22 亿／月。GLM‑5.4 处于 3.6 活动期时，月满额约 2.78 亿。此处只算模型，未计工具消耗。',['AFP 原始公式与系数','https://ark.volcengine.com/region:cn-beijing/docs/agent-plan-personal-afp-credits-billing-rules']]]
 },
 {
  id:'md-kimi-pro', name:'Kimi Pro', price:'¥199／月', fit:'适合明确需要 K3.1 Pro 的长上下文或 Highspeed，同时会用 Kimi 研究、文档等能力的人。',
  official:['新会员 5 小时滚动窗加订阅月共享池。Pro 解锁 K3.1 Pro 的 1M 上下文及 Highspeed，会员功能共用月池。',['Kimi 国内定价','https://www.kimi.com/help/membership/membership-pricing'],['Kimi Code 档位说明','https://www.kimi.com/code/docs/en/kimi-code/membership.html']],
  measurementGap:'Wokey 11 月 16 日 K3.1 Pro 的详测采用 Max 基准。这里保留 Pro 的单模型估算。',
  models:['K3.1 Pro','K3.1 Pro Highspeed'],
  estimateSources:[['Wokey 原始测试及适用档','https://wokey.ai/kimi-code-limits?lang=zh']]
 },
 {
  id:'tencent-cn-standard', name:'腾讯云通用 Token Plan Standard', price:'¥99／月（价位下沿）', fit:'多模型入门档，可尝试 GLM‑5.4、DeepSeek V4.1 Flash 1017 和 MiniMax M3.1 Flash。',
  official:['1,980 积分／订阅月，按模型抵扣。当前模型表含 GLM‑5.4、Kimi K3.1 Pro、MiniMax M3.1 Flash。',['腾讯云个人版官方额度与模型','https://cloud.tencent.com/document/product/1823/130060']]
 }
];

window.PLAN_REVIEW_20={officialDate,coreCount:8,rows,domestic};
})();
