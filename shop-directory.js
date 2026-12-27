(() => {
'use strict';
const directory=[
 ['AIShop91','independent','https://aishop91.com/','已核原商品','与卡趣购有公开关联线索；保留两个入口，不作两家独立报价。'],
 ['卡趣购','independent','https://kaqukou.com/','已核原商品','与 AIShop91 有公开关联线索。'],
 ['AI卡商城','independent','https://aikashop.com/','已核原商品'],
 ['5buyai × AIFUNS','independent','https://5buyai.com/','已核原商品','部分代充要求配合登录，商品风险各自核对。'],
 ['320.SI','independent','https://320.si/zh/products/perplexity-yearly-cdk','已核原商品','从已核原商品进入店铺。'],
 ['月饼科技社','independent','https://fk.ybkjs.top/','已核原商品'],
 ['月饼科技社（备用入口）','independent','https://fk1.ybkjs.top/','已核原商品','同一商家备用店，不重复计为独立货源。'],
 ['瑶瑶 AI 训练师','independent','https://kw.yaoyao.chat/','已核原商品'],
 ['跨境兽 AI 商城','independent','https://aishop.cbshs.com/','已核原商品'],
 ['充值管家','independent','https://chongzhiguanjia.com/buy/36','已核原商品','从已核 OpenCode 商品进入；期限和交付材料未知。'],
 ['美果','independent','https://meiguo.app/','已核原商品','部分为卖家代管成品号。'],
 ['Taria Gift','independent','https://tariapay.com/gift/products/chatgpt-gift-card/us-20-usd-gift-card','已核原商品','礼品卡面值非订阅月费。'],
 ['Grok 直充站','independent','https://grok360.pro/products/grok-super','已核原商品','非 xAI 官方。'],
 ['GPT555 代充','independent','https://gpt555.cc/detail/54','已核原商品','从已核原商品进入店铺。'],
 ['小久卡网','independent','https://98-xj.com/','已核原商品','四档美区 X 商品已逐页核价；兑换材料未独立验证。'],
 ['CallAI 小铺','independent','https://shop.callai.one/','仅入口／不列价','查到 Plus 原商品和要求登录会话；不列入推荐。'],
 ['Aisou 智充','independent','https://aisou.pro/','仅入口／不列价','站点写仅支持 USDT；Muse 分类内无商品。'],
 ['熊猫卡网','independent','https://xmkami.com/','仅入口／不列价','原店可见；仅核到分类，不将目录价当商品价。'],
 ['反重力星球','16688','https://www.16688.com.cn/shop/S521116','已核原商品','Ultra 家庭组一席，不是独享订阅。'],
 ['逐梦 AI','16688','https://www.16688.com.cn/goods/G72459720','已核原商品','从已核原商品打开后点返回店铺。'],
 ['Muse 海贼团','16688','https://www.16688.com.cn/goods/G34740216','已核原商品','从已核原商品打开后点返回店铺。'],
 ['知客 AI','ldxp','https://wzyp.cn/shop/ESDBYE2X','原店访问受限','云浏览器触发人机验证；未把该店算作下架。'],
 ['小久（链动入口）','ldxp','https://wzyp.cn/shop/xiaojiuban','商家公示入口','同一商家，链接由小久原站给出；未独立核验该店的价格。'],
 ['小久（云猫入口）','yunmao','https://catfk.com/shop/xiaojiu','商家公示入口','同一商家，链接由小久原站给出；未独立核验该店的价格。'],
 ['小久（16688 入口）','16688','https://www.16688.com.cn/shop/XIAOJIU','商家公示入口','同一商家，链接由小久原站给出；未独立核验该店的价格。'],
 ['AI 小铺（云猫）','yunmao','https://catfk.com/item/xkceuq','已核原商品','从已核原商品进入。'],
 ['山姆 AI（云猫）','yunmao','https://catfk.com/item/yigcbz','已核原商品','从已核原商品进入。'],
 ['Best Buy','authorized','https://www.bestbuy.com/product/openai-chatgpt-25-gift-card-digital/JJG34P73VL','已核原商品','美国零售礼品卡。'],
 ['Newegg','authorized','https://www.newegg.com/openai-chatgpt-20-00/p/N82E16888783002?Item=N82E16888783002','已核原商品','美国零售礼品卡。'],
 ['16688 平台','16688','https://www.16688.com.cn/','平台入口'],
 ['链动小铺平台','ldxp','https://wzyp.cn/','平台入口'],
 ['云猫寄售平台','yunmao','https://catfk.com/','平台入口'],
];
const source='https://priceai.cc/channels?scope=merchants';
const select=(q='',platform='')=>directory.filter(r=>(!platform||r[1]===platform)&&(!q||r.join(' ').normalize('NFKC').toLowerCase().includes(q.trim().normalize('NFKC').toLowerCase())));
if(typeof module!=='undefined'){module.exports={directory,source,select};return;}
const wrap=document.getElementById('tc-shops'), input=document.getElementById('tc-shop-search'), platform=document.getElementById('tc-shop-platform'), list=document.getElementById('tc-shop-list'), count=document.getElementById('tc-shop-count');
const names={independent:'独立站','16688':'16688',ldxp:'链动小铺',yunmao:'云猫寄售',authorized:'官方授权零售'};
const make=(tag,t,cls)=>{const el=document.createElement(tag);if(t)el.textContent=t;if(cls)el.className=cls;return el;};
for(const [id,n] of Object.entries(names)){const o=make('option',n);o.value=id;platform.append(o);}
function render(){
 const rows=select(input.value,platform.value);
 count.textContent='显示 '+rows.length+' 个已整理入口；一个商家可有多个入口。';
 list.replaceChildren(...rows.map(([n,id,url,status,note])=>{
  const entry=make('li',null,'tc-shop-entry'),a=make('a',n);a.href=url;a.target='_blank';a.rel='noopener noreferrer';
  entry.append(a,make('span',names[id]+' · '+status,'badge dim'));
  if(note)entry.append(make('p',note,'note'));return entry;
 }));
 if(!rows.length)list.append(make('li','没有符合筛选的入口。可查看 PriceAI 原目录。','empty'));
}
input.addEventListener('input',render);platform.addEventListener('change',render);
const route=()=>{if(location.hash==='#third-party-shops')wrap.open=true;};
window.addEventListener('hashchange',route);route();render();
})();
