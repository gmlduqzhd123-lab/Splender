/* 달빛 항로 2.0 · 비용, 할인, 판정과 AI. DOM이나 저장소에 접근하지 않는다. */
const Voyage=(()=>{
 'use strict';
 const NAMES=['파도','바람','햇살','불꽃','달빛'];
 const TIERS=['초급','중급','고급'], GOALS=[8,12,20], LEVELS=['starter','easy','normal','hard'];
 const sum=xs=>xs.reduce((a,b)=>a+b,0);
 const zero=()=>[0,0,0,0,0];
 const copy=value=>JSON.parse(JSON.stringify(value));
 const check=(ok,reason='지금은 이 행동을 할 수 없어요.')=>{if(!ok)throw Error(reason)};
 const names=['하늘','여울','노을','구름','별빛','은하','새벽','비밀','푸른','모래','달빛','바다','무지개','수정','아침','황혼','바람','봄날','하얀','여름','겨울','산호'];
 const sites=['천문대','등대','정원','왕궁','비행장','풍차','수정굴','꽃섬','아치교'];
 // 한 명이 저렴한 항구만 사도 마지막까지 각 단계의 공개 항구를 세 곳씩 유지한다.
 const sizes=[96,60,36];
 const cards=Array.from({length:sum(sizes)},(_,id)=>{
   const tier=id<96?0:id<156?1:2;
   const k=id-[0,96,156][tier], bonus=k%4, variant=Math.floor(k/4);
   const colors=[1,2,3].map(i=>(bonus+i)%4);
   const a=colors[variant%3],b=colors[(variant+1)%3],c=colors[(variant+2)%3];
   const cost=[0,0,0,0],extra=variant%2;
   if(tier===0){cost[a]=1+Number(variant%4===3);cost[b]=1}
   if(tier===1){cost[a]=2;cost[b]=1+extra;cost[c]=1}
   if(tier===2){cost[a]=3;cost[b]=2+extra;cost[c]=2}
   const art=(id*7+1)%9;
   return {id,tier,art,bonus,cost,points:tier===0?1:tier*2+extra,name:names[Math.floor(id/9)]+' '+sites[art]};
 });
 function shuffle(xs,rand){
   for(let i=xs.length-1;i>0;i--){
     const j=Math.floor(rand()*(i+1));
     [xs[i],xs[j]]=[xs[j],xs[i]];
   }
   return xs;
 }
 function refill(s,tier,slot,first=false){
   const deck=s.decks[tier],rest=s.market.filter((_,i)=>i!==slot).map(id=>cards[id]);
   const used=rest.filter(c=>c.tier===tier);
   let best=0,index=0;
   for(let i=0;i<deck.length;i++){
     const c=cards[deck[i]];
     const value=1+Number(!rest.some(x=>x.art===c.art))*4+
       Number(!used.some(x=>x.bonus===c.bonus))*2+Number(!used.some(x=>x.cost.join()===c.cost.join()))+
       Number(first&&sum(c.cost)===2)*8;
     if(value>best){best=value;index=i}
     if(best===(first?16:8))break;
   }
   check(deck.length>0);
   s.market[slot]=deck.splice(index,1)[0];
 }
 function create(config,seed=Date.now()){
   let rng=seed>>>0;
   const rand=()=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/4294967296};
   const seats=config.names.map((name,i)=>({name,bot:config.mode==='ai'&&i>0,stock:zero(),hand:[],route:[]}));
   const s={schema:2,config:copy(config),round:1,turn:config.first,phase:'turn',rev:0,seats,
     supply:Array(4).fill(seats.length+1),market:[],log:[],
     decks:TIERS.map((_,t)=>shuffle(cards.filter(c=>c.tier===t).map(c=>c.id),rand))};
   for(let i=0;i<9;i++)refill(s,Math.floor(i/3),i,i<2);
   return validate(s);
 }
 function discount(p){
   const d=[0,0,0,0];
   for(const id of p.route)d[cards[id].bonus]++;
   return d;
 }
 function score(route){
   const ports=sum(route.map(id=>cards[id].points));
   const bonus=new Set(route.map(id=>cards[id].bonus)).size===4?2:0;
   return {ports,bonus,total:ports+bonus};
 }
 function price(p,id){
   const d=discount(p),cost=cards[id].cost;
   const need=cost.map((n,i)=>Math.max(0,n-d[i]));
   const pay=need.map((n,i)=>Math.min(n,p.stock[i]));
   const missing=need.map((n,i)=>n-pay[i]);
   pay.push(Math.min(sum(missing),p.stock[4]));
   const short=sum(missing)-pay[4];
   return {need,pay,missing,short,ok:short===0,saved:sum(cost)-sum(need)};
 }
 function preview(p,id){
   const old=score(p.route),after=score([...p.route,id]);
   return {delta:after.total-old.total,bonus:after.bonus-old.bonus,total:after.total};
 }
 function rank(s){
   const rows=s.seats.map((p,i)=>({name:p.name,i,...score(p.route),count:p.route.length,won:false})).sort((a,b)=>b.total-a.total);
   rows[0].won=s.phase==='end';
   return rows;
 }
 function move(before,act){
   check(before.phase==='turn'&&act.rev===before.rev,'이미 끝난 차례예요.');
   const s=copy(before),p=s.seats[s.turn],{kind,id}=act;
   let text='';
   if(kind==='take'){
     check(Array.isArray(act.picks)&&act.picks.length===2,'자원 두 개를 골라 주세요.');
     for(const i of act.picks){
       check(Number.isInteger(i)&&i>=0&&i<4&&s.supply[i]>0,'저장소에 남은 자원을 선택해 주세요.');
       s.supply[i]--;p.stock[i]++;
     }
     text=act.picks.map(i=>NAMES[i]).join(' + ')+' 수집';
   }else{
     const slot=s.market.indexOf(id),own=p.hand.indexOf(id);
     check(Number.isInteger(id)&&(slot>=0||own>=0),'지금 선택할 수 없는 항구예요.');
     if(kind==='hold'){
       check(slot>=0&&p.hand.length<2,'예약은 두 곳까지 가능해요.');
       p.hand.push(id);p.stock[4]++;text='항구 예약 · 달빛 +1';
     }else{
       check(kind==='buy');
       const q=price(p,id),t=preview(p,id),c=cards[id];
       check(q.ok,'자원이 더 필요해요.');
       p.stock=p.stock.map((n,i)=>n-q.pay[i]);p.route.push(id);
       if(own>=0)p.hand.splice(own,1);
       text=c.name+' 구매 · '+NAMES[c.bonus]+' 할인 +1 · '+(t.bonus?'네 종류 완성 · ':'')+'+'+t.delta+'점';
     }
     if(slot>=0)refill(s,cards[id].tier,slot);
   }
   s.log.unshift({round:s.round,who:s.turn,text});s.log.length=Math.min(20,s.log.length);s.rev++;
   if(score(p.route).total>=s.config.goal){s.phase='end';return s}
   s.turn=(s.turn+1)%s.seats.length;
   if(s.turn===s.config.first){s.round++;s.supply.fill(s.seats.length+1)}
   return s;
 }
 function validate(s){
   const integer=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
   const list=(a,min,max=min)=>Array.isArray(a)&&integer(a.length,min,max);
   const keys=(o,names)=>o&&Object.keys(o).sort().join(' ')===names;
   check(keys(s,'config decks log market phase rev round schema seats supply turn')&&s.schema===2);
   check(list(s.seats,2,4)&&keys(s.config,'first goal level mode names'));
   const n=s.seats.length,{first,mode,level,names,goal}=s.config,end=s.phase==='end';
   check((end||s.phase==='turn')&&integer(s.rev,Number(end),1000000)&&integer(first,0,n-1));
   check(GOALS.includes(goal)&&LEVELS.includes(level)&&['ai','local'].includes(mode)&&list(names,n));
   const pos=s.rev-Number(end);
   check(s.turn===(first+pos)%n&&s.round===1+Math.floor(pos/n));
   check(list(s.supply,4)&&s.supply.every(x=>integer(x,0,n+1)));
   const used=4*(n+1)-sum(s.supply);
   check(used%2===0&&used<=2*(pos%n+Number(end)));
   check(list(s.market,9)&&list(s.decks,3)&&list(s.log,Math.min(20,s.rev)));
   const valid=id=>integer(id,0,cards.length-1);
   const ids=[...s.market];
   check(ids.every((id,i)=>valid(id)&&cards[id].tier===Math.floor(i/3)));
   s.decks.forEach((deck,i)=>{
     check(list(deck,0,sizes[i]-3)&&deck.every(id=>valid(id)&&cards[id].tier===i));ids.push(...deck);
   });
   s.seats.forEach((p,i)=>{
     check(keys(p,'bot hand name route stock')&&typeof p.name==='string'&&p.name.trim()&&p.name.length<=13);
     check(p.name===names[i]&&p.bot===(mode==='ai'&&i>0));
     const actions=Math.floor(s.rev/n)+Number((i-first+n)%n<s.rev%n);
     check(list(p.hand,0,2)&&list(p.route,0,goal)&&p.hand.length+p.route.length<=actions);
     check(list(p.stock,5)&&p.stock.every(x=>integer(x,0,actions*2))&&p.stock[4]<=p.route.length+p.hand.length);
     check(sum(p.stock)<=2*(actions-p.route.length)-p.hand.length);
     check([...p.route,...p.hand].every(valid));ids.push(...p.route,...p.hand);
     check((score(p.route).total>=goal)===(end&&s.turn===i));
     if(end&&s.turn===i)check(score(p.route.slice(0,-1)).total<goal);
   });
   check(ids.length===cards.length&&new Set(ids).size===cards.length);
   s.log.forEach((row,i)=>{
     const action=s.rev-1-i;
     check(keys(row,'round text who')&&row.who===(first+action)%n&&row.round===1+Math.floor(action/n));
     check(typeof row.text==='string'&&row.text.length>0&&row.text.length<=120);
   });
   return s;
 }
 // AI는 각자 자신의 예약과 공개된 자원·항구만 본다.
 function view(s){
   return {rev:s.rev,level:s.config.level,goal:s.config.goal,market:[...s.market],supply:[...s.supply],me:copy(s.seats[s.turn]),
     others:s.seats.filter((_,i)=>i!==s.turn).map(p=>({route:[...p.route],stock:[...p.stock]}))};
 }
 function plan(v,random=Math.random){
   const {me:p,rev,market,others,level,goal}=v;
   const hard=level==='hard',smart=hard||level==='normal',starter=level==='starter';
   const available=[...p.hand,...market];
   const deals=available.map(id=>{
     const c=cards[id],q=price(p,id),t=preview(p,id);
     const demand=smart?available.filter(x=>cards[x].cost[c.bonus]>discount(p)[c.bonus]).length:0;
     const rival=hard&&market.includes(id)&&others.some(o=>price(o,id).ok&&preview(o,id).total>=goal);
     const rating=starter?-c.tier*6-sum(q.need)+random()*2:!smart?c.points+random()*2:
       t.delta*2+demand*(hard?.36:.22)-sum(q.pay)*.32+(rival?8:0)+(t.total>=goal?60:0);
     return {id,c,q,rating,rival};
   });
   const chosen=deals.filter(x=>x.q.ok).sort((a,b)=>b.rating-a.rating)[0];
   // 입문 AI는 비축분을 천천히 모아 초보자에게 다음 구매를 준비할 시간을 준다.
   const saveFirst=starter&&chosen&&sum(p.stock)<3&&random()<.64;
   if(chosen&&!saveFirst)return {rev,kind:'buy',id:chosen.id};
   if(hard&&p.hand.length<2){
     const threat=deals.find(x=>x.rival&&x.q.short<=3);
     if(threat)return {rev,kind:'hold',id:threat.id};
   }
   deals.sort((a,b)=>b.rating-a.rating+(a.q.short-b.q.short)*(smart?4:3));
   const wish=deals[0],pool=[...v.supply],picks=[];
   for(const d of deals){
     for(let i=0;i<4;i++){
       let need=d.q.missing[i]-picks.filter(x=>x===i).length;
       while(need>0&&pool[i]>0&&picks.length<2){picks.push(i);pool[i]--;need--}
     }
     if(picks.length===2)break;
   }
   while(picks.length<2){const i=pool.indexOf(Math.max(...pool));picks.push(i);pool[i]--}
   return {rev,kind:'take',picks,target:wish.id};
 }
 return {NAMES,TIERS,GOALS,LEVELS,cards,sum,zero,price,discount,preview,score,rank,create,move,validate,view,decide:plan};
})();
if(typeof module!=='undefined')module.exports=Voyage;
