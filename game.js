/* 달빛 항로 3.0 · 비용, 할인, 판정과 AI. DOM이나 저장소에 접근하지 않는다. */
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

 const sizes=[96,60,36];
 const cards=Array.from({length:sum(sizes)},(_,id)=>{
   const tier=id<96?0:id<156?1:2;
   const k=id-[0,96,156][tier], bonus=k%4, variant=Math.floor(k/4);
   const colors=[1,2,3].map(i=>(bonus+i)%4);
   const a=colors[variant%3],b=colors[(variant+1)%3],c=colors[(variant+2)%3];
   const cost=[0,0,0,0],extra=variant%2;
   if(tier===0){cost[a]=1+Number(variant%4===3);cost[b]=1}
   if(tier===1){
     cost[a]=2;cost[b]=1+extra;cost[c]=1;
     if(variant>=6&&variant<12){cost[a]=3;cost[b]=1;cost[c]=extra}
     if(variant>=12){cost[a]=2+extra;cost[b]=2;cost[c]=0}
   }
   if(tier===2){
     cost[a]=2+extra;cost[b]=2+extra;cost[c]=2;
     if(!extra&&variant>0){cost[a]=3;cost[c]=1}
     if(variant===7){cost[a]=4;cost[b]=2;cost[c]=2}
   }
   const art=(id*7+1)%9;
   return {id,tier,art,bonus,cost,points:tier===0?Number(variant%4!==0):tier*2+extra,name:names[Math.floor(id/9)]+' '+sites[art]};
 });
 function shuffle(xs,rand){
   for(let i=xs.length-1;i>0;i--){
     const j=Math.floor(rand()*(i+1));
     [xs[i],xs[j]]=[xs[j],xs[i]];
   }
   return xs;
 }
 function refill(s,tier,slot,first=false){
   const deck=s.decks[tier];
   if(!deck.length){s.market[slot]=-1;return}
   const rest=s.market.filter((id,i)=>i!==slot&&id>=0).map(id=>cards[id]);
   const used=rest.filter(c=>c.tier===tier);
   let best=0,index=0;
   for(let i=0;i<deck.length;i++){
     const c=cards[deck[i]];
     const value=1+Number(!rest.some(x=>x.art===c.art))*4+
       Number(!used.some(x=>x.bonus===c.bonus))*2+Number(!used.some(x=>x.cost.join()===c.cost.join()))+
       Number(first&&sum(c.cost)===2&&c.points)*8;
     if(value>best){best=value;index=i}
     if(best===(first?16:8))break;
   }
   s.market[slot]=deck.splice(index,1)[0];
 }
