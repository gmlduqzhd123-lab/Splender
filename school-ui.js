// 교실의 화면 구성. 설정과 결과에 사용하는 문구는 여기서 함께 관리한다.
'use strict';
function SchoolUI({btn,ico,orb,art,esc,gems,glory,skyline}){
 const g=Voyage,L=Lesson;
 const titles={rounds:'라운드',minutes:'분',points:'점',teacher:'선생님이 종료'};
 const labels=['건축가','보석 관리자','전략가','기록관'];
 const duties=['지을 건물과 이유를 말해요.','모자란 보석을 세어 봐요.','다음 차례의 계획을 제안해요.','아낀 보석과 별을 확인해요.'];
 const plans=['할인 쌓기','큰 점수 노리기','방문객 초대','상대 살피기','여러 색 모으기'];
 const prompts=['어떤 보석을 모으면 두 건물 중 하나를 고를 수 있을까요?','할인을 먼저 얻으면 다음에 무엇을 지을 수 있을까요?','친구가 고른 건물 말고 다른 좋은 선택을 찾아봐요.'];
 const goal=p=>(p.end==='points'&&p.mode===3?'팀 ':'')+(p.limit||'')+titles[p.end];
 const name=p=>L.grades[p.grade]+' · '+L.modes[p.mode]+' · '+p.count+'인 · '+goal(p);
 const short=(s,l)=>L.last(s,l)?'마지막 라운드':s.round+(l.prefs.end==='rounds'?'/'+l.prefs.limit:'')+'라운드';
 function clock(l){
   if(!l.deadline)return goal(l.prefs);
   const t=Math.max(0,Math.ceil((l.deadline-(l.paused||Date.now()))/1000));
   return Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
 }
 function setup(p,recover,expanded,notice){
   function group(k,title,rows){
     return `<fieldset><legend>${title}</legend><div class="scPicks">${rows.map(([v,t])=>btn('scSet:'+k+':'+v,t,'pick'+(p[k]===v?' chosen':''),'aria-pressed="'+(p[k]===v)+'"')).join('')}</div></fieldset>`;
   }
   const opt=(v,i)=>[i,v];
   return `<div class="scForm">
    ${notice?'<p role="alert">'+esc(notice)+'</p>':''}
    ${group('grade','① 학년 추천',L.grades.map((v,i)=>[i,(i*2+1)+'–'+(i*2+2)+'학년<small>'+v+'</small>']))}
    <p>${['네 색 보석을 두 개씩 모아 건물을 지어요.','다섯 색 보석으로 할인과 방문객을 노려요. 찜은 두 장까지!','할인과 방문객을 조합해요. 숨은 카드도 찜할 수 있어요.'][p.grade]}</p>
    ${group('mode','② 활동 방식',L.modes.map(opt))}
    ${p.mode===2||p.mode===3?group('count','한 기기에서 함께할 인원',(p.mode===2?[3,4]:[2,3,4]).map(n=>[n,n+'명'])):''}
    ${p.mode===3?'<p>각자 왕국을 만들고 별을 합쳐요. 모두 한 채 이상 지어야 해요. 두 라운드마다 역할을 바꿔요.</p>':p.mode===4?'<p>카드를 크게 보고 직전 행동을 되돌려 두 선택을 비교해요.</p>':''}
    ${group('end','③ 언제 마칠까요?',[['rounds','횟수'],['minutes','시간'],['points','점수'],['teacher','직접 종료']])}
    ${p.end!=='teacher'?group('limit',p.end==='points'&&p.mode===3?'팀 목표와 함께 달성할 별':'종료 기준',L.ranges[p.end].map(n=>[n,n+titles[p.end]])):''}
    <p>${p.end==='minutes'?'시간이 지나도 ':''}마지막 라운드는 모두 한 번씩 하고 끝내요. 각 기기에서 따로 진행해요.</p>
    <details ${expanded?'open':''}><summary>세부 설정 · 안내, 활동, 소리, 복구</summary>
    ${p.mode===0?group('level','AI 난이도',g.LEVELS.map((v,i)=>[v,['입문','쉬움','보통','어려움'][i]])):''}
    ${group('hints','힌트',['끄기','누를 때','첫 안내'].map(opt))}
    ${group('same','공유한 시작판',['기기마다 다르게','모두 같게'].map(opt))}
    ${[['math','수학 미션'],['reflect','돌아보기'],['quiet','교실 소리 · 음악 끄고 효과음 작게']].map(([k,t])=>group(k,t,['끄기','켜기'].map(opt))).join('')}
    ${btn('scRecover','이 탭에서 2시간 이내 이어하기 · '+(recover?'켬':'끔'),'soft full','aria-pressed="'+recover+'"')}
    <p>수업 중 확정한 행동만 임시 저장해요. 돌아보기 글과 복구 설정은 공유하지 않아요. 공용 기기는 끄세요.</p>
    ${btn('scReset','추천 설정으로 초기화','quiet full')}</details>
    <details><summary>수업 코드로 참여하기</summary>
    <label for="schoolCode">선생님이 보여 준 수업 코드</label>
    <input id="schoolCode" maxlength="32" autocomplete="off" spellcheck="false" autocapitalize="none">
    <p role="status" id="codeError"></p>${btn('scCode','코드 확인','secondary full')}</details>
    <details><summary>선생님용 40분 수업 예시</summary><p>5분 · 보석과 가격을 함께 읽어요.<br>5분 · 전자칠판 시범에서 두 선택을 비교해요.<br>20분 · 짝 대결 또는 협동 도전을 해요.<br>10분 · 가장 잘한 한 수와 이유를 나눠요.</p>
    <p>시간이 부족하면 멈춤 → 이번 라운드로 마치기를 누르세요. 공용 기기를 넘기기 전에는 수업 기록을 지워 주세요.</p></details>
    <div class="scStart"><strong>${name(p)}</strong><div>${btn('scShare',ico('users',17)+'수업 QR','secondary')+btn('scGo',ico('play',17)+'바로 시작','primary')}</div></div>
   </div>`;
 }
 function tasks(s,l){
   return L.team(s,l.prefs).tasks.map(([label,v,n])=>`<span class="scTag ${v>=n?'met':''}">${v>=n?'✓ ':''}${label} ${v}/${n}</span>`).join(' ');
 }
 function role(s,i){return (i+Math.floor((s.round-1)/2))%4;}
 function bar(s,l,mask=false){
   const p=l.prefs;
   return `<section class="scBar" aria-label="수업 진행"><div>
   ${btn('scPause',ico('time',16)+'<span id="clock">'+clock(l)+'</span> · 멈춤','scTool','title="수업 일시 정지와 종료"')}
   ${btn('scWait',p.mode===3?labels[role(s,s.turn)]:'생각 나누기','scTool')}
   ${p.mode===4?btn('scZoom','확대','scTool')+btn('scUndo','되돌리기','scTool',s.rev?'':'disabled'):''}
   ${!mask&&p.math&&l.questions.length<3&&!s.seats[s.turn].bot?btn('scMath','수학 미션 '+(l.questions.length+1)+'/3','scTool maths'):''}
   </div>${p.mode===3?'<div>'+tasks(s,l)+'</div>':''}</section>`;
 }
 function wait(s,l){
   return `<p>${prompts[(s.round-1)%3]}</p>${l.prefs.mode===3?tasks(s,l)+s.seats.map((v,i)=>`<p><b>${esc(v.name)} · ${labels[role(s,i)]}</b> ${duties[role(s,i)]}</p>`).join('')+'<p>두 라운드마다 역할을 바꿔요.</p>':''}
   <h3>공개 건물 살펴보기</h3><div class="scGrid">${s.market.filter(id=>id>=0).map(id=>`<div>${art(id,'mini')}<b>${g.cards[id].name} · ★${g.points(id,s.config.goal)}</b>${gems(g.needs(id,s.config.goal))}</div>`).join('')}</div><p>할인 전 가격이에요. 지금 보이는 건물 중 다음에 노릴 한 장을 말해 봐요.</p>`;
 }
 function visual(id,q,goal){
   let wild=q.pay[5];
   const rows=g.needs(id,goal).map((count,i)=>{
     if(!count)return '';
     let tokens='';
     for(let j=0;j<count;j++){
       const kind=j>=q.need[i]?'할인':j<q.pay[i]?'보유':wild>0?'대신':'부족';
       if(kind==='대신')wild--;
       tokens+=`<span data-cost="${kind}">${orb(kind==='대신'?5:i,23)}<small>${kind}</small></span>`;
     }
     return `<div><b>${g.NAMES[i]} ${count}</b>${tokens}</div>`;
   }).join('');
   return `<div class="scBill">${rows}</div>`;
 }
 function lesson(step,pick=-1){
   const forest=orb(1,29),sun=orb(2,29),water=orb(0,29);
   /** @type {[string,string,string[],number,string][]} */
   const rows=[
     ['보석 찾기','물결이 그려진 물 보석을 눌러요.',[forest,water,sun],1,'물은 파란 물결, 숲은 잎사귀, 빛은 햇살 모양이에요.'],
     ['두 개 모으기',art(0,'mini')+'하늘 등대의 가격은 '+forest+sun+'예요. 첫 모험에서 어떤 보석을 가져올까요?',[forest+sun,water+sun,water+water],0,'숲 하나와 빛 하나를 가져오면 이번 차례가 끝나요.'],
     ['건물 짓기',art(0,'mini')+'다시 내 차례예요. '+forest+sun+'을 내고 하늘 등대를 만들려면?',['모으기','건물 짓기'],1,'보석은 창고로 돌아가요. 등대의 물 할인은 계속 남아요.'],
     ['할인 계산','물 보석 '+water+water+water+' 세 개가 드는 건물이에요. 물 할인 하나가 있으면 몇 개를 낼까요?',['1개','2개','3개'],1,'3개에서 하나를 아껴 2개만 내요. 다음 건물에도 적용돼요.'],
     ['찜하기','성장 왕국부터 만나요. 사고 싶은 건물이 있는데 보석이 모자라요. 다른 사람이 먼저 못 짓게 하려면?',['보석 모으기','내 건물로 찜하기'],1,'찜할 때 한 차례를 써요. 나중에 나만 지을 수 있어요. 여유가 있으면 무지개 보석도 받아요.'],
     ['방문객 초대','숲의 정령은 물 할인 2개와 숲 할인 3개가 필요해요. 지금 물 2개, 숲 2개라면 무엇이 더 필요할까요?',[forest+' 숲 할인',water+' 물 할인'],0,'숲 할인 건물 한 채를 더 지으면 정령이 찾아와 별 3개를 줘요.'],
     ['내 전략 고르기','두 건물 모두 지을 수 있어요. 무엇을 고르고 싶은지 짝에게 이유도 말해 봐요.',['높은 점수','자주 쓰는 할인'],-1,pick===0?'끝날 때가 가까우면 지금 얻는 별이 소중해요.':'차례가 많이 남았다면 자주 쓰는 할인으로 보석을 아낄 수 있어요.']
   ];
   const [title,q,answers,correct,why]=rows[step],ok=pick>=0&&(correct<0||pick===correct);
   return `<div class="scStudy"><strong>${step+1} / 7 · ${title}</strong><p>${q}</p>
   <div class="scPicks">${answers.map((a,i)=>btn('scAnswer:'+i,a,'pick'+(pick===i?' chosen':''),ok?'disabled':'')).join('')}</div>
   <p role="status">${ok?why:pick<0?'틀려도 다시 고를 수 있어요.':'다시 생각해 봐요. '+why}</p>
   ${ok?btn('scNext',step===6?'다 배웠어요':'다음 단계','primary full','autofocus'):''}
   ${step?btn('scPrev','이전 단계','quiet'):''}</div>`;
 }
 function math(s,l,answer=-1){
   const goal=s.config.goal,p=s.seats[s.turn],k=l.questions.length;
   const ids=s.market.filter(id=>id>=0).sort((a,b)=>g.price(p,b,goal).saved-g.price(p,a,goal).saved);
   const id=ids[0],cost=g.needs(id,goal),q=g.price(p,id,goal);
   if(k===2&&goal!==8){
     const options=ids.map(card=>({card,cost:g.sum(g.price(p,card,goal).need),stars:g.points(card,goal)}))
       .filter(v=>v.cost>0&&v.stars>0);
     const first=options[0],other=options.find(v=>v.cost*first.stars!==first.cost*v.stars);
     if(other){
       const good=first.stars*other.cost>other.stars*first.cost?0:1;
       const smaller=Math.min(first.stars*other.cost,other.stars*first.cost);
       const larger=Math.max(first.stars*other.cost,other.stars*first.cost);
       const correct=answer===good;
       return {correct,content:`<div class="scStudy"><h3>보석 한 개당 별을 더 많이 주는 쪽은?</h3>
        <p>두 건물 모두 할인 후 가격으로 비교해요. 방문객 점수는 빼요.</p>
        <div class="scGrid">${[first,other].map((v,j)=>btn('scNum:'+j,art(v.card,'mini')+'<b>'+(j+1)+'번 · 보석 '+v.cost+'개 → 별 '+v.stars+'개</b>','soft',correct?'disabled':'')).join('')}</div>
        <p role="status">${answer===-1?'같은 양의 보석을 쓴다고 생각해 보세요.':(correct?'맞았어요! ':'다시 생각해 봐요. ')+first.cost*other.cost+'개씩 쓴다고 보면 '+(good+1)+'번이 별 '+larger+'개, 다른 쪽은 '+smaller+'개예요.'}</p>
        ${btn('close',correct?'계속하기':'다음에 풀기','primary full')}</div>`};
     }
   }
   const question=[
     ['할인을 빼면 보석을 모두 몇 개 내야 할까요?',g.sum(q.need),'가격 '+g.sum(cost)+' − 할인 '+q.saved+' = '+g.sum(q.need)+'개'],
     ['내 보석과 무지개까지 쓰면 몇 개 더 모아야 할까요?',q.short,'낼 보석 '+g.sum(q.need)+' − 쓸 수 있는 보석 '+g.sum(q.pay)+' = '+q.short+'개'],
     ['이 건물과 같은 할인을 다음 두 번의 건설에서 한 개씩 쓰면 모두 몇 개를 아낄까요?',2,'1 + 1 = 2개. 할인은 써도 사라지지 않아요.']
   ][k];
   const [ask,n,why]=question,opts=[n,n+1,n>0?n-1:n+2].sort((a,b)=>a-b);
   return {correct:answer===n,content:`<div class="scStudy">${art(id,'mini')}<p>${g.cards[id].name} · 원래 가격 ${gems(cost)}</p>${visual(id,q,goal)}
   <h3>${ask}</h3><div class="scPicks">${opts.map(v=>btn('scNum:'+v,v+'개','pick',answer===n?'disabled':'')).join('')}</div>
   <p role="status">${answer===n?'맞았어요! '+why:answer<0?'점수와 차례에 영향을 주지 않아요.':'다시 세어 봐요. '+why}</p>
   ${btn('close',answer===n?'계속하기':'다음에 풀기','primary full')}</div>`};
 }

 function details(s,l,i){
   const p=s.seats[i],t=l.stats[i],v=g.score(p,s.config.goal),best=t.best;
   const most=Math.max(...t.paid),names=g.NAMES.filter((_,j)=>t.paid[j]===most).join('·');
   return [
     '별 '+v.total+'점  ·  건물 '+v.ports+'점 + 방문객 '+v.bonus+'점',
     '건물 '+p.route.length+'채  ·  '+g.TIERS.map((label,tier)=>label+' '+Math.round(100*p.route.filter(id=>g.cards[id].tier===tier).length/Math.max(1,p.route.length))+'%').join('  '),
     '할인 받은 건물 '+t.discounts+'채  ·  보석 '+t.saved+'개 절약  ·  무료 '+t.free+'채',
     '수집 '+t.takes+'회  ·  가장 많이 낸 보석 '+(most?names+' '+most+'개':'없음'),
     ...(s.config.limit?['찜한 뒤 건설 '+t.used+'/'+t.held+'장'+(t.held?' ('+Math.round(100*t.used/t.held)+'%)':'')+'  ·  방문객 '+p.prizes.length+'명']:[]),
     best?'효율이 높은 건물  ·  '+best.round+'라운드 '+g.cards[best.id].name+'  ·  '+best.paid+'개로 '+best.earned+'점':'다음에는 첫 건물에 도전해 봐요.'
   ];
 }
 function summary(s,l){
   if(l.prefs.mode===3)return L.team(s,l.prefs).won?'우리 팀 성공!':'우리 팀, 한 번 더 도전!';
   const won=g.rank(s).filter(v=>v.won);
   return won.map(v=>v.name).join(' · ')+(won.length>1?' 공동 승리':' 승리');
 }
 function dashboard(s,l,i,note){
   const p=s.seats[i],coop=l.prefs.mode===3,rows=coop?s.seats.map((v,j)=>({i:j,name:v.name,total:g.score(v,s.config.goal).total})):g.rank(s);
   const awards=L.awards(s,l,i);
   const max=Math.max(1,...l.stats.flatMap(v=>v.line));
   const graph=l.stats.map((t,j)=>`<polyline fill="none" stroke="${['#ffdc87','#6ee7ce','#bda9ff','#ff988f'][j]}" stroke-width="${i===j?4:2}" opacity="${i===j?1:.55}" points="${t.line.map((v,r)=>(6+r*308/s.round)+','+(92-v*85/max)).join(' ')}"/>`).join('');
   const reflect=l.prefs.reflect&&!p.bot;
   return `<section class="cover scResult">
   <div class="eng">${L.grades[l.prefs.grade]} · 수업 마침</div><h1>${summary(s,l)}</h1>
   <p>모두 ${s.round}번씩 행동했어요. ${coop?'팀 합계 '+g.sum(rows.map(v=>v.total))+'점':''}</p>
   ${coop?tasks(s,l):''}
   <div class="scPicks">${rows.map(v=>btn('scResult:'+v.i,v.name+' · '+v.total+'점','pick'+(v.i===i?' chosen':''),'aria-pressed="'+(v.i===i)+'"')).join('')}</div>
   ${skyline(p,'end')}${glory(p)}<div>${awards.map(v=>'<span class="scTag met">'+v+'</span>').join(' ')}</div>
   <div class="scReport">${details(s,l,i).map(v=>'<p>'+v+'</p>').join('')}
   <h3>${p.name}의 라운드별 별 점수</h3>
   <svg class="scPlot" viewBox="0 0 320 100" role="img" aria-label="시작부터 순서대로 ${l.stats[i].line.join(', ')}점">${graph}</svg>
   <p>${l.stats[i].line.join(' → ')}점</p></div>
   ${reflect?`<fieldset class="scReflect"><legend>오늘 쓴 전략을 골라요</legend>${plans.filter((_,j)=>j!==2||s.config.limit).map(v=>`<label><input type="checkbox" value="${v}" ${note.tags.includes(v)?'checked':''}>${v}</label>`).join('')}
   ${l.prefs.grade?[0,1].map(j=>`<label>${j?'다음에 바꿔 볼 점':'가장 잘한 선택과 이유'}<textarea maxlength="80" data-note="${j}" placeholder="이름을 쓰지 마세요. 80자까지">${esc(note.text[j])}</textarea></label>`).join(''):'<p>좋았던 선택을 짝에게 말해 봐요.</p>'}
   <p>같은 기기를 쓰는 친구도 글을 볼 수 있어요. 새로고침이나 기록 지우기로 사라져요. 저장한 그림에는 포함돼요.</p></fieldset>`:''}
   ${btn('scPng',p.name+' 결과 그림 저장','primary full')}
   <p>공용 기기에 저장한 그림은 사용 후 직접 지워 주세요.</p>
   <div>${btn('log','기록','quiet')+btn('kingdoms','왕국 비교','quiet')+btn('scAgain','같은 판 재도전','quiet')}</div>
   ${btn('scLeave','수업 기록 지우고 홈으로','secondary full')}</section>`;
 }
 function png(s,l,i,note){
   const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1520;
   const ctx=canvas.getContext('2d');ctx.fillStyle='#0b2342';ctx.fillRect(0,0,1080,1520);
   let y=80;
   function line(message,size=31,color='#f0f6ff'){
     ctx.fillStyle=color;ctx.font='bold '+size+'px "Malgun Gothic", sans-serif';
     ctx.fillText(message,60,y,960);y+=size+22;
   }
   line('달빛 항로   /   '+name(l.prefs),30,'#98ecd9');
   y+=15;line(summary(s,l),50,'#ffdc87');line(s.seats[i].name+'    ·    '+s.round+'라운드',40);
   if(l.prefs.mode===3)line(L.team(s,l.prefs).tasks.map(([t,v,n])=>t+' '+v+'/'+n).join('  ·  '),27,'#98ecd9');
   for(const v of details(s,l,i))line(v);
   line('받은 칭호   '+(L.awards(s,l,i).join(' · ')||'새내기 선장'),28,'#ffdc87');
   line('별 점수   '+l.stats[i].line.join(' → '),28);
   const t=l.stats[i].line,max=Math.max(1,...t);ctx.beginPath();
   t.forEach((v,r)=>ctx.lineTo(60+950*r/s.round,y+154-154*v/max));
   ctx.strokeStyle='#98ecd9';ctx.lineWidth=6;ctx.stroke();y+=230;
   if(l.prefs.reflect&&!s.seats[i].bot){
     line('나의 전략   '+(note.tags.join(' · ')||'함께 이야기해 봐요.'),32,'#98ecd9');
     if(l.prefs.grade)note.text.forEach((value,j)=>{
       line(j?'다음에 바꿔 볼 점':'가장 잘한 선택과 이유',30,'#ffdc87');
       const chars=Array.from(value.replace(/\s+/g,' '));
       for(let k=0;k<chars.length;k+=32)line(chars.slice(k,k+32).join(''),28);
     });
   }
   const a=document.createElement('a');a.download='달빛항로_'+(i+1)+'번_수업결과.png';a.href=canvas.toDataURL();a.click();
 }
 return {goal,name,short,clock,setup,tasks,bar,wait,visual,lesson,math,dashboard,png};
}
if(typeof module!=='undefined')module.exports=SchoolUI;
