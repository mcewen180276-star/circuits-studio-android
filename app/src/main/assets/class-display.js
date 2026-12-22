/* Shared display for instructor, exported class and Cast receiver. */
(function(g){
function createDisplay(){
 const css=`
.cd{--panel:#102c40;--line:#31556b;--ink:#f4fbff;--muted:#a9c9dd;--gold:#ffcc55;box-sizing:border-box;background:#071b2a;color:var(--ink);font-family:system-ui,Arial,sans-serif;display:flex;flex-direction:column;gap:8px;min-height:0;min-width:0;padding:9px;overflow:hidden}
.cd *{box-sizing:border-box}
.cd[hidden]{display:none!important}
.cd .cd-header{display:flex;align-items:center;gap:8px;flex-wrap:wrap;white-space:normal;flex:0 0 auto}
.cd .cd-brand{font-size:clamp(13px,1.5vw,20px);font-weight:800;flex:1 1 95px}
.cd .cd-header label{display:flex;align-items:center;gap:5px;font-size:12px;color:var(--muted);white-space:nowrap}
.cd button,.cd select{font:600 13px system-ui!important;color:#f4fbff!important;background:#23485e!important;border:1px solid #52758a!important;border-radius:7px!important;margin:0!important;padding:7px 10px!important;min-width:0!important;width:auto!important;cursor:pointer;white-space:nowrap}
.cd button:disabled{opacity:.45;cursor:default}.cd button.cd-primary{background:#127a83!important;border-color:#42b7bd!important}
.cd .cd-content{display:grid;grid-template-columns:minmax(220px,30%) minmax(0,1fr);grid-template-rows:minmax(0,1fr);gap:8px;flex:1;min-height:0;min-width:0}
.cd .cd-side{display:flex;flex-direction:column;gap:8px;min-height:0;min-width:0}
.cd .cd-timer,.cd .cd-list,.cd .cd-feature{border:1px solid var(--line);border-radius:12px;background:var(--panel);min-width:0;min-height:0}
.cd .cd-timer{flex:0 0 auto;padding:10px;text-align:center;display:flex;flex-direction:column;gap:7px}
.cd .cd-phase{font-weight:800;color:var(--gold);font-size:clamp(13px,1.6vw,22px);letter-spacing:.035em}
.cd .cd-clocks{display:flex;gap:5px;align-items:center;justify-content:space-around}
.cd .cd-clocks>div{min-width:0;flex:1}
.cd .cd-clock-label{font-size:clamp(9px,1vw,13px);font-weight:700;color:var(--muted);letter-spacing:.05em}
.cd #clock,.cd #totalClock{font-variant-numeric:tabular-nums;font-weight:850;line-height:1.02;white-space:nowrap;letter-spacing:-.04em}
.cd #clock{font-size:clamp(29px,4vw,68px)!important;color:#fff}
.cd #totalClock{font-size:clamp(23px,3vw,48px)!important;color:#a4e7f2}
.cd .cd-actions{display:flex;gap:5px;justify-content:center;flex-wrap:wrap}
.cd .cd-actions button{font-size:12px!important;padding:6px 8px!important}
.cd .cd-list{flex:1;display:flex;flex-direction:column;padding:8px;overflow:hidden}
.cd .cd-list-head{display:flex;justify-content:space-between;color:var(--muted);font-size:12px;font-weight:750;margin:0 0 7px}
.cd .cd-list-body{min-height:0;flex:1;overflow:auto;scrollbar-width:thin;display:flex;flex-direction:column;gap:4px}
.cd .cd-list-item{display:grid;grid-template-columns:25px minmax(0,1fr);align-items:start;gap:5px;padding:7px 6px;border:1px solid transparent;border-radius:7px;background:#15384c;color:var(--ink);font-size:clamp(12px,1.1vw,19px);line-height:1.15;overflow-wrap:anywhere}
.cd .cd-list-item.active{background:#1d505d;border-color:var(--gold)}
.cd .cd-list-item strong{color:var(--gold);text-align:center}
.cd .cd-feature{display:flex;flex-direction:column;justify-content:safe center;gap:12px;padding:clamp(10px,2vw,30px);overflow:auto;scrollbar-width:thin}
.cd .cd-feature-head{font-size:clamp(13px,1.6vw,24px);color:var(--muted);font-weight:750;letter-spacing:.06em}
.cd .cd-feature-body{min-height:0;display:flex;flex-direction:column;gap:10px;justify-content:safe center}
.cd .cd-feature-ex{display:flex;align-items:center;gap:clamp(9px,2vw,28px);min-width:0}
.cd .cd-feature-ex img{width:clamp(60px,17vw,250px);max-height:27vh;object-fit:contain;flex-shrink:0;border-radius:12px}
.cd .cd-feature-ex>div{min-width:0;flex:1}
.cd .cd-feature-ex h2{font-size:var(--focus-size,clamp(22px,4.1vw,67px));line-height:1.08;overflow-wrap:break-word;margin:0 0 5px;color:var(--ink);font-weight:850}
.cd .cd-feature-ex small{font-size:clamp(12px,1.6vw,23px);color:var(--muted);display:block;overflow-wrap:anywhere}
.cd .cd-feature-ex .cd-names{font-size:clamp(13px,1.7vw,25px);margin-top:6px;color:#b4edf4;font-weight:750;overflow-wrap:anywhere}
.cd .cd-feature[data-many="true"]{--focus-size:clamp(17px,2.4vw,38px)}
.cd .cd-feature[data-many="true"] img{width:clamp(44px,8vw,110px);max-height:13vh}
.cd .cd-cue{color:var(--muted);line-height:1.3;font-size:clamp(12px,1.35vw,19px);overflow-wrap:anywhere}
.cd .cd-board{display:none;min-height:0;min-width:0;gap:7px;overflow:auto}
.cd .cd-card{display:flex;gap:8px;align-items:center;min-width:0;min-height:0;border:1px solid var(--line);border-radius:11px;background:var(--panel);padding:9px;overflow:auto;scrollbar-width:thin}
.cd .cd-card.active{border-color:var(--gold);background:#1b424e}
.cd .cd-card-num{font-weight:850;color:var(--gold);font-size:calc(var(--card-size,16px)*1.5);flex-shrink:0;line-height:1}
.cd .cd-card-body{min-width:0;flex:1;overflow-wrap:break-word;line-height:1.15}
.cd .cd-card-name{font-size:var(--card-size,16px);font-weight:800;color:var(--ink)}
.cd .cd-card-equip{font-size:calc(var(--card-size,16px)*.72);color:var(--muted);margin-top:3px}
.cd .cd-card-names{font-size:calc(var(--card-size,16px)*.77);color:#b4edf4;font-weight:650;margin-top:3px;overflow-wrap:anywhere}
.cd .cd-card-ex+.cd-card-ex{border-top:1px solid #52758a55;margin-top:5px;padding-top:5px}
.cd[data-layout="all"] .cd-content{grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr)}
.cd[data-layout="all"] .cd-feature,.cd[data-layout="all"] .cd-list{display:none}
.cd[data-layout="all"] .cd-board{display:grid}
.cd[data-layout="all"] .cd-timer{flex-direction:row;justify-content:space-between;align-items:center;padding:6px 10px;gap:10px}
.cd[data-layout="all"] .cd-phase{flex:1;text-align:left}
.cd[data-layout="all"] .cd-clocks{flex:0 1 36%;gap:16px}
.cd[data-layout="all"] #clock{font-size:clamp(29px,3.8vw,60px)!important}
.cd[data-layout="all"] #totalClock{font-size:clamp(22px,2.9vw,43px)!important}
.cd[data-layout="all"] .cd-actions{flex:1;justify-content:flex-end}
.cd[data-readonly="true"] .cd-actions,.cd[data-readonly="true"] .cd-header{display:none}
.cd[data-readonly="true"] .cd-content{flex:1}
@media(max-width:620px) and (orientation:portrait){
.cd .cd-content{grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) minmax(75px,25%)}
.cd .cd-side{display:contents}.cd .cd-timer{grid-row:1}.cd .cd-feature{grid-row:2}.cd .cd-list{grid-row:3}
.cd .cd-feature-ex img{width:clamp(60px,25vw,135px)}.cd #clock{font-size:clamp(40px,10vw,60px)!important}.cd #totalClock{font-size:clamp(30px,8vw,44px)!important}
.cd .cd-feature-ex h2{font-size:var(--focus-size,clamp(24px,7vw,40px))}
.cd[data-layout="all"] .cd-side{display:block}.cd[data-layout="all"] .cd-timer{flex-wrap:wrap}.cd[data-layout="all"] .cd-phase{flex:1}.cd[data-layout="all"] .cd-clocks{flex:1 1 52%}.cd[data-layout="all"] .cd-actions{flex:1 1 100%;justify-content:center}
}
@media(max-height:470px) and (orientation:landscape){.cd{padding:5px;gap:5px}.cd .cd-content,.cd .cd-side{gap:5px}.cd .cd-header{gap:4px}.cd .cd-timer{padding:6px;gap:3px}.cd .cd-feature{padding:8px;gap:6px}.cd .cd-feature-ex img{max-height:25vh}.cd .cd-list-item{padding:4px}}
`;
 const surface=`<div class="cd-content"><div class="cd-side"><div class="cd-timer"><div class="cd-phase" id="instPhaseTitle">READY</div><div class="cd-clocks"><div><div class="cd-clock-label">INTERVAL</div><div id="clock">0:00</div></div><div><div class="cd-clock-label">CLASS LEFT</div><div id="totalClock">0:00</div></div></div><div class="cd-actions"><button class="cd-primary" id="start">▶ Start</button><button id="prev">◀ Prev</button><button id="skip">Next ▶</button><button id="reset">Reset</button></div></div><div class="cd-list"><div class="cd-list-head"><span>STATIONS</span><span id="cdListCount"></span></div><div class="cd-list-body" id="focusList"></div></div></div><section class="cd-feature" id="cdFeature"><div class="cd-feature-head" id="instCurrentNumber"></div><div id="focusExercises" class="cd-feature-body"></div><div class="cd-cue" id="next"></div></section><div class="cd-board" id="instBoard"></div></div>`;
 const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function set(el,t){if(el&&el.textContent!==String(t??''))el.textContent=t??''}
 function format(n){n=Math.max(0,Math.ceil(Number(n)||0));return Math.floor(n/60)+':'+String(n%60).padStart(2,'0')}
 function fit(root){
  if(root.hidden||root.dataset.layout!=='all')return;
  const board=root.querySelector('#instBoard'),count=board.children.length,w=board.clientWidth,h=board.clientHeight;
  if(!count||!w||!h)return;
  let best=1,score=-1;
  for(let c=1;c<=Math.min(count,12);c++){const r=Math.ceil(count/c),cw=(w-7*(c-1))/c,ch=(h-7*(r-1))/r,s=Math.min(cw/160,ch/86)-.025*Math.abs(cw/ch-1.9);if(s>score){score=s;best=c}}
  const rows=Math.ceil(count/best);
  board.style.gridTemplateColumns='repeat('+best+',minmax(0,1fr))';
  board.style.gridTemplateRows='repeat('+rows+',minmax(58px,1fr))';
  for(const c of board.children){let lo=10,hi=Math.min(52,Math.max(10,Math.min(c.clientWidth/3,c.clientHeight/1.3))),best=lo;
   for(let n=0;n<7;n++){const m=(lo+hi)/2;c.style.setProperty('--card-size',m+'px');const body=c.querySelector('.cd-card-body');if(body.scrollHeight<=c.clientHeight-18&&c.scrollWidth<=c.clientWidth+1){best=m;lo=m}else hi=m}
   c.style.setProperty('--card-size',Math.floor(best)+'px');
  }
 }
 function setup(root){
  if(!document.getElementById('cdInlineStyle')){const style=document.createElement('style');style.textContent=css;document.head.append(style);}
  if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>fit(root)).observe(root.querySelector('#instBoard'));
  window.addEventListener('resize',()=>fit(root));
 }
 function viewMarkup(s){
  const stations=s.stations||[],i=s.index||0,current=stations[i],phase=s.mode||'work',special=phase==='warmup'||phase==='cooldown'||phase==='finished'||!current;
  const heading=special?(phase==='warmup'?'WARM-UP':phase==='cooldown'?'COOL-DOWN':phase==='finished'?'CLASS COMPLETE':'READY'):((['prepare','rest','recovery','swap'].includes(phase)?'GET READY · ':'')+'STATION '+(i+1)+' OF '+stations.length);
  const list=stations.map((st,j)=>'<div class="cd-list-item '+(j===i?'active':'')+'"><strong>'+(j+1)+'</strong><div>'+st.exercises.map(x=>esc(x.name)).join(' / ')+'</div></div>').join('');
  const focus=special?'<div class="cd-feature-ex"><div><h2>'+esc(phase==='warmup'?'Warm up':phase==='cooldown'?'Cool down':phase==='finished'?'Great work!':'Ready for class')+'</h2></div></div>':current.exercises.map(ex=>'<div class="cd-feature-ex">'+(ex.image?'<img src="'+esc(ex.image)+'" alt="Representative exercise illustration">':'')+'<div><h2>'+esc(ex.name)+'</h2><small>'+esc(ex.equipment)+'</small>'+(ex.names?.length?'<div class="cd-names">'+esc(ex.names.join(' · '))+'</div>':'')+'</div></div>').join('')+(current.names?.length?'<div class="cd-cue">'+esc(current.names.join(' · '))+'</div>':'');
  const board=stations.map((st,j)=>'<article class="cd-card '+(j===i?'active':'')+'"><span class="cd-card-num">'+(j+1)+'</span><div class="cd-card-body">'+st.exercises.map(ex=>'<div class="cd-card-ex"><div class="cd-card-name">'+esc(ex.name)+'</div><div class="cd-card-equip">'+esc(ex.equipment)+'</div>'+(ex.names?.length?'<div class="cd-card-names">'+esc(ex.names.join(' · '))+'</div>':'')+'</div>').join('')+(st.names?.length?'<div class="cd-card-names">'+esc(st.names.join(' · '))+'</div>':'')+'</div></article>').join('');
  return {heading,list,focus,board,many:!special&&current.exercises.length>1};
 }
 function render(root,s){
  root.dataset.layout=s.layout==='all'?'all':'focus';const q=id=>root.querySelector('#'+id),stations=s.stations||[],i=s.index||0;
  set(q('clock'),s.interval);set(q('totalClock'),s.total);set(q('instPhaseTitle'),s.phase);set(q('start'),s.running?'Ⅱ Pause':'▶ Start');set(q('cdListCount'),stations.length);
  const key=JSON.stringify([s.layout,s.index,s.mode,s.cue,stations,s.active]);
  if(root._displayKey===key)return;root._displayKey=key;
  const v=viewMarkup(s);
  q('focusList').innerHTML=v.list;
  const item=q('focusList').children[i];if(item&&root.dataset.layout==='focus'){const list=q('focusList');if(item.offsetTop<list.scrollTop||item.offsetTop+item.offsetHeight>list.scrollTop+list.clientHeight)list.scrollTop=Math.max(0,item.offsetTop-list.offsetTop-list.clientHeight/2)}
  set(q('instCurrentNumber'),v.heading);q('cdFeature').dataset.many=String(v.many);
  q('focusExercises').innerHTML=v.focus;set(q('next'),s.cue||'');q('instBoard').innerHTML=v.board;
  requestAnimationFrame(()=>fit(root));
 }
 // Compile the exported class to exact intervals, including preparation and station swaps.
 function timeline(d){
  const list=[],sec=x=>Math.max(0,Math.round(Number(x)||0)),t=d.timing,n=d.stations.length,g=d.swap?Math.max(1,d.groupSize):1;
  const add=(mode,duration,index,round,swap,offset)=>{if(sec(duration)>0)list.push({mode,seconds:sec(duration),index,round,swap,offset})};
  add('warmup',t.warmup,0,1,0,0);if(sec(t.warmup))add('prepare',t.rest,0,1,0,0);
  for(let r=1;r<=t.rounds;r++)for(let i=0;i<n;i++){
   const off=(r-1)*n+i;for(let k=0;k<g;k++){if(k)add('swap',d.swapRest,i,r,k,off);add('work',Math.max(1,sec(d.stations[i].work)),i,r,k,off)}
   if(i===n-1&&r===t.rounds)continue;
   const next=(i+1)%n,nr=next===0?r+1:r;add('rest',d.stations[i].rest,next,nr,0,off+1);if(next===0)add('recovery',t.recovery,next,nr,0,off+1)
  }
  add('cooldown',t.cooldown,n-1,t.rounds,0,(t.rounds-1)*n+n-1);return list;
 }
 function names(d,p){
  return d.stations.map((st,i)=>{const groups=(d.groups||[]).filter((_,j)=>(j+(d.offset||0)+p.offset)%d.stations.length===i);
   return {exercises:st.exercises.map((x,k)=>({...x,names:d.swap?groups.flatMap(gr=>gr.filter((_,j)=>(j+p.swap)%d.groupSize===k)):[]})),names:d.swap?[]:groups.flat()}
  })
 }
 function phaseLabel(mode,manual,running){return ({warmup:'WARM-UP',prepare:'GET READY',swap:'SWAP EXERCISES',rest:'REST / CHANGE',recovery:'ROUND RECOVERY',work:manual&&!running?'READY — PRESS START':'WORK',cooldown:'COOL-DOWN',finished:'CLASS COMPLETE'})[mode]||'READY'}
 function castState(s){return {...s,stations:s.stations.map((st,i)=>({...st,exercises:st.exercises.map(ex=>{const {image,...rest}=ex;return i===s.index&&s.layout==='focus'?{...rest,image}:rest})}))}}
 function miniRun(d){
  const root=document.querySelector('.cd'),q=id=>document.getElementById(id);setup(root);
  const steps=timeline(d);let pos=0,left=steps[0]?.seconds||0,running=false,end=0,manual=d.autoStart==='no',layout=d.layout==='all'?'all':'focus',audio,castReady=false,castContext,dirty='',lastSend=0;
  q('miniLayout').value=layout;q('miniAuto').value=manual?'no':'yes';q('miniTitle').textContent=d.title;
  function send(m){try{if(window.MiniNative){window.MiniNative.send(JSON.stringify(m));return}const session=castContext?.getCurrentSession();if(session)session.sendMessage('urn:x-cast:com.circuits.studio',m).catch(()=>{})}catch(e){}}
  function beep(kind){send({beep:kind});try{audio=audio||new (window.AudioContext||window.webkitAudioContext)();audio.resume().catch(()=>{});const o=audio.createOscillator(),gain=audio.createGain();o.frequency.value=kind==='work'?880:440;gain.gain.value=.10;o.connect(gain).connect(audio.destination);o.start();o.stop(audio.currentTime+.25)}catch(e){}}
  function state(){const p=steps[pos]||{mode:'finished',index:Math.max(0,d.stations.length-1),round:d.timing.rounds,swap:0,offset:steps.at(-1)?.offset||0},st=names(d,p);let cue='';if(p.mode==='swap')cue='Change exercises — stay at your station.';else if(['prepare','rest','recovery'].includes(p.mode))cue='Get ready for the highlighted station.';else if(p.mode==='warmup')cue='First station: '+st[0]?.exercises.map(x=>x.name).join(' / ');else if(p.mode==='work'){const next=steps.slice(pos+1).find(x=>x.mode==='work');cue=next?(next.index===p.index?'Next: swap exercises':'Next: '+st[next.index].exercises.map(x=>x.name).join(' / ')):'Final work interval.'}
   return {active:true,layout,index:p.index,mode:p.mode,phase:phaseLabel(p.mode,manual,running)+' · '+p.round+'/'+d.timing.rounds,interval:format(left),total:format(left+steps.slice(pos+1).reduce((n,x)=>n+x.seconds,0)),cue,stations:st,running}
  }
  function paint(force=false){const s=state();render(root,s);const data=castState(s),key=JSON.stringify(data);if(force||key!==dirty||Date.now()-lastSend>5000){send(data);dirty=key;lastSend=Date.now()}q('start').disabled=pos>=steps.length}
  function go(i,carry=0){pos=Math.max(0,Math.min(steps.length,i));left=steps[pos]?.seconds||0;if(pos>=steps.length||(manual&&steps[pos]?.mode==='work'))running=false;if(running)end=Date.now()+left*1000-carry;paint(true)}
  q('start').onclick=()=>{if(pos>=steps.length)return;if(running){left=Math.max(1,Math.ceil((end-Date.now())/1000));running=false}else{running=true;end=Date.now()+left*1000;beep('work')}paint(true)};
  q('skip').onclick=()=>go(pos+1);q('prev').onclick=()=>go(pos-1);q('reset').onclick=()=>{running=false;go(0)};
  q('miniLayout').onchange=()=>{layout=q('miniLayout').value;paint(true)};q('miniAuto').onchange=()=>{manual=q('miniAuto').value==='no';paint(true)};
  q('miniSound').onclick=()=>beep('work');q('miniFull').onclick=async()=>{try{if(window.MiniNative){window.MiniNative.fullscreen();return}if(document.fullscreenElement)await document.exitFullscreen();else await root.requestFullscreen()}catch{q('miniStatus').textContent='Use your browser full-screen or device casting controls.'}};
  q('miniCast').onclick=async()=>{if(window.MiniNative){window.MiniNative.cast();paint(true);return}if(castReady){try{await castContext.requestSession();paint(true)}catch(e){q('miniStatus').textContent='Cast cancelled or unavailable.'}return}
   if(location.protocol!=='https:'){q('miniStatus').textContent='For this saved file, use device screen mirroring. Direct Cast needs HTTPS hosting.';return}
   const id=prompt('Registered Circuits Studio Cast receiver ID (8 characters)');if(!id||!(/^[0-9A-Fa-f]{8}$/.test(id)))return;
   q('miniStatus').textContent='Connecting Cast controls…';
   window.__onGCastApiAvailable=available=>{if(!available){q('miniStatus').textContent='Cast unavailable — use screen mirroring.';return}try{castContext=cast.framework.CastContext.getInstance();castContext.setOptions({receiverApplicationId:id,autoJoinPolicy:chrome.cast.AutoJoinPolicy.ORIGIN_SCOPED});castReady=true;q('miniStatus').textContent='Cast ready. Press Cast to select your TV.';paint(true)}catch(e){q('miniStatus').textContent='Cast configuration failed.'}};
   const js=document.createElement('script');js.src='https://www.gstatic.com/cv/js/sender/v1/cast_sender.js?loadCastFramework=1';js.onerror=()=>{q('miniStatus').textContent='Cast unavailable — use screen mirroring.'};document.head.append(js);
  };
  setInterval(()=>{if(running){let remain=Math.ceil((end-Date.now())/1000);if(remain<=0){let carry=Date.now()-end;go(pos+1,carry);beep(steps[pos]?.mode==='work'?'work':'rest')}else if(remain!==left){left=remain;if(left<=3)beep('rest');paint()}}else if(Date.now()-lastSend>5000)paint()},150);
  paint(true);q('miniStatus').textContent='';root.dataset.miniReady='true';
 }
 function miniHeader(d){
  return '<div class="cd-header"><strong class="cd-brand" id="miniTitle">'+esc(d.title||'Circuit class')+'</strong><label>Display <select id="miniLayout"><option value="focus"'+(d.layout!=='all'?' selected':'')+'>Single exercise</option><option value="all"'+(d.layout==='all'?' selected':'')+'>All stations</option></select></label><label>Auto start <select id="miniAuto"><option value="yes"'+(d.autoStart!=='no'?' selected':'')+'>Yes</option><option value="no"'+(d.autoStart==='no'?' selected':'')+'>No</option></select></label><button id="miniSound">Sound</button><button id="miniFull">Full screen</button><button id="miniCast">Cast</button></div>';
 }
 function initialSurface(d){
  const steps=timeline(d),p=steps[0]||{mode:'finished',index:0,round:1,swap:0,offset:0};
  const stations=names(d,p),state={layout:d.layout,index:p.index,mode:p.mode,stations},v=viewMarkup(state);
  const values={instPhaseTitle:esc(phaseLabel(p.mode,d.autoStart==='no',false)+' · '+p.round+'/'+d.timing.rounds),clock:format(p.seconds||0),totalClock:format(steps.reduce((n,x)=>n+x.seconds,0)),cdListCount:String(stations.length),focusList:v.list,instCurrentNumber:esc(v.heading),focusExercises:v.focus,next:p.mode==='warmup'?'First station: '+esc(stations[0]?.exercises.map(x=>x.name).join(' / ')||''):'',instBoard:v.board};
  let out=surface;for(const id in values)out=out.replace(new RegExp('(id="'+id+'"[^>]*>)[^<]*(<)'),(_,a,b)=>a+values[id]+b);
  return out.replace('id="cdFeature"','id="cdFeature" data-many="'+v.many+'"');
 }
 const miniCSS='html,body{margin:0;width:100%;height:100%;overflow:hidden;background:#071b2a;color:#f4fbff}.cd{width:100%;height:100%}#miniStatus{font:13px system-ui;color:#ffe4a3;flex:0 0 auto;padding:7px 10px;background:#273948;border-radius:7px}#miniStatus:empty{display:none}.cd-board{grid-template-columns:repeat(auto-fit,minmax(145px,1fr))}.cd[data-mini-ready="false"] :is(button,select){opacity:.55;pointer-events:none}';
 const miniNotice='Class preview — if the timer controls stay grey, this file viewer blocks scripts. Open in a JavaScript-enabled browser or select Open mini in Circuits Studio.';
 function miniHTML(d){
  const safe=JSON.stringify(d).replace(/</g,String.fromCharCode(92)+'u003c');
  const runtime='try{('+createDisplay.toString()+')().miniRun(JSON.parse(document.getElementById("circuitMiniData").textContent))}catch(e){document.getElementById("miniStatus").textContent="Could not start the timer. Open this file in Circuits Studio or a JavaScript-enabled browser. "+e.message;}';
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>'+esc(d.title)+'</title><style id="cdInlineStyle">'+css+miniCSS+'</style></head><body><main class="cd" data-layout="'+(d.layout==='all'?'all':'focus')+'" data-mini-ready="false">'+miniHeader(d)+'<div id="miniStatus" role="status">'+miniNotice+'</div>'+initialSurface(d)+'</main><script type="application/json" id="circuitMiniData">'+safe+'<\/script><script>'+runtime.replace(/<\/script/gi,'<\\/script')+'<\/script></body></html>';
 }
 function mountMini(d){document.body.innerHTML='<main class="cd" data-layout="'+(d.layout==='all'?'all':'focus')+'" data-mini-ready="false">'+miniHeader(d)+'<div id="miniStatus" role="status">'+miniNotice+'</div>'+initialSurface(d)+'</main>';const st=document.createElement('style');st.id='cdInlineStyle';st.textContent=css+miniCSS;document.head.append(st);miniRun(d)}

 return {css,surface,setup,render,format,phaseLabel,castState,miniHTML,miniRun,mountMini,timeline,names};
}
g.CircuitDisplay=createDisplay();
})(window);
