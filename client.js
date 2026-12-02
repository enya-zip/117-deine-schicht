import {setup,validateAction,applyAction} from './logic.js?v=9';
import {CityRenderer,loadCarArt} from './city.js?v=9';
import {copy} from './night-copy.js?v=4';
import {guide} from './guide-copy.js?v=9';
const app=document.querySelector('#app');
const QA=new URLSearchParams(location.search).get('qa')==='1',prefix=QA?'qa:':'',query=QA?'?qa=1':'';
const L=(de,fr)=>lang==='fr'?fr:de;
const read=(k,d)=>{try{const v=localStorage.getItem(prefix+k);return v===null?d:JSON.parse(v);}catch{return d;}};
const write=(k,v)=>{try{localStorage.setItem(prefix+k,JSON.stringify(v));}catch{}};
let lang=read('night-lang','de');if(!copy[lang])lang='de';
let sound=read('night-sound',true),reduced=read('night-motion',matchMedia('(prefers-reduced-motion: reduce)').matches),carStyle=0;
// Keep career, identity and unlocks; reset only records for the revised driving rules.
let profile=read('night-profile-v3',{...read('night-profile-v2',{}),best:0,bests:[0,0,0]});
profile={best:0,bests:[0,0,0],shifts:0,solved:0,distance:0,id:crypto.randomUUID(),name:'',...profile};write('night-profile-v3',profile);
let musicEnabled=read('night-music',true),runToken=null,runFrames=0,runSegments=[],runEvents=[],boardMission=0,activated=false;

