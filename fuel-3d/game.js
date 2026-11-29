(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const game=document.querySelector('.game');
  const surface=$('touchSurface');
  const truck=$('truck'),tree=$('tree'),bogdan=$('bogdan');
  const query=new URLSearchParams(location.search);
  const embedded=query.get('embedded')==='1';
  const fuelMusic=$('fuelMusic');
  fuelMusic.volume=.18;
  const bogdanLaugh=$('bogdanLaugh');
  bogdanLaugh.volume=.55;
  let laughContext=null,laughBuffer=null,laughLoading=null;
  function unlockBogdanLaugh(){
    const AudioContextClass=window.AudioContext||window.webkitAudioContext;
    if(!AudioContextClass)return;
    try{
      if(!laughContext)laughContext=new AudioContextClass();
      if(laughContext.state!=='running')laughContext.resume().catch(error=>console.warn('Bogdan laugh audio unlock failed:',error));
      if(!laughBuffer&&!laughLoading)laughLoading=fetch(bogdanLaugh.src).then(response=>{
        if(!response.ok)throw new Error(`laugh audio ${response.status}`);
        return response.arrayBuffer();
      }).then(bytes=>laughContext.decodeAudioData(bytes)).then(buffer=>{laughBuffer=buffer;})
        .catch(error=>{laughLoading=null;console.warn('Bogdan laugh audio could not load:',error);});
    }catch(error){console.warn('Bogdan laugh audio unavailable:',error);}
  }
  function playBogdanLaugh(){
    if(laughContext&&laughBuffer&&laughContext.state==='running'){
      const source=laughContext.createBufferSource(),gain=laughContext.createGain();
      source.buffer=laughBuffer;gain.gain.value=.55;source.connect(gain).connect(laughContext.destination);source.start();return;
    }
    bogdanLaugh.currentTime=0;bogdanLaugh.play().catch(error=>console.warn('Bogdan laugh playback failed:',error));
  }
  const language=query.get('lang')==='ro'?'ro':'de';
  const words={
    de:{title:'Diesel tanken',eyebrow:'TRANS-O-FLEX · TANKPAUSE',fuel:'DIESEL',points:'PUNKTE',time:'ZEIT',instruction:'Zieh die Zapfpistole zum Tankdeckel.',instructionSmall:'Wenn Bogdan den Schlauch wegnimmt, verbinde ihn erneut.',introEyebrow:'TANKPOOL24 · TANKSPIEL',introTitle:'Volltanken.<br><em>Wenn Bogdan dich lässt.</em>',introCopy:'Zieh die Zapfpistole von der Säule zum Tankdeckel des Transporters. Bogdan kommt hinter dem Baum hervor, nimmt den Schlauch ab und wirft ihn zurück.',ruleFuel:'⛽ +2 Liter und +4 Punkte pro Sekunde',ruleTime:'⏱ 30 Sekunden Zeit',start:'Tanken starten',again:'Noch einmal spielen',continue:'Weiter zur Tour',resultEyebrow:'TANKPAUSE BEENDET',resultTitle:'Weiter geht’s!',resultCopy:'{fuel} Liter getankt und {points} Punkte gesammelt. {stolen}',stolen:'Bogdan hat den Schlauch erwischt!',safe:'Bogdan konnte dich nicht aufhalten.',ready:'Zieh die Zapfpistole zum Tankdeckel am Fahrerhaus.',connected:'Angeschlossen! +2 Liter und +4 Punkte pro Sekunde.',approach:'Bogdan kommt! Er will den Schlauch.',grab:'Bogdan hat die Zapfpistole abgezogen!',thrown:'Bogdan hat den Schlauch zurückgeworfen. Schließ ihn erneut an!',missed:'Zieh die Zapfpistole bis zum leuchtenden Tankdeckel.'},
    ro:{title:'Alimentează duba',eyebrow:'TRANS-O-FLEX · PAUZĂ DE ALIMENTARE',fuel:'MOTORINĂ',points:'PUNCTE',time:'TIMP',instruction:'Trage pistolul de alimentare spre rezervor.',instructionSmall:'Dacă Bogdan smulge furtunul, conectează-l din nou.',introEyebrow:'TANKPOOL24 · JOC DE ALIMENTARE',introTitle:'Alimentează duba.<br><em>Dacă te lasă Bogdan.</em>',introCopy:'Trage pistolul de la pompă la rezervorul dubei. Bogdan iese de după brad, smulge furtunul și îl aruncă înapoi.',ruleFuel:'⛽ +2 litri și +4 puncte pe secundă',ruleTime:'⏱ Ai 30 de secunde',start:'Începe alimentarea',again:'Joacă din nou',continue:'Continuă traseul',resultEyebrow:'ALIMENTARE ÎNCHEIATĂ',resultTitle:'Pornim la drum!',resultCopy:'Ai alimentat {fuel} L și ai câștigat {points} puncte. {stolen}',stolen:'Bogdan a reușit să smulgă furtunul!',safe:'Bogdan nu a reușit să te oprească.',ready:'Trage pistolul spre rezervorul de lângă cabina șoferului.',connected:'Conectat! +2 L și +4 puncte pe secundă.',approach:'Vine Bogdan! Vrea să ia furtunul.',grab:'Bogdan a smuls pistolul de alimentare!',thrown:'Bogdan a aruncat furtunul înapoi. Conectează-l din nou!',missed:'Trage pistolul până la capacul luminos al rezervorului.'}
  };
  function t(key,values={}){let value=words[language][key];for(const [name,v] of Object.entries(values))value=value.replaceAll(`{${name}}`,v);return value;}
  function notify(points,fuel){if(embedded)parent.postMessage({type:'tankpool-refuel-complete',points,fuel},'*');}
  function localize(){
    document.documentElement.lang=language;document.title=`Tankpool24 · ${t('title')}`;
    for(const id of ['eyebrow','fuelLabel','pointsLabel','timeLabel','instruction','instructionSmall','introEyebrow','introCopy','ruleFuel','ruleTime','resultEyebrow'])
      $(id).textContent=t(id==='fuelLabel'?'fuel':id==='pointsLabel'?'points':id==='timeLabel'?'time':id);
    $('sceneTitle').textContent=t('title');$('introTitle').innerHTML=t('introTitle');$('start').textContent=t('start');
    $('again').textContent=embedded?t('continue'):t('again');
    surface.setAttribute('aria-label',t('instruction'));
  }
  localize();

  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  let pump={x:0,y:0},tank={x:0,y:0},nozzle={x:0,y:0};
  let truckBox={x:0,y:0,w:0,h:0},treeBox={x:0,y:0,w:0,h:0};
  let width=0,height=0,portrait=false,dragging=false,pointerId=null;
  let mode='ready',seconds=30,fuel=0,points=0,connected=false,stolen=false;
  let sceneTime=0,lastFrame=0,startTime=0,lastFuelTime=0,fuelMs=0,nextBogdanAt=Infinity;
  let bogdanMode='hide',bogdanAt=0,throwAt=0,feedbackUntil=0,bogdanX=0;
  function layout(){
    const w=game.clientWidth,h=game.clientHeight;
    if(w===width&&h===height)return;
    const oldPump=pump;
    width=w;height=h;portrait=w/h<1.05;
    if(portrait){
      const truckW=w*.75,truckH=truckW/2;
      truckBox={x:w*.24,y:h*.49,w:truckW,h:truckH};
      const treeW=w*.25,treeH=treeW*1.5;
      treeBox={x:w*.23,y:truckBox.y-treeH*.78,w:treeW,h:treeH};
      pump={x:w*.16,y:h*.56};
    }else{
      const truckW=h<520?Math.min(w*.59,h*1.15):w*.59,truckH=truckW/2;
      truckBox={x:w*.34,y:h*(h<520?.18:.32),w:truckW,h:truckH};
      const treeW=truckW*.25,treeH=treeW*1.5;
      treeBox={x:truckBox.x-treeW*.59,y:truckBox.y-treeH*.37,w:treeW,h:treeH};
      pump={x:w*.18,y:h*.58};
    }
    tank={x:truckBox.x+truckBox.w*.755,y:truckBox.y+truckBox.h*.73};
    for(const [el,box] of [[truck,truckBox],[tree,treeBox]]){
      el.style.left=`${box.x}px`;el.style.top=`${box.y}px`;
      el.style.width=`${box.w}px`;el.style.height=`${box.h}px`;
    }
    $('tankTarget').style.left=`${tank.x}px`;$('tankTarget').style.top=`${tank.y}px`;
    $('pumpTarget').style.left=`${pump.x}px`;$('pumpTarget').style.top=`${pump.y}px`;
    if(connected)nozzle={...tank};
    else if(!dragging&&bogdanMode!=='throw'&&(!oldPump.x||Math.hypot(nozzle.x-oldPump.x,nozzle.y-oldPump.y)<4))nozzle={...pump};
  }
  function status(text,kind='good'){
    const el=$('feedback');el.textContent=text;el.className=`feedback show ${kind}`;feedbackUntil=sceneTime+2.1;
  }
  function stats(){
    $('fuel').textContent=`${fuel} L`;$('points').textContent=points;
    $('timer').textContent=`0:${String(seconds).padStart(2,'0')}`;
    $('timer').parentElement.classList.toggle('urgent',seconds<10);
    $('fuelFill').style.width=`${Math.min(100,fuel/60*100)}%`;
  }
  function start(){
    layout();mode='playing';seconds=30;fuel=0;points=0;connected=false;stolen=false;dragging=false;
    unlockBogdanLaugh();
    if(!embedded){fuelMusic.currentTime=0;fuelMusic.play().catch(()=>{});}
    bogdanLaugh.pause();bogdanLaugh.currentTime=0;
    sceneTime=0;fuelMs=0;bogdanMode='hide';nextBogdanAt=Infinity;
    startTime=lastFuelTime=performance.now();nozzle={...pump};
    $('intro').hidden=true;$('result').hidden=true;$('stats').hidden=false;$('bottomBar').hidden=false;
    $('tankTarget').classList.remove('connected');$('feedback').className='feedback';
    stats();status(t('ready'));
  }
  function finish(){
    if(mode!=='playing')return;
    mode='finished';connected=false;dragging=false;bogdanMode='hide';nozzle={...pump};
    if(!embedded)fuelMusic.pause();
    $('tankTarget').classList.remove('connected');
    $('resultTitle').textContent=t('resultTitle');$('resultEyebrow').textContent=t('resultEyebrow');
    $('resultCopy').textContent=t('resultCopy',{fuel,points,stolen:t(stolen?'stolen':'safe')});
    $('result').hidden=false;stats();
  }
  function update(now,dt){
    sceneTime+=dt;
    if(mode==='playing'){
      seconds=Math.max(0,30-Math.floor((now-startTime)/1000));
      if(connected){
        fuelMs+=Math.max(0,Math.min(now,startTime+30000)-lastFuelTime);
        while(fuelMs>=1000){fuelMs-=1000;fuel+=2;points+=4;}
      }
      lastFuelTime=now;stats();
      if(now-startTime>=30000){finish();return;}
      if(connected&&bogdanMode==='hide'&&now>=nextBogdanAt){bogdanMode='approach';bogdanAt=now;status(t('approach'),'bad');}
      if(bogdanMode==='approach'&&now-bogdanAt>=950){
        bogdanMode='grab';bogdanAt=now;connected=false;stolen=true;fuelMs=0;nozzle={...tank};
        $('tankTarget').classList.remove('connected');playBogdanLaugh();status(t('grab'),'bad');
      }else if(bogdanMode==='grab'&&now-bogdanAt>=300){bogdanMode='throw';throwAt=now;}
      else if(bogdanMode==='throw'){
        const v=clamp((now-throwAt)/850,0,1);
        nozzle={x:tank.x+(pump.x-tank.x)*v,y:tank.y+(pump.y-tank.y)*v-95*Math.sin(Math.PI*v)};
        if(v>=1){nozzle={...pump};bogdanMode='retreat';bogdanAt=now;status(t('thrown'),'bad');}
      }else if(bogdanMode==='retreat'&&now-bogdanAt>=850){bogdanMode='hide';nextBogdanAt=Infinity;}
    }
    if(feedbackUntil&&sceneTime>=feedbackUntil){$('feedback').className='feedback';feedbackUntil=0;}
    const origin=treeBox.x+treeBox.w*.5;
    const destination=tank.x-truckBox.h*.19;
    if(bogdanMode==='approach')bogdanX=origin+(destination-origin)*clamp((now-bogdanAt)/950,0,1);
    else if(bogdanMode==='grab'||bogdanMode==='throw')bogdanX=destination;
    else if(bogdanMode==='retreat')bogdanX=destination+(origin-destination)*clamp((now-bogdanAt)/850,0,1);
  }
  function drawHose(){
    const end=connected?tank:nozzle,dx=end.x-pump.x,sag=clamp(Math.abs(dx)*.15,12,70);
    const path=`M ${pump.x} ${pump.y} C ${pump.x+dx*.2} ${pump.y+sag}, ${pump.x+dx*.7} ${end.y+sag*.7}, ${end.x} ${end.y}`;
    $('hoseShadow').setAttribute('d',path);$('hose').setAttribute('d',path);
    $('nozzle').setAttribute('transform',`translate(${end.x} ${end.y}) rotate(${connected?-18:dragging?12:-30})`);
    $('tankTarget').classList.toggle('connected',connected);
    $('pumpTarget').hidden=connected;
  }
  function drawBogdan(now){
    if(bogdanMode==='hide'){bogdan.style.opacity='0';return;}
    // A person is roughly half as tall as this box van in the same image plane.
    const size=truckBox.h*.53,bodyW=size*.67,feet=truckBox.y+truckBox.h*.98;
    bogdan.style.width=`${bodyW}px`;bogdan.style.height=`${size}px`;
    bogdan.style.left=`${bogdanX-bodyW*.5}px`;bogdan.style.top=`${feet-size}px`;
    const bounce=Math.abs(Math.sin(now/90))*Math.min(3,size*.018);
    const tilt=bogdanMode==='grab'?-7:bogdanMode==='approach'?5:bogdanMode==='retreat'?-5:0;
    bogdan.style.transform=`translateY(${-bounce}px) scaleX(${bogdanMode==='retreat'?-1:1}) rotate(${tilt}deg)`;
    bogdan.style.opacity=bogdanMode==='approach'?String(clamp((now-bogdanAt)/250,0,1)):bogdanMode==='retreat'?String(clamp((bogdanAt+850-now)/250,0,1)):'1';
  }
  function frame(now){
    const dt=Math.min((now-lastFrame)/1000||0,.05);lastFrame=now;
    layout();update(now,dt);drawHose();drawBogdan(now);
    requestAnimationFrame(frame);
  }
  function point(e){const r=surface.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top};}
  surface.addEventListener('pointerdown',e=>{
    if(mode!=='playing'||connected||bogdanMode==='throw'||bogdanMode==='grab')return;
    if(laughContext?.state!=='running')unlockBogdanLaugh();
    const p=point(e);
    if(Math.hypot(p.x-nozzle.x,p.y-nozzle.y)>Math.max(38,width<650?50:42))return;
    dragging=true;pointerId=e.pointerId;nozzle=p;surface.setPointerCapture(e.pointerId);
    surface.classList.add('dragging');e.preventDefault();
  });
  surface.addEventListener('pointermove',e=>{
    if(!dragging||e.pointerId!==pointerId)return;nozzle=point(e);e.preventDefault();
  });
  function release(e,cancel=false){
    if(!dragging||e.pointerId!==pointerId)return;
    dragging=false;surface.classList.remove('dragging');const p=point(e);pointerId=null;
    if(cancel){nozzle={...pump};return;}
    if(Math.hypot(p.x-tank.x,p.y-tank.y)<Math.max(52,width<650?58:64)){
      connected=true;nozzle={...tank};fuelMs=0;lastFuelTime=performance.now();
      nextBogdanAt=lastFuelTime+2400+Math.random()*900;bogdanMode='hide';status(t('connected'));
    }else{nozzle={...pump};status(t('missed'),'bad');}
    e.preventDefault();
  }
  surface.addEventListener('pointerup',e=>release(e));
  surface.addEventListener('pointercancel',e=>release(e,true));
  $('start').addEventListener('click',start);
  $('again').addEventListener('click',()=>{if(mode!=='finished')return;if(embedded)notify(points,fuel);else start();});
  requestAnimationFrame(frame);
})();
