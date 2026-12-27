'use strict';
(function(){
const dial='https://modeldial.com/subscriptions?currency=USD&period=month&view=insights';
const sampleDate='2026-11-25', checked='2026-11-26';
const supplement=[], estimates=[], labels={}, limits={};
const src={
 glm:'https://z.ai/subscribe',
 kimi:'https://www.kimi.com/help/membership/membership-pricing',
 mimo:'https://platform.xiaomimimo.com/',
 mx:'https://code.minimax.io/about',
 cp:'https://docs.github.com/en/copilot/get-started/plans',
 devin:'https://devin.ai/pricing',
 work:'https://cloud.tencent.com/act/pro/workbuddy',
 ali:'https://help.aliyun.com/zh/model-studio/token-plan-overview',
 vol:'https://docs.volcengine.com/docs/ark/coding-plan-personal-plan-overview?lang=zh',
 cline:'https://cline.bot/blog/clinepass-best-of-value-for-open-weight-models',
 ollama:'https://ollama.com/pricing',
 grok:'https://prod.cursor.com/help/the-x-subscription/overview'
};
const pool='同一档的模型是替代用法，不能相加；不作为可兑现的 API 余额。';
const older='原订阅历史组；新订阅请查联合套餐。旧账号续订及额度以账单为准。';
function family(key, label, official, desc, plans){
 labels[key]=label; limits[key]=desc;
 return plans.map(([code,name,region,dialMo,officialQuote,officialQuota,charge])=>{
  const id='md-'+key+'-'+code;
  supplement.push({id,e:key,name,region,dialMo,officialQuote:officialQuote||null,officialQuota:officialQuota||null,official,charge:charge||null});
  return id;
 });
}
function batch(ids,surface,model,slug,numbers,basis,method){
 ids.forEach((id,i)=>{
   const v=numbers[i];if(v==null)return;
   const [hundredMillion,usd]=Array.isArray(v)?v:[v,null];
   estimates.push({id,surface,model,tokens:Math.round(hundredMillion*1e8),apiEquivalent:usd??null,basis,method,sampleDate,checked,source:dial,modelSource:'https://modeldial.com/subscriptions?currency=USD&period=month&plan_model='+slug+'&view=model'});
 });
}
const gl=family('glm','智谱 GLM Coding Plan',src.glm,'国内与国际价格、模型清单和汇率可能不同。ModelDial 此快照使用 GLM‑5.3 系列；官网已提及 GLM‑5.4，旧模型样本不能移作新模型额度。',[
 ['cn-lite','Lite','cn',17.58],['cn-pro','Pro','cn',80.14],['cn-max','Max','cn',160.58],['intl-lite','Lite','intl',18],['intl-pro','Pro','intl',80],['intl-max','Max','intl',168]
]);
batch(gl,'GLM Coding Plan','GLM-5.3-Flash','glm-5-3-flash',[13.86,121.33,251.33,13.86,121.33,251.33],'周折算','两区比较来自同一快照，样本相同不代表两个区分别实测。'+pool);
batch(gl,'GLM Coding Plan','GLM-5.3','glm-5-3',[4.42,39,82.33,4.42,39,82.33],'周折算','源表未给 API 等值。'+pool);
const kimi=family('kimi','Kimi / Kimi Code',src.kimi,'这是 Kimi Code 模型参考，不是 Kimi 网页每日问答数；中国大陆会员档美元值来自 ModelDial，不是美元实际结账价。',[
 ['plus','Plus','cn',14.75],['pro','Pro','cn',29.64],['max','Max','cn',104.12],['ultra','Ultra','cn',208.39]
]);
const km='源表按 5 小时限制及共享月池；K3、K3-256K、K3.1 Pro 为同档替代。API 等值因模型费率而变。';
batch(kimi,'Kimi Code','K3-256K','k3-256k',[[4.6,239.61],[9.09,473.73],[32.17,1677.24],[64.34,3354.48]],'原生月池',km);
batch(kimi,'Kimi Code','K3','k3',[[2.3,119.8],[4.54,236.87],[16.09,838.62],[32.17,1677.24]],'原生月池',km);
batch(kimi,'Kimi Code','K3.1 Pro','k3-1-pro',[[2.19,74.5],[4.33,147.29],[15.33,521.49],[30.66,1042.98]],'原生月池',km);
batch(kimi,'Kimi Code','K3.1 Pro Highspeed','k3-1-pro-highspeed',[null,[2.16,108.31],[7.66,383.47],[15.33,766.94]],'原生月池',km+' ModelDial 未列 Plus 可用高速版。');
const mimo=family('mimo','小米 MiMo Token Plan',src.mimo,'国内与国际分列；相同 token 样本不代表本地价格和 API 费率相同。以地区价格页为准。',[
 ['intl-lite','Lite','intl',6],['intl-standard','Standard','intl',16],['intl-pro','Pro','intl',50],['intl-max','Max','intl',100],['cn-lite','Lite','cn',5.81],['cn-standard','Standard','cn',14.75],['cn-pro','Pro','cn',49.01],['cn-max','Max','cn',98.16]
]);
batch(mimo,'MiMo Token Plan','MiMo V2.6 Flash','mimo-v2-6-flash',[[4.48,5.74],[12.01,15.4],[41.48,53.2],[89.52,114.8],[4.48,6.11],[12.01,16.39],[41.48,56.6],[89.52,122.15]],'原生月池','Flash 与 Pro 同一月池；源表地区 API 等值口径有差异。');
batch(mimo,'MiMo Token Plan','MiMo V2.6 Pro','mimo-v2-6-pro',[[1.69,5.94],[4.54,15.94],[15.69,55.06],[33.85,118.82],[1.69,6.11],[4.54,16.39],[15.69,56.6],[33.85,122.15]],'原生月池','源表按单模型；不把近似相同的等值解释成赠额。');
const mxcn='https://platform.minimax.cn/docs/m-plan/intro', mxusage='https://platform.minimax.cn/docs/m-plan/usage-rules';
const mx=family('minimax','MiniMax Code / M Plan',src.mx,'国内 M Plan 官方规则：M4 只走周池；Go／Explore／Build 的 M3.1 Flash 同时走 5 小时和周池，Scale 全部只走周池。国内外样本缓存条件不同，不能直接比较。国际站 MiniMax Code：每日 23:00–次日 09:00（UTC+8）套内语言模型用量按 0.5× 扣减，限 M Plan 或旧 Token Plan，排除加购包和外部客户端；未公布结束日。不用于重算 ModelDial 样本。',[
 ['intl-go','Go','intl',22,'US$22／月'],['intl-explore','Explore','intl',55,'US$55／月'],['intl-build','Build','intl',132,'US$132／月'],['cn-go','Go','cn',7.3],['cn-explore','Explore','cn',17.73],['cn-build','Build','cn',69.86]
]);
batch(mx,'MiniMax Code','MiniMax M3.1 Flash','minimax-m3-1-flash',[[67.87,153.37],[203.61,460.11],[509.03,1150.26],[8.32,92.14],[24.95,276.41],[99.79,1105.62]],'周折算','ModelDial 国际为高缓存样本（约 97.3% 命中）；国内另取早期实测及窗口折算，不能当作同负载测试。');
const mxPromo='https://platform.minimax.io/docs/m-plan/off-peak-offer';
for(const id of mx.slice(0,3)){const row=supplement.find(x=>x.id===id);row.charge=mxPromo;row.officialQuota='MiniMax Code 夜间套内扣减 0.5×；外部客户端和加购包除外。';}
const mxCN=mx.slice(3);
for(const [i,mult] of [1,3,12].entries()){const row=supplement.find(x=>x.id===mxCN[i]);Object.assign(row,{official:mxcn,charge:mxusage,officialQuota:'M4 只扣周额度；相对 Go 为 '+mult+'×，不是固定 token 数。'});}
const mxScale='md-minimax-cn-scale';
supplement.push({id:mxScale,e:'minimax',name:'Scale',region:'cn',dialMo:193.5,officialQuote:null,officialQuota:'官方为 Go 的 33×；所有模型仅计周额度。',official:mxcn,charge:mxusage});
const m4src='https://modeldial.com/subscriptions?currency=USD&period=month&plan_model=minimax-m4&view=model';
[...mxCN,mxScale].forEach((id,i)=>estimates.push({id,surface:'中国大陆 M Plan',model:'MiniMax M4',tokens:[164e6,492e6,1967e6,5410e6][i],apiEquivalent:[18.58,55.74,222.95,613.11][i],basis:'单账号锚定、跨档周池折月',method:'ModelDial 12 月 3 日中国区单账号高缓存样本（98.2%），以周池扣减和档位倍率推算；各档未独立跑满，官方未给固定 token。API 等值非余额或实付。国际区没有同口径样本。',sampleDate:'2026-12-03',checked:'2026-12-06',source:dial,modelSource:m4src}));
const cp=family('copilot','GitHub Copilot',src.cp,'官方 GitHub AI Credits 不是 tokens；Flex 以 GitHub 文档当期版本与账号为准。ModelDial 所列模型结果各自择一。2026-11-23 起付费云会话的沙箱时间走 Actions 共享计算额度，模型调用另计 AI Credits。官方延长付费档 Copilot Fusion 模型费用七折至 2026-12-31；多模型执行按各模型计费，这不是订阅费七折，也不是固定任务量。详见本轮复查记录。',[
 ['pro','Pro','usd',10,'US$10／月','1,000 基础 + 500 Flex，文档合计 1,500 AI Credits／月'],
 ['proplus','Pro+','usd',39,'US$39／月','3,900 基础 + 3,100 Flex，文档合计 7,000 AI Credits／月'],
 ['max','Max','usd',100,'US$100／月','10,000 基础 + 10,000 Flex，文档合计 20,000 AI Credits／月']
]);
supplement.push({id:'md-copilot-student',e:'copilot',name:'Student',region:'usd',dialMo:null,officialQuote:'$0（GitHub Education 验证学生）；非免费 Pro',officialQuota:'无限编辑器补全；模型仅自动选择；另有官方未公开数量的 AI Credits。',official:src.cp,charge:'https://docs.github.com/en/copilot/how-tos/copilot-on-github/set-up-copilot/enable-copilot/set-up-for-students'});
batch(cp,'Copilot','Grok 4.7','grok-4.7',[.152,.71,2.03],'月均原表','官方积分与估算 token 并列，不能互换或加在一起。');
batch(cp,'Copilot','Opus 5.5','opus-5.5',[null,.53,1.52],'月均原表','Pro 的此模型未列可比样本，不按价格外推。');
const dv=family('devin','Devin',src.devin,'Devin Desktop 列 Free、Pro、Max；套餐可能另有 Teams 等。本表只列 ModelDial 有样本的两档。个人 ChatGPT Go／Plus／Pro + Devin 自助 Pro／Max／Teams 可让合资格 GPT 请求走 ChatGPT；Business 工作区不支持。非 GPT、Cloud 机器、Fast／priority、扫描及非本人会话仍走 Devin。ChatGPT 到限时 Cloud 暂停，不自动切计费；Desktop／CLI 则提示并先试 Devin 套内，再试按量余额。',[
 ['pro','Pro','usd',20,'US$20／月','含 Devin Cloud、较完整的模型；超额可另购'],
 ['max','Max','usd',200,'US$200／月','更高档位动态用量，含 Devin Bots']
]);
batch(dv,'Devin','Opus 5.5','opus-5.5',[.9533,18.6],'月均原表','没有用此值填补 Devin 官方未给的具体额度。');
const wb=family('workbuddy','腾讯 WorkBuddy',src.work,'ModelDial 报美元参考值；不反推中国大陆官方实际要付的人民币。工作负载、模型路线与官方权益以账号显示为准。',[
 ['standard','标准版','cn',10.43],['advanced','高级版','cn',20.85],['flagship','旗舰版','cn',104.27]
]);
const ali=family('bailian','阿里云百炼 Token Plan',src.ali,'官方标明原价和限时价，不能将 ModelDial 对比价当成长期续费价。Credits 不是固定 token。',[
 ['lite','Lite','cn',5.81,'CN¥60／月（原价）；官网列限时 ¥39'],
 ['essential','Essential','cn',11.77,'CN¥120／月（原价）；官网列限时 ¥79'],
 ['standard','Standard','cn',20.71,'CN¥180／月（原价）；官网列限时 ¥139'],
 ['pro','Pro','cn',74.33,'CN¥600／月（原价）；官网列限时 ¥499']
]);
const volc=family('volcano','火山方舟 Coding Plan',src.vol,'保留 ModelDial 快照用于比较；促销、版本和渠道价格变化较大，不按美元反推官网人民币续费。',[
 ['lite','Lite','cn',5.96],['pro','Pro','cn',29.79]
]);
const arkAgentTerms='https://console.volcengine.com/ark/region:cn-beijing/docs/agent-plan-personal-universal-promotion';
const arkRates='https://console.volcengine.com/ark/region:cn-beijing/docs/agent-plan-personal-afp-credits-billing-rules';
const arkAgent='https://www.volcengine.com/activity/agentplan';
family('volcano-agent','火山方舟 Agent Plan',arkAgent,'独立于 Coding Plan。新购、续费、升档合计最多两个月优惠；名额有限，至 2027-03-31，开通自动续费。可选超额计费开启后，触及任一窗口可能按量收费。GLM-5.4 促销系数 3.6 至 12 月 7 日 23:59:59（中国站），后按已列原系数 4.5，同文本多扣 25%。12 月 3 日表列标准 DeepSeek V4.1 Flash 0.75、Economy 1.0；0.75 的确切结束日未核。',[
 ['small','Small','cn',null,'限量 ¥9.90／月，最多两个合资格月；常规 ¥40／月。','2,000／7,000／20,000 AFP（5 小时／周／月）；见官方活动。',arkAgentTerms],
 ['medium','Medium','cn',null,'限量 ¥49.90／月，最多两个合资格月；常规 ¥200／月。','10,000／35,000／100,000 AFP（5 小时／周／月）；见官方抵扣系数。',arkRates]
]);
const cline=family('cline','ClinePass',src.cline,'开源 Cline 客户端与 ClinePass 推理订阅是两回事。只收有来源的标准订阅价，不把早期促销当现在价格。',[
 ['pass','ClinePass','usd',9.99,'US$9.99／月；可能有支付手续费']
]);
const ol=family('ollama','Ollama Cloud',src.ollama,'本地跑模型不消耗云积分；Team 是组织共享池，不是每席再给一份。DeepSeek 可能分时计费。',[
 ['pro','Pro','usd',20,'US$20／月；US$200／年','US$60 云用量／月'],
 ['max','Max','usd',100,'US$100／月','US$300 云用量／月'],
 ['team','Team（共享）','usd',500,'US$500／团队／月（官方入门价）','US$1,000 云用量／月，团队共享']
]);
const ds='DeepSeek V4.1 Flash 1017', dss='deepseek-1017';
batch(wb,'WorkBuddy',ds,dss,[32.1,72.2,401],'月均原表','只代表该模型的测试口径，不代表工作台其它模型或自动化任务可用量。');
batch(ali,'百炼 Token Plan',ds,dss,[3.31,7.35,13,51.9],'月均原表','国内档仅用该模型比较；不能当作官方积分报价。');
batch(volc,'方舟 Coding Plan',ds,dss,[1.9,9.51],'月均原表','源表没有拆解复用、请求或时段的细节，不外推每个窗口。');
batch(cline,'ClinePass',ds,dss,[50.1],'月均原表','用户侧上下文、API 价和速率限制会改变可用量；本行未见可核 API 等值。');
batch(ol,'Ollama Cloud',ds,dss,[53.8,269,897],'月均原表','按模型和快照的负载折算。官方实际按 token/时段扣除云积分，Token 不代表可提现美元。');
const grok=family('grok-history','SuperGrok（旧独立订阅）',src.grok,older,[
 ['basic','SuperGrok','legacy',30],['plus','SuperGrok Plus','legacy',100],['heavy','SuperGrok Heavy','legacy',300]
]);
batch(grok,'历史 Grok 独立池','Grok 4.7','grok-4.7',[[4.85,196.1],[12.73,524.76],[39.74,1735.5]],'历史月均',older);
const gpt=['gpt-plus','gpt-pro-100','gpt-pro-200','gpt-pro-500'];
const codex='不是 Chat 对话额度；部分是按同档倍率和源研究估出的旧模型参考。不要与同档的其它模型相加。';
batch(gpt,'Codex','GPT-6.1 Terra','gpt-6-1-terra',[[20.59,202.8],[204,2084],[408,4168],[1052,10772]],'周折算','ModelDial 使用同档 GPT-6.1 Sol token 容量 ×2、API 单价折半。'+codex);
batch(gpt,'Codex','GPT-6 Astra','gpt-6-astra',[[1.85,286],[19,2897],[38,5794],[92,13910]],'周折算',codex);
batch(gpt,'Codex','GPT-6 Sol','gpt-6-sol',[[11.23,286],[113.07,2878.82],[226.14,5757.63],[583.1,14845.66]],'周折算',codex);
batch(gpt,'Codex','GPT-5.6 Sol','gpt-5-6-sol',[[7.15,374.4],[77.79,4073.1],[155.58,8146.19],[401.15,21004.39]],'周折算',codex);
batch(['cl-max','cl-ultra'],'Claude Code','Fable 5.1','fable-5-1',[[16,1273],[32,2485]],'研究月值','SemiAnalysis 旧 Agent 负载，Fable 最多占总周池一半。'+pool);
const g=['gem-pro','gem-ultra','gem-ultra-20x'];
const ag='这些是 Antigravity 样本，不是 Gemini App / Flow 额度；第三方模型纳入各档限制按厂商官方。';
batch(g,'Antigravity（历史）','Gemini 3.8 Flash','gemini-3-8-flash',[[26.81,455],[153.21,2600],[612.85,10400]],'历史周折算',ag+' 个人档原窗口已结束，不是现行用量。');

batch(g,'Antigravity','Sonnet 5.5','sonnet-5.5',[.61,4.12,6.93],'周折算',ag);
batch(g,'Antigravity','Opus 5.5','opus-5.5',[.34,2.3,3.6],'周折算',ag);
window.MODELDIAL_MORE={supplement,estimates,labels,limits,dial};
})();