let screen='splash',tab='home',state=setup(['driver']),renderer=null,paused=true,recorded=false,selection={mode:'shift',mission:0},startToken=0;
let last=0,accumulator=0,frames=0,fps=60,lastHud=0,lastEvent=0,joystick={x:0,y:0,id:null},braking=false;
const keys=new Set(),C=()=>copy[lang],T=()=>guide[lang];
let training=null,trainingReturn={mode:'shift',mission:0},helpPage='controls',helpBack='close',brakePointer=null,driveIdle=0,mapOpen=false;
const paths={
play:'M8 4l13 8-13 8z',arrow:'M4 12h16M13 5l7 7-7 7',home:'M3 10l9-7 9 7v11h-7v-7h-4v7H3z',mission:'M5 4h14v17H5zM9 8h6M9 12h6M9 16h4',car:'M4 10l2-6h12l2 6M3 10h18v9H3zM6 19v2M18 19v2M6 13h2M16 13h2',settings:'M9 3h6l1 4 4 2v6l-4 2-1 4H9l-1-4-4-2V9l4-2zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',back:'M15 5l-7 7 7 7',pause:'M8 4v16M16 4v16',star:'M12 3l3 6 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z',sound:'M4 9h4l5-5v16l-5-5H4zM17 8q5 4 0 8',siren:'M5 18V12a7 7 0 0 1 14 0v6M3 21h18M12 1v2M2 6l2 2M22 6l-2 2',brake:'M7 4q-9 8 0 16M17 4q9 8 0 16M12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12M12 9v4M12 15v.2',map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16',close:'M5 5l14 14M19 5L5 19',radio:'M5 8h14v13H5zM8 8V2M8 12h8M8 16h3',help:'M9 8a3 3 0 1 1 5 2c-2 1-2 2-2 4M12 18v.1M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',reset:'M4 10a8 8 0 1 1 1 8M4 4v6h6'};
const icon=n=>n==='arrow'?'':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(paths[n]||paths.arrow)+'"/></svg>';
const action=(name,content,cls='iconbtn',extra='')=>'<button class="'+cls+'" data-action="'+name+'" '+extra+'>'+content+'</button>';
const num=v=>Math.round(v).toLocaleString(lang==='de'?'de-CH':'fr-CH');
function applyPrefs(){document.documentElement.lang=lang;document.body.classList.toggle('reduced',reduced);}
function art(){return '<img class="art" src="./assets/night-valais-keyart.webp" alt=""><div class="shade"></div>';}
function top(back=false){return '<header class="topbar">'+(back?action('home',icon('back'),'iconbtn','aria-label="'+C().back+'"'):'<span class="wordmark">117</span>')+'<span class="top-meta">NIGHT SHIFT</span><div class="topgroup">'+action('records',icon('star'),'iconbtn','aria-label="'+C().records+'"')+action('lang',lang.toUpperCase(),'iconbtn lang','aria-label="'+C().language+'"')+'</div></header>';}
function nav(active){return '<nav class="bottom-nav">'+['home','missions','garage','options'].map(n=>action(n,icon(n==='missions'?'mission':n==='garage'?'car':n==='options'?'settings':'home')+'<span>'+C()[n]+'</span>','nav-item '+(active===n?'active':''))).join('')+'</nav>';}
function splash(){cancelPlay();screen='splash';app.innerHTML='<section class="screen splash">'+art()+top()+'<div class="lockup"><div class="number">117</div><h1>NIGHT<br>SHIFT</h1><span class="edition">VALAIS / WALLIS</span></div><div class="splash-bottom"><p>'+C().intro+'</p>'+action('home','<span>'+C().tap+'</span>'+icon('arrow'),'tap')+'<div class="tag">'+C().tag+'</div><div class="copyright">'+C().concept+'</div></div></section>';}
function cancelPlay(){startToken++;paused=true;training=null;clearControls();if(audio)audio.quiet();}
function home(){
 cancelPlay();screen='menu';tab='home';
 app.innerHTML='<section class="screen lobby">'+art()+top()+'<div class="menu-title">117<strong>NIGHT SHIFT</strong></div><div class="menu-main"><h2>'+C().intro+'</h2><p>'+C().introSub+'</p>'+action('start','<span><span class="label">'+C().start+'</span><small>'+C().startSub+'</small></span>','primary')+action('training','<span>'+T().training+'<small>'+T().trainingSub+'</small></span>','secondary training-entry')+'<div class="menu-quick">'+action('free',C().free,'textbutton')+action('help',T().help,'textbutton')+'</div></div>'+'<p class="personal-best">'+C().best+': '+num(profile.bests[0])+'</p>'+nav('home')+'</section>';
}
function panel(which,content){cancelPlay();screen='menu';tab=which;app.innerHTML='<section class="screen panel-screen">'+top(true)+'<div class="panel-content">'+content+'</div>'+nav(which)+'</section>';}
function missions(){panel('missions','<p class="eyebrow">117 / NIGHT SHIFT</p><h1>'+C().choose+'</h1><p class="muted">'+C().missionSub+'</p>'+C().missionNames.map((name,i)=>action('mission-'+i,'<span class="mission-number">0'+(i+1)+'</span><div><small>'+C().missionLabels[i]+'</small><strong>'+name+'</strong><p>'+C().missionShort[i]+'</p></div>'+icon('arrow'),'mission-card')).join(''));}
function garage(){panel('garage','<p class="eyebrow">'+C().vehicle+'</p><h1>'+C().garageTitle+'</h1><canvas id="garageCar" class="garage-car"></canvas><p class="muted">'+C().vehicleSub+'</p><div class="vehicle-spec"><span class="vehicle-dot"></span><b>'+C().policeName+'</b><small>'+C().classic+'</small></div>');
 loadCarArt().then(()=>{if(screen!=='menu'||tab!=='garage')return;const cv=document.querySelector('#garageCar');cv.width=900;cv.height=400;const ctx=cv.getContext('2d');const rr=new CityRenderer(cv);ctx.translate(450,205);ctx.scale(10,10);rr.car(ctx,{x:0,y:0,a:-.34},'player',true,0,true,carStyle);});
}
function options(){panel('options','<p class="eyebrow">117 / NIGHT SHIFT</p><h1>'+C().options+'</h1>'+row(C().sound,C().soundHint,action('sound',C()[sound?'on':'off'],'toggle '+(sound?'on':''),'aria-pressed="'+sound+'"'))+row(L('Musik','Musique'),L('Eigener Nachtfahrt-Soundtrack','Bande-son nocturne originale'),action('music',C()[musicEnabled?'on':'off'],'toggle '+(musicEnabled?'on':''),'aria-pressed="'+musicEnabled+'"'))+row(C().motion,C().motionHint,action('motion',C()[reduced?'on':'off'],'toggle '+(reduced?'on':''),'aria-pressed="'+reduced+'"'))+row(C().language,'Deutsch / Français',action('lang',lang.toUpperCase(),'toggle'))+action('help',icon('help')+' '+C().help,'textbutton')+career()+'<p class="copyright">'+C().concept+'</p>');}
function row(title,desc,control){return '<div class="settings-row"><div><strong>'+title+'</strong><p>'+desc+'</p></div>'+control+'</div>';}
function career(){return '<a class="career" href="'+(lang==='de'?'https://job.polizeiwallis.ch/':'https://job.policevalais.ch/')+'" target="_blank" rel="noopener">'+C().career+'<small>'+C().careerSub+'</small></a>';}
function records(){panel('records','<p class="eyebrow">NIGHT SHIFT · 2026</p><h1>'+C().records+'</h1><label class="board-select">'+L('Startauftrag','Mission de départ')+'<select id="board-mission">'+C().missionNames.map((n,i)=>'<option value="'+i+'" '+(i===boardMission?'selected':'')+'>'+n+'</option>').join('')+'</select></label><div class="record-main"><span class="muted">'+C().best+'</span><b>'+num(profile.bests[boardMission])+'</b></div><div id="board-list" role="status"></div>'+action('board-retry',L('Neu laden','Actualiser'),'secondary'));document.querySelector('#board-mission').onchange=e=>{boardMission=+e.target.value;records()};loadBoard();}
async function loadBoard(){const box=document.querySelector('#board-list');if(!box)return;box.textContent=L('Bestenliste wird geladen …','Chargement du classement …');try{const r=await fetch('/api/leaderboard?mission='+boardMission+(QA?'&qa=1':''),{cache:'no-store'}),d=await r.json();if(!r.ok)throw Error();box.replaceChildren();if(!d.records.length)box.textContent=L('Noch keine Einträge. Deine erste Schicht zählt.','Aucun score. Ton premier service compte.');for(const [i,v]of d.records.entries()){const row=document.createElement('div');row.className='board-row';const n=document.createElement('span'),points=document.createElement('b');n.textContent=(i+1)+'. '+v.name+' · '+new Date(v.date).toLocaleDateString(lang==='de'?'de-CH':'fr-CH');points.textContent=num(v.score);row.append(n,points);box.append(row)}}catch{box.textContent=L('Verbindung fehlgeschlagen. Bitte erneut laden.','Connexion impossible. Réessaie.')}}
async function saveScore(e){e.preventDefault();const b=e.target.querySelector('button'),status=document.querySelector('#save-status');b.disabled=true;status.textContent=L('Schicht wird geprüft …','Vérification du service …');profile.name=document.querySelector('#score-name').value.trim();write('night-profile-v3',profile);try{const r=await fetch('/api/submit/solo-v3-'+profile.id+query,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:runToken,playerId:profile.id,name:profile.name,frames:runFrames,segments:runSegments,events:runEvents})}),d=await r.json();if(!r.ok)throw Error(d.error||L('Speichern fehlgeschlagen.','Enregistrement impossible.'));status.textContent=L('Gespeichert – dein Rekord ist online.','Enregistré – ton score est en ligne.');b.textContent=L('Gespeichert','Enregistré')}catch(e){status.textContent=e.message+' '+L('Bitte erneut versuchen.','Réessaie.');b.disabled=false;b.textContent=L('Erneut speichern','Réessayer')}}
function stat(value,label){return '<div class="stat"><b>'+value+'</b><small>'+label+'</small></div>';}
function requestPrepare(mode='shift',mission=0){
 trainingReturn={mode,mission};
 if(!read('night-guide-v3',false)){trainingIntro();return;}
 prepare(mode,mission);
}
function trainingIntro(){
 const t=T();modal('<p class="eyebrow">'+t.ready+'</p><h2>'+t.introTitle+'</h2><p>'+t.introText+'</p><div class="guide-callout">'+t.introTip+'</div>'+action('training-go',t.begin,'primary')+action('training-skip',t.skip,'secondary')+action(screen==='game'&&state.status==='ready'?'brief':'close',C().back,'textbutton'));
}
function prepare(mode='shift',mission=0){
 cancelPlay();selection={mode,mission};state=setup(['driver']);state.carStyle=carStyle;state.mission=mission;
 if(mission===1){state.car.x=984;state.car.y=1960;state.car.a=-Math.PI/2;}
 if(mission===2){state.car.x=1384;state.car.y=984;}
 screen='game';recorded=false;lastEvent=0;driveIdle=0;gameUI();briefing();
}
function missionList(i){return '<ol class="guide-list">'+T().missionSteps[i].map(x=>'<li>'+x+'</li>').join('')+'</ol>';}
function briefing(){
 const t=T(),free=selection.mode==='free';
 modal('<p class="eyebrow">'+C().brief+'</p><h2>'+(free?C().free:t.missionTitles[selection.mission])+'</h2>'+(free?'<p>'+t.freeDetail+'</p>':missionList(selection.mission))+'<div class="guide-callout">'+t.touchSummary+'</div><p class="brief-rule">'+(free?t.noTime:t.missionFooter)+'</p>'+action('go',C().play,'primary')+action('help',t.helpTitle,'secondary')+action('home',C().menu,'textbutton'));
}
function gameUI(){
 const t=T();mapOpen=false;
 app.innerHTML='<section class="screen game'+(training?' training-game':'')+'" data-map="closed">'+
 '<header class="hud-top"><span class="hud-brand" aria-hidden="true">117</span><div class="mission-status"><small id="objLabel"></small><strong id="objTitle"></strong></div><span class="hud-time"><small id="timeLabel" class="sr-only">'+C().time+'</small><span id="time">03:00</span></span>'+action('help',icon('help'),'hud-help','aria-label="'+t.help+'"')+action('pause',icon('pause'),'iconbtn','aria-label="'+C().pause+'"')+'<div class="objective-progress"><i id="objProgress"></i></div></header>'+
 '<div class="playfield"><canvas id="world" class="world" aria-label="'+L('Fahrbahn und nächstes Einsatzziel','Route et prochain objectif')+'"></canvas></div>'+
 '<footer class="controls"><div class="joystick" id="joystick" role="group" aria-label="'+C().drive+'"><div class="stick" id="stick"></div><div class="touch-demo" aria-hidden="true"></div></div>'+
 '<div class="dock-status"><div class="dock-info"><div class="telemetry"><span class="speed"><span id="speed">0</span><small>'+C().kmh+'</small></span><span class="health" role="meter" aria-label="'+C().integrity+'" aria-valuemin="0" aria-valuemax="100"><i id="health"></i></span></div><div class="dock-message"><div id="toast" class="toast" role="status"><span id="toastText"></span></div><span id="driveTip" class="drive-tip"></span></div><div id="trainingActions" class="training-actions"></div></div>'+action('map','<canvas id="minimap"></canvas>','mini-wrap','aria-label="'+L('Stadtplan vergrössern','Agrandir le plan')+'"')+'</div>'+
 '<div class="actions">'+action('siren',icon('siren')+'<span>'+C().siren+'</span><small id="sirenState">'+t.off+'</small>','action','id="siren" aria-pressed="false"')+action('toggle-map',icon('map'),'map-toggle','aria-label="'+L('Minimap einblenden','Afficher le plan')+'" aria-expanded="false"')+'</div></footer>'+
 (location.search.includes('debug=1')?'<div id="debug" class="debug"></div>':'')+'</section>';
 renderer=new CityRenderer(document.querySelector('#world'));renderer.init(state.world);renderer.camera={x:state.car.x,y:state.car.y};bindTouch();hud();
}
function toggleMap(){
 mapOpen=!mapOpen;document.querySelector('.game').dataset.map=mapOpen?'open':'closed';
 const button=document.querySelector('[data-action="toggle-map"]');button.setAttribute('aria-expanded',String(mapOpen));button.setAttribute('aria-label',mapOpen?L('Minimap einklappen','Masquer le plan'):L('Minimap einblenden','Afficher le plan'));
 if(mapOpen)renderer.minimap(document.querySelector('#minimap'),state);
}
function modal(html){document.querySelector('.overlay')?.remove();app.insertAdjacentHTML('beforeend','<div class="overlay" role="dialog" aria-modal="true"><div class="modal">'+html+'</div></div>');}
function closeModal(){document.querySelector('.overlay')?.remove();}
async function go(){
 const token=++startToken;runToken=null;runFrames=0;runSegments=[];runEvents=[];closeModal();modal('<h2>'+L('Deine Schicht startet.','Ton service démarre.')+'</h2><p>'+L('Verbindung wird hergestellt …','Connexion …')+'</p>');
 try{if(selection.mode==='shift'){const r=await fetch('/api/start/solo-v3-'+profile.id+query,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({playerId:profile.id,mission:selection.mission})}),d=await r.json();if(!r.ok)throw Error(d.error||'Verbindung fehlgeschlagen.');runToken=d.token}if(token!==startToken)return;closeModal();state=applyAction(setup(['driver']),'driver',{type:'start',...selection,carStyle});paused=false;accumulator=0;last=performance.now();audio?.chime();scoreMusic?.sync();hud();}catch(e){if(token!==startToken)return;modal('<h2>'+L('Verbindung unterbrochen.','Connexion interrompue.')+'</h2><p>'+e.message+'</p>'+action('go',L('Erneut versuchen','Réessayer'),'primary')+action('home',C().menu,'secondary'));}
}
function pause(){
 if(screen!=='game'||state.status!=='playing')return;
 paused=true;clearControls();audio?.quiet();
 modal('<p class="eyebrow">117 / NIGHT SHIFT</p><h2>'+C().pause+'</h2>'+action('resume',C().resume,'primary')+action('help',T().helpTitle,'secondary')+action(training?'training-repeat':'retry',training?T().resetPractice:C().retry,'secondary')+(training?'':action('reset','<span>'+C().reset+'<small>'+C().resetHint+'</small></span>','secondary',state.resetCooldown>0?'disabled':''))+action(training?'home':'end',training?C().menu:state.mode==='free'?C().endDrive:C().menu,'secondary'));
}
function resume(){closeModal();clearControls();paused=!!training&&training.phase==='success';last=performance.now();accumulator=0;}
function showMap(){
 if(screen!=='game'||state.status!=='playing')return;paused=true;clearControls();audio?.quiet();
 modal('<p class="eyebrow">VALAIS / WALLIS</p><h2>'+C().map+'</h2><p>'+T().mapHelp+'</p><canvas class="full-map" id="fullmap"></canvas><div class="legend"><span>'+C().you+'</span><span>'+C().target+'</span></div>'+action('resume',C().resume,'primary'));renderer.minimap(document.querySelector('#fullmap'),state,true);
}
function help(page='controls'){
 helpPage=page;const inGame=screen==='game'&&state.status==='playing';
 helpBack=inGame?'resume':screen==='game'&&state.status==='ready'?'brief':'close';
 if(inGame){paused=true;clearControls();audio?.quiet();}
 const t=T();
 const rows=[[t.drive,t.driveHelp],[C().brake,t.brakeHelp],[C().siren,t.sirenHelp],[C().map,t.mapHelp]];
 const content=page==='controls'?'<dl class="help-controls">'+rows.map(([a,b])=>'<div><dt>'+a+'</dt><dd>'+b+'</dd></div>').join('')+'</dl><details class="keyboard-guide"><summary>Tastatur / Clavier</summary><p>'+t.keyboard+'</p></details><p>'+(training?(lang==='de'?'Du kannst die aktuelle Übung über «Nochmals üben» neu beginnen.':'Tu peux recommencer cet exercice avec «Réessayer».'):t.stuck)+'</p>':t.missionTitles.map((x,i)=>'<h3 class="help-mission-title">'+(i+1)+'. '+x+'</h3>'+missionList(i)).join('')+'<div class="guide-callout">'+t.rescueAuto+'</div>';
 modal('<p class="eyebrow">'+(inGame?t.paused:'117 / NIGHT SHIFT')+'</p><h2>'+t.helpTitle+'</h2><div class="help-tabs">'+action('help-controls',t.controlTab,'help-tab '+(page==='controls'?'active':''),'aria-pressed="'+(page==='controls')+'"')+action('help-missions',t.missionTab,'help-tab '+(page==='missions'?'active':''),'aria-pressed="'+(page==='missions')+'"')+'</div><div class="help-body">'+content+'</div><div class="help-footer">'+action(helpBack,helpBack==='resume'?t.continue:helpBack==='brief'?t.backBrief:C().close,'primary')+(inGame?'':action('training',t.training,'secondary'))+'</div>');
}
function finish(free=false){
 if(training){home();return;}
 if(recorded)return;recorded=true;cancelPlay();screen='result';
 const prior=profile.bests[selection.mission],isRecord=state.mode!=='free'&&state.score>prior;
 profile.shifts++;profile.solved+=state.solved;profile.distance+=state.distance;
 if(state.mode!=='free'){profile.best=Math.max(profile.best,state.score);profile.bests[selection.mission]=Math.max(prior,state.score);}write('night-profile-v3',profile);
 app.innerHTML='<section class="screen result-screen">'+art()+top(true)+'<div class="result-content"><p class="eyebrow">'+(isRecord?C().newRecord:'117 / NIGHT SHIFT')+'</p><h1>'+(free?C().freeEnd:state.status==='won'?C().win:C().lose)+'</h1><p class="muted">'+(free?C().freeHint:state.status==='won'?(lang==='de'?'Alle Aufträge deiner Schicht erledigt.':'Toutes les missions de ton service sont terminées.'):C()[state.notice]||C().loseSub)+'</p><div class="result-score">'+num(state.score)+'<small>'+C().score+'</small></div><div class="stats">'+stat(state.solved,C().done)+stat((state.distance/8000).toFixed(1),C().distance)+'</div>'+action('retry',C().again+icon('arrow'),'primary')+action('home',C().menu,'secondary')+career()+'</div></section>';
 if(state.mode==='shift'&&runToken){const container=document.querySelector('.result-content');container.querySelector('[data-action=retry]').insertAdjacentHTML('beforebegin','<p class="record-comparison">'+(isRecord?C().newRecord:C().best+': '+num(prior))+'</p><form id="score-form"><label for="score-name">'+L('Dein Anzeigename','Ton pseudo')+'</label><input id="score-name" required minlength="2" maxlength="20" autocomplete="nickname"><button class="secondary" type="submit">'+L('Highscore speichern','Enregistrer le score')+'</button><p id="save-status" role="status"></p></form>');document.querySelector('#score-name').value=profile.name;document.querySelector('#score-form').onsubmit=saveScore;}
 audio?.chime();
}
function hud(){
 if(screen!=='game')return;const c=C(),t=T(),el=id=>document.getElementById(id);if(!el('time'))return;
 const secs=Math.max(0,Math.ceil((180000-state.time)/1000));
 el('time').textContent=training?'—':state.mode==='free'?'∞':String(Math.floor(secs/60)).padStart(2,'0')+':'+String(secs%60).padStart(2,'0');
 el('timeLabel').textContent=training?t.practiceLabel:c.time;
 el('speed').textContent=Math.round(Math.abs(state.car.speed)*.45);el('health').style.width=state.car.health+'%';el('health').style.background=state.car.health<35?'#eb7d86':'#8cd3c4';el('health').parentElement.setAttribute('aria-valuenow',Math.round(state.car.health));
 el('siren').classList.toggle('on',state.siren);el('siren').setAttribute('aria-pressed',String(state.siren));el('sirenState').textContent=state.siren?t.on:t.off;
 let label='',title='',progress=0,hint=L('Loslassen = Stopp','Relâcher = arrêt');
 if(training){
  const n=training.step,ok=training.phase==='success';label=t.step+' '+(n+1)+'/5';title=ok?t.success:t.titles[n];progress=ok?100:n===4?training.hold/1600*100:training.progress*100;
  hint=ok?L('Bereit für die nächste Übung','Prêt pour la suite'):[L('Nach rechts ziehen','Glisse à droite'),L('Nach oben ziehen','Glisse vers le haut'),training.brakeWasMoving?L('Jetzt loslassen','Relâche maintenant'):L('Anfahren, dann loslassen','Avance, puis relâche'),L('Blaulicht antippen','Touche le gyrophare'),L('Im Ziel loslassen','Relâche dans le cercle')][n];
  const key=n+':'+ok;if(el('trainingActions').dataset.key!==key){el('trainingActions').dataset.key=key;el('trainingActions').innerHTML=ok?action('training-next',n===4?t.doneButton:L('Weiter','Suite'),'coach-next'):'';}
 }else if(state.mode==='free'){label='117 / NIGHT SHIFT';title=c.free;}
 else{
  label=c.chapter+' '+(state.mission+1)+'/3';
  if(state.mission===0){title=c.checkpoint+' '+Math.min(3,state.checkpoint+1)+'/3';progress=state.checkpoint/3*100;}
  else if(state.mission===1){title=L('Verfolgung','Poursuite')+' · '+Math.floor(state.progress*100)+'%';progress=state.progress*100;hint=state.siren?L('Beim roten Auto bleiben','Reste près de la voiture'):L('Blaulicht einschalten','Allume le gyrophare');}
  else{title=state.checkpoint===0?L('Person abholen','Prendre la personne'):L('Zum Spital','Vers l’hôpital');progress=state.progress*100;hint=state.progress>0?L('Übergabe läuft …','Transfert en cours …'):L('Im Kreis loslassen','Relâche dans le cercle');}
 }
 el('objLabel').textContent=label;el('objTitle').textContent=title;el('objProgress').style.width=progress+'%';
 const key=state.notice==='checkpoint'?'checkpointNotice':state.notice==='reset'?'resetNotice':state.notice;
 const messages={checkpoint:L('Kontrollpunkt gesichert','Point de contrôle validé'),chase:L('Verfolgung beginnt','Début de la poursuite'),rescue:L('Person abholen','Prendre la personne'),hospital:L('Weiter zum Spital','Vers l’hôpital'),collision:L('Vorsicht, Kollision','Attention, collision'),reset:L('Zurück auf der Strasse','De retour sur la route')};
 const show=!training&&state.noticeTime>0;el('toastText').textContent=messages[state.notice]||c[key]||'';el('toast').classList.toggle('show',show);el('driveTip').textContent=hint;el('driveTip').hidden=show;
 if(mapOpen)renderer.minimap(el('minimap'),state);if(el('debug'))el('debug').textContent=Math.round(fps)+' FPS · '+Math.round(state.car.x)+','+Math.round(state.car.y);
}
function act(a){if(validateAction(state,'driver',a).ok){if(!training&&runToken&&state.mode==='shift'){if(a.type==='tick'){const v=[1,a.steer,a.throttle,a.brake?1:0,a.heading],last=runSegments.at(-1);if(last&&last[0]<600&&last.slice(1).every((x,i)=>x===v[i+1]))last[0]++;else runSegments.push(v);runFrames++}else runEvents.push({frame:runFrames,action:a})}state=applyAction(state,'driver',a);return true;}return false;}
function resetJoystick(){
 const oldId=joystick.id;joystick={x:0,y:0,id:null};const zone=document.querySelector('#joystick'),stick=document.querySelector('#stick');
 if(stick)stick.style.transform='';if(zone){zone.classList.remove('holding');try{if(oldId!==null&&zone.hasPointerCapture(oldId))zone.releasePointerCapture(oldId);}catch{}}
}
function clearControls(){keys.clear();resetJoystick();braking=false;brakePointer=null;document.querySelector('#brake')?.classList.remove('on');}
function bindTouch(){
 const zone=document.querySelector('#joystick'),stick=document.querySelector('#stick');
 const move=e=>{
  if(paused||e.pointerId!==joystick.id)return;
  // Keep the captured finger until release/cancel, including outside the visible pad.
  // A stable origin avoids input jumps when mobile browser chrome changes height.
  const {cx,cy,r}=joystick.origin,dx=e.clientX-cx,dy=e.clientY-cy,len=Math.hypot(dx,dy),scale=len>r?r/len:1;
  joystick.x=dx*scale/r;joystick.y=dy*scale/r;stick.style.transform='translate('+dx*scale+'px,'+dy*scale+'px)';e.preventDefault();
 };
 zone.addEventListener('pointerdown',e=>{if(paused||joystick.id!==null||e.button>0)return;const b=zone.getBoundingClientRect();joystick.id=e.pointerId;joystick.origin={cx:b.left+b.width/2,cy:b.top+b.height/2,r:b.width*.34};try{zone.setPointerCapture(e.pointerId);}catch{}zone.classList.add('holding');move(e);audio?.unlock();});
 zone.addEventListener('pointermove',move);
 const release=e=>{if(joystick.id===e.pointerId)resetJoystick();};
 for(const type of ['pointerup','pointercancel','lostpointercapture'])zone.addEventListener(type,release);
 zone.addEventListener('contextmenu',e=>e.preventDefault());
 // Secondary touch contacts do not reliably generate click events (Chromium).
 // Handle touch taps directly; retain the normal click path for mouse/keyboard.
 const siren=document.querySelector('#siren');let sirenTouch=null,lastSirenTouch=-Infinity;
 siren.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'||paused||sirenTouch!==null)return;sirenTouch=e.pointerId;e.preventDefault();});
 siren.addEventListener('pointerup',e=>{if(e.pointerId!==sirenTouch)return;sirenTouch=null;lastSirenTouch=performance.now();e.preventDefault();const b=siren.getBoundingClientRect();if(!paused&&e.clientX>=b.left&&e.clientX<=b.right&&e.clientY>=b.top&&e.clientY<=b.bottom){act({type:'siren'});hud();audio?.unlock();}});
 siren.addEventListener('pointercancel',e=>{if(e.pointerId===sirenTouch)sirenTouch=null;});
 siren.addEventListener('click',e=>{if(e.detail!==0&&performance.now()-lastSirenTouch<800){e.preventDefault();e.stopPropagation();}});
}
function input(){
 const mag=Math.hypot(joystick.x,joystick.y),useJoy=mag>.08;
 const x=(keys.has('ArrowRight')||keys.has('KeyD')?1:0)-(keys.has('ArrowLeft')||keys.has('KeyA')?1:0);
 const y=(keys.has('ArrowDown')||keys.has('KeyS')?1:0)-(keys.has('ArrowUp')||keys.has('KeyW')?1:0);
 const useKeys=x!==0||y!==0,active=useJoy||useKeys;
 return{type:'tick',dt:1000/60,steer:0,throttle:useJoy?Math.round(Math.pow(Math.min(1,(mag-.08)/.92),1.25)*1000)/1000:useKeys?1:0,
 heading:active?Math.max(-Math.PI,Math.min(Math.PI,Math.round(Math.atan2((useJoy?joystick.y:y)/.8,useJoy?joystick.x:x)*10000)/10000)):null,
 brake:!active||keys.has('Space')};
}

