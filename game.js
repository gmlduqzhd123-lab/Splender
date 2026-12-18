/* 달빛 항로 | deterministic game rules, no rendering or browser storage */
const Voyage = (() => {
  'use strict';
  const ROUNDS = 14, LIMIT = 7, NAMES = ['파도', '바람', '햇살', '불꽃', '달빛'];
  const sum = xs => xs.reduce((a,b)=>a+b,0);
  const zero = () => [0,0,0,0,0];
  const copy = x => JSON.parse(JSON.stringify(x));
  const check = (ok, reason='지금은 이 행동을 할 수 없어요.') => { if (!ok) throw Error(reason); };
  const seeds = ['하늘','여울','노을','구름','별빛','은하','새벽','비밀','푸른'];
  const sites = ['천문대','등대','정원','왕궁','비행장','풍차','수정굴','꽃섬','아치교'];
  // Twelve directed pairs of ports, each with five price patterns.
  const cards=Array.from({length:60},(_,id)=>{
    const a=Math.floor(id/15), b=(a+1+Math.floor(id/5)%3)%4, k=id%5;
    const [x,y]=[0,1,2,3].filter(n=>n!==a&&n!==b);
    const cost=[0,0,0,0], art=(id*7+1)%9;
    for (const c of [[a,x],[a,a,y],[a,b,x,y],[a,a,a,b,x],[a,a,x,x,y,y]][k]) cost[c]++;
    return {id,a,b,cost,art,points:[1,2,2,3,4][k],name:seeds[Math.floor(id/9)]+' '+sites[art]};
  });
  // Every random draw is committed with the state. Inspecting a card never draws.
  function shuffle(s,xs){
    for(let i=xs.length-1;i>0;i--){
      s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0;
      const j=Math.floor(s.rng/4294967296*(i+1));
      [xs[j],xs[i]]=[xs[i],xs[j]];
    }
    return xs;
  }
  function fill(s){
    while(s.wind.length<7){
      if(!s.bag.length) s.bag=shuffle(s,Array.from({length:16},(_,i)=>i%4));
      s.wind.push(s.bag.pop());
    }
  }
  function create(config, seed=Date.now()){
    check(config.names.length>=2&&config.names.length<=4);
    const seats=config.names.map((name,i)=>({name,bot:config.mode==='ai'&&i>0,stock:[0,0,0,0,1],hand:[],route:[]}));
    const s={schema:1,config:copy(config),rng:seed>>>0,round:1,turn:config.first,phase:'turn',rev:0,
      seats,wind:[],bag:[],log:[],market:[],deck:[]};
    const ids=shuffle(s,cards.map(c=>c.id));
    for(const k of [0,1,-1,-1,-1,-1]){
      const i=ids.findIndex(id=>(k===-1||id%5===k)&&s.market.every(m=>cards[m].art!==cards[id].art));
      s.market.push(ids.splice(i,1)[0]);
    }
    shuffle(s,s.market);
    s.deck=ids;
    fill(s);
    return s;
  }
  function discount(p){
    const d=[0,0,0,0];
    for(const id of p.route)d[cards[id].b]++;
    return d;
  }
  function price(p,id){
    const d=discount(p), need=cards[id].cost.map((v,i)=>Math.max(0,v-d[i]));
    const pay=need.map((v,i)=>Math.min(p.stock[i],v));
    pay.push(sum(need)-sum(pay));
    const short=Math.max(0,pay[4]-p.stock[4]);
    return {need,pay,short,ok:short===0};
  }
  function score(route){
    let ports=0,links=0;
    route.forEach((id,i)=>{
      ports+=cards[id].points;
      if(i&&cards[route[i-1]].b===cards[id].a)links++;
    });
    const home=route.length>=3&&cards[route[0]].a===cards[route[route.length-1]].b?3:0;
    return {ports,links,home,total:ports+links*2+home};
  }
  function preview(p,id,side){
    const route=side==='L'?[id,...p.route]:[...p.route,id], old=score(p.route), next=score(route);
    return {route,linked:next.links>old.links,delta:next.total-old.total,home:next.home-old.home};
  }
  function rank(s){
    const r=s.seats.map((p,i)=>({name:p.name,i,...score(p.route)}))
      .sort((a,b)=>b.total-a.total||b.links-a.links);
    for (const p of r)p.won=p.total===r[0].total&&p.links===r[0].links;
    return r;
  }
  function record(s,text) {
    s.log.unshift({round:s.round,who:s.turn,text});
    s.log.length=Math.min(s.log.length,20);
  }
  function next(s){
    if(sum(s.seats[s.turn].stock)>LIMIT){s.phase='return';return;}
    const t=(s.turn+1)%s.seats.length;
    if(t===s.config.first){
      if(s.round===ROUNDS){s.phase='end';return;}
      s.round++;
    }
    s.turn=t;s.phase='turn';
  }
  function move(before,act){
    check(before.phase!=='end' && before.rev===act.rev,'이미 처리한 차례예요.');
    const s=copy(before), p=s.seats[s.turn], {kind,id,index,side}=act;
    const payValid=xs=>Array.isArray(xs)&&xs.length===5&&xs.every((v,i)=>Number.isInteger(v)&&v>=0&&v<=p.stock[i]);
    const takePort=()=>{
      const j=s.market.indexOf(id);
      check(j!==-1);
      if(s.deck.length)s.market[j]=s.deck.pop();
      else s.market.splice(j,1);
    };
    if(s.phase==='return'){
      check(kind==='drop'&&payValid(act.amount)&&sum(act.amount)===sum(p.stock)-LIMIT);
      p.stock=p.stock.map((v,i)=>v-act.amount[i]);
      s.log[0].text+=' · '+sum(act.amount)+'개 반환';
    }else if(kind==='sail'){
      check(Number.isInteger(index)&&index>=0&&index<6);
      const sm=s.wind.splice(index,2);
      sm.forEach(c=>p.stock[c]++);fill(s);
      record(s,sm.map(c=>NAMES[c]).join(' + ')+' 수집');
    }else if(kind==='hold'){
      check(p.hand.length<2,'예약은 두 곳까지 가능해요.');
      check(Number.isInteger(index)&&index>=0&&index<7);
      if(id===-1){ check(s.deck.length>0);p.hand.push(s.deck.pop()); }
      else {takePort();p.hand.push(id);}
      const color=s.wind.splice(index,1)[0];p.stock[color]++;fill(s);
      record(s,(id===-1?'미지의 항구':'공개 항구')+' 예약 · '+NAMES[color]+' 수집');
    }else if(kind==='build'){
      check(Number.isInteger(id)&&(s.market.includes(id)||p.hand.includes(id)));
      check(side==='L'||side==='R');
      const {need}=price(p,id), pay=act.pay;
      check(payValid(pay)&&sum(need)===sum(pay)&&need.every((x,i)=>pay[i]<=x),'지불할 자원을 다시 확인하세요.');
      const t=preview(p,id,side);
      if(p.hand.includes(id))p.hand.splice(p.hand.indexOf(id),1);else takePort();
      p.route=t.route;p.stock=p.stock.map((v,i)=>v-pay[i]);
      if(t.linked)p.stock[4]++;
      record(s,cards[id].name+' 개항'+(t.linked?' · 연결 성공':'')+' ('+(t.delta>=0?'+':'')+t.delta+'점)');
    }else check(false);
    next(s);s.rev++;
    return s;
  }
  function validate(s){
    const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
    const list=(a,min,max)=>Array.isArray(a)&&integer(a.length,min,max);
    check(s&&s.schema===1&&['end','return','turn'].includes(s.phase));
    check(list(s.seats,2,4));
    const count=s.seats.length, {first,mode,level,names}=s.config;
    check(integer(first,0,count-1)&&integer(s.turn,0,count-1));
    check(['ai','local'].includes(mode)&&['normal','easy'].includes(level)&&list(names,count,count));
    check(integer(s.rng,0,4294967295)&&integer(s.round,1,ROUNDS));
    const played=(s.round-1)*count+(s.turn-first+count)%count+(s.phase==='turn'?0:1);
    if(s.phase==='end')check(played===count*ROUNDS);
    check(integer(s.rev,played,played*2)&&list(s.log,Math.min(20,played),Math.min(20,played)));
    s.log.forEach((entry,i)=>{
      const pos=played-1-i;
      check(entry.round===Math.floor(pos/count)+1&&entry.who===(first+pos)%count);
      check(typeof entry.text==='string'&&entry.text.length>0&&entry.text.length<=120);
    });
    check(list(s.market,4,6)&&list(s.deck,0,54)&&(!s.deck.length||s.market.length===6));
    const ids=[...s.market,...s.deck];
    check(list(s.wind,7,7)&&list(s.bag,0,15)&&[...s.wind,...s.bag].every(v=>integer(v,0,3)));
    s.seats.forEach((p,i)=>{
      const actions=Math.floor(played/count)+Number((i-first+count)%count<played%count);
      check(list(p.hand,0,2)&&list(p.route,0,ROUNDS)&&p.hand.length+p.route.length<=actions);
      ids.push(...p.hand,...p.route);
      check(list(p.stock,5,5)&&p.stock.every(v=>integer(v,0,LIMIT+2))&&sum(p.stock)<=LIMIT+2);
      if(played===0)check(p.stock[4]===1);
      check((sum(p.stock)>LIMIT)===(s.turn===i&&s.phase==='return'));
      check(p.bot===(mode==='ai'&&i>0)&&p.name===names[i]);
      check(typeof p.name==='string'&&p.name.trim().length>0&&p.name.length<=13);
    });
    check(ids.length===60&&new Set(ids).size===60&&ids.every(v=>Number.isInteger(v)&&cards[v]));
    return s;
  }
  // The bot receives its own hand, visible cards, and other players' public routes only.
  function view(s){
    return {rev:s.rev,round:s.round,phase:s.phase,wind:[...s.wind],market:[...s.market],
      me:copy(s.seats[s.turn]),others:s.seats.filter((_,i)=>i!==s.turn).map(p=>({route:[...p.route],stock:[...p.stock]})),
      level:s.config.level};
  }
  function decide(v,random=Math.random){
    const {me:p,rev,wind,market,others}=v;
    const open=[...market,...p.hand], hard=v.level!=='easy', end=v.round===ROUNDS;
    const needWeights=[0,0,0,0,9];
    const options=[];
    function offer(value,action){
      options.push({value:value+random()*(hard?0.16:3.5),action:{rev,...action}});
    }
    const plans=open.map(id=>{
      const q=price(p,id),c=cards[id];
      const sides=(p.route.length?['L','R']:['R']).map(side=>({side,...preview(p,id,side)}));
      const best=Math.max(...sides.map(t=>t.delta+(t.linked?1:0)));
      const goal=(best+1)/(q.short+1);
      q.need.forEach((n,i)=>{if(n>p.stock[i])needWeights[i]+=goal;});
      return {q,c,id,sides,best};
    });
    if(v.phase==='return'){
      const amount=zero();
      for(let k=0;k<sum(p.stock)-LIMIT;k++){
        const choices=amount.map((_,i)=>i).filter(i=>p.stock[i]>amount[i]);
        choices.sort((a,b)=>needWeights[a]-needWeights[b]-(p.stock[a]-amount[a]-p.stock[b]+amount[b])*0.3);
        amount[choices[0]]++;
      }
      return {rev,kind:'drop',amount};
    }
    for(const plan of plans){
      const {q,c,id,sides,best}=plan;
      if(q.ok){
        for(const t of sides){
          const demand=plans.filter(x=>x.id!==id&&x.q.need[c.b]>0).length;
          const val=end&&hard?t.delta*10+(t.linked?2:0):
            4.6+t.delta*1.48+(t.linked?1.85:0)+demand*0.28-sum(q.pay)*0.23;
          offer(val,{kind:'build',id,side:t.side,pay:q.pay});
        }
      }else if(!end&&market.includes(id)&&p.hand.length<2&&q.short<=2){
        const threat=hard&&others.some(other=>price(other,id).ok);
        for(const [index,color] of wind.entries())if(q.need[color]>p.stock[color]){
          offer(0.5+best/(q.short+0.35)+(threat?1.4:0),{kind:'hold',id,index});
        }
      }
    }
    for(let i=0;i<6;i++){
      const tmp={route:p.route,stock:p.stock.slice()};
      tmp.stock[wind[i]]++;tmp.stock[wind[i+1]]++;
      const scores=plans.map(({id,q,best})=>{
        const missing=price(tmp,id).short;
        return (q.short-missing)*0.6+(q.short>0?(best+1.2)/(1+missing)*0.86:0);
      }).sort((a,b)=>b-a);
      const value=end?0:(scores[0]||0)+(scores[1]||0)*0.25-Math.max(0,sum(tmp.stock)-LIMIT)*1.3;
      offer(value,{kind:'sail',index:i});
    }
    return options.sort((a,b)=>b.value-a.value)[0].action;
  }
  return {cards,ROUNDS,LIMIT,NAMES,sum,zero,create,price,preview,score,rank,move,validate,discount,view,decide};
})();
if(typeof module!=='undefined')module.exports=Voyage;
