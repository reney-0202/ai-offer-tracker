'use strict';
const $=s=>document.querySelector(s), db=window.CATALOG, initial=window.PROMOS, core=window.TRACKER;
const node=(tag,val,cls)=>{const el=document.createElement(tag);if(val!=null)el.textContent=val;if(cls)el.className=cls;return el};
const link=(name,url)=>{const a=node('a',name);if(core.safeUrl(url)){a.href=url;a.target='_blank';a.rel='noopener noreferrer'}return a};
const blank=t=>node('p',t,'empty');
const of=['oq','op','ok','os','oe','or','oc','om','od','sort'];
const pf=['pq','pp','pu','pr','pb','pt'];
const defaults={os:'focus',sort:'best',pb:'any'};
const pd=new Map(db.plans.map(p=>[p.id,p]));
let imported=[],saved={},currency='orig',picks=[],current='plans';
try{saved=core.normalizeMarks(JSON.parse(localStorage.getItem(core.MARK_KEY)||'{}'))}catch{saved=core.normalizeMarks({});$('#saved').textContent='浏览器存储不可用，标记可能无法恢复。'}
try{const raw=localStorage.getItem(core.UPDATE_KEY);if(raw)imported=core.updateValidation(JSON.parse(raw),db)}catch{$('#update-status').textContent='未能读取已导入的更新，已回退到站点版本。'}
const published=core.merge(initial.items,window.PUBLISHED_OFFERS);
const rows=()=>core.merge(published,imported);
const ent=id=>db.entities[id];
const mark=id=>saved[id]||core.marks[0];
const value=id=>$('#'+id).value;
function opt(id,choices,preferred){
 const el=$('#'+id), old=preferred??el.value;
 el.replaceChildren(...choices.map(([v,t])=>{const o=node('option',t);o.value=v;return o}));
 if(choices.some(([v])=>v===old))el.value=old;
}
const same=xs=>xs.map(v=>[v,v]), distinct=xs=>[...new Set(xs)], ALL=[['','全部']];
const sorters=[['best','有效且已核验优先'],['last','截止时间由近到远'],['recent','最近核验'],['name','按产品名称']];
const entities=Object.values(db.entities).map(x=>[x.id,x.name]);
const good=x=>['官方已核验','合作方已核验'].includes(x.evidence);
function setup(keep=false){
 const r=rows();
 opt('op',[...ALL,...entities]);
 opt('ok',[...ALL,...same(distinct(r.map(x=>x.kind)).sort())]);opt('oe',[...ALL,...same(core.evidences)]);
 opt('os',[['focus','有效与待确认优先'],['','全部状态'],...same(core.statusOrder)],keep?undefined:'focus');
 opt('or',[['','全部地区'],...Object.entries(db.regions)],keep?undefined:'');
 opt('om',[...ALL,...same(core.marks)]);
 opt('oc',[...ALL,...same(distinct(r.flatMap(x=>x.conditions)).sort())]);
 opt('od',[['','不限截止时间'],['soon','未来 7 天'],['month','未来 30 天'],['unknown','未公布'],['ended','已截止']]);
 opt('sort',sorters,keep?undefined:'best');
 opt('pp',[...ALL,...entities]);
 opt('pu',[...ALL,...same(distinct(Object.values(db.entities).flatMap(x=>x.uses)))]);
 opt('pr',[...ALL,['zero','免费'],['low','大于 $0，不到 $15'],['mid','$15–49.99'],['high','$50–99.99'],['max','$100 及以上'],['unknown','未公开或不适用']]);
 opt('pb',[['any','月付与年付并列'],['monthly','只看月付标价'],['yearly','只看年付标价']],keep?undefined:'any');
 opt('pt',[...ALL,...same(distinct(db.plans.map(x=>x.tier)))]);
 opt('mine-filter',[...ALL,...same(core.marks.slice(1))]);
}
function number(v,locale='en-US'){return new Intl.NumberFormat(locale,{maximumFractionDigits:2}).format(v)}
function price(v,c='USD'){
 const label={USD:'US$',EUR:'€',CNY:'CN¥',GBP:'£',VND:'₫',JPY:'JP¥'}[c]||c+' ';
 const native=label+number(v);
 return currency==='cny'&&c==='USD'?native+' · 约 CN¥'+number(v*db.fx.USD,'zh-CN'):currency!=='orig'&&c!=='USD'&&c!=='CNY'?native+'（原币）':native;
}
function arrprice(x){return Array.isArray(x)?x.map(m=>price(m.value,m.currency)+' · '+m.period).join('；'):x||'待核实'}
function annualPrice(p){return price(p.yr,p.currency)+(p.yearInstallments?'／年承诺（按月收取）':'／年')+' · 月均 '+price(p.yr/12,p.currency)}
function pricing(p){
 if(p.related)return '查看统一订阅，不重复计价';
 if(p.tier==='免费')return price(0,p.currency)+' · 工具／免费层';
 if(value('pb')==='yearly')return p.yr==null?p.annual:annualPrice(p);
 if(value('pb')==='any')return (p.mo==null?(p.priceNote||'月费未公开'):price(p.mo,p.currency)+'／月')+'；'+(p.yr==null?p.annual:annualPrice(p));
 return p.mo==null?p.priceNote||'价格以官网为准':price(p.mo,p.currency)+'／月';
}
function details(pairs){const dl=node('dl');for(const [k,v] of pairs)if(v){const d=node('div');d.append(node('dt',k),node('dd',v));dl.append(d)}return dl}
function chips(items){const box=node('div',null,'badges');for(const [s,c] of items)if(s)box.append(node('span',s,'badge '+(c||'')));return box}
function linkBox(pairs){const el=node('div',null,'links');for(const [name,url] of pairs)el.append(link(name,url));return el}
function priceBox(name,t){const p=node('div',null,'price');p.append(node('strong',name),node('p',t));return p}
function persistMarks(){try{localStorage.setItem(core.MARK_KEY,JSON.stringify(saved));$('#saved').textContent='标记已保存到当前浏览器。';return true}catch{$('#saved').textContent='浏览器未允许保存，刷新后可能丢失。';return false}}
function selectMark(o){
 const lab=node('label','我的标记','mark'),sel=node('select');sel.dataset.offer=o.id;sel.setAttribute('aria-label',o.title+'：我的标记');
 for(const v of core.marks)sel.append(node('option',v));
 sel.value=mark(o.id);lab.append(sel);
 sel.addEventListener('change',()=>{
  if(sel.value===core.marks[0])delete saved[o.id];else saved[o.id]=sel.value;
  persistMarks();updateBadge();
  for(const t of document.querySelectorAll('select[data-offer="'+o.id+'"]'))t.value=mark(o.id);
  if(current==='mine')renderMine();else if(value('om'))renderOffers();
  if(!document.contains(sel))(document.querySelector('#'+current+'-view select[data-offer="'+o.id+'"]')||$('#'+(current==='mine'?'mine-filter':'om'))).focus();
 });
 return lab;
}
function offerCard(o,now,localIds){
 const card=node('article',null,'card'), st=core.state(o,now), hasGeo=!o.regions.includes('MULTI')&&!o.regions.includes('UNKNOWN');
 card.append(chips([[ent(o.e).name],[o.kind],[st,st==='已结束'?'dim':st==='进行中'?'':'warn'],[o.evidence,good(o)?'':'warn'],[localIds.has(o.id)?'本地导入':'','dim']]),node('h3',o.title));
 const group=node('div',null,'prices');group.append(priceBox('首期 / 活动权益',arrprice(o.first)),priceBox('续费 / 恢复常规',arrprice(o.renew)));card.append(group);
 card.append(details([['截止',o.dateText],['优惠期',o.duration],['地区',o.regions.map(x=>db.regions[x]).join('、')+(o.excludeRegions?.length?'；不含 '+o.excludeRegions.map(x=>db.regions[x]).join('、'):'')],['资格',st==='已结束'?'已结束，不可新领。':(hasGeo?'需确认所在地和账号资格。':'需确认资格。')+' '+(o.eligible||o.conditions.join('、')||'见官方条款')]]));
 if(o.claim&&st==='进行中')card.append(linkBox([['领取入口／官方说明',o.claim]]));
 const more=node('details',null,'subdetails');more.append(node('summary','完整条款与来源'));
 more.append(details([['主办方',o.host],['开始',o.starts||'未核实／未公布'],['常规价',o.regular],['套餐',o.packs.map(k=>pd.get(k)?.name).filter(Boolean).join('、')||'待核实'],['周期',o.billing],['续费规则',o.auto],['取消方式',o.cancel],['平台／码',o.platform],['领取步骤',o.steps],['叠加',o.stack],['核验',o.checked]]));
 if(o.note)more.append(node('p',o.note,'note'));more.append(linkBox(o.links));card.append(more,selectMark(o));return card;
}
function matchtext(q,xs){
 const terms=q.trim().toLowerCase().split(/\s+/).filter(Boolean), doc=xs.flat(Infinity).join(' ').toLowerCase();
 return terms.every(s=>doc.includes(s))
}
function range(x,sel){
 if(!sel)return true;
 if(x==null)return sel==='unknown';
 return sel==='zero'?x===0:sel==='low'?x>0&&x<15:sel==='mid'?x>=15&&x<50:sel==='high'?x>=50&&x<100:sel==='max'?x>=100:false;
}
function renderOffers(){
 const now=Date.now(), history=$('#historical'), r=rows(), selected=Object.fromEntries(of.map(id=>[id,value(id)])), local=new Set(imported.map(x=>x.id));
 const matches=r.filter(o=>{
  const s=core.state(o,now), date=core.last(o), delta=(date-now)/86400000, a=selected;
  return (!a.op||o.e===a.op||(['grok','cursor'].includes(a.op)&&o.e==='x'))&&(!a.ok||o.kind===a.ok)&&
   (!a.os||a.os==='focus'||s===a.os)&&(!a.oe||o.evidence===a.oe)&&
   (!a.or||!o.excludeRegions?.includes(a.or)&&(o.regions.includes(a.or)||(a.or!=='UNKNOWN'&&a.or!=='MULTI'&&o.regions.includes('MULTI'))))&&
   (!a.oc||o.conditions.includes(a.oc))&&(!a.om||mark(o.id)===a.om)&&
   (!a.od||(a.od==='ended'?s==='已结束':a.od==='unknown'?date===Infinity&&s!=='已结束':s!=='已结束'&&delta>=-1&&delta<=(a.od==='soon'?7:30)))&&
   matchtext(a.oq,[o.title,o.kind,ent(o.e).name,o.first && arrprice(o.first),o.note,o.eligible,o.host,o.platform,o.regions.map(x=>db.regions[x]),o.conditions,o.packs.map(k=>pd.get(k)?.name)]);
 });
 const order=(a,b)=>{
  if(selected.sort==='last')return (core.last(a)-core.last(b))||a.title.localeCompare(b.title,'zh');
  if(selected.sort==='recent')return b.checked.localeCompare(a.checked)||a.title.localeCompare(b.title,'zh');
  if(selected.sort==='name')return ent(a.e).name.localeCompare(ent(b.e).name,'zh')||a.title.localeCompare(b.title,'zh');
  return core.statusOrder.indexOf(core.state(a,now))-core.statusOrder.indexOf(core.state(b,now))||Number(good(b))-Number(good(a))||(core.last(a)-core.last(b))||b.checked.localeCompare(a.checked);
 };
 matches.sort(order);
 const active=matches.filter(x=>core.state(x,now)!=='已结束'), past=matches.filter(x=>core.state(x,now)==='已结束');
 $('#results').replaceChildren(...(active.length?active.map(x=>offerCard(x,now,local)):past.length?[blank('没有符合筛选的当前活动。已结束的记录在下方。')]:[blank('没有符合这组筛选的优惠。试试放宽筛选，或查阅逐产品核验。')]));
 $('#hist-results').replaceChildren(...past.map(x=>offerCard(x,now,local)));
 $('#hist-count').textContent=String(past.length);history.hidden=!past.length;
 if(past.length&&(selected.os==='已结束'||selected.od==='ended'||selected.oq.trim()&&!active.length))history.open=true;
 $('#ocount').textContent='显示 '+active.length+' 条当前或待核记录，'+past.length+' 条历史；库内共 '+r.length+' 条。';
}
function sname(k){return core.safeUrl(k)?new URL(k).hostname:new URL(db.sources[k]).hostname}
function planSources(p){return linkBox(p.urls.map((k,i)=>[(i?'补充来源 · ':'官方来源 · ')+sname(k),db.sources[k]||k]))}
function findProduct(id,go){
 view(go);$('#'+(go==='plans'?'pp':'op')).value=id;
 if(go==='plans')setMode('catalog');else renderOffers();
 $('#'+(go==='plans'?'pp':'op')).focus();
}
function priceLine(p){
 if(p.related||p.tier==='免费'||value('pb')!=='any')return priceBox('常规价格 · '+p.unit,pricing(p));
 const part=node('div',null,'prices plan-prices');
 part.append(priceBox('月付 · '+p.unit,p.mo==null?(p.tier==='企业'?(p.priceNote||'需询价'):'月费未公开／不适用'):price(p.mo,p.currency)+'／月'),
             priceBox('年付金额',p.yr==null?p.annual:annualPrice(p)));
 return part;
}
const sourceUrl=k=>db.sources[k]||k;
function fieldEvidence(label,keys,p,area){
 if(!keys?.length)return;
 const d=node('div',null,'field-evidence');
 d.append(node('span',label+' · '+p.checked+'　'));
 for(const [i,k] of [...new Set(keys)].entries())if(core.safeUrl(sourceUrl(k)))d.append(link(sname(k)+(i?'（补充）':''),sourceUrl(k)));
 area.append(d);
}
function fastProductButtons(){
 const el=$('#product-shortcuts'), selected=value('pp');
 el.replaceChildren(...[['','全部产品'],...entities].map(([k,n])=>{
  const b=node('button',n);b.dataset.entity=k;b.setAttribute('aria-pressed',String(k===selected));
  b.addEventListener('click',()=>{$('#pp').value=k;renderPlans();$('#product-shortcuts').querySelector('button[data-entity="'+k+'"]')?.focus()});return b;
 }));
}
function planCard(p){
 const nodeP=node('article',null,'card');nodeP.append(chips([[ent(p.e).name],[p.tier],['官方资料',p.tier==='历史'?'dim':'']]),node('h3',p.name));
 nodeP.append(priceLine(p));
 nodeP.append(details([['包含产品',p.includes],['官方额度',p.quota],['优点／适合',p.use]]));
 if(p.related){const b=node('button','查看 The X Subscription');b.addEventListener('click',()=>findProduct(p.related,'plans'));nodeP.append(b)}
 else if(p.tier!=='历史'){const b=node('button',picks.includes(p.id)?'已加入对比，点击移除':'加入对比');b.setAttribute('aria-pressed',String(picks.includes(p.id)));b.dataset.pick=p.id;b.addEventListener('click',()=>changePick(p.id));nodeP.append(b)}
 const d=node('details',null,'subdetails');d.append(node('summary','计费、共享、来源'),details([['地区',p.region],['购买',p.channel],['税费',p.tax],['年付',p.yr==null?p.annual:annualPrice(p)],['说明',p.priceNote],['共享/超额',p.over],['API',p.api],['核验',p.checked]]),planSources(p));
 fieldEvidence('价格出处',p.priceSources||p.urls.slice(0,1),p,d);
 if(p.quotaSources?.length)fieldEvidence('额度出处',p.quotaSources,p,d);
 if(p.featuresSources?.length)fieldEvidence('产品权益出处',p.featuresSources,p,d);
 for(const c of db.community.filter(c=>c.id===p.id)){d.append(chips([[c.tag,'warn']]),node('p',c.text,'note'),link('第三方来源 · '+c.checked,c.source))}
 nodeP.append(d);const ref=planRef(p);if(ref)nodeP.append(ref);return nodeP;
}
function changePick(id){
 const next=core.toggle(picks,id);
 if(next===picks){$('#compare-status').textContent='最多 4 个。请先移除一项。';return}
 const button=document.activeElement, was=button?.dataset?.pick===id;
 picks=next;renderPlans();
 if(was)(document.querySelector('button[data-pick="'+id+'"]')||$('#clear-compare')).focus();
}
function renderCompare(){
 const out=$('#compare-results'), picked=picks.map(k=>pd.get(k)).filter(Boolean);
 $('#compare-picks').replaceChildren(...picked.map(p=>{
  const b=node('button',ent(p.e).name+' '+p.name+' ×');b.addEventListener('click',()=>changePick(p.id));b.setAttribute('aria-label','移除 '+p.name);return b;
 }));
 $('#clear-compare').disabled=!picked.length;
 $('#compare-status').textContent=picked.length<2?'已选 '+picked.length+' 个；再添加套餐就能对比。':'已选 '+picked.length+' 个；金额以同地区同渠道为准。';
 if(picked.length<2){out.replaceChildren();return}
 const tbl=node('table',null,'comparison'),thead=node('thead'),tbody=node('tbody'),h=node('tr');
 const first=node('th','比较项');first.scope='col';h.append(first);
 for(const p of picked){const n=node('th',ent(p.e).name+' · '+p.name);n.scope='col';h.append(n)}
 thead.append(h);
 for(const [k,fn] of [['实付与周期',pricing],['计费单位',p=>p.unit],['主要权益',p=>p.includes],['官方额度',p=>p.quota],['共享及超额',p=>p.over],['API',p=>p.api],['适合',p=>p.use],['地区／渠道',p=>p.region+'；'+p.channel],['税与备注',p=>p.tax+(p.priceNote?'；'+p.priceNote:'')]]){
  const r=node('tr'),th=node('th',k);th.scope='row';r.append(th);
  for(const p of picked)r.append(node('td',fn(p)));tbody.append(r);
 }
 const links=node('tr'),th=node('th','官方来源与核验');th.scope='row';links.append(th);
 for(const p of picked){const td=node('td',p.checked);td.append(planSources(p));links.append(td)}
 tbody.append(links);tbl.append(thead,tbody);const sc=node('div',null,'scroll');sc.tabIndex=0;sc.setAttribute('aria-label','套餐比较，可左右滚动');sc.append(tbl);
 if(picked.filter(x=>x.pool==='x-week').length>1)out.replaceChildren(node('p','所选 X 档是替代选项；Grok 与 Cursor 共用一份对应周池，不能相加。','note'),sc);else out.replaceChildren(sc);
}
function renderPlans(){
 fastProductButtons();
 const [q,id,u,r,period,t]=pf.map(value), filtered=db.plans.filter(p=>(!id||p.e===id)&&(!u||ent(p.e).uses.includes(u))&&(!t||p.tier===t)&&
   range(period==='yearly'?(p.yr==null?p.tier==='免费'?0:null:p.yr/12):p.mo,r)&&matchtext(q,[p.name,ent(p.e).name,p.includes,p.quota,p.use,p.over,p.api]));
 $('#pcount').textContent='显示 '+filtered.length+' / '+db.plans.length+' 个档位与关联记录；年付价格区间按月均。';
 const cards=$('#product-overview');cards.replaceChildren();
 if(id){
   const e=ent(id), s=node('aside'), a=node('div',null,'overview-inline');
   s.append(node('strong',e.name+' · '+e.owner),node('p',e.about));
   const n=node('button','查看这个产品的优惠');
   n.addEventListener('click',()=>findProduct(id,'offers'));
   a.append(link('官方网站',e.site),n);s.append(a);cards.append(s)
 }
 $('#plans').replaceChildren(...(filtered.length?filtered.map(planCard):[blank('没有符合筛选的套餐。未公开的价格可在「价格区间」里单独查看。')]));
 renderCompare();
}
function renderMine(){
 const local=new Set(imported.map(x=>x.id)), v=value('mine-filter'), now=Date.now();
 const r=rows().filter(o=>mark(o.id)!==core.marks[0]&&(!v||mark(o.id)===v));
 $('#mcount').textContent='显示 '+r.length+' 条；旧活动即使结束也会保留你的标记。';
 $('#my-results').replaceChildren(...(r.length?r.map(x=>offerCard(x,now,local)):[blank('这里还没有符合条件的标记。去优惠活动选一条，标记后会在这里出现。')]));
}
function renderCoverage(){
 $('#coverage').replaceChildren(...Object.values(db.entities).map(e=>{
  const n=node('article',null,'card');n.append(node('h3',e.name),node('p','截至 '+db.verified+' · '+(initial.checks[e.id]||'待核实')),link('对应官方网站／资料',e.site));return n;
 }));
}
function updateBadge(){$('#mark-count').textContent=String(rows().filter(o=>mark(o.id)!==core.marks[0]).length)}
function banner(){
 const pub=published.map(o=>o.checked).concat(db.verified).sort().at(-1), newest=rows().map(o=>o.checked).concat(pub).sort().at(-1);
 $('#verified').textContent='优惠核验 '+pub+' · 套餐核验 '+db.verified+(newest>pub?' · 本地更新 '+newest:'');
}
function view(v){
 current=v;
 for(const n of ['offers','plans','channels','mine']){
  $('#'+n+'-view').hidden=n!==v;$('#show-'+n).setAttribute('aria-pressed',String(n===v));
 }
 if(v==='offers')renderOffers();else if(v==='plans')setMode(planMode);else if(v==='channels')window.renderThirdPartyChannels();else renderMine();
}
function clearFilters(fields){for(const id of fields)$('#'+id).value=defaults[id]||'';view(current)}
for(const v of ['offers','plans','channels','mine'])$('#show-'+v).addEventListener('click',()=>view(v));
$('#currency').addEventListener('change',()=>{currency=value('currency');view(current)});
$('#mine-filter').addEventListener('change',renderMine);
$('#reset-o').addEventListener('click',()=>{$('#historical').open=false;clearFilters(of)});
$('#reset-p').addEventListener('click',()=>clearFilters(pf));
$('#clear-compare').addEventListener('click',()=>{picks=[];renderPlans()});
for(const id of [...of,...pf])$('#'+id).addEventListener(id.endsWith('q')?'input':'change',()=>view(current));
const dl=(name,obj)=>{
 const url=URL.createObjectURL(new Blob([JSON.stringify(obj,null,2)],{type:'application/json'}));
 const a=node('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),800);
};
$('#export-data').addEventListener('click',()=>dl('ai-subscription-offers.json',{schema:1,offers:rows()}));
$('#export-marks').addEventListener('click',()=>dl('ai-offer-marks.json',{schema:1,marks:saved}));
function saveUpdate(next,removed=false){
 if(!removed)localStorage.setItem(core.UPDATE_KEY,JSON.stringify({schema:1,offers:next}));else localStorage.removeItem(core.UPDATE_KEY);
 imported=next;setup(true);banner();updateBadge();view(current);
}
$('#clear-import').addEventListener('click',()=>{
 if(!imported.length){$('#update-status').textContent='没有本地优惠更新可撤销。';return}
 try{saveUpdate([],true);$('#update-status').textContent='已恢复站点优惠版本；个人标记没有删除。'}catch{$('#update-status').textContent='无法清除本地更新。'}
});
for(const id of ['import-data','import-marks'])$('#'+id).addEventListener('change',async(e)=>{
 const file=e.target.files[0];if(!file)return;
 try{
  if(file.size>2000000)throw Error('文件不能大于 2 MB。');
  const obj=JSON.parse(await file.text());
  if(id==='import-data'){
   const next=core.updateValidation(obj,db), baseline=new Map(rows().map(o=>[o.id,o]));
   const fresh=next.filter(o=>!baseline.has(o.id)||o.checked>=baseline.get(o.id).checked);
   if(fresh.some(o=>baseline.get(o.id)?.e&&baseline.get(o.id).e!==o.e))throw Error('更新不能变更已有 ID 的所属产品。');
   if(!fresh.length)throw Error('所有记录都比目前版本旧，未覆盖。');
   saveUpdate(core.merge(imported,fresh));
   $('#update-status').textContent='已合并 '+fresh.length+' 条记录；跳过 '+(next.length-fresh.length)+' 条较旧记录。仅当前浏览器，标记未修改。';
  }else{
   if(obj?.schema!==1||!obj.marks||typeof obj.marks!=='object'||Array.isArray(obj.marks))throw Error('不是可识别的标记备份。');
   const prev=saved;saved=Object.assign(Object.create(null),core.normalizeMarks(obj.marks),saved);
   if(!persistMarks()){saved=prev;throw Error('浏览器未允许保存。')}
   updateBadge();view(current);$('#update-status').textContent='已恢复备份，保留此浏览器同 ID 的已有标记。';
  }
 }catch(error){$('#update-status').textContent='导入失败：'+error.message}finally{e.target.value=''}
});
const RD=window.RESEARCH, MD=window.MODELDIAL_MORE;
const allEstimates=[...RD.estimates,...MD.estimates], mdPlans=new Map(MD.supplement.map(p=>[p.id,p]));
const areaLabel={cn:'中国大陆',intl:'国际档',usd:'公开美元报价',legacy:'历史档'};
const researchPlan=id=>pd.get(id)||mdPlans.get(id);
const researchEntity=e=>ent(e)?.name||MD.labels[e];
const planModes=['catalog','review20','research','calculator'];
let planMode=new URLSearchParams(location.search).get('view')==='review-20'?'review20':'catalog';
function fillResearch(){
 opt('rp',[...ALL,...entities,...Object.entries(MD.labels)]);
 opt('r-scope',[['','全部订阅'],['base','原有套餐'],['other','扩展目录']]);
 opt('r-region',[['','所有市场'],...Object.entries(areaLabel)]);
 const m=distinct(allEstimates.map(x=>x.model)).sort();
 opt('rm',[...ALL,...same(m)]);
 opt('rk',[['','全部参考'],['estimate','ModelDial 估算'],['observed','社区实测／折算／独立基准'],['context','社区讨论／规则分析']]);
 opt('rs',[['default','按套餐与模型'],['tokens','按月均 token 降序'],['api','按月均 API 等值降序']]);
}
const tokenText=v=>v>=1e8?number(v/1e8,'zh-CN')+' 亿':number(v/1e4,'zh-CN')+' 万';
function planRef(p){
 const s=allEstimates.filter(r=>r.id===p.id), c=RD.cases.filter(r=>r.id===p.id);
 if(!s.length&&!c.length)return null;
 const helper=node('details',null,'subdetails research-hint');
 helper.append(node('summary','第三方用量参考 · '+s.length+' 项估算 / '+c.length+' 个案例'));
 if(s.length){
  helper.append(node('p','ModelDial 估算（非官方，单模型用满）：'+s.map(r=>r.model+' 约 '+tokenText(r.tokens)+' tokens／月均').join('；'),'note'));
 }
 if(c.length)helper.append(node('p',c[0].title+'：'+c[0].value,'note'));
 const b=node('button','看来源、窗口和测试条件');
 b.addEventListener('click',()=>{setMode('research');$('#rp').value=p.e;$('#rq').value=p.tier==='关联'?'':p.name;$('#rm').value='';$('#rk').value='';$('#r-scope').value='';$('#r-region').value='';renderResearch();$('#rq').focus()});
 helper.append(b);return helper;
}
function setMode(m){
 planMode=m;
 for(const k of planModes){$('#mode-'+k).setAttribute('aria-pressed',String(k===m));$('#'+k+'-panel').hidden=k!==m}
 if(m==='research')renderResearch();else if(m==='calculator')renderCalculator();else if(m==='catalog')renderPlans();
}
function renderPlanReview(){
 const {officialDate,coreCount,rows,domestic}=window.PLAN_REVIEW_20;
 function evidence(label,style,entries,fallback){
  const section=node('section',null,'review20-evidence '+style);
  section.append(node('h6',label));
  if(!entries.length)section.append(node('p',fallback,'note'));
  for(const [date,body,...sources] of entries){
   const item=node('div',null,'review20-evidence-item');
   item.append(node('small',date),node('p',body),linkBox(sources));
   section.append(item);
  }
  return section;
 }
 function planCard(plan){
  const article=node('article',null,'review20-row');
  const title=node('div',null,'review20-plan');
  title.append(node('h5',plan.name),node('strong',plan.price,'review20-price'),node('p',plan.fit));
  const estimates=(plan.models||[]).map(model=>allEstimates.find(row=>row.id===plan.id&&row.model===model)).filter(Boolean);
  const estimateEntries=estimates.map(row=>[
   '快照 '+row.sampleDate,
   row.model+' 单模型月均约 '+tokenText(row.tokens)+' token'+(row.apiEquivalent==null?'。':'，API 等值约 US$'+number(row.apiEquivalent)+'。'),
   ['ModelDial 原表',row.modelSource]
  ]);
  const estimateBlock=evidence('第三方估算','review20-estimate',[...estimateEntries,...(plan.derived||[])],'同档可引用的估算待补。');
  if(plan.estimateNote)estimateBlock.append(node('p',plan.estimateNote,'note'));
  if(plan.estimateSources)estimateBlock.append(linkBox(plan.estimateSources));
  article.append(
   title,
   evidence('官方额度','review20-official',[['核验 '+officialDate,...plan.official]]),
   evidence('公开实测','review20-measured',plan.observed||[],plan.measurementGap||'同档可引用的公开实测待补。'),
   estimateBlock
  );
  return article;
 }
 const cards=rows.map(planCard);
 $('#review20-core').replaceChildren(...cards.slice(0,coreCount));
 $('#review20-related').replaceChildren(...cards.slice(coreCount));
 $('#review20-domestic').replaceChildren(...domestic.map(planCard));
}
const C=window.CALC;
const calcNum=v=>new Intl.NumberFormat('zh-CN',{maximumFractionDigits:4}).format(v);
const rateText=r=>r==null?'未公布可用费率':Array.isArray(r)?r.map(x=>x==null?'未单列':calcNum(x)).join(' / ')+' 美元／百万 token':calcNum(r)+'×';
const calcExtra={
 droid:[['套餐及独立额度窗口','https://docs.factory.ai/pricing/individuals'],['Factory 加权说明','https://factory.com/articles/factory-cursor-token-efficiency']],
 copilot:[['旧年付：按请求倍率（不参与换算）','https://docs.github.com/en/copilot/reference/copilot-billing/request-based-billing-legacy/model-multipliers-for-annual-plans'],['模型可用性','https://docs.github.com/en/copilot/reference/ai-models/supported-models']],
 kiro:[],
 devin:[['套内额度说明','https://docs.devin.ai/desktop/accounts/quota']]
};
function renderCalculator(reset=''){
 opt('calc-provider',Object.entries(C.names));
 const provider=value('calc-provider'), models=C.DATA[provider];
 opt('calc-plan',C.plans[provider],reset==='calc-provider'?C.plans[provider][0][0]:undefined);
 const plan=value('calc-plan'), anchors=C.anchorRows(allEstimates,plan);
 const defaultAnchor=anchors.find(x=>x.model==='Opus 5.5')?.model??anchors[0]?.model;
 opt('calc-anchor',anchors.length?anchors.map(x=>[x.model,x.model+' · '+tokenText(x.tokens)]):[['','ModelDial 无可用基准']],(['calc-provider','calc-plan'].includes(reset)||!value('calc-anchor'))?defaultAnchor:undefined);
 $('#calc-anchor').disabled=!anchors.length;
 const anchor=anchors.find(x=>x.model===value('calc-anchor'));
 const defaultTarget={droid:'GPT-6.2 Astra',kiro:'Claude Sonnet 5.5',copilot:'Claude Sonnet 5.5',devin:'Gemini 4 Argon'}[provider];
 const clearModel=reset==='calc-provider'||!value('calc-model');
 opt('calc-model',models.map(x=>[x.name,x.name+(x.core?'（Core 独立池）':x.restricted?'（限企业／预览）':x.legacy?'（旧模型）':'')]),clearModel?defaultTarget:undefined);
 const model=models.find(m=>m.name===value('calc-model'));
 if(!model)return;
 $('#calc-context-label').hidden=!model.threshold;
 if(model.threshold)opt('calc-context',[['short','≤ '+model.threshold+'K'],['long','> '+model.threshold+'K']],reset==='calc-model'||clearModel?'short':undefined);
 $('#calc-mix-label').hidden=provider!=='copilot';
 if(provider==='copilot')opt('calc-mix',Object.entries(C.mixes).map(([id,def])=>[id,def.name]));
 const isLong=Boolean(model.threshold&&value('calc-context')==='long'), mix=value('calc-mix')||'high', now=Date.now();
 const rate=provider==='devin'?C.devinRate(model,now):C.chooserRate(model,isLong,now);
 const out=$('#calc-output'), card=node('article',null,'card calc-result');
 const answer=anchor?C.compute(provider,model,anchor,isLong,mix,now):{reason:'ModelDial 没有这档的典型模型基准，先列已核倍数，不借用别档的额度。'};
 card.append(chips([[answer.mode==='anchor'?'ModelDial 原样本':answer.value!=null?'估算 · 非官方额度':'不可估算',answer.value==null?'warn':'ok'],['费率核验 '+(C.checkedByProvider[provider]||C.checked)]]),node('h3',model.name));
 if(answer.value!=null)card.append(node('p','约 '+tokenText(answer.value)+' tokens／月均','case-result'));
 else card.append(node('p',answer.reason,'case-result'));
 const explanation=answer.mode==='simulation'?tokenText(anchor.tokens)+' × '+calcNum(answer.base)+' ÷ '+calcNum(answer.target):answer.mode==='mult'?tokenText(anchor.tokens)+' × '+calcNum(answer.base)+' ÷ '+calcNum(answer.target):
 answer.mode==='weighted'?tokenText(anchor.tokens)+' ÷ '+calcNum(answer.relative)+'（按所选用量构成，基准 ≈ '+(answer.base==null?'未单列':calcNum(answer.base))+'、目标 ≈ '+(answer.target==null?'未单列':calcNum(answer.target))+' 美元／百万 token）':
 answer.mode==='anchor'?'直接显示该套餐与模型的原样本，不经过倍数外推。':null;
 const fees=Array.isArray(rate)?'新输入 / 读缓存 / 写缓存 / 输出':null;
 const promo=model.promo?model.promo.day+(model.promo.inclusive?' 是官方优惠最后一天':' 起切换费率')+'；后续：'+rateText(model.promo.after)+'。日期无明确时区时，工具按 UTC 日期切换，实际账单以公告为准。':null;
 const future=model.phases?.find(([d])=>Date.parse(d)>now);
 const limits={
  droid:'Standard 与 Droid Core 各算各的；BYOK 不用此倍数。5 小时／7 天／30 天窗口仍会限制实际可用量。',
  kiro:'Auto 的基准是 1×；长上下文按单次请求判定。个人档按 US profile 路由；地区栏是推理地域，不是购买资格。',
  copilot:'当前按 token 类型计费，没有通用的单一倍率。比例随输入、输出及缓存构成变化；这里的用量构成不是 ModelDial 实测原比例。旧请求制年付不适用；有费率不等于这档能选。',
  devin:'仅估计额度，不是现实倍率。以 95% 读缓存、4% 新输入、1% 输出、0% 写缓存模拟；不计云机器时间、Fusion 搭档或日／周限额。Devin 实际套内扣法可能与超额费率不同。个人 ChatGPT Go／Plus／Pro 可与 Devin 自助 Pro／Max／Teams 链接，符合条件的 GPT 请求改扣 ChatGPT；不含 Business。ChatGPT 触顶时 Cloud 暂停，Desktop／CLI 先改试 Devin 套内再按设置走超额。'
 };
 if(provider==='devin'){
  card.append(node('p','仅估计额度，不是现实倍率。','note'));
 }
 card.append(details([
  ['模拟混合价',provider==='devin'&&answer.target!=null?'US$'+calcNum(answer.target)+'／百万 token；Opus 5.5 基准 US$'+calcNum(answer.base)+'（Anthropic API 参考价）':null],
  ['相对 Opus 5.5',provider==='devin'&&answer.usage!=null?'模拟扣费 '+calcNum(answer.relative)+'× · 同预算 token '+calcNum(answer.usage)+'×':null],
  [provider==='devin'?(model.reference?'Anthropic API 参考价（非 Devin 报价）':'Devin 超额费率'):provider==='copilot'?'官方费率':'官方扣费倍率',rateText(rate)+(fees?'（'+fees+'）':'')],
  ['所用基准',anchor?anchor.model+' · 约 '+tokenText(anchor.tokens)+' tokens／月均 · 样本 '+(anchor.sampleDate||C.anchorDate):null],
  ['算式',explanation],['促销切换',promo|| (future?future[0].slice(0,16).replace('T',' ')+' UTC 起：'+rateText(future[1]):null)],
  ['可用范围',[model.geo,model.info,model.access].filter(Boolean).join(' · ')],['怎么算才合适',limits[provider]]
 ]),linkBox([['官方模型与费率',C.sources[provider]],['ModelDial 原表',C.dial],...calcExtra[provider],...(provider==='devin'?[['Opus 5.5 基准：Anthropic API 价',C.devinApiPrice],['Devin × ChatGPT 额度规则','https://docs.devin.ai/admin/billing/chatgpt'],...(model.rateSource?[['该模型费率来源',model.rateSource]]:[])]:[])]));
 out.replaceChildren(card);
}

function renderResearch(){
 const q=value('rq'), e=value('rp'), model=value('rm'), kind=value('rk'), sort=value('rs'), region=value('r-region'), scope=value('r-scope');
 const linked=e==='cursor'||e==='grok'?'x':e;
 function keep(x){
  const p=researchPlan(x.id), extra=mdPlans.has(x.id), market=p.region in areaLabel?p.region:'usd';
  const group=!linked||p.e===linked||(e==='grok'&&p.e==='grok-history');
  return group&&(!region||market===region)&&(!scope||(scope==='other')===extra)&&matchtext(q,[p.name,researchEntity(p.e),areaLabel[market],p.officialQuote,x.surface,x.title,x.model,x.value,x.method,x.limit])
 }
 const rs=allEstimates.filter(x=>kind!=='observed'&&kind!=='context'&&keep(x)&&(!model||x.model===model));
 if(sort==='tokens')rs.sort((a,b)=>b.tokens-a.tokens);
 if(sort==='api')rs.sort((a,b)=>(b.apiEquivalent??-1)-(a.apiEquivalent??-1));
 const rc=RD.cases.filter(x=>kind!=='estimate'&&keep(x)&&(!model||x.model.toLowerCase().includes(model.toLowerCase()))&&(!kind||(kind==='observed'?x.kind.startsWith('社区实测')||x.kind.startsWith('社区测量')||x.kind==='独立基准实测':!x.kind.includes('测'))));
 $('#r-count').textContent=rs.length+' 项 ModelDial 估算 · '+rc.length+' 个案例或讨论；ModelDial 快照 '+RD.dialDate;
 $('#r-limit').textContent=e?(MD.limits[e]||RD.limits[e]):'金额是按 API 标价折算的用量，不是订阅返现。不同模型 token 不衡量同等任务完成量。仅适合看同模型对照，不作跨模型榜单。';
 const tar=$('#r-estimates');tar.replaceChildren();
 if(rs.length){
  const table=node('table',null,'comparison research-table'), thead=node('thead'), tbody=node('tbody'), th=node('tr');
  for(const x of ['产品／套餐','条件／模型','月均 Tokens','月均 API 等值','口径与来源']){const h=node('th',x);h.scope='col';th.append(h)}
  thead.append(th);
  for(const x of rs){
   const p=researchPlan(x.id), extra=mdPlans.has(x.id), tr=node('tr'), cell=node('th',researchEntity(p.e)+' · '+p.name);cell.scope='row';
   if(extra){
    cell.append(node('small',areaLabel[p.region]+' · ModelDial 参考 '+price(p.dialMo)+'/月','dial-quote'));
    if(p.officialQuote)cell.append(node('small','官方：'+p.officialQuote,'dial-official'));
   }else cell.append(node('small','常规月付 '+price(p.mo,p.currency),'dial-quote'));
   const info=node('td'), disclosure=node('details');
   disclosure.append(node('summary',x.basis),node('p',x.method),node('p','样本 '+x.sampleDate+' · 核验 '+x.checked));
   if(p.officialQuota)disclosure.append(node('p','官方用量：'+p.officialQuota));
   if(extra&&!p.officialQuote)disclosure.append(node('p','价格只收录源表对照值；官方实际标价待核。'));
   disclosure.append(linkBox([['原始快照',x.source],['按模型查看',x.modelSource],...(p.official?[['官网价格或产品说明',p.official]]:[])]));info.append(disclosure);
   tr.append(cell,node('td',x.surface+' · '+x.model),node('td','约 '+tokenText(x.tokens)),node('td',x.apiEquivalent==null?'源表未列':'约 '+price(x.apiEquivalent)),info);tbody.append(tr);
  }
  table.append(thead,tbody);
  const wrapper=node('div',null,'scroll');wrapper.tabIndex=0;wrapper.setAttribute('aria-label','ModelDial 用量对照，可左右滚动');wrapper.append(table);
  tar.append(node('h3','ModelDial 单模型估算'),wrapper);
 }
 const ca=$('#r-cases');ca.replaceChildren(...rc.map(x=>{
  const p=pd.get(x.id), n=node('article',null,'card');n.append(chips([[x.kind,'warn'],[ent(p.e).name+' · '+p.name]]),node('h3',x.title),node('p',x.value,'case-result'));
  n.append(details([['时间',x.date+' · 核验 '+x.checked],['模型',x.surface+' · '+x.model],['窗口',x.window],['怎么测',x.method],['局限',x.limit]]),linkBox([['社区或第三方原文',x.source],['对应官方规则',x.official]]));return n;
 }));
 const verifiedOnly=MD.supplement.filter(p=>p.dialMo==null&&(!linked||p.e===linked)&&(!scope||scope==='other')&&(!region||region===p.region)&&!model&&!kind&&matchtext(q,[p.name,researchEntity(p.e),p.officialQuote,p.officialQuota]));
 for(const p of verifiedOnly){
  const n=node('article',null,'card');
  n.append(chips([['官方套餐／无 ModelDial 样本','ok']]),node('h3',researchEntity(p.e)+' · '+p.name),node('p',p.officialQuote,'case-result'),node('p',p.officialQuota),linkBox([['官方套餐及限制',p.official],['验证与激活说明',p.charge],['云沙箱单独计费','https://github.blog/changelog/2026-10-28-work-from-anywhere-with-a-new-connected-copilot-cloud-experience/']]));
  ca.append(n);
 }
 if(!rc.length&&!rs.length&&!verifiedOnly.length)ca.append(blank('没有符合这组筛选且可核对的数据。官方额度仍在套餐板块。'));
}
function renderReview(){
 $('#review-list').replaceChildren(...window.REVIEW_LOG.map(x=>{const n=node('li',x.date+' · '+x.area+'：'+x.summary);if(x.links?.length)n.append(linkBox(x.links));return n}));
}
for(const m of planModes)$('#mode-'+m).addEventListener('click',()=>setMode(m));
for(const id of ['rq','rp','rm','rk','rs','r-scope','r-region'])$('#'+id).addEventListener(id==='rq'?'input':'change',renderResearch);

for(const id of ['calc-provider','calc-plan','calc-anchor','calc-model','calc-context','calc-mix'])$('#'+id).addEventListener('change',()=>renderCalculator(id));
setup();fillResearch();renderPlanReview();renderReview();banner();updateBadge();renderCoverage();view(location.hash.startsWith('#third-party')?'channels':'plans');
setInterval(()=>{if(current!=='plans'&&!document.activeElement?.matches('select,input,summary,a,button'))view(current)},60000);