function startTraining(){
 const destination={...trainingReturn};cancelPlay();trainingReturn=destination;
 selection={mode:'free',mission:0};state=applyAction(setup(['driver']),'driver',{type:'start',mode:'free',mission:0,carStyle});
 state.traffic=[];training={step:0,phase:'practice',progress:0,hold:0,brakeWasMoving:false};
 screen='game';recorded=false;lastEvent=0;gameUI();setTrainingStep(0);
}
function setTrainingStep(n){
 if(!training)return;closeModal();clearControls();
 training={step:n,phase:'practice',progress:0,hold:0,brakeWasMoving:false};
 const point=n===0?{x:184,y:2184}:n===1?{x:560,y:2184}:n===4?{x:320,y:2184}:{x:560,y:2184};
 state={...state,status:'playing',mode:'free',time:0,distance:0,score:0,solved:0,siren:false,traffic:[],noticeTime:0,cooldown:0,
  car:{...state.car,...point,a:0,speed:0,vx:0,vy:0,health:100},
  practiceTarget:n===4?{x:560,y:2184}:null};
 training.origin={...point};renderer.camera={...point};renderer.skids=[];paused=false;accumulator=0;last=performance.now();hud();
}
function practiceTick(dt){
 if(!training||training.phase!=='practice')return;
 let a=input();a.throttle=Math.min(training.step===4?.30:.65,a.throttle);
 if(training.step===2&&a.throttle>.1&&Math.abs(state.car.speed)>30)training.brakeWasMoving=true;
 state=applyAction(state,'driver',a);
 state={...state,time:0,score:0,solved:0,noticeTime:0,car:{...state.car,health:100}};
 const n=training.step;let done=false;
 if(n===0){training.progress=Math.max(0,(state.car.x-training.origin.x)/70);done=training.progress>=1;}
 if(n===1){training.progress=Math.max(0,(training.origin.y-state.car.y)/60);done=training.progress>=1;}
 if(n===2){training.progress=training.brakeWasMoving?Math.max(0,1-Math.abs(state.car.speed)/90):0;done=training.brakeWasMoving&&a.brake&&Math.abs(state.car.speed)<10&&Math.hypot(state.car.vx,state.car.vy)<15;}
 if(n===3){done=state.siren;training.progress=done?1:0;}
 if(n===4){
  const target=state.practiceTarget,near=Math.hypot(state.car.x-target.x,state.car.y-target.y)<55;
  if(near&&Math.abs(state.car.speed)<10&&Math.hypot(state.car.vx,state.car.vy)<15&&a.brake)training.hold+=dt;else training.hold=0;
  done=training.hold>=1600;
 }
 if(done){training.phase='success';training.progress=1;paused=true;clearControls();audio?.quiet();audio?.chime();hud();}
}
function nextTraining(){
 if(!training||training.phase!=='success')return;
 if(training.step<4){setTrainingStep(training.step+1);return;}
 write('night-guide-v3',true);paused=true;audio?.quiet();const t=T();
 modal('<p class="eyebrow">'+t.learned+'</p><h2>'+t.doneTitle+'</h2><p>'+t.doneText+'</p>'+action('training-finish',t.doneButton,'primary')+action('home',C().menu,'secondary'));
}
function leaveTraining(){
 const destination={...trainingReturn};write('night-guide-v3',true);prepare(destination.mode,destination.mission);
}

