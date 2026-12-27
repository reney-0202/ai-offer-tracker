(() => {
'use strict';
const names={
  perplexity:'Perplexity',devin:'Devin（原 Windsurf）',chatgpt:'ChatGPT',gemini:'Google AI / Gemini',
  claude:'Claude',grok:'Grok / SuperGrok',cursor:'Cursor',x:'The X Subscription',
  droid:'Factory Droid',kiro:'Kiro',opencode:'OpenCode',command:'Command Code',
  opendesign:'OpenDesign',muse:'Meta Muse / Muse Code',manus:'Manus',copilot:'GitHub Copilot'
};
const platforms={independent:'独立站','16688':'16688',ldxp:'链动小铺',yunmao:'云猫寄售',authorized:'官方授权零售'};
const labels={
  stock:'原页标有货',listed:'原页有下单入口，库存未明',priced:'原页有标价，库存未明',
  outDirect:'原页标缺货',legacy:'旧档位，当前权益未核实',
  account:'成品号',own:'给自有账号开通',code:'兑换码／礼品卡',shared:'共享号',seat:'团队席位',unknown:'交付未明确'
};
const format=(n,c)=>c==='CNY'?'¥'+n:c==='USD'?'$'+n:n+' '+c;
const active=(r,now=Date.now())=>['stock','listed'].includes(r.state)&&!stale(r,now);
const stale=(r,now=Date.now())=>now-Date.parse(r.checkedAt??r.evidenceDate+'T23:59:59Z')>7*864e5;
const compareOk=(r,now)=>active(r,now)&&r.comparable===true&&r.months>0&&!r.loginCode&&!r.ownCard&&!r.credentialUnclear&&!r.approx&&!r.unauthorizedReseller&&!['high','unknown'].includes(r.risk);
const brandFromHash=h=>Object.hasOwn(names,h.replace(/^#third-party-/,''))?h.replace(/^#third-party-/,''):'perplexity';
const brands=Object.keys(names);
const filter=(rows,f={},now=Date.now())=>rows.filter(r=>{
  if(f.platform&&f.platform!==r.platform||f.tier&&f.tier!==r.tier||f.term&&f.term!==String(r.months??'')||f.delivery&&f.delivery!==r.delivery||f.currency&&f.currency!==r.currency)return false;
  if(f.state==='live'&&!active(r,now)||f.state==='stock'&&(!active(r,now)||r.state!=='stock')||f.state==='other'&&active(r,now))return false;
  if(f.profile==='own'&&(r.delivery!=='own'||!compareOk(r,now))||f.profile==='clear'&&(!compareOk(r,now)||!['own','code'].includes(r.delivery)))return false;
  return !f.q||[r.shopName,r.title,r.note,r.stock,r.termLabel,labels[r.delivery],platforms[r.platform]].join(' ').toLowerCase().includes(f.q.trim().toLowerCase());
});
const group=r=>[r.tier,r.months??r.termLabel??'未确认',r.delivery,r.currency].join('|');
const order=(rows,mode,now=Date.now())=>[...rows].sort((a,b)=>{
  const freshness=Number(stale(a,now))-Number(stale(b,now));if(freshness)return freshness;
  const rank=r=>({stock:0,listed:1,priced:2,outDirect:3,legacy:4}[r.state]??9);
  if(mode==='price')return rank(a)-rank(b)||group(a).localeCompare(group(b),'zh')||(compareOk(a,now)&&compareOk(b,now)?(a.allIn??a.amount)-(b.allIn??b.amount):0)||a.id.localeCompare(b.id);
  return rank(a)-rank(b)||Number(compareOk(b,now))-Number(compareOk(a,now))||a.id.localeCompare(b.id);
});
const data=typeof module==='undefined'?window.channelAuditData:require('./channel-audit-data.js');
if(typeof module!=='undefined'){module.exports={brands,names,data,platforms,labels,brandFromHash,active,stale,filter,order,compareOk,group};return;}
const el=id=>document.getElementById('tc-'+id);
const make=(tag,str,cls)=>{const e=document.createElement(tag);if(str!=null)e.textContent=str;if(cls)e.className=cls;return e};
const link=(str,url)=>{const a=make('a',str);if(/^https:\/\//.test(url??'')){a.href=url;a.target='_blank';a.rel='noopener noreferrer';}return a;};
const option=(v,t)=>{const o=make('option',t);o.value=v;return o};
const fields=['q','platform','tier','term','currency','delivery','state','profile','sort'];
function setOpts(id,options,defaultLabel='全部'){
 const s=el(id),old=s.value;
 s.replaceChildren(option('',defaultLabel),...options.map(([v,t])=>option(v,t)));
 if(options.some(([v])=>v===old))s.value=old;
}
function card(r){
 const e=make('article',null,'card tc-card'),b=make('div',null,'badges');
 const phase=stale(r)?'已过 7 天，需复核':labels[r.state];
 b.append(make('span',platforms[r.platform],'badge dim'),make('span',r.tier,'badge dim'),make('span',phase,'badge'+(active(r)?'':' dim')));
 if(r.risk==='high'||r.loginCode||r.ownCard||r.credentialUnclear)b.append(make('span','高风险，不参与推荐','badge warn'));
 if(r.unauthorizedReseller)b.append(make('span','非官方授权转售','badge warn'));
 if(r.sameSkuAs)b.append(make('span','联合套餐，其他产品页可能重复展示','badge dim'));
 const dl=make('dl');
 for(const [k,v] of [[r.approx?'原店参考价':'原店标价',format(r.amount,r.currency)],...(r.allIn!=null?[['原页含手续费',format(r.allIn,r.currency)]]:[]),...(r.faceValue!=null?[['充值面值',format(r.faceValue,r.faceCurrency)]]:[]),['服务期',r.termLabel??(r.months?r.months+' 个月':'未写明')],['交付',labels[r.delivery]??labels.unknown],['库存',r.stock??'未明确'],['质保',r.warrantyLabel??'未写明'],['核验日期',r.evidenceDate]]){
  const row=make('div');row.append(make('dt',k),make('dd',v));dl.append(row);
 }
 const sources=make('div',null,'links');sources.append(link('打开原商品页',r.source));if(r.extraEvidence&&r.extraEvidence!==r.source)sources.append(link('交付／售后依据',r.extraEvidence));
 e.append(b,make('h3',r.title),make('p',r.shopName,'note'),dl);
 if(r.note)e.append(make('p',r.note,'note'));
 e.append(sources);return e;
}
function auditRows(active,selectedPlatform){
 const area=el('audit-rows');area.replaceChildren();
 let list=(active.audit??[]).filter(a=>!selectedPlatform||a.platform===selectedPlatform);
 for(const k of Object.keys(platforms)){
  if(selectedPlatform&&selectedPlatform!==k)continue;
  const cases=list.filter(a=>a.platform===k);
  if(!cases.length&&k==='authorized')continue;
  const box=make('div',null,'tc-audit-group');
  box.append(make('h4',platforms[k]));
  if(!cases.length)box.append(make('p','没有可展示的原页核验记录。','note'));
  const ul=make('ul');
  for(const a of cases){
   if(a.status==='removed')continue;
   const li=make('li');li.append(make('span',(a.statusLabel??a.status??'待核实')+(a.note?'：'+a.note:'')));
   if(a.source&&a.allowLink!==false)li.append(document.createTextNode(' '),link(a.referenceLabel??'查看核验证据',a.source));
   ul.append(li);
  }
  if(ul.childNodes.length)box.append(ul);
  const removed=cases.filter(a=>a.status==='removed').length;
  if(removed)box.append(make('p','已移除 '+removed+' 条原页明确不存在／下架的记录。','note'));
  area.append(box);
 }
}
function render(){
 const id=el('brand').value||'perplexity', dataset=data[id]??{rows:[],audit:[]}, all=dataset.rows??[];
 el('title').textContent='第三方渠道 · '+names[id];
 el('devin-method').hidden=id!=='devin';el('perplexity-method').hidden=id!=='perplexity';
 el('official').replaceChildren();
 const official=dataset.official??[];
 if(official.length){
   for(const [label,url] of official)el('official').append(link(label,url));
 }
 setOpts('tier',[...new Set(all.map(r=>r.tier))].sort().map(v=>[v,v]));
 setOpts('term',[...new Set(all.map(r=>r.months).filter(x=>x>0))].sort((a,b)=>a-b).map(v=>[String(v),v+' 个月']));
 setOpts('currency',[...new Set(all.map(r=>r.currency))].sort().map(v=>[v,v]),'全部（不混比）');
 const f=Object.fromEntries(fields.map(k=>[k,el(k).value]));
 const chosen=order(filter(all,f),f.sort), current=chosen.filter(r=>active(r));
 const sections=Object.entries(platforms).filter(([k])=>(k!=='authorized'||all.some(r=>r.platform===k))&&(!f.platform||k===f.platform));
 el('scope').textContent=(dataset.checked?'核验日期 '+dataset.checked+'。':'')+(dataset.summary??'');
 el('count').textContent='显示 '+chosen.length+' 条原页报价 · '+current.filter(r=>r.state==='stock').length+' 条原页标有货 · '+current.filter(r=>r.state==='listed').length+' 条有下单入口但库存未明';
 el('platform-count').textContent=sections.map(([k,v])=>v+' '+chosen.filter(r=>r.platform===k).length+' 条').join(' · ');
 const seen=new Map();
 for(const r of chosen.filter(r=>compareOk(r))){const key=group(r);if(!seen.has(key))seen.set(key,new Set());seen.get(key).add(r.group??r.shopName)}
 el('compare-note').textContent=[...seen.values()].some(s=>s.size>1)?'仅在同档、同期限、同交付方式、同币种的已核报价内比较，未核税费和交易结果。':'没有足够的同规格、可比且近期的渠道。不用待核报价找最低价。';
 el('results').replaceChildren(...(chosen.length?chosen.map(card):[make('p',all.length?'没有符合当前筛选条件的原页报价。':'本轮未找到可逐页核实的第三方报价。可展开下方核验记录查看查过的平台和访问限制；不等于市场上没有。','empty')]));
 auditRows(dataset,f.platform);
}
for(const b of brands)el('brand').append(option(b,names[b]));
el('brand').value=brandFromHash(location.hash);
for(const f of fields)el(f).addEventListener(f==='q'?'input':'change',render);
const reset=()=>{for(const f of fields)el(f).value=f==='sort'?'evidence':'';};
el('reset').addEventListener('click',()=>{reset();render()});
el('brand').addEventListener('change',()=>{reset();history.replaceState(history.state,'','#third-party-'+el('brand').value);render()});
window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#third-party')){el('brand').value=brandFromHash(location.hash);reset();document.getElementById('show-channels').click();}});
window.renderThirdPartyChannels=render;
})();