const modes={
   8:{name:'첫 항해',level:'starter',count:1,extra:3},
   12:{name:'자유 항해',level:'normal',count:3,extra:2},
   20:{name:'전설 항해',level:'hard',count:4,extra:1}
 };
 // 앞 네 칸은 할인, 나머지 세 칸은 단계별 항구 수다.
 const missions=[
   ['바람섬',2,[1,2,0,0,0,0,0]],['별빛 만',2,[0,1,2,0,0,0,0]],
   ['꽃섬',2,[0,0,1,2,0,0,0]],['파도섬',2,[2,0,0,1,0,0,0]],
   ['무지개',2,[1,1,1,1,0,0,0]],['태양 왕국',3,[0,0,2,2,0,0,0]],
   ['하늘 무역단',2,[0,0,0,0,0,2,0]],['달빛 원정대',2,[0,0,0,0,3,0,1]],
   ['산호 정원',3,[2,0,2,0,0,0,0]],['구름 성',3,[0,2,0,2,0,0,0]]
 ].map(([name,value,need],id)=>({id,name:String(name),value:Number(value),need:/** @type {number[]} */(need)}));
 const points=(id,goal)=>goal===8?Math.max(1,cards[id].points):cards[id].points;
 function needs(id,goal){
   const c=cards[id];
   // 할인 전용 항구는 재료 하나로 시작할 수 있다.
   if(c.points||goal===8)return c.cost;
   const color=(c.bonus+1+Math.floor(id/4)%3)%4;
   return c.cost.map((_,i)=>Number(i===color));
 }
 function create(config,seed=Date.now()){
   let rng=seed>>>0;
   const rand=()=>{rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/4294967296};
   const mode=modes[config.goal];
   check(mode);
   const seats=config.names.map((name,i)=>({name,bot:config.mode==='ai'&&i>0,stock:zero(),hand:[],route:[],prizes:[],target:-1,lost:false}));
   // 둘이면 후공, 셋 또는 넷이면 뒤의 두 명이 같은 일반 자원 하나를 받고 출발한다.
   const aid=seed&3;
   seats.forEach((p,i)=>{if((i-config.first+seats.length)%seats.length>=Math.floor(seats.length/2))p.stock[aid]++;});
   const s={aid,schema:3,config:{limit:false,...copy(config)},round:1,turn:config.first,phase:'turn',rev:0,seats,last:-1,
     supply:Array(4).fill(seats.length+mode.extra),market:[],log:[],missions:[],
     decks:TIERS.map((_,t)=>shuffle(cards.filter(c=>c.tier===t).map(c=>c.id),rand))};
   for(let i=0;i<9;i++)refill(s,Math.floor(i/3),i,i<2);
   const colors=shuffle([0,1,2,3,4],rand);
   s.missions=config.goal===8?colors.slice(0,1):[colors[0],...shuffle([5,8,9,colors[1]],rand).slice(0,mode.count-2),rand()<.5?6:7];
   return validate(s);
 }
 function discount(p){
   const d=[0,0,0,0];
   for(const id of p.route)d[cards[id].bonus]++;
   return d;
 }
 function progress(p,mission){
   const values=[...discount(p),0,0,0];
   for(const id of p.route)values[4+cards[id].tier]++;
   const req=missions[mission].need;
   const got=values.map((v,i)=>Math.min(v,req[i]));
   return {got,need:req,total:sum(req),count:sum(got),left:sum(req)-sum(got)};
 }
 function owner(s,mid,p){
   return s.config.goal===8?(p.prizes.includes(mid)?p:null):s.seats.find(x=>x.prizes.includes(mid));
 }
 function score(p,goal){
   const ports=sum(p.route.map(id=>points(id,goal))),bonus=sum(p.prizes.map(id=>missions[id].value));
   return {ports,bonus,total:ports+bonus};
 }
 function price(p,id,goal=8){
   const d=discount(p),cost=needs(id,goal);
   const need=cost.map((n,i)=>Math.max(0,n-d[i]));
   const pay=need.map((n,i)=>Math.min(n,p.stock[i]));
   const missing=need.map((n,i)=>n-pay[i]);
   pay.push(Math.min(sum(missing),p.stock[4]));
   const short=sum(missing)-pay[4];
   return {need,pay,missing,short,ok:short===0,saved:sum(cost)-sum(need)};
 }
 function preview(p,id,s){
   const next={route:[...p.route,id]};
   const prizes=s.missions.filter(mid=>!owner(s,mid,p)&&progress(next,mid).left===0);
   const bonus=sum(prizes.map(mid=>missions[mid].value));
   const delta=points(id,s.config.goal)+bonus;
   return {delta,bonus,prizes,total:score(p,s.config.goal).total+delta};
 }
 function rank(s){
   const rows=s.seats.map((p,i)=>({name:p.name,i,...score(p,s.config.goal),count:p.route.length,won:false}));
   const compare=(a,b)=>b.total-a.total||(s.config.goal===8?0:a.count-b.count);
   rows.sort(compare);
   for(const row of rows)row.won=s.phase==='end'&&compare(row,rows[0])===0;
   return rows;
 }
 const moon=s=>s.seats.length+1-sum(s.seats.map(p=>p.stock[4]));
 const bonusMoon=(s,p)=>moon(s)>0&&(!s.config.limit||sum(p.stock)<10);
 const overflow=(s,p)=>s.config.limit?Math.max(0,sum(p.stock)+2-10):0;
 function giveBack(s,p,id=-1){
   const left=p.stock.slice(0,4),drops=[];
   const need=id<0?[0,0,0,0]:price(p,id,s.config.goal).need;
   while(drops.length<overflow(s,p)){
     const values=left.map((v,i)=>v?v-need[i]:-Infinity);
     const i=values.indexOf(Math.max(...values));left[i]--;drops.push(i);
   }
   return drops;
 }
 function mark(before,id){
   const s=copy(before),p=s.seats[s.turn];
   check(s.phase==='turn'&&!p.bot&&Number.isInteger(id)&&(id===-1||s.market.includes(id)||p.hand.includes(id)));
   p.target=id;p.lost=false;
   return s;
 }
 function supplyHelp(s){
   const floor=s.config.goal===8?2:1;
   const start=s.turn===s.config.first;
   // 빈 색은 한 라운드 동안 경쟁 대상이다. 수집할 재료가 사라지면 즉시 긴급 보급한다.
   const emergency=sum(s.supply)<2;
   if(start||emergency)s.supply=s.supply.map(n=>n<floor?n+1:n);
 }
 function move(before,act){
   check(before.phase==='turn'&&act.rev===before.rev,'이미 끝난 차례예요.');
   const s=copy(before),p=s.seats[s.turn],{kind,id}=act;
   let text='',reason='';
   p.lost=false;
   if(kind==='take'){
     check(Array.isArray(act.picks)&&act.picks.length===2,'자원 두 개를 골라 주세요.');
     const drops=act.drops??giveBack(s,p,p.target);
     check(Array.isArray(drops)&&drops.length===overflow(s,p));
     for(const i of drops){
       check(Number.isInteger(i)&&i>=0&&i<4&&p.stock[i]>0);
       p.stock[i]--;
     }
     for(const i of act.picks){
       check(Number.isInteger(i)&&i>=0&&i<4&&s.supply[i]>0,'창고에 남은 자원을 선택해 주세요.');
       s.supply[i]--;p.stock[i]++;
     }
     for(const i of drops)s.supply[i]++;
     text=act.picks.map(i=>NAMES[i]).join(' + ')+' 수집'+(drops.length?' · '+drops.map(i=>NAMES[i]).join('·')+' 반납':'');
     if(p.bot)reason=p.hand.includes(act.target)?'예약한 항구에 쓸 자원을 모았어요.':'다음 항구를 살 준비를 해요.';
   }else{
     const slot=s.market.indexOf(id),own=p.hand.indexOf(id);
     check(Number.isInteger(id)&&id>=0&&(slot>=0||own>=0),'지금 선택할 수 없는 항구예요.');
     if(kind==='hold'){
       check(slot>=0&&p.hand.length<2,'예약은 두 곳까지 가능해요.');
       const gift=bonusMoon(s,p);
       p.hand.push(id);if(gift)p.stock[4]++;
       text='항구 예약 · '+(gift?'달빛 +1':'달빛 없음');
       if(p.bot)reason='원하는 항구를 먼저 확보했어요.';
     }else{
       check(kind==='buy');
       const q=price(p,id,s.config.goal),t=preview(p,id,s),c=cards[id];
       check(q.ok,'자원이 더 필요해요.');
       p.stock=p.stock.map((n,i)=>n-q.pay[i]);
       s.supply=s.supply.map((n,i)=>n+q.pay[i]);
       p.route.push(id);p.prizes.push(...t.prizes);
       if(own>=0)p.hand.splice(own,1);
       text=c.name+' 구매 · '+NAMES[c.bonus]+' 할인 +1 · '+(t.bonus?t.prizes.map(mid=>missions[mid].name).join('·')+' 달성 · ':'')+'+'+t.delta+'점';
       if(p.bot)reason=t.bonus?'의뢰를 완성해 추가 점수를 받았어요.':c.tier===2?'모아 둔 자원으로 큰 점수를 얻었어요.':'이제 '+NAMES[c.bonus]+' 비용을 하나 더 아껴요.';
     }
     for(const seat of s.seats){
       if(seat.target===id&&!(seat===p&&kind==='hold')){seat.lost=seat!==p;seat.target=-1}
     }
     if(slot>=0)refill(s,cards[id].tier,slot);
   }
   s.log.unshift({round:s.round,who:s.turn,text,reason});s.log.length=Math.min(20,s.log.length);s.rev++;
   if(s.last<0&&score(p,s.config.goal).total>=s.config.goal)s.last=s.turn;
   const next=(s.turn+1)%s.seats.length;
   if(next===s.config.first&&s.last>=0){s.phase='end';return s}
   s.turn=next;
   if(next===s.config.first)s.round++;
   supplyHelp(s);
   return s;
 }