class Sound{
 constructor(){this.ctx=null;this.engine=null;this.siren=null;}
 unlock(){if(!sound)return;try{if(!this.ctx){this.ctx=new(window.AudioContext||window.webkitAudioContext)();const ctx=this.ctx;this.master=ctx.createGain();this.master.gain.value=.6;this.master.connect(ctx.destination);this.engine=ctx.createOscillator();this.engine.type='sawtooth';this.eg=ctx.createGain();this.eg.gain.value=0;const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=430;this.engine.connect(filter);filter.connect(this.eg);this.eg.connect(this.master);this.engine.start();this.siren=ctx.createOscillator();this.siren.type='sine';this.sg=ctx.createGain();this.sg.gain.value=0;this.siren.connect(this.sg);this.sg.connect(this.master);this.siren.start();}if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});}catch{}}
 update(s){if(!this.ctx)return;const t=this.ctx.currentTime;this.engine.frequency.setTargetAtTime(35+Math.abs(s.car.speed)*.43,t,.08);this.eg.gain.setTargetAtTime(sound?.008+Math.abs(s.car.speed)*.00005:0,t,.08);this.siren.frequency.setTargetAtTime(720+Math.sin(s.time/170)*210,t,.03);this.sg.gain.setTargetAtTime(sound&&s.siren?.025:0,t,.1);}
 quiet(){if(!this.ctx)return;this.eg.gain.setTargetAtTime(0,this.ctx.currentTime,.03);this.sg.gain.setTargetAtTime(0,this.ctx.currentTime,.03);}
 beep(f=520,d=.13){if(!sound||!this.ctx)return;const o=this.ctx.createOscillator(),g=this.ctx.createGain(),t=this.ctx.currentTime;o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.045,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(this.master);o.start(t);o.stop(t+d);}
 chime(){this.beep(523,.17);setTimeout(()=>this.beep(659,.2),100);setTimeout(()=>this.beep(784,.25),210);}
}
class NightScore{
 constructor(){this.ctx=null;this.step=0;this.next=0;this.active=false;this.timer=setInterval(()=>this.schedule(),80)}
 unlock(){if(!this.ctx){try{this.ctx=new(window.AudioContext||window.webkitAudioContext)();this.g=this.ctx.createGain();this.g.gain.value=.12;this.g.connect(this.ctx.destination)}catch{return}}if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});this.sync()}
 sync(){this.active=!!(activated&&musicEnabled&&!document.hidden);if(this.g)this.g.gain.setTargetAtTime(this.active?.12:0,this.ctx.currentTime,.12);if(this.active&&this.next<this.ctx.currentTime)this.next=this.ctx.currentTime+.06}
 tone(freq,t,d,amp,type='sine'){const o=this.ctx.createOscillator(),g=this.ctx.createGain();o.type=type;o.frequency.value=freq;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(amp,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(this.g);o.start(t);o.stop(t+d+.02)}
 schedule(){if(!this.active||!this.ctx)return;const beat=60/96/2,roots=[45,41,48,43];while(this.next<this.ctx.currentTime+.2){const root=roots[Math.floor(this.step/32)%4],freq=n=>440*2**((n-69)/12),n=[0,7,12,15,12,7,19,7][this.step%8];this.tone(freq(root+n+12),this.next,.35,.09,'triangle');if(this.step%8===0){for(const note of[0,3,7])this.tone(freq(root+note+12),this.next,2.35,.07,'sine');this.tone(freq(root),this.next,.6,.23,'triangle')}if(this.step%4===0)this.tone(62,this.next,.10,.4);if(this.step%2)this.tone(6800,this.next,.025,.035,'triangle');this.step++;this.next+=beat}}
}
let scoreMusic=new NightScore();
let audio=new Sound();
app.addEventListener('click',e=>{
 const button=e.target.closest('[data-action]');if(!button||button.disabled)return;activated=true;audio.unlock();scoreMusic.unlock();const a=button.dataset.action;
 if(a==='home')home();else if(a==='missions')missions();else if(a==='garage')garage();else if(a==='options')options();else if(a==='records')records();
 else if(a==='start')requestPrepare('shift',0);else if(a==='free')requestPrepare('free',0);else if(a.startsWith('mission-'))requestPrepare('shift',+a.split('-')[1]);
 else if(a==='training'){trainingReturn=screen==='game'&&state.status==='ready'?{...selection}:{mode:'shift',mission:0};trainingIntro();}
 else if(a==='training-go')startTraining();else if(a==='training-next')nextTraining();else if(a==='training-repeat'){if(training)setTrainingStep(training.step);}
 else if(a==='training-skip'||a==='training-finish')leaveTraining();
 else if(a==='board-retry')loadBoard();else if(a==='music'){musicEnabled=!musicEnabled;write('night-music',musicEnabled);scoreMusic.sync();options();}
 else if(a==='sound'){sound=!sound;write('night-sound',sound);if(!sound)audio.quiet();options();}
 else if(a==='motion'){reduced=!reduced;write('night-motion',reduced);applyPrefs();options();}
 else if(a==='lang'){lang=lang==='de'?'fr':'de';write('night-lang',lang);applyPrefs();if(screen==='splash')splash();else if(screen==='result')home();else({home,missions,garage,options,records}[tab]||home)();}
 else if(a==='go')go();else if(a==='pause')pause();else if(a==='resume')resume();else if(a==='retry')prepare(selection.mode,selection.mission);
 else if(a==='reset'){act({type:'reset'});resume();}
 else if(a==='end'){if(state.mode==='free')finish(true);else home();}
 else if(a==='siren'&&!paused){act({type:'siren'});hud();}
 else if(a==='toggle-map')toggleMap();else if(a==='map')showMap();else if(a==='help'||a==='help-controls')help('controls');else if(a==='help-missions')help('missions');else if(a==='brief')briefing();else if(a==='close')closeModal();
});
addEventListener('keydown',e=>{
 if(screen!=='game')return;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();
 if(e.repeat)return;
 if(e.code==='KeyP'||e.code==='Escape'){if(state.status==='playing')paused?resume():pause();return;}
 if(e.code==='KeyM'){if(state.status==='playing')paused?resume():showMap();return;}
 if(e.code==='KeyE'&&!paused){act({type:'siren'});hud();return;}
 if(!paused)keys.add(e.code);
});
addEventListener('keyup',e=>keys.delete(e.code));
for(const type of ['pointerup','pointercancel'])addEventListener(type,e=>{if(e.pointerId===joystick.id)resetJoystick();});
function fitViewport(){document.documentElement.style.setProperty('--viewport-height',(window.visualViewport?.height||innerHeight)+'px');}
fitViewport();addEventListener('resize',fitViewport);window.visualViewport?.addEventListener('resize',fitViewport);
function loseFocus(){clearControls();if(screen==='game'){if(state.status==='playing'&&!paused)pause();else if(state.status==='ready'&&document.querySelector('#count')){startToken++;home();}}}
addEventListener('blur',loseFocus);document.addEventListener('visibilitychange',()=>{if(document.hidden)loseFocus();scoreMusic.sync();});
function loop(t){
 requestAnimationFrame(loop);const dt=Math.min(100,t-last||16.67);last=t;fps=fps*.95+1000/dt*.05;
 if(screen!=='game')return;
 if(!training&&!recorded&&(state.status==='won'||state.status==='lost')){finish();return;}
 if(!paused&&state.status==='playing'){
  accumulator+=dt;while(accumulator>=1000/60){if(training)practiceTick(1000/60);else{act(input());driveIdle=Math.abs(state.car.speed)<5?driveIdle+1000/60:0;}accumulator-=1000/60;if(state.status!=='playing'||paused)break;}
  if(state.event!==lastEvent){lastEvent=state.event;if(['checkpoint','chase','rescue','hospital','finished'].includes(state.notice))audio.chime();else if(state.notice==='collision')audio.beep(90,.13);}
  if(!paused)audio.update(state);else audio.quiet();
  if(state.status==='won'||state.status==='lost'){finish();return;}
 }
 renderer.render(state,t,reduced);
 if(t-lastHud>100){hud();lastHud=t;}frames++;
}
applyPrefs();splash();requestAnimationFrame(loop);
window.__night={getState:()=>structuredClone(state),getScreen:()=>({screen,tab,paused,training:training?{step:training.step,phase:training.phase}:null}),getFPS:()=>fps,getInput:()=>({...input()}),getProjection:()=>renderer?{car:renderer.project(state.car.x,state.car.y),target:renderer.target(state)?renderer.project(renderer.target(state).x,renderer.target(state).y):null,zoom:renderer.zoom}:null,profile:()=>({...profile}),capture:()=>({frames:runFrames,segments:runSegments,events:runEvents}),audio:()=>({music:musicEnabled,sound,active:scoreMusic.active})};
