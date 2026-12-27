'use strict';
(function(root){
const DATA=root.MODEL_RATES;
const sources={
 droid:'https://docs.factory.com/models',
 kiro:'https://kiro.dev/docs/models/',
 copilot:'https://docs.github.com/en/copilot/reference/copilot-billing/models-and-pricing',
 devin:'https://docs.devin.ai/desktop/models'
};
const dial='https://modeldial.com/subscriptions?currency=USD&period=month&view=insights';
const checked='2026-11-26',checkedByProvider={droid:'2026-12-12',kiro:'2026-12-04',copilot:'2026-12-12',devin:'2026-12-12'},anchorDate='2026-11-25';
const names={droid:'Factory Droid',kiro:'Kiro',copilot:'GitHub Copilot',devin:'Devin'};
const plans={
 droid:[['droid-pro','Pro'],['droid-plus','Plus'],['droid-max','Max']],
 kiro:[['kiro-1','Pro'],['kiro-2','Pro+'],['kiro-3','Pro Max'],['kiro-4','Power']],
 copilot:[['md-copilot-pro','Pro'],['md-copilot-proplus','Pro+'],['md-copilot-max','Max']],
 devin:[['md-devin-pro','Pro'],['md-devin-max','Max']]
};
const equal=(name,key)=>name.replace(/^Claude /,'')===key.replace(/^Claude /,'');
const anchorRows=(estimates,plan)=>estimates.filter(x=>x.id===plan&&['Opus 5.5','Grok 4.7'].includes(x.model));
const findModel=(p,n)=>DATA[p]?.find(x=>equal(x.name,n));
const dayKey=t=>new Date(t).toISOString().slice(0,10);
const expired=(promo,t)=>!!promo&&(promo.inclusive?dayKey(t)>promo.day:dayKey(t)>=promo.day);
function chooserRate(m,long=false,t=Date.now()){
 if(expired(m.promo,t))return m.promo.after;
 if(long&&m.long!=null)return m.long;
 return m.rates??m.mult??null;
}
const mixes={
 high:{name:'高缓存：90% 读缓存 / 8% 新输入 / 2% 输出',v:[.08,.9,0,.02]},
 fresh:{name:'不读缓存：90% 新输入 / 10% 输出',v:[.9,0,0,.1]},
 write:{name:'含写缓存：80% 读 / 10% 新输入 / 5% 写 / 5% 输出',v:[.1,.8,.05,.05]}
};
function weighted(r,m){
 if(!Array.isArray(r)||r.length!==4||r.some((x,i)=>(x==null||!Number.isFinite(x))&&m[i]>0))return null;
 return r.reduce((s,v,i)=>s+(v||0)*m[i],0);
}
// Public extra-usage prices are only a proxy. These weights are shares of all tokens.
const devinMix=[.04,.95,0,.01];
const devinApiPrice='https://platform.claude.com/docs/en/about-claude/pricing';
function devinSimulation(model,anchor,time){
 const baseline=findModel('devin','Claude Opus 5.5');
 const base=weighted(devinRate(baseline,time),devinMix);
 const target=weighted(devinRate(model,time),devinMix);
 if(base==null||base<=0)return {reason:'Opus 5.5 基准价不完整，暂不换算。'};
 if(target==null)return {base,reason:'未核实完整的新输入、读缓存、输出价格，暂不估计额度。'};
 if(target===0)return {base,target,reason:'当前促销混合价为 0，无法用价格倒推有限的 token 数；免费不等于无限额度。'};
 const usage=base/target;
 return {base,target,usage,relative:target/base,value:anchor.tokens*usage,mode:equal(model.name,anchor.model)?'anchor':'simulation'};
}
function compute(provider,model,anchor,long=false,mix='high',time=Date.now()){
 if(provider==='devin')return devinSimulation(model,anchor,time);
 if(provider==='droid'&&model.core)return {reason:'Droid Core 是独立额度池；不能把 Standard 的 Grok／Opus 样本换算过去。'};
 if(provider==='kiro'&&model.restricted)return {reason:'此模型限企业或预览，不能用 Kiro 个人档的样本换算。'};
 if(provider==='copilot'&&model.name==='GPT-5.4 nano'&&anchor.id!=='md-copilot-proplus')return {reason:'该官方表列为 Copilot Pro+ 的 Codex VS Code 扩展专用。'};
 if(provider==='copilot'&&model.name==='Claude Opus 5.5'&&anchor.id==='md-copilot-pro')return {reason:'Pro 档未收录可验证的 Opus 5.5 样本或适用性；请先核对当前账号模型选择器。'};
 const a=findModel(provider,anchor.model), base=a&&chooserRate(a,false,Date.parse(anchor.sampleDate+'T12:00:00Z')), target=chooserRate(model,long,time);
 if(base==null||target==null)return {reason:'选定日期未找到可核的适用费率，不沿用过期优惠。'};
 if(Array.isArray(base)){
  if(base.length===target.length&&base.every((v,i)=>v===target[i])){
   const w=weighted(base,mixes[mix].v);
   return {mode:equal(model.name,anchor.model)&&!long?'anchor':'weighted',value:anchor.tokens,relative:1,base:w,target:w};
  }
  const v=mixes[mix].v, ac=weighted(base,v), tc=weighted(target,v);
  if(!(ac>0&&tc>0))return {reason:'这个用量构成需要缓存写入价，但基准或目标的费率表没单列。请选择不含缓存写入的情景。'};
  return {mode:'weighted',value:anchor.tokens*ac/tc,relative:tc/ac,base:ac,target:tc};
 }
 if(base>0&&target>0)return {value:anchor.tokens*base/target,mode:equal(model.name,anchor.model)&&!long?'anchor':'mult',base,target};
 return {reason:'无可计算的正数费率。'};
}
function devinRows(){
 const rates=(a,b,c,d)=>[a,b,c,d];
 const list=[
  {name:'Claude Opus 5.5',rates:rates(4,.20,5,20),reference:devinApiPrice},
  {name:'Claude Sonnet 5.5',rates:rates(2,.10,2.5,10),reference:devinApiPrice},
  {name:'Claude Fable 5.1',rates:rates(10,.25,null,50),rateSource:'https://devin.ai/cli',access:'Devin CLI 公布的标准模式价格。'},
  {name:'Claude Fable 5.2',rates:rates(8,.2,10,40),access:'仅付费非试用，按账号逐步开放。'},
  {name:'Claude Fable 5.2 Fast',rates:rates(16,.4,20,80),access:'Fast 超额费率为标准两倍；不是套餐内倍率。'},
  {name:'SWE-2',rates:rates(0,0,null,0),access:'当前 Pro／Max／Teams 的 Desktop 与 CLI 免费，官方未列截止；不含 Cloud。试用档至 12 月 31 日（太平洋时间）每百万新输入／缓存读／输出为 $0.50／$0.05／$2.50，之后 $3／$0.30／$15。'},
  {name:'SWE-2.1',rates:rates(0,0,null,0),access:'Pro／Max／Teams 的 Desktop 与 CLI 免费，官方未列截止；不含 Cloud 或 Ultrafast。试用档另计：12 月 9 日至 1 月 30 日（太平洋时间）每百万新输入／缓存读／输出为 $0.50／$0.05／$2.50，之后 $2／$0.20／$10。免费不折算有限 token 或保证无限调用。'},
  {name:'SWE-2.1 Ultrafast',rates:rates(5,.5,null,25)},
  {name:'SWE-2 Flash',rates:rates(0,0,0,0),access:'当前 Pro／Max／Teams 的 Desktop 与 CLI 免费，官方未列截止；Cloud 不提供。Free（仅 Medium）与试用档每百万新输入／读缓存／写缓存／输出为 $0.10／$0.01／$0.125／$0.50。免费不等于无限额度。'},
  {name:'Gemini 4 Argon',rates:rates(2,.1,null,10),phases:[['2026-12-01T08:00:00Z',rates(4,.2,null,20)]],access:'这里是自助超额 token 价格。'},
  {name:'Gemini 3.8 Flash',rates:rates(.75,null,null,3.75),promo:{day:'2026-12-31',inclusive:true,after:rates(1.5,null,null,7.5)}},
  {name:'Gemini 3.7 Flash',rates:rates(.75,null,null,3.75),promo:{day:'2026-12-31',inclusive:true,after:rates(1.5,null,null,7.5)}},
  {name:'GPT-5.6 Sol',rates:rates(5,null,null,30),access:'标准上下文输入/输出超额价，自 11 月 21 日 07:00 UTC；缓存费率未在更新脚注明列。'},
  {name:'GPT-5.6 Sol Fast',rates:rates(10,null,null,60),access:'标准上下文 Fast 价格为标准的两倍。'}
 ];
 return list;
}
function devinRate(m,t){return (m.phases||[]).filter(([d])=>t>=Date.parse(d)).at(-1)?.[1]??chooserRate(m,false,t)}
DATA.devin=devinRows();
root.CALC={DATA,sources,dial,checked,checkedByProvider,anchorDate,names,plans,equal,anchorRows,chooserRate,mixes,weighted,compute,devinRate,devinApiPrice};
})(typeof window==='undefined'?globalThis:window);