function validate(s){
   const integer=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
   const list=(a,min,max=min)=>Array.isArray(a)&&integer(a.length,min,max);
   const keys=(o,names)=>o&&Object.keys(o).sort().join(' ')===names;
   check(keys(s,'aid config decks last log market missions phase rev round schema seats supply turn')&&s.schema===3);
   check(list(s.seats,2,4)&&keys(s.config,'first goal level limit mode names'));
   const n=s.seats.length,{first,mode,level,names,goal,limit}=s.config,end=s.phase==='end';
   check((end||s.phase==='turn')&&integer(s.rev,Number(end),1000000)&&integer(first,0,n-1));
   check(GOALS.includes(goal)&&LEVELS.includes(level)&&['ai','local'].includes(mode)&&list(names,n));
   check(typeof limit==='boolean'&&(!limit||goal===20));
   const pos=s.rev-Number(end);
   check(s.turn===(first+pos)%n&&s.round===1+Math.floor(pos/n));
   check(list(s.missions,modes[goal].count)&&s.missions.every(i=>integer(i,0,goal===8?4:missions.length-1)));
   check(new Set(s.missions).size===s.missions.length);
   const base=n+modes[goal].extra;
   check(integer(s.aid,0,3));
   check(list(s.supply,4)&&s.supply.every(x=>integer(x,0,base+s.rev))&&(end||sum(s.supply)>=2));
   if(!s.rev)check(s.supply.every(x=>x===base));
   check(list(s.market,9)&&list(s.decks,3)&&list(s.log,Math.min(20,s.rev)));
   const valid=id=>integer(id,0,cards.length-1);
   const ids=s.market.filter(id=>id!==-1);
   check(s.market.every((id,i)=>id===-1?s.decks[Math.floor(i/3)].length===0:valid(id)&&cards[id].tier===Math.floor(i/3)));
   s.decks.forEach((deck,i)=>{
     check(list(deck,0,sizes[i]-3)&&deck.every(id=>valid(id)&&cards[id].tier===i));ids.push(...deck);
   });
   const offset=i=>(i-first+n)%n;
   s.seats.forEach((p,i)=>{
     check(keys(p,'bot hand lost name prizes route stock target')&&typeof p.name==='string'&&p.name.trim()&&p.name.length<=13);
     check(p.name===names[i]&&p.bot===(mode==='ai'&&i>0));
     const actions=Math.floor(s.rev/n)+Number(offset(i)<s.rev%n);
     check(list(p.hand,0,2)&&list(p.route,0,goal+24)&&p.hand.length+p.route.length<=actions);
     const gift=Number(offset(i)>=Math.floor(n/2));
     check(list(p.stock,5)&&p.stock.every((x,k)=>integer(x,0,actions*2+Number(k===s.aid)*gift))&&p.stock[4]<=p.route.length+p.hand.length);
     if(!actions)check(p.stock[s.aid]===gift);
     check(sum(p.stock)<=2*(actions-p.route.length)-p.hand.length+gift&&(!limit||sum(p.stock)<=10));
     check([...p.route,...p.hand].every(valid));ids.push(...p.route,...p.hand);
     check(typeof p.lost==='boolean'&&(p.target===-1||(!p.bot&&!p.lost&&(p.hand.includes(p.target)||s.market.includes(p.target)))));
     check(list(p.prizes,0,s.missions.length)&&new Set(p.prizes).size===p.prizes.length);
     check(p.prizes.every(mid=>s.missions.includes(mid)&&!progress(p,mid).left));
   });
   check(ids.length===cards.length&&new Set(ids).size===cards.length&&moon(s)>=0);
   s.supply.forEach((v,i)=>{
     const start=base+(s.aid===i?Math.ceil(n/2):0);
     check(integer(v+sum(s.seats.map(p=>p.stock[i])),start,start+s.rev));
   });
   for(const mid of s.missions){
     const winners=s.seats.filter(p=>p.prizes.includes(mid));
     const eligible=s.seats.filter(p=>!progress(p,mid).left);
     check(winners.length===(goal===8?eligible.length:Math.min(1,eligible.length)));
   }
   const reached=s.seats.map((p,i)=>score(p,goal).total>=goal?i:-1).filter(i=>i>=0).sort((a,b)=>offset(a)-offset(b));
   check(s.last===(reached[0]??-1));
   check(end===(s.last>=0&&s.rev%n===0));
   for(const i of reached){
     check(end||offset(i)<s.rev%n);
     const p=s.seats[i],route=p.route.slice(0,-1);
     check(score({route,prizes:p.prizes.filter(mid=>!progress({route},mid).left)},goal).total<goal);
   }
   s.log.forEach((row,i)=>{
     const action=s.rev-1-i;
     check(keys(row,'reason round text who')&&row.who===(first+action)%n&&row.round===1+Math.floor(action/n));
     check(typeof row.text==='string'&&row.text.length>0&&row.text.length<=120&&typeof row.reason==='string'&&row.reason.length<=90);
   });
   return s;
 }
 // 상대의 예약 내용과 목표는 AI에 전달하지 않는다.
 function view(s){
   const seats=s.seats.map(p=>({route:[...p.route],stock:[...p.stock],prizes:[...p.prizes]}));
   return {rev:s.rev,level:s.config.level,config:copy(s.config),last:s.last,missions:[...s.missions],market:s.market.filter(id=>id>=0),
     supply:[...s.supply],me:copy(s.seats[s.turn]),seats,others:seats.filter((_,i)=>i!==s.turn)};
 }
 function gather(v,id){
   const p=v.me,pool=[...v.supply],picks=[];
   const cost=price(p,id,v.config.goal),wanted=cost.missing;
   const demand=[0,0,0,0];
   for(const available of v.market){
     const q=price(p,available,v.config.goal);
     q.missing.forEach((n,i)=>{demand[i]+=n/(1+q.short)});
   }
   for(let k=0;k<2;k++){
     const values=pool.map((n,i)=>n?100*Math.max(0,wanted[i]-picks.filter(x=>x===i).length)+demand[i]/(1+p.stock[i]+picks.filter(x=>x===i).length)+.01*n:-Infinity);
     const best=values.indexOf(Math.max(...values));picks.push(best);pool[best]--;
   }
   return {rev:v.rev,kind:'take',picks,target:id,drops:giveBack(v,p,id)};
 }
 function plan(v,random=Math.random){
   const {me:p,rev,market,others,level,config:{goal}}=v;
   const hard=level==='hard',smart=hard||level==='normal',starter=level==='starter';
   const available=[...p.hand,...market];
   const open=v.missions.filter(mid=>!owner(v,mid,p)),d=discount(p);
   const deals=available.map(id=>{
     const c=cards[id],q=price(p,id,goal),t=preview(p,id,v);
     const held=p.hand.includes(id);
     const demand=available.filter(x=>needs(x,goal)[c.bonus]>d[c.bonus]).length;
     const progressValue=open.reduce((n,mid)=>{
       const left=progress(p,mid).left;
       return n+(progress({route:[...p.route,id]},mid).left<left?1/left:0);
     },0);
     const risk=hard&&!held?Math.max(0,...others.map(o=>{
       if(!price(o,id,goal).ok)return 0;
       const r=preview(o,id,v);return r.total>=goal?15:r.delta>=3?3:0;
     })):0;
     const rating=starter?-c.tier*6-sum(q.need)+random()*2:!smart?t.delta+progressValue+random()*2:
       t.delta*2.2+demand*(hard?.34:.24)+progressValue*1.5-sum(q.pay)*.34+risk+(t.total>=goal?60:0)+(held?.6:0);
     return {id,c,q,rating,risk,t,held};
   });
   const ready=deals.filter(x=>x.q.ok).sort((a,b)=>v.last>=0&&!starter?b.t.delta-a.t.delta:b.rating-a.rating);
   const best=ready[0];
   const buy=()=>({rev,kind:'buy',id:best.id});
   if(v.last>=0||best&&best.t.total>=goal)return best?buy():gather(v,deals[0].id);
   if(smart&&p.hand.length<2){
     // 남은 자원 하나를 달빛으로 대신할 수 있거나 상대의 승리가 임박한 경우를 고려한다.
     const option=deals.filter(x=>!x.held&&!x.q.ok&&(x.risk>=15||
       (bonusMoon(v,p)&&x.c.tier>0&&x.q.short===1&&(x.t.delta>=3||x.risk>0))))
       .sort((a,b)=>b.rating-a.rating)[0];
     if(option&&(!best||option.risk>=15||option.t.delta>best.t.delta+1))return {rev,kind:'hold',id:option.id};
   }
   const saveFirst=starter&&best&&sum(p.stock)<3&&random()<.64;
   deals.sort((a,b)=>b.rating-a.rating+(a.q.short-b.q.short)*(smart?3:3.5));
   const wish=deals[0];
   if(best&&!saveFirst&&(!smart||best.t.delta>0||wish.q.ok||wish.q.short>2))return buy();
   return gather(v,wish.id);
 }
 return {NAMES,TIERS,GOALS,LEVELS,modes,missions,points,needs,progress,owner,moon,bonusMoon,overflow,giveBack,mark,gather,cards,sum,zero,price,discount,preview,score,rank,create,move,validate,view,decide:plan};
})();
if(typeof module!=='undefined')module.exports=Voyage;
