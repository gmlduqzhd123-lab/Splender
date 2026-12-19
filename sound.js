// 달빛 항로 · 창작곡 「구름 사이로」. 한 마디는 8분음표 여섯 개, 점4분음표 76 BPM.
(() => {
'use strict';
const beat=60/76/3, barTime=6*beat;
// 첫 음은 베이스, 뒤의 네 음은 하프와 현의 실제 보이싱.
const chords={
 D:[38,57,62,66,76], A:[37,57,61,64,71], Bm:[35,54,59,62,69],
 G:[31,55,59,62,69], Em:[40,55,59,64,71], Fm:[42,57,61,66,73],
 As:[33,55,57,62,64], A7:[33,55,57,61,64], Df:[42,57,62,66,69],
 B7:[35,57,59,63,66], Gm:[31,55,58,62,69], Dv:[33,57,62,66,69]
};
// 0은 쉼표. 가운데 단조 선율을 지나 첫 주제가 변주된다.
/** @type {Array<[string, ...number[]]>} */
const score=[
 ['D',0,0,69,74,0,76],['A',73,0,71,69],['Bm',66,0,69,71,0,74],['G',71,0,0,0,69,66],
 ['Em',67,0,71,76,0,74],['Df',69,0,66,64,0,62],['As',64,0,67,69,0,71],['A7',69],
 ['D',0,66,69,74,0,76],['A',73,0,76,81,0,78],['Bm',78,0,76,74,0,71],['G',74,0,0,71],
 ['Em',76,0,74,71,0,67],['A7',69,0,67,64,0,61],['D',62,0,66,69],['D',0,0,0,0,69,73],
 ['Bm',74,0,0,71,0,69],['Fm',66,0,69,73,0,76],['G',74,0,0,0,71,69],['D',66,0,0,64,0,66],
 ['Em',67,0,0,71,0,74],['B7',75,0,0,78,0,75],['Em',76,0,0,71],['A7',0,0,69,67,0,64],
 ['G',62,0,67,71,0,74],['A',76,0,0,73,0,69],['Fm',66,0,0,69,0,73],['Bm',74,0,73,71],
 ['G',0,0,67,74,0,71],['Em',76,0,74,71],['As',69,0,0,67,0,64],['A7',61,0,0,0,64,67],
 ['D',66,0,69,74,0,76],['A',73,0,71,69,0,64],['Bm',66,0,69,71,0,74],['G',79,0,78,74,0,71],
 ['Em',76,0,74,71,0,67],['Df',69,0,66,64,0,62],['G',67,0,69,71,0,74],['A7',73,0,0,69],
 ['Bm',71,0,0,74,0,69],['Fm',66,0,0,0,64,66],['G',67,0,71,74],['Gm',70,0,0,67],
 ['Dv',66,0,69,62,0,64],['A7',61,0,0,64],['D',62,0,0,0,57,62],['D',66]
];

// 각 악기는 한 번만 합성한다. 짧은 단일 음원을 여러 음높이와 길이로 연주한다.
function instruments(ctx){
 const library=new Map();
 let seed=9274;
 const random=()=>{seed=Math.imul(1664525,seed)+1013904223|0;return seed/2147483648};
 function sample(name){
   if(library.has(name))return library.get(name);
   const [root,length]=({
     harp:[64,2.1],felt:[69,2.9],bass:[38,2.4],bow:[62,4.2],air:[72,3],
     glass:[76,1.45],wood:[60,.21],brush:[60,.18],drum:[40,.33]
   })[name];
   const rate=24000,buffer=ctx.createBuffer(1,Math.ceil(length*rate),rate);
   const out=buffer.getChannelData(0),w=2*Math.PI*440*2**((root-69)/12);
   const sin=Math.sin,exp=Math.exp;
   let low=0;
   for(let i=0;i<out.length;i++){
     const t=i/rate,x=w*t,n=random();
     low+=.24*(n-low);
     let a=0;
     switch(name){
       case 'harp':a=(.65*sin(x)+.22*sin(2.003*x)*exp(-3*t)+.12*sin(3.01*x)*exp(-5*t)+.1*low*exp(-75*t))*exp(-3*t);break;
       case 'felt':a=(.54*sin(x)+.24*sin(x*1.003)+.15*sin(2.002*x)*exp(-1.5*t)+.08*sin(3.009*x)*exp(-5*t)+.11*low*exp(-90*t))*exp(-1.75*t);break;
       case 'bass':a=(.65*sin(x)+.25*sin(2*x)+.09*sin(3*x)*exp(-4*t))*exp(-2*t);break;
       case 'bow':a=(.35*sin(x)+.25*sin(.996*x)+.24*sin(1.005*x)+.095*sin(2.004*x)+.045*sin(3*x))*(1-exp(-5*t))*(.9+.1*sin(7*t));break;
       case 'air':{
         const y=x+.065*sin(31*t)*(1-exp(-4*t))+.6*exp(-27*t);
         a=(.74*sin(y)+.095*sin(2*y)+.05*sin(3*y)+.045*low)*(1-exp(-20*t))*(.94+.06*sin(26*t));break;
       }
       case 'glass':a=.6*sin(x)*exp(-4.8*t)+.22*sin(2.009*x)*exp(-6*t)+.12*sin(3.94*x)*exp(-12*t)+.06*sin(5.2*x)*exp(-20*t);break;
       case 'wood':a=(.46*sin(x)+.26*sin(1.53*x)+.15*sin(2.32*x)+.32*low)*exp(-31*t);break;
       case 'brush':a=(n-low)*exp(-24*t);break;
       case 'drum':a=(.79*sin(380*t+5*(1-exp(-42*t)))+.19*low)*exp(-14*t);break;
     }
     out[i]=a*Math.min(1,t/.003,(length-t)/.025);
   }
   const entry={buffer,root};library.set(name,entry);return entry;
 }
 return sample;
}

function orchestra(ctx){
 const sample=instruments(ctx);
 const gain=(out,value)=>{const node=ctx.createGain();node.gain.value=value;node.connect(out);return node};
 const master=gain(ctx.destination,.82),music=gain(master,0),effects=gain(master,0);
 // 음소거할 때 잔향도 함께 줄어들도록 음량 조절 앞에 연결한다.
 function channel(output){
   const dry=gain(output,1);
   for(const [time,pan] of [[.219,-.45],[.338,.45]]){
     const echo=ctx.createDelay(),filter=ctx.createBiquadFilter();
     echo.delayTime.value=time;filter.frequency.value=3300;
     const send=gain(echo,.105);dry.connect(send);echo.connect(filter);
     if(ctx.createStereoPanner){
       const side=ctx.createStereoPanner();side.pan.value=pan;filter.connect(side);side.connect(output);
     }else filter.connect(output);
   }
   return dry;
 }
 const band=channel(music),fx=channel(effects);
 const playing=new Set();
 function note(bus,name,pitch,t,volume,length,pan=0){
   const {buffer,root}=sample(name),src=ctx.createBufferSource(),env=ctx.createGain();
   const rate=2**((pitch-root)/12);
   src.buffer=buffer;src.playbackRate.value=rate;
   const end=t+Math.min(length,buffer.duration/rate),fade=Math.min((end-t)*.36,name==='bow'?.44:.15);
   env.gain.setValueAtTime(volume,t);env.gain.setValueAtTime(volume,end-fade);
   env.gain.linearRampToValueAtTime(0,end);
   src.connect(env);
   if(pan&&ctx.createStereoPanner){
     const side=ctx.createStereoPanner();side.pan.value=pan;env.connect(side);side.connect(bus);
   }else env.connect(bus);
   const voice={src,bus};playing.add(voice);
   src.onended=()=>playing.delete(voice);
   src.start(t);src.stop(end);
 }
 function bar(index,time,finale=false){
   const no=index%score.length,[chord,...melody]=score[no],notes=chords[chord];
   const section=Math.floor(no/8),rest=no===47||no===15;
   const wind=section===2||section===4;
   const t=i=>time+i*beat;
   note(band,'bass',notes[0],time,.19,barTime+.08);
   if(!rest){
     const pattern=no%2===0?[1,2,3,4,3,2]:[1,3,2,4,2,3];
     pattern.forEach((key,i)=>{
       if(i===4&&section!==3||i===5&&melody[i])return;
       note(band,'harp',notes[key],t(i)+.013,[.11,.07,.09,.087,.052,.06][i],1.22,-.27);
     });
   }
   if(section!==0||no>3){
     for(const j of [1,2,3])note(band,'bow',notes[j],time,.045,barTime+.42,(j-2)*.46);
   }
   melody.forEach((pitch,i)=>{
     if(!pitch)return;
     const next=melody.findIndex((v,k)=>k>i&&v);
     const len=((next<0?6:next)-i)*beat;
     note(band,wind?'air':'felt',pitch,t(i),wind?.105:.188,wind?len+.075:len+.48,.12);
     if(i===0&&(section===1||section===4))note(band,'glass',pitch+12,t(i)+.035,.036,1.15,.41);
   });
   if(!rest&&(finale||section===1||section===3||section===4)){
     note(band,'drum',40,time,.108,.31);
     note(band,'brush',57,t(3),.045,.15,.24);
     if(finale){
       note(band,'drum',44,t(3),.075,.27);
       note(band,'harp',notes[4],t(5),.081,.73,.31);
     }
   }
 }
 // 한 동작에 하나의 효과음만 재생한다. 상대의 행동은 조금 멀리서 들린다.
 function cue(type,color=0,rival=false,time=ctx.currentTime+.008){
   const v=rival?.46:1,pan=rival?.3:-.06;
   const play=(name,pitches,spacing,level,offset=0)=>pitches.forEach((pitch,i)=>
     note(fx,name,pitch,time+offset+i*spacing,v*level,1.65,pan));
   switch(type){
     case 'pick':play('glass',[[74,78,81,83,86][color]],0,.26);break;
     case 'undo':play('harp',[69,62],.052,.138);break;
     case 'card':play('brush',[49],0,.062);play('wood',[68],0,.116);break;
     case 'take':play('wood',[64,69],.051,.21);play('glass',[78,81],.075,.145,.055);break;
     case 'secret':play('brush',[50,60],.06,.07);play('glass',[76,71,78],.08,.18);break;
     case 'return':play('wood',[69,64,59],.06,.2);break;
     case 'hold':play('brush',[50,60],.042,.07);play('harp',[62,69,76],.083,.23);break;
     case 'start':play('harp',[57,62,66,69],.078,.215);play('glass',[74],0,.16,.32);break;
     case 'build':
     case 'free':
     case 'high':
     case 'goal':
       play('wood',[54,64],.085,.24);
       play('felt',[62,69,74],.06,.187,.09);
       if(type==='free')play('glass',[81,86],.08,.16,.25);
       if(type==='high')play('glass',[78,81,86],.108,.18,.22);
       if(type==='goal'){
         play('harp',[66,69,74,78],.09,.22,.16);
         play('glass',[81,86],.175,.19,.512);
       }
       break;
     case 'win':
       play('bow',[54,57,62],.02,.095);
       play('felt',[62,66,69,74,78,81],.102,.25);
       play('glass',[78,81,86],.125,.206,.472);
       play('harp',[50,57,66,74],.016,.204,.725);
       break;
     case 'finish':
       play('felt',[71,69,66,64,62],.185,.224);
       play('harp',[50,57,66,69],.025,.165,.72);
       break;
   }
 }
 const ramp=(node,value,smooth)=>{
   const t=ctx.currentTime;
   node.gain.cancelScheduledValues(t);
   node.gain.setTargetAtTime(value,t,smooth);
 };
 function levels(bgm,sfx){
   ramp(music,bgm,bgm?.07:.017);
   ramp(effects,sfx,.012);
 }
 function stop(all=false){
   for(const voice of playing){
     if(!all&&voice.bus!==band)continue;
     voice.src.stop(ctx.currentTime+(all?0:.09));playing.delete(voice);
   }
 }
 return {bar,cue,levels,stop};
}

// 소리의 시작은 오디오 시계에 맞춘다. 타이머는 다음 마디만 예약한다.
function player(notify){
 const key='moonroute-mix-v1';
 let music=32,effects=52,muted=false,persistent=true;
 try{
   const data=JSON.parse(localStorage.getItem(key));
   const valid=v=>Number.isInteger(v)&&v>=0&&v<=100;
   if(data&&valid(data.music)&&valid(data.effects)&&typeof data.muted==='boolean'){
     ({music,effects,muted}=data);
   }else if(localStorage.getItem('moonroute-audio')==='0')muted=true;
 }catch{persistent=false;}
 let ctx,engine,timer=null,index=0,next=0,active=false,finale=false,hidden=document.hidden,failed=false;
 const state=()=>({music,effects,muted,failed,persistent});
 function fail(){
   if(failed)return;
   failed=true;clearInterval(timer);timer=null;
   try{ctx?.close()?.catch(()=>{});}catch{/* 사용 불가능한 장치 */}
   notify();
 }
 function fill(){
   try{
     const now=ctx.currentTime;
     if(next<now-.03)next=now+.02;
     if(next<now+.36){
       engine.bar(index,next,finale);
       index=(index+1)%score.length;next+=barTime;
     }
   }catch{fail()}
 }
 function sync(){
   if(!engine||failed)return;
   const bgm=active&&!hidden&&!muted?music/100:0;
   const sfx=!hidden&&!muted?effects/100:0;
   engine.levels(bgm,sfx);
   if(!bgm&&timer!==null){
     clearInterval(timer);timer=null;engine.stop();
   }else if(bgm&&timer===null){
     next=ctx.currentTime+.045;timer=setInterval(fill,125);fill();
   }
 }
 // 첫 생성은 사용자가 게임 시작이나 미리 듣기를 누른 시점에만 한다.
 function unlock(){
   if(failed||hidden||muted||(!music&&!effects)||ctx?.state==='running')return;
   try{
     if(!ctx){
       const Audio=window.AudioContext||window['webkitAudioContext'];
       ctx=new Audio();engine=orchestra(ctx);
     }
     if(ctx.state!=='running')ctx.resume().catch(fail);
     sync();
   }catch{fail()}
 }
 let previous=null;
 function classroom(quiet){
   if(quiet===null){
     if(previous){set(previous[0],previous[1],previous[2]);previous=null;}
   }else{
     previous??=[music,effects,muted];
     if(quiet)set(0,Math.min(18,previous[1]),previous[2]);
     else set(previous[0],previous[1],previous[2]);
   }
 }
 function set(m,e,off){
   music=m;effects=e;muted=off;
   if(muted&&engine&&!failed)engine.stop(true);
   if(!previous)try{localStorage.setItem(key,JSON.stringify({music,effects,muted}));persistent=true;}catch{persistent=false;}
   if(!muted&&(active||ctx))unlock();
   sync();
 }
 function scene(on,near=false){
   active=on;finale=near;
   if(!on)index=0;
   sync();
 }
 let lastCue=-1;
 function play(type,color=0,rival=false){
   if(!engine||muted||!effects||failed||hidden)return;
   // 연속 탭의 겹침만 줄인다. 점수와 결과 알림은 항상 들려준다.
   if(['card','pick','undo','build'].includes(type)&&ctx.currentTime-lastCue<.045)return;
   lastCue=ctx.currentTime;
   try{engine.cue(type,color,rival);}catch{fail()}
 }
 function pause(away){
   hidden=away;
   if(!engine||failed)return;
   if(hidden){
     sync();engine.stop(true);
     ctx.suspend().catch(()=>{});
   }else{
     if(!muted&&active)unlock();
     sync();
   }
 }
 return {state,set,classroom,unlock,scene,play,pause};
}
window['MoonSound']=player;
})();
