'use strict';
(function(){
const siteDate='2026-11-26', dialDate='2026-11-25', currentDialDate='2026-12-08';
const dialPage='https://modeldial.com/subscriptions?currency=USD&period=month&view=insights';
const dialLink=(slug)=>slug?'https://modeldial.com/subscriptions?currency=USD&period=month&plan_model='+slug+'&view=model':dialPage;
const lists=[],cases=[];
function batch(ids, surface, model, slug, numbers, basis, method){
 ids.forEach((id,i)=>{
  if(numbers[i]===null)return;
  const [billion,usd]=numbers[i];
  lists.push({id,surface,model,tokens:Math.round(billion*1e9),apiEquivalent:usd??null,basis,method,sampleDate:dialDate,checked:siteDate,source:dialPage,modelSource:dialLink(slug)});
 });
}
const gpt=['gpt-plus','gpt-pro-100','gpt-pro-200','gpt-pro-500'];
function current(ids,surface,model,slug,numbers,method){
 batch(ids,surface,model,slug,numbers,'周折算',method);
 for(const row of lists.slice(-numbers.filter(x=>x!==null).length)){row.sampleDate=currentDialDate;row.checked=currentDialDate;}
}
batch(gpt,'Codex','GPT-6.3 Astra','gpt-6-3-astra',[[0.543,428.13],[3.014,2374.67],[6.027,4749.33],[14.122,11128]],'单模型月均折算','');
const astraMethods=[
 'ModelDial 12/12 Plus 单账号隔离跑 1.42 个 5 小时窗，消耗约 23% 周池，实跑约 3094 万 token。12/18 原表仍沿用此样本。',
 '由 12/18 Pro 200 样本半额推算，约 $548 API 等值／周；Pro 100 未独立实测。比 12/12 外推低约 45.2%。',
 '12/18 单账号连续四个 1% 台阶的加权 token 平均值外推，约 $1096 API 等值／周；未实跑整周。比 12/12 外推低约 45.2%。',
 '12/18 同账号 A–B–A 对比 6.2 与 6.3，6.3 扣速约为 6.2 的 1.06 倍；约 $2568 API 等值／周，比 12/12 外推低约 46.6%。'
];
for(const [i,row] of lists.slice(-4).entries()){
 row.sampleDate=row.checked=i===0?'2026-12-12':'2026-12-18';
 row.method=astraMethods[i]+' 第三方样本，不是官方承诺、可花的 API 余额或 Business 额度。';
}
const gptSource='ModelDial 12/08 发布的第三方估算：11/26 计量调整的倍率外推，12/01 前后有 Plus 混合流量样本对照；Pro 各档未独立触顶验证，不能当成每档公告或 Business／Pro Chat 次数。';
current(gpt,'Codex','GPT-6.2 Astra','gpt-6-2-astra',[[.259,204.29],[2.626,2069.29],[5.252,4138.57],[12.609,9935.71]],gptSource+' 相对旧表 API 等值低约 28.6%。');
current(gpt,'Codex','GPT-6.2 Sol','gpt-6-2-sol',[[1.161,228.8],[11.764,2317.6],[23.529,4635.2],[56.487,11128]],gptSource+' 相对旧表 API 等值低 20%。');
batch(gpt,'Codex','GPT-6.1 Sol','gpt-6-1-sol',[[1.029,202.8],[10.2,2084],[20.4,4168],[52.6,10772]],'周折算','Plus：来源列两次 5 小时 $7.5／$7.8，选 $7.8 × 6 得周等值；按 97% 缓存输入、2.5% 普通输入、0.5% 输出估 token。Pro 的倍率或样本不同。');
const claude=['cl-pro','cl-max','cl-ultra'];
batch(claude,'Claude Code','Opus 5.5','opus-5.5',[[2.9,1178],[14,5725],[28.6,11726]],'研究月值','ModelDial 引用 SemiAnalysis 2026-10-05 的 Agent 负载月值；已保留该负载的输入、输出与缓存比例。周值只能当换算，而不是独立周实测。');
batch(claude,'Claude Code','Sonnet 5.5','sonnet-5.5',[[4.2,1241],[20,5919],[42.3,12529]],'周折算','单模型月均估算，不可与 Opus 相加；不视作每月赠送余额。');
batch(claude,'Claude Code','Fable 5.2','fable-5-2',[null,[1.993,1564.77],[3.9,3054.57]],'周折算','Fable 有独立约束，最多占合资格档总周池的一半；ModelDial 引 Theo 的 30 天等值报告及比例外推。Pro 未见同口径样本。');
const google=['gem-pro','gem-ultra','gem-ultra-20x'];
current(google,'Antigravity','Gemini 4 Neon','gemini-4-neon',[[.834,455.56],[4.344,2372.5],[17.377,9490]],'单用模型满额估算。相对 11 月 19 日基线，ModelDial 估 Ultra 周池低约 8.8%；Pro 估算不变。不是 Gemini App 或 Flow。');
batch(google,'Antigravity','Gemini 4 Argon','gemini-4-argon',[[.013,65],[2.383,869.81],[9.533,3479.24]],'周折算','ModelDial 将 Pro 的 Argon 标为独立周限、Ultra 标为共享池；外部计算口径不是订阅承诺。Antigravity 官方已公告 2026-11-30 下架 Argon；此行保留为 11 月 25 日的样本，不代表下架后还可用。');
current(google,'Antigravity','Gemini 4 Carbon','gemini-4-carbon',[[.208,151.67],[1.086,790.83],[4.344,3163.33]],'官方确认付费 Pro 与 Ultra 可用、共享 Gemini 池。ModelDial 用同一长会话负载与价格权重换算，Ultra 比旧份量低约 54%；绝对数不是 Google 公布额。');
current(google,'Antigravity','Gemini 4 Hydrogen','gemini-4-hydrogen',[[1.668,455.56],[8.688,2372.5],[34.754,9490]],'Pro Token 估算沿用旧基线；新表补 API 等值。Ultra 周池较旧基线估低约 8.8%，与 Neon 不相加。');
const x=['x-plus','x-premium','x-super','x-ultra'];
batch(x,'Cursor／Grok 周池','Composer 2.5','composer-2.5',[[.607,null],[3.08,null],[13,null],[27.3,null]],'周折算','目录只展示 token 量；与相同档的 Grok 不是两份额度。绝对基数没有厂商公示。');
batch(x,'Cursor／Grok 周池','Grok 4.7','grok-4.7',[[.247,null],[.867,null],[3.03,null],[6.93,null]],'周折算','目录未给此表 API 等值。上下文、缓存、推理和 Bot 消耗差异较大，见论坛样本。');
batch(['droid-pro','droid-max'],'Factory Droid','Grok 4.7','grok-4.7',[[.7,null],[5,null]],'月均原表','ModelDial 仅收 Pro、Max；不从官方档位倍率反填 Plus 实测。标准池、Droid Core 和加购池不可混。');
batch(['droid-pro','droid-max'],'Factory Droid','Opus 5.5','opus-5.5',[[.35,null],[2.5,null]],'月均原表','第三方目录只披露月均折算值，不能按月均反推出任一次 5 小时上限。');
batch(['kiro-1','kiro-2','kiro-3','kiro-4'],'Kiro IDE／CLI','Opus 5.5','opus-5.5',[[.078,null],[.156,null],[.39,null],[.78,null]],'原生月池','四档数字随 1,000／2,000／5,000／10,000 Kiro 积分线性增长，不等于四个独立测试；任务上下文和所用模型影响积分。');
batch(['oc-10','cc-goat','od-10'],'各自托管订阅','DeepSeek V4.1 Flash 1017','deepseek-1017',[[4.59,null],[3.87,null],[5.87,null]],'月均原表','同模型、三个 $10 档，可作为同口径起点；不同平台的折扣时段、缓存与短窗不同。OpenDesign 此行不把 Eco 模型或首月价混入。');
lists.at(-3).surface='OpenCode Go';lists.at(-2).surface='Command Code GOAT';lists.at(-1).surface='OpenDesign Go';

function observed(id,kind,title,date,surface,model,window,value,method,limit,source,official){
 cases.push({id,kind,title,date,surface,model,window,value,method,limit,source,official,checked:id.startsWith('muse-code-')?'2026-12-05':siteDate});
}
observed('cl-pro','社区测量＋折算','Claude Pro：两轮周窗附近的读数','2026-10-22','Claude Code','Opus 5.5 · xhigh','5 小时／周','约 $40／5 小时、约 $270／周（API 等值）','发帖者第二个周窗继续用同一模型，由用量记录按 API 价折算。','单账号且缓存和请求形态不完整。评论称 5 小时也可能只有 $15–16，说明不能将 $40 当固定配额。','https://linux.do/t/topic/3060438','https://claude.com/pricing');
observed('cl-max','社区实测','Claude Max：同一台电脑的两次 5 小时比较','2026-11-09','Windows 11 · Claude Code 桌面及 CLI','Opus／Sonnet／Haiku 混合','5 小时','11/09：约 3 小时 45 分达到 89%；1,947 请求、3.32 亿缓存读、324 万输出','作者按请求 ID 去重并计入子代理；11/03 记录有 3.93 亿缓存读仍未限流。关闭额外用量、无移动／普通聊天干扰。','不是同任务、模型比例也不同。只能看出该账号表计和 token 数并非线性同权，不能推论全体砍了 1/3。','https://github.com/anthropics/claude-code/issues/108599','https://support.claude.com/en/articles/11049741-what-is-the-max-plan');
observed('cl-ultra','社区测量＋折算','Claude Ultra：用周表计对照 8 周日志','2026-10 至 11 月','Claude Code','Opus 5.5 为主','每周','常态约 $26 API 等值／1% 表计；按比例约 $2,600／周','只选 Opus 5.5 占至少 95%、周表计移动至少 20% 的样本；11/01–03 较低，11/06 和 11/16 恢复到 $26–28／1%。','是表计变化外推，不是每周全量实测；与另一个 Max 用户报告不矛盾，不能外推到 Max、Fable 或所有账号。','https://www.reddit.com/r/ClaudeCode/comments/1xy4zwk/how_to_check_whether_your_weekly_limit_shrank/','https://claude.com/pricing');
observed('cl-ultra','社区测量＋折算','长上下文下，缓存比总 token 更能解释差异','2026-11（发帖月）','Claude Code Ultra','Opus 5.5','模型拟合 · 单轮','模型拟合：约 800k 上下文、2k 输出，冷缓存占周表计 0.176%，热缓存约 0.008%','作者对照逐请求日志与周表计，按输入、输出、缓存读写分别拟合。','这是样本模型下的两个推算点，不把比例推广到所有仓库、会话与缓存时效。','https://www.reddit.com/r/ClaudeCode/comments/1xmwjcx/what_a_ultra_previously_max_20x_week_actually/','https://claude.com/pricing');
observed('gem-ultra-20x','社区测量＋折算','Antigravity Ultra：按加权单位核对消费','2026-11（发帖月）','Antigravity','Gemini 4 Carbon／Argon','5 小时／周','发帖者折算约 $400／5 小时、$1,600／周；不是账单或赠额','记录不同空闲间隔下的缓存读，分析 WTUS；主张 API 折扣不能直接套订阅加权池。','作者未公开完整原始数据，且与 ModelDial 的 Argon 等值不同。保留两套假设，不选一个当官方答案。','https://linux.do/t/topic/3186844','https://support.google.com/gemini/answer/16275805?hl=en');
observed('x-premium','社区实测','Cursor 用户用个人 Premium 试跑团队工作流','2026-11（发帖月）','Cursor · The X Subscription','Grok 4.6／4.7，中／高推理、未开 Fast','周窗口（进行中）','一条独立回帖称计量约 4 亿 tokens 时周池只用了约 40%','楼主是从旧 $40 团队档评估 $30 新档，在个人账户测试；回帖样本不是同一账号。','模型缓存比例未披露，不应该对这 40% 线性外推，更不能直接把它和 ModelDial 的月均比较。','https://www.reddit.com/r/cursor/comments/1xsw2zz/on_average_how_many_tokens_per_week_do_you_get_on/','https://docs.x.ai/x-subscription/pricing');
observed('x-ultra','社区讨论','Grok Bot 和 Cursor 用量会互相影响','2026-11-05','Cursor 论坛 · Grok Bot','不限','共享周池','本机观察与论坛实例；未得到跨所有套餐的绝对 token 上限','作者区分本机观察、官方文档和其他用户报告；高密度例行任务可抢占编码额度。','官方只证实共享机制；帖子未证实记忆大小会直接计价。','https://forum.cursor.com/t/grok-bot-memory-usage-local-measurements-cross-tool-comparison-and-asks-for-the-product/177366','https://docs.x.ai/x-subscription/pricing');
observed('kiro-1','社区实测','Kiro Pro：短请求和持续任务的积分差异','2026 年秋（未核到发帖日）','Kiro IDE','Sonnet 5.5 · 用户界面倍率 1.3×','逐请求','两次短请求 1.87／1.82 积分，分别 18／13 秒；后续列一轮 13.83 积分、2 分 28 秒','同一发帖者报告积分和用时；与官方每月 1,000 积分对照。','任务内容、输入和缓存未完整公开，不能照作者外推 5 小时耗完，也不能换算成其他工具请求数。','https://www.reddit.com/r/kiroIDE/comments/1xjfl34/kiro_usage/','https://kiro.dev/pricing/');
observed('oc-10','社区实测','OpenCode Go：5 小时条先触顶','2026 年秋（未核到发帖日）','OpenCode Go','混合模型；帖子以控制台计量','滑动窗','报告约 4,100 万缓存读、约 $12 推理等值，5 小时表计到 100%','$10 Go、汇总本人控制台用量；不是额外付出的 $12。','模型按各自月上限占比例，不同价带不能混算；未建立全月额度。','https://www.reddit.com/r/opencode/comments/1xjh84r/opencode_go_10month_hit_100_rolling_usage_within/','https://opencode.ai/docs/console/go/');
observed('oc-10','第三方规则分析','OpenChamber：选模型比看 $10 月费更重要','2026-11-17','OpenCode Go／Plus／Teams','不同价带模型','5 小时／周／月','当时 Go 每模型单用的月等值范围 $15–100；低上限模型并不等于便宜','将公开模型表和使用规则拆开比较，说明为什么相同 API 金额在不同模型上扣除不同百分比。','是对公开规则的分析，不是打满实测；模型列表及折扣以当前官方页为准。','https://openchamber.dev/blog/opencode-go/','https://opencode.ai/docs/console/go/');
observed('muse-20','社区讨论','Muse Power 网页和商店结账可能不同','2026-11-08','Muse 网页／App','不适用','渠道反馈','用户称网页 $16/月、商店 $20/月；帮助中心列 $20/月','这是价格反馈，不是额度实测。','地区、账单及当前登录报价未核，未作为官方价或可领优惠。','https://www.reddit.com/r/MuseAgent/comments/1xqyiqy/how_much_smarter_is_wonder_free_vs_20/','https://www.meta.com/help/subscriptions/1021145227643680');
observed('gpt-pro-200','社区测量＋折算','Codex Pro 200：对照同周表计与本地记录','2026-11-10','Codex 本地日志','GPT-6.1 Sol · High · Fast 关闭','当前周窗口','25% 表计对应约 25.95 亿原始 tokens；两种线性推算约 100–104 亿／周','看重置以来的总量，同时用 24%→25% 的增量做校验；单独 7 日口径约 98.2% 输入为缓存。','缓存比例和模型混合只适用于该用户；不是实际跑完一周，也不能用它断言 6.2 额度。','https://www.reddit.com/r/codex/comments/1xshrzo/pro_200_my_current_codex_usage_projects_to_10b/','https://help.openai.com/en/articles/11369540-using-codex-with-your-chatgpt-plan');
observed('cl-ultra','第三方规则分析','SemiAnalysis：同一个套餐的价值也会随负载改变','2026-10-05','Claude Code／Codex 独立研究','按模型和负载分别计算','实验负载与月额度分析','提供按输入、输出、缓存读写拆分的估价；ModelDial 的 Claude 部分引用这份 Agent 负载。','比较不同模型和不同任务形态下表计用量及 API 标价价值。','是 ModelDial 部分数字的上游，不能把两者当作两组独立验证；10 月快照不是 11 月厂商承诺。','https://newsletter.semianalysis.com/p/anthropic-subscriptions-offer-5x','https://claude.com/pricing');
observed('droid-max','社区实测','Droid Max：三道表计同时异常触顶','2026-11-12','Factory Droid','未提供模型','5 小时／7 天／30 天','用户报告 4 分 26 秒内从 47%／6%／57% 跳到全部 100%，界面转入 Droid Core','附时间戳、原窗口表计、重置提示和档位的 GitHub 问题。','是异常上报，不是正常任务消耗，也不能证明所有用户的配额变化。','https://github.com/Factory-AI/factory/issues/98','https://docs.factory.ai/pricing/individuals');
observed('cc-goat','社区测量＋折算','Command Code GOAT：账面模型价与扣减额','2026-09-10','Command Code Provider API','DeepSeek V4.1 Flash','单批请求 · 旧促销口径','发帖者记录扣减约 $2.06，对照自己按当时原始费率计算的约 $0.68','作者给出输入／缓存／输出数据及当时费率，提出约 3.03× 差异。','旧 API 个案，工单已关闭；不能断定当前 CLI 或新促销仍如此，不与 ModelDial 同期数据合并。','https://github.com/CommandCodeAI/command-code/issues/830','https://commandcode.ai/docs/resources/pricing-limits');
observed('od-10','社区测量＋折算','同一作者对比 OpenDesign Go 和 OpenCode Go','2026 年秋（未核到发帖日）','OpenDesign Go · Command Code 客户端','DeepSeek 相关；型号与缓存未逐请求固定','一日观察与外推','作者称使用首日后到 OpenDesign 周池 55%，按当时会话构成推算约 12 亿／周','把不同订阅的表计和个人工作量并列；不是同任务、不是同窗口。','帖子对月池的判断不当作官方规则。此案例显示不同客户端与会话节奏可让排名反转。','https://www.reddit.com/r/opencode/comments/1xli3zx/i_tried_opendesign_go_vs_opencode_go/','https://open-design.ai/help/billing/');
observed('m-free-plan','社区实测','Manus 免费档：文件、图片和文档的花费不一样','2026-10 至 11 月（来源测试页）','Manus Free · 新聊天','未公布统一模型','逐任务','作者报告横幅图 32 积分、八页文字演示 158 积分；200 行表格检查 4 积分但未做完','用固定任务包逐一新开聊天，分别记录耗时、积分和完成度；案例带截图及验证。','作者页面日期和个别任务内日期不同；不能把便宜但未完成的任务当成低成本成功样本。','https://rankdude.ai/reviews/manus-review/manus-test-results','https://help.manus.im/en/articles/11711097-what-are-the-rules-for-credits-consumption-and-how-can-i-obtain-them');
observed('m-free-plan','社区实测','Manus Free：从注册到跨七产品报告','2026-11-21（作者自述测试日期）','Manus Free','未注明模型','单次多步研究','交付一份比较报告，约 71 分钟、307 积分；用到了部分开户余额','作者记录开始结束、过程与余额，同时公开产物。','同页发布时间与测试日期有出入；此案例不是新用户统一保底，也不代表日刷新 300 一定足够。','https://note.com/yoshio81/n/n72d7c0108691?hl=en','https://help.manus.im/en/articles/11711097-what-are-the-rules-for-credits-consumption-and-how-can-i-obtain-them');
observed('p-pro','社区实测','Perplexity Computer：一份报告未完成也会消耗积分','2026 年秋（11 月 25 日新规则之前）','Perplexity Pro · Computer','未注明','单次任务，旧版付费积分','用户称购入的 2,000 积分和追加 500 均耗尽，仍没拿到报告','综合报告，先反复沟通范围，再运行研究。','单一失败案例、不是官方报价或成功任务中位数；早于 11 月 25 日的每周包含用量。','https://www.reddit.com/r/perplexity_ai/comments/1wixpvg/computer_exceeds_credit_limit_without_producing_a/','https://www.perplexity.ai/help-center/en/articles/13838041-how-credits-work-on-perplexity');
observed("muse-code-everyday","社区测量＋折算","Everyday $5：一周跑到 98%，分拆后台开销","2026-11-09","Muse Code 原生终端","Muse Spark 1.3 Contributor","1 周 · 周表计到 98%","$6.11 按 Contributor API 价折算，其中任务本身 $4.60、提醒和审批 $1.51，约占总等值 25%。","作者一周内做了较多 OCR 与视觉工作，逐项记录新输入、缓存读和输出，按当时 Contributor 单价折算。","$6.11 不是账单，也不是余额。原文月均约 $20–26 是外推；High 的 $100–130 是套 5× 推算，并非 High 实测。","https://bhashika.org.in/logs/2026/the-5-musecode-everyday-plan","https://dev.meta.ai/help/subscriptions/what-is-a-muse-code-subscription");
observed("muse-code-everyday","社区测量＋折算","Everyday $5：中文社区的历史用量样本","2026-10-17","第三方客户端（非官方订阅接入）","未交代该轮模型与 Contributor 设置","5 小时／周","作者自报 5 小时约 $5、周约 $15 等值。","原帖记录个人测试环境与两个窗口；未披露完整扣量原始记录或美元折算费率。","低置信度。与其他样本的模型、模式、定价口径不一致，不作为官方额度或跨客户端支持证据。","https://linux.do/t/topic/3037482","https://dev.meta.ai/help/subscriptions/what-is-a-muse-code-subscription");
observed("muse-code-high","社区实测","High $15：同一 TypeScript 功能消耗短窗 74%","2026-11（原帖）","Muse Code CLI 1.4.14","Muse Wonder 1.0 · High · Contributor 关闭","单次任务 · 起始短窗和周池均 0%","终端用量面板记录总量 2,681.6 万 token、5 小时窗 74%、周池 24%。耗时 47 分钟，其中约 23 分钟等待 Docker 审批。","相同项目快照与任务提示，和另一个模型/客户端各跑一次，核对测试、容器渲染与代码。Muse 完成渲染，但审查发现重复去背与随机种子未按规范传递。","仅一次中等任务，客户端和模型同时变化，不构成同模型横评。短窗不等于周池，不能用总 token 推通用额度。","https://www.reddit.com/r/ChatGPTCoding/comments/1xmvj0e/muse_wonder_10_metas_muse_code_vs_deepseek_v41/","https://dev.meta.ai/help/subscriptions/what-is-a-muse-code-subscription");
observed("muse-code-high","社区实测","High $15：XR 工作流一次会话用掉短窗约 1%","2026-11-21","Muse Code · XR 项目日常","未公开该会话的模型与 Contributor 设置","单次会话 · 周池 16% 是结束读数","347.2 万 token、40 轮，其中约 91% 的输入为缓存；作者报告短窗消耗约 1%。","来自作者自己的会话面板；同日观察四个 XR 项目日常开发，非同样的任务重跑。","16% 不是此会话独占的周扣量。作者的个人 Muse 助手有独立套餐与表计，不并入 Muse Code。","https://dev.to/farrah_karls_bd22b1eb0433/i-run-two-ai-coding-agents-on-the-same-four-projects-one-of-them-runs-out-by-breakfast-24dl","https://dev.meta.ai/help/subscriptions/what-is-a-muse-code-subscription");
observed("muse-code-power","社区实测","Power $50：Windows 单任务 68 次手动审批","2026-11（原帖）","Muse Code · Windows 独立 worktree","Muse Wonder Full 1.0 · High","单次全栈任务 · 未取得有效前后额度","约 2 小时、2,811 万 token、68 次人工审批；单元与前端测试完成，真实 PostgreSQL 集成未跑通。","作者用相同提交与任务说明对照三套工具；在该 Windows 环境反复遇到权限锁超时，另做源码审查。","仅一台电脑、一个私有代码库、每套工具只跑一次；不代表所有 Windows 环境。没有可用的 Muse 扣量差值。","https://www.reddit.com/r/ChatGPTCoding/comments/1xugdkv/i_tested_codex_google_antigravity_and_meta_muse/","https://dev.meta.ai/help/subscriptions/what-is-a-muse-code-subscription");
observed("muse-code-power","独立基准实测","Artificial Analysis：Wonder Full 的独立评测","2026-12-05（页面快照）","Muse Code · Coding Agent Index v2.1","Muse Wonder Full · Max","三套公开评测；不是订阅窗口","综合分 54（榜单中位数 41），每题平均 33.7 分钟（中位数 45.6 分钟）。","同一指数汇总 FrontierCode-AA 2.0、Terminal-Bench 4.1、SWE-Atlas-QnA-AA；时间是评测中 Agent 的运行时间。","挂在可用该模型的 Power 档供查阅；并非用 Power 订阅测额度，不与旧版指数直接比。","https://artificialanalysis.ai/agents/coding-agents/muse-code","https://dev.meta.ai/help/subscriptions/what-is-a-muse-code-subscription");
observed('md-volcano-lite','社区测量＋折算','方舟 Coding Plan Lite：单账号短上下文拟合','2026-12-04','中国大陆 Lite · Coding 专用端点','DeepSeek V4.1 Flash／Economy','5 小时／周／月','标准 Flash 约 19.05／142.86／285.71 百万 token；Economy 约 16.67／125／250 百万 token。','52 笔成功请求、13 个型号，主要用 7K–10K 输入；分别核验的 9 款未观察到缓存读取扣量折扣。','按参考预算与拟合系数换算，未把各窗实际跑满；Pro 是外推，Agent Plan 不是同一端点或同一口径。','https://codingplan.fyi/articles/quota_tests/bytedance-ark/','https://docs.volcengine.com/docs/ark/coding-plan-personal-plan-overview?lang=zh');
cases.at(-1).checked='2026-12-07';
observed('gpt-pro-200','历史快照','GPT-6.3 Astra 的 12/12 Pro 外推','2026-12-12','Codex','GPT-6.3 Astra','月均，Pro 100／200／500','约 55.03／110.07／264.25 亿 token；API 等值约 $4,336.72／$8,673.44／$20,822.85。','当时基于 Plus 单账号隔离样本与历史比例外推，并非 Pro 满额实跑。','12/18 实测校准已替代这些现行估计；不适用 Business。',dialPage,'https://help.openai.com/en/articles/20001625-understanding-chatgpt-and-codex-shared-usage-limits');
observed('gpt-plus','历史快照','Codex 6.2 旧估算保留','2026-11-25','Codex','GPT-6.2 Sol／Astra','月均，Plus／Pro 100／200／500','Sol 约 14.52／147.06／294.11／706.09 亿；Astra 约 3.63／36.76／73.53／176.52 亿 token。','对照 11/25 原站快照，不替换为 12 月模型值。','历史基线，不是现行可用量。',dialPage,'https://help.openai.com/en/articles/20001625-understanding-chatgpt-and-codex-usage-limits');
observed('gem-ultra','历史快照','Antigravity 旧估算保留','2026-11-25','Antigravity','Gemini 4 Carbon／Neon／Hydrogen','月均，Ultra 5×／20×','Carbon 约 23.83／95.33 亿；Neon 约 47.67／190.67 亿；Hydrogen 约 95.33／381.33 亿 token。','对照原站旧快照。','不同模型不可加；当前估算见主表。',dialPage,'https://antigravity.google/docs/models/');
const limits={
 events:'仅汇总活动官网公开资格、奖项和领取条件，不把赛事福利视为常规套餐。',
 amd:'试用 API 用量按账号共享的 pts 与并发统计，不外推为固定 token。',
 subq:'官方公布的是上下文长度，非每月额度。',
 qoder:'Qoder 国际版官方积分按产品规则计；没有同口径的第三方 token 上限，不把 M4 限时每日免费猜成无限或固定额度。',
 google:'仅 Antigravity 样本，不能替代 Gemini 网页对话或 Flow 积分。 2026-12-01 起，Gemini 4 Carbon／Argon 的 Google 原生 Gemini API 标准付费价为每百万 token：新输入 $4、隐式缓存读 $0.20、输出 $20（含思考）。这不是会员额度、Antigravity 倍率或第三方平台费率；旧 ModelDial 样本不据此重算。Google 公告：12 月 15 日起，AI Studio 不再提供 Argon 选项；原生 Gemini API 的 gemini-4-argon 请求自动转到 Carbon，并按 Carbon 费率计费。Carbon 可能用更多思考 token；这不代表第三方同步切换。公告链接见复查记录。',
 chatgpt:'12/08 的 6.2 是第三方模型化估算，不代表厂商定量承诺。官方 12 月开始合并 Plus、Pro、Business 的 ChatGPT 与 Codex 用量，Instant 不扣；账户余额看设置。不能换算为 Business Pro Chat 次数。',
 claude:'窗口、缓存与模型三者分开；在 Max 与 Ultra 的不同样本中，对额度缩水的观察并不一致。',
 factory:'有 ModelDial Pro／Max 横截面；另收录 Max 表计异常个案；没有合格的 Plus 数值。',
 kiro:'实测保留积分，不换算跨平台请求次数。',
 opencode:'用户样本证实短窗可能先到；第三方规则分析与今日模型表查阅日期不同。',
 openkodo:'仅录官方定价和按模型的共池上限；没有独立实测，不与 OpenCode 样本合并。',
 command:'ModelDial 有 GOAT 单模型目录；另有较旧的 GOAT API 扣减个案，不能套最新促销。',
 design:'ModelDial 有 Go 单模型目录；不能当作所有模型与 Eco 计划的额度，有用户首日比较，没把它当上限。',
 x:'Grok、Cursor、Grok Bot 是同一周池；不要累计同档多个模型。',
 grok:'见联合订阅样本；原 SuperGrok 是旧订阅，不纳入在售排序。',
 cursor:'见联合订阅样本和论坛；旧 Cursor 的额度不是新周池。',
 muse:'Muse Code 付费档与个人 Muse 不共用这些样本。短窗百分比、周池读数、API 标价折算与独立基准分别展示；Maximum 暂无可核对的实测，不用档位倍率补猜。',
 manus:'官方给积分；收录逐任务测试与免费档长报告案例，不把积分换算 token。',
 perplexity:'官方的 Computer 周表计不是固定 token 余额；收录报告任务消耗案例，但不能拿旧购入积分估算新周池。'
};
window.RESEARCH={dialPage,siteDate,dialDate:dialDate+' 起，部分更新至 '+currentDialDate,estimates:lists,cases,limits};
})();
