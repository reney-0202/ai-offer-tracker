'use strict';
(function(root){
const statusOrder=['进行中','未开始','有效性待确认','已结束'];
const evidences=['官方已核验','合作方已核验','社区实测','待核实','来源冲突'];
const marks=['未处理','已领取','不符合条件','待核实'];
const MARK_KEY='ai-offers-marks-v1',UPDATE_KEY='ai-offers-updates-v1';
function state(x,now=Date.now()){
 if(x.fixed==='已结束')return '已结束';
 if(x.ends&&Date.parse(x.ends)<=now)return '已结束';
 if(x.lastDay){
   const day=Date.parse(x.lastDay+'T00:00:00Z');
   if(now>=day+36*3600000)return '已结束'; // wait until known calendar date ends even in UTC-12.
 }
 if(x.starts&&Date.parse(x.starts)>now)return '未开始';
 return statusOrder.includes(x.fixed)?x.fixed:'有效性待确认';
}
function last(x){
 if(x.ends)return Date.parse(x.ends);
 if(x.lastDay)return Date.parse(x.lastDay+'T12:00:00Z');
 return Infinity;
}
function dateOK(v){return typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v}
function safeUrl(u){try{const z=new URL(u);return z.protocol==='https:'&&!z.username&&!z.password}catch{return false}}
function normalizeMarks(obj){const out=Object.create(null);if(!obj||typeof obj!=='object'||Array.isArray(obj))return out;
 for(const [k,v] of Object.entries(obj))if(/^[a-z0-9][a-z0-9-]{0,89}$/.test(k)&&marks.includes(v)&&v!=='未处理')out[k]=v;
 return out;
}
function updateValidation(obj, catalog){
 const ids=new Set(), plans=new Set(catalog.plans.map(p=>p.id));
 if(!obj||obj.schema!==1||!Array.isArray(obj.offers)||!obj.offers.length||obj.offers.length>2000)throw Error('需要 schema: 1 及 1–2,000 条 offers。');
 const strings=['title','kind','host','first','renew','regular','duration','billing','auto','cancel','platform','steps','stack','dateText','note','eligible'];
 return obj.offers.map((o,i)=>{
  const error=(msg)=>{throw Error('第 '+(i+1)+' 条：'+msg)};
  if(!o||typeof o!=='object'||typeof o.id!=='string'||!/^[a-z0-9][a-z0-9-]{0,89}$/.test(o.id)||ids.has(o.id))error('ID 缺失、格式无效或重复');
  ids.add(o.id);
  if(!Object.hasOwn(catalog.entities,o.e)||!dateOK(o.checked)||o.checked>new Date().toISOString().slice(0,10)||!evidences.includes(o.evidence)||!statusOrder.includes(o.fixed))error('产品、状态、证据或核验日期不合法');
  if(!o.links?.length||!Array.isArray(o.links)||o.links.length>20||o.links.some(v=>!Array.isArray(v)||typeof v[0]!=='string'||!v[0].trim()||v[0].length>180||!safeUrl(v[1]))|| (o.claim&&!safeUrl(o.claim)))error('需要合法 HTTPS 来源');
  for(const f of ['title','kind','host','first','renew','duration','dateText'])if(o[f]==null||o[f]==='')error(f+' 缺失');
  if(!Array.isArray(o.packs)||o.packs.some(p=>!plans.has(p))||!Array.isArray(o.regions)||!o.regions.length||o.regions.some(p=>!Object.hasOwn(catalog.regions,p))||!Array.isArray(o.conditions)||o.conditions.some(p=>typeof p!=='string'||p.length>80))error('关联套餐、地区或资格无效');
  if(o.excludeRegions&&(!Array.isArray(o.excludeRegions)||o.excludeRegions.some(p=>!Object.hasOwn(catalog.regions,p))))error('排除地区无效');
  const clean={excludeRegions:o.excludeRegions||[],id:o.id,e:o.e,checked:o.checked,evidence:o.evidence,fixed:o.fixed,links:o.links.map(([k,v])=>[k,v]),packs:o.packs,regions:o.regions,conditions:o.conditions};
  if(o.claim)clean.claim=o.claim;
  for(const k of strings){
    const v=o[k];
    if(v==null)continue;
    if((k==='first'||k==='renew')&&Array.isArray(v)){
     if(!v.length||v.length>12||v.some(m=>!m||!Number.isFinite(m.value)||m.value<0||!(/^[A-Z]{3}$/).test(m.currency)||typeof m.period!=='string'||m.period.length>180))error('价格项目无效');
     clean[k]=v.map(({value,currency,period})=>({value,currency,period}));
    }else{
     if(typeof v!=='string'||v.length>5000)error('字段无效：'+k);
     clean[k]=v;
    }
  }
  for(const d of ['lastDay','starts','ends']){
   const v=o[d];if(!v)continue;
   if(!dateOK(v)&&(d==='lastDay'||typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}T.*(Z|[+-]\d{2}:\d{2})$/.test(v)||!Number.isFinite(Date.parse(v))))error('日期格式无效：'+d);
   if(d==='ends'&&dateOK(v))error('精确结束时间需带时区；仅日期用 lastDay');
   clean[d]=v;
  }
  if(clean.ends&&clean.starts&&Date.parse(clean.starts)>Date.parse(clean.ends))error('结束时间早于开始时间');
  return clean;
 })
}
function merge(base,local){
 const items=new Map(base.map(o=>[o.id,o]));
 for(const o of local){const old=items.get(o.id);if(!old||o.checked>=old.checked)items.set(o.id,o)}
 return [...items.values()];
}
function toggle(list,id){if(list.includes(id))return list.filter(x=>x!==id);return list.length>=4?list:[...list,id]}
root.TRACKER={state,last,dateOK,safeUrl,normalizeMarks,updateValidation,merge,toggle,statusOrder,evidences,marks,MARK_KEY,UPDATE_KEY};
})(typeof window==='undefined'?globalThis:window);
