(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const canvas = $('scene');
  const andrejSprite = $('andrejSprite');
  const andrejParts = {
    legLeft: $('andrejLegLeft'), legRight: $('andrejLegRight'),
    armLeft: $('andrejArmLeft'), armRight: $('andrejArmRight'), body: $('andrejBody')
  };
  const params=new URLSearchParams(window.location.search);
  const embedded=params.get('embedded')==='1';
  const loadingMusic=$('loadingMusic');
  loadingMusic.volume=.18;
  const andrejLaugh=$('andrejLaugh');
  andrejLaugh.volume=.55;
  let laughContext=null,laughBuffer=null,laughLoading=null;
  function unlockAndrejLaugh(){
    const AudioContextClass=window.AudioContext||window.webkitAudioContext;
    if(!AudioContextClass)return;
    try{
      if(!laughContext)laughContext=new AudioContextClass();
      if(laughContext.state!=='running')laughContext.resume().catch(error=>console.warn('Andrej laugh audio unlock failed:',error));
      if(!laughBuffer&&!laughLoading)laughLoading=fetch(andrejLaugh.src).then(response=>{
        if(!response.ok)throw new Error(`laugh audio ${response.status}`);
        return response.arrayBuffer();
      }).then(bytes=>laughContext.decodeAudioData(bytes)).then(buffer=>{laughBuffer=buffer;})
        .catch(error=>{laughLoading=null;console.warn('Andrej laugh audio could not load:',error);});
    }catch(error){console.warn('Andrej laugh audio unavailable:',error);}
  }
  let lastLaughAt=-Infinity;
  function playAndrejLaugh(){
    const now=performance.now();
    if(now-lastLaughAt<1500)return;
    lastLaughAt=now;
    if(laughContext&&laughBuffer&&laughContext.state==='running'){
      const source=laughContext.createBufferSource(),gain=laughContext.createGain();
      source.buffer=laughBuffer;gain.gain.value=.55;source.connect(gain).connect(laughContext.destination);source.start();return;
    }
    andrejLaugh.currentTime=0;andrejLaugh.play().catch(error=>console.warn('Andrej laugh playback failed:',error));
  }
  const language=embedded?(params.get('lang')==='ro'?'ro':'de'):'ru';
  const BOX_COUNT=embedded?14:10,TIME_LIMIT=embedded?30:60;
  const copy={
    ru:{title:'Погрузка фургона',eyebrow:'ОТДЕЛЬНАЯ 3D-МИНИ-ИГРА',boxes:'КОРОБКИ',points:'ОЧКИ',time:'ВРЕМЯ',van:'КУЗОВ',blocked:'Андрей у входа!',instruction:'Возьмите коробку из синей тележки и перетащите её в кузов.',instructionSmall:'Андрей всё время ходит перед входом — ловите момент.',startEyebrow:'TRANS-O-FLEX · ПОГРУЗКА',startTitle:'Коробки ждут.<br><em>Андрей — нет.</em>',startCopy:'Перенесите {count} обычных коробок из синей тележки в фургон. Андрей всё время ходит перед входом!',ruleDrag:'☝ Перетаскивайте пальцем или мышью',ruleTime:'⏱ У вас {time} секунд',start:'Начать погрузку',again:'Сыграть ещё раз',continue:'Продолжить маршрут',ready:'МАРШРУТ ГОТОВ',expired:'ВРЕМЯ ВЫШЛО',won:'Фургон загружен!',lost:'Не все коробки успели',wonCopy:'Все {count} коробок в машине. {score} очков! Андрей так и не понял, как вы проскочили мимо него.',lostCopy:'Успели загрузить {loaded} из {count} коробок. Вы заработали {score} очков.',last:'Последняя коробка на месте!',scored:'Коробка в кузове! +10 · осталось {remaining}',missed:'Перетащите коробку внутрь открытого кузова',blockLines:['Андрей опять встал прямо у входа!','Эй, коробка не проходит — Андрей здесь!','Андрей: «Я только на секундочку!»'],webgl:'Не удалось включить WebGL. Откройте игру в современном браузере с аппаратным ускорением.'},
    de:{title:'Transporter beladen',eyebrow:'3D-LADESPIEL',boxes:'KARTONS',points:'PUNKTE',time:'ZEIT',van:'LADERAUM',blocked:'Andrej steht im Weg!',instruction:'Zieh die Kartons aus dem blauen Rollcontainer in den Transporter.',instructionSmall:'Andrej läuft ständig vor der Öffnung. Warte auf den richtigen Moment.',startEyebrow:'TRANS-O-FLEX · BELADUNG',startTitle:'Die Kartons warten.<br><em>Andrej nicht.</em>',startCopy:'Lade {count} Kartons in den Transporter. Andrej läuft ständig vor der Öffnung!',ruleDrag:'☝ Mit Finger oder Maus ziehen',ruleTime:'⏱ Du hast {time} Sekunden',start:'Beladung starten',again:'Noch einmal spielen',continue:'Weiter zur Tour',ready:'TOUR BEREIT',expired:'ZEIT ABGELAUFEN',won:'Transporter beladen!',lost:'Nicht alle Kartons geschafft',wonCopy:'Alle {count} Kartons sind im Transporter. {score} Punkte für die Tour!',lostCopy:'Du hast {loaded} von {count} Kartons eingeladen und {score} Punkte für die Tour gesammelt.',last:'Der letzte Karton ist drin!',scored:'Karton eingeladen! +10 · noch {remaining}',missed:'Zieh den Karton in den offenen Laderaum.',blockLines:['Andrej steht wieder im Weg!','Der Karton kommt nicht durch — Andrej ist da!','Andrej: „Nur ganz kurz!“'],webgl:'WebGL ist nicht verfügbar. Öffne das Spiel in einem aktuellen Browser mit Grafikbeschleunigung.'},
    ro:{title:'Încarcă duba',eyebrow:'JOC 3D DE ÎNCĂRCARE',boxes:'CUTII',points:'PUNCTE',time:'TIMP',van:'DUBĂ',blocked:'Andrej blochează intrarea!',instruction:'Trage cutiile din căruciorul albastru în dubă.',instructionSmall:'Andrej trece mereu prin fața intrării. Prinde momentul potrivit.',startEyebrow:'TRANS-O-FLEX · ÎNCĂRCARE',startTitle:'Cutiile așteaptă.<br><em>Andrej nu.</em>',startCopy:'Încarcă {count} cutii în dubă. Andrej trece mereu prin fața intrării!',ruleDrag:'☝ Trage cu degetul sau mouse-ul',ruleTime:'⏱ Ai {time} de secunde',start:'Începe încărcarea',again:'Joacă din nou',continue:'Continuă traseul',ready:'TRASEU PREGĂTIT',expired:'TIMPUL A EXPIRAT',won:'Duba este încărcată!',lost:'Nu ai încărcat toate cutiile',wonCopy:'Toate cele {count} cutii sunt în dubă. {score} puncte pentru traseu!',lostCopy:'Ai încărcat {loaded} din {count} cutii și ai câștigat {score} puncte pentru traseu.',last:'Ultima cutie este la locul ei!',scored:'Cutie încărcată! +10 · au rămas {remaining}',missed:'Trage cutia în compartimentul deschis al dubei.',blockLines:['Andrej blochează din nou intrarea!','Cutia nu trece — Andrej este aici!','Andrej: „Doar o clipă!“'],webgl:'WebGL nu este disponibil. Deschide jocul într-un browser actual cu accelerare grafică.'}
  };
  function t(key,values={}){let value=copy[language][key];if(typeof value==='string')for(const [name,number] of Object.entries(values))value=value.replaceAll(`{${name}}`,number);return value;}
  function notify(type,details={}){if(embedded)window.parent.postMessage({channel:'transoflex-loading-3d',type,...details},'*');}
  function applyCopy(){
    document.documentElement.lang=language;document.title=`${t('title')} · Trans-o-Flex`;
    $('eyebrow').textContent=t('eyebrow');$('sceneTitle').textContent=t('title');
    $('boxesLabel').textContent=t('boxes');$('pointsLabel').textContent=t('points');$('timeLabel').textContent=t('time');
    $('cageLabel').textContent=t('boxes');$('vanLabel').textContent=t('van');$('blockedLabel').textContent=t('blocked');
    $('instruction').textContent=t('instruction');$('instructionSmall').textContent=t('instructionSmall');
    $('startEyebrow').textContent=t('startEyebrow');$('startTitle').innerHTML=t('startTitle');
    $('startCopy').textContent=t('startCopy',{count:BOX_COUNT});$('ruleDrag').textContent=t('ruleDrag');$('ruleTime').textContent=t('ruleTime',{time:TIME_LIMIT});
    $('start').textContent=t('start');$('again').textContent=embedded?t('continue'):t('again');
    $('restart').title=t('again');$('restart').setAttribute('aria-label',t('again'));
    $('webglErrorText').textContent=t('webgl');$('webglContinue').textContent=t('continue');
    $('scene').setAttribute('aria-label',t('instruction'));
    $('andrejSprite').setAttribute('aria-label',t('blocked'));
    if(embedded)$('restart').hidden=true;
  }
  applyCopy();
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: false });
  if (!gl) {
    $('webglError').hidden=false;
    if(embedded){$('webglContinue').hidden=false;$('webglContinue').addEventListener('click',()=>{notify('finished',{loaded:0,score:0});notify('continue');});}
    return;
  }

  const vertexSource = `
    attribute vec3 aPosition;
    attribute vec3 aNormal;
    attribute vec2 aUV;
    uniform mat4 uModel;
    uniform mat4 uViewProjection;
    varying vec3 vNormal;
    varying vec3 vWorld;
    varying vec2 vUV;
    void main(){
      vec4 world = uModel * vec4(aPosition, 1.0);
      vWorld = world.xyz;
      vNormal = normalize(mat3(uModel) * aNormal);
      vUV = aUV;
      gl_Position = uViewProjection * world;
    }
  `;
  const fragmentSource = `
    precision mediump float;
    varying vec3 vNormal;
    varying vec3 vWorld;
    varying vec2 vUV;
    uniform vec3 uColor;
    uniform vec3 uCamera;
    uniform sampler2D uTexture;
    uniform float uTextured;
    uniform float uAlpha;
    uniform float uEmissive;
    void main(){
      vec4 tex = texture2D(uTexture, vUV);
      vec3 base = uColor * mix(vec3(1.0), tex.rgb, uTextured);
      float lambert = max(dot(normalize(vNormal), normalize(vec3(-0.35, 0.82, 0.52))), 0.0);
      float hemi = 0.66 + 0.10 * max(normalize(vNormal).y, 0.0);
      vec3 result = mix(base * (hemi + lambert * 0.42), base, uEmissive);
      float fog = smoothstep(22.0, 44.0, distance(vWorld, uCamera));
      result = mix(result, vec3(0.70, 0.78, 0.82), fog * 0.38);
      gl_FragColor = vec4(result, uAlpha * mix(1.0, tex.a, uTextured));
    }
  `;
  function shader(type, source) {
    const result = gl.createShader(type);
    gl.shaderSource(result, source);
    gl.compileShader(result);
    if (!gl.getShaderParameter(result, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(result));
    return result;
  }
  const program = gl.createProgram();
  gl.attachShader(program, shader(gl.VERTEX_SHADER, vertexSource));
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, fragmentSource));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const u = {
    position: gl.getAttribLocation(program, 'aPosition'), normal: gl.getAttribLocation(program, 'aNormal'), uv: gl.getAttribLocation(program, 'aUV'),
    model: gl.getUniformLocation(program, 'uModel'), vp: gl.getUniformLocation(program, 'uViewProjection'),
    color: gl.getUniformLocation(program, 'uColor'), camera: gl.getUniformLocation(program, 'uCamera'),
    texture: gl.getUniformLocation(program, 'uTexture'), textured: gl.getUniformLocation(program, 'uTextured'),
    alpha: gl.getUniformLocation(program, 'uAlpha'), emissive: gl.getUniformLocation(program, 'uEmissive')
  };

  function makeMesh(pos, norm, uv, faces) {
    const buffer = data => { const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);return b; };
    const vertex=buffer(pos), normal=buffer(norm), texcoord=buffer(uv), indices=gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,indices);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(faces),gl.STATIC_DRAW);
    return {vertex,normal,texcoord,indices,count:faces.length};
  }
  function boxMesh() {
    const p=[],n=[],t=[],f=[];
    const faces=[
      [[0,0,1],[[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5]]],
      [[0,0,-1],[[.5,-.5,-.5],[-.5,-.5,-.5],[-.5,.5,-.5],[.5,.5,-.5]]],
      [[1,0,0],[[.5,-.5,.5],[.5,-.5,-.5],[.5,.5,-.5],[.5,.5,.5]]],
      [[-1,0,0],[[-.5,-.5,-.5],[-.5,-.5,.5],[-.5,.5,.5],[-.5,.5,-.5]]],
      [[0,1,0],[[-.5,.5,.5],[.5,.5,.5],[.5,.5,-.5],[-.5,.5,-.5]]],
      [[0,-1,0],[[-.5,-.5,-.5],[.5,-.5,-.5],[.5,-.5,.5],[-.5,-.5,.5]]]
    ];
    for (const [normal, corners] of faces) {
      const k=p.length/3;
      for(let i=0;i<4;i++){p.push(...corners[i]);n.push(...normal);t.push(i===1||i===2?1:0,i>=2?1:0);}
      f.push(k,k+1,k+2,k,k+2,k+3);
    }
    return makeMesh(p,n,t,f);
  }
  function sphereMesh(rings=10,segments=14) {
    const p=[],n=[],t=[],f=[];
    for(let j=0;j<=rings;j++) for(let i=0;i<=segments;i++){
      const a=i*2*Math.PI/segments,b=j*Math.PI/rings;
      const x=Math.sin(b)*Math.cos(a),y=Math.cos(b),z=Math.sin(b)*Math.sin(a);
      p.push(x,y,z);n.push(x,y,z);t.push(i/segments,1-j/rings);
    }
    for(let j=0;j<rings;j++)for(let i=0;i<segments;i++){
      const a=j*(segments+1)+i,b=a+segments+1;f.push(a,b,a+1,b,b+1,a+1);
    }
    return makeMesh(p,n,t,f);
  }
  function cylinderMesh(sides=16) {
    const p=[],n=[],t=[],f=[];
    for(let i=0;i<sides;i++){
      const a=i*2*Math.PI/sides,b=(i+1)*2*Math.PI/sides,k=p.length/3;
      const ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
      p.push(ca,-.5,sa,cb,-.5,sb,cb,.5,sb,ca,.5,sa);
      n.push(ca,0,sa,cb,0,sb,cb,0,sb,ca,0,sa);
      t.push(0,0,1,0,1,1,0,1);f.push(k,k+1,k+2,k,k+2,k+3);
      const h=p.length/3;
      p.push(0,.5,0,ca,.5,sa,cb,.5,sb);n.push(0,1,0,0,1,0,0,1,0);t.push(.5,.5,0,0,1,0);f.push(h,h+1,h+2);
    }
    return makeMesh(p,n,t,f);
  }
  const quad=makeMesh([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],[0,0,1,0,0,1,0,0,1,0,0,1],[0,0,1,0,1,1,0,1],[0,1,2,0,2,3]);
  const meshes={box:boxMesh(),sphere:sphereMesh(),cylinder:cylinderMesh(),quad};

  function makeTexture(source) {
    const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    return tex;
  }
  const whitePixel=new Uint8Array([255,255,255,255]);
  const whiteTexture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,whiteTexture);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,whitePixel);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);

  function logoTexture() {
    const c=document.createElement('canvas');c.width=1024;c.height=360;
    const ctx=c.getContext('2d');
    ctx.fillStyle='#f17800';ctx.beginPath();ctx.arc(160,150,100,.32*Math.PI,1.72*Math.PI);ctx.lineWidth=43;ctx.strokeStyle='#f17800';ctx.stroke();
    ctx.fillRect(153,185,205,39);ctx.beginPath();ctx.moveTo(359,185);ctx.lineTo(400,204);ctx.lineTo(359,224);ctx.closePath();ctx.fill();
    ctx.fillStyle='#454b51';ctx.font='italic 900 105px Arial, sans-serif';ctx.fillText('trans-o-flex',390,215,610);
    return makeTexture(c);
  }
  const logo=logoTexture();

  function rgb(hex){const h=hex.replace('#','');return [0,2,4].map(i=>parseInt(h.slice(i,i+2),16)/255);}
  const colorCache=new Map();
  function tint(hex){if(!colorCache.has(hex))colorCache.set(hex,rgb(hex));return colorCache.get(hex);}
  const C={
    floor:'#aeb9bf',floorLine:'#88979d',wall:'#d8e0e3',wallLine:'#b3c2ca',yellow:'#f2bd3b',
    white:'#f7f8f6',vanShadow:'#cdd4d6',vanTrim:'#66757d',interior:'#b9c2c5',innerWall:'#e7ebeb',
    black:'#26333a',window:'#37586b',steel:'#858e92',blue:'#1260b4',blueLight:'#3380ca',
    cardboard:'#c48d55',cardboardAlt:'#b77c43',cardTop:'#d6a46d',tape:'#ead5ad',orange:'#ee7e00',
    skin:'#e4b692',hair:'#d9dedc',trousers:'#444b53',shirt:'#f1840c',glasses:'#28333b',
    good:'#50caa0',red:'#e65f4a'
  };
  function matMul(a,b){const out=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)out[c*4+r]+=a[k*4+r]*b[c*4+k];return out;}
  function perspective(fov,aspect,near,far){const f=1/Math.tan(fov/2),n=1/(near-far);return new Float32Array([f/aspect,0,0,0,0,f,0,0,0,0,(far+near)*n,-1,0,0,2*far*near*n,0]);}
  function lookAt(eye,target){
    const unit=v=>{const l=Math.hypot(...v);return v.map(x=>x/l);};
    const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
    const z=unit(eye.map((v,i)=>v-target[i])),x=unit(cross([0,1,0],z)),y=cross(z,x);
    return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,
      -x.reduce((s,v,i)=>s+v*eye[i],0),-y.reduce((s,v,i)=>s+v*eye[i],0),-z.reduce((s,v,i)=>s+v*eye[i],0),1]);
  }
  function model(x,y,z,sx,sy,sz,angle=0){const c=Math.cos(angle),s=Math.sin(angle);return new Float32Array([c*sx,0,-s*sx,0,0,sy,0,0,s*sz,0,c*sz,0,x,y,z,1]);}
  function invert(m){
    const a=Array.from({length:4},(_,r)=>Array.from({length:8},(_,c)=>c<4?m[c*4+r]:Number(c-4===r)));
    for(let col=0;col<4;col++){
      let pivot=col;for(let r=col+1;r<4;r++)if(Math.abs(a[r][col])>Math.abs(a[pivot][col]))pivot=r;
      [a[col],a[pivot]]=[a[pivot],a[col]];
      const d=a[col][col];if(Math.abs(d)<1e-8)return null;
      for(let c=0;c<8;c++)a[col][c]/=d;
      for(let r=0;r<4;r++)if(r!==col){const f=a[r][col];for(let c=0;c<8;c++)a[r][c]-=f*a[col][c];}
    }
    const out=new Float32Array(16);for(let r=0;r<4;r++)for(let c=0;c<4;c++)out[c*4+r]=a[r][c+4];return out;
  }
  function transform(m,v){const q=[];for(let r=0;r<4;r++)q[r]=m[r]*v[0]+m[4+r]*v[1]+m[8+r]*v[2]+m[12+r]*v[3];return q;}

  let camera=[-8,6,12],vp,invVP;
  const opaque=[],translucent=[];
  function draw(shape,x,y,z,sx,sy,sz,hex,opts={}){
    const item={shape:meshes[shape],matrix:model(x,y,z,sx,sy,sz,opts.angle||0),color:tint(hex),texture:opts.texture||whiteTexture,
      textured:!!opts.texture,alpha:opts.alpha??1,emissive:opts.emissive??0,transparent:!!opts.texture||opts.alpha<1,dist:0};
    (item.transparent?translucent:opaque).push(item);
  }
  function renderItem(item){
    gl.bindBuffer(gl.ARRAY_BUFFER,item.shape.vertex);gl.vertexAttribPointer(u.position,3,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ARRAY_BUFFER,item.shape.normal);gl.vertexAttribPointer(u.normal,3,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ARRAY_BUFFER,item.shape.texcoord);gl.vertexAttribPointer(u.uv,2,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,item.shape.indices);
    gl.uniformMatrix4fv(u.model,false,item.matrix);gl.uniform3fv(u.color,item.color);
    gl.uniform1f(u.textured,item.textured?1:0);gl.uniform1f(u.alpha,item.alpha);gl.uniform1f(u.emissive,item.emissive);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,item.texture);gl.uniform1i(u.texture,0);
    gl.drawElements(gl.TRIANGLES,item.shape.count,gl.UNSIGNED_SHORT,0);
  }
  function resize(){
    const dprLimit=Math.min(canvas.clientWidth,canvas.clientHeight)<650?1.5:2;
    const dpr=Math.min(devicePixelRatio||1,dprLimit),w=Math.max(1,Math.floor(canvas.clientWidth*dpr)),h=Math.max(1,Math.floor(canvas.clientHeight*dpr));
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);}
    const aspect=w/h,scale=Math.max(1,1.20/aspect);
    // Rear-left three-quarter view: the cargo opening faces the player while the branded side remains visible.
    const target=[-.1,.9,.7],offset=[-4.8*scale,3.0*scale,8.7*scale];
    camera=target.map((v,i)=>v+offset[i]);
    vp=matMul(perspective(Math.PI/4.1,aspect,.1,100),lookAt(camera,target));invVP=invert(vp);
    gl.uniformMatrix4fv(u.vp,false,vp);gl.uniform3fv(u.camera,camera);
  }
  function project(x,y,z){const p=transform(vp,[x,y,z,1]);if(p[3]<=0)return null;return{x:(p[0]/p[3]*.5+.5)*canvas.clientWidth,y:(.5-p[1]/p[3]*.5)*canvas.clientHeight};}
  function unproject(nx,ny,nz){const v=transform(invVP,[nx,ny,nz,1]);return[v[0]/v[3],v[1]/v[3],v[2]/v[3]];}
  function dragPoint(px,py){
    const x=px/canvas.clientWidth*2-1,y=1-py/canvas.clientHeight*2;
    const a=unproject(x,y,-1),b=unproject(x,y,1),t=(3.0-a[2])/(b[2]-a[2]);
    return {x:Math.max(-7,Math.min(4.5,a[0]+(b[0]-a[0])*t)),y:Math.max(.7,Math.min(3.4,a[1]+(b[1]-a[1])*t)),z:3.0};
  }
  function insidePolygon(point,poly){
    let inside=false;
    for(let i=0,j=poly.length-1;i<poly.length;j=i++){
      const a=poly[i],b=poly[j];if(((a.y>point.y)!==(b.y>point.y))&&point.x<(b.x-a.x)*(point.y-a.y)/(b.y-a.y)+a.x)inside=!inside;
    }
    return inside;
  }
  function openingPolygon(){return [[-1.36,.91],[1.36,.91],[1.36,3.45],[-1.36,3.45]].map(([x,y])=>project(x,y,2.72));}

  const boxes=Array.from({length:BOX_COUNT},(_,i)=>({
    x:-5.17+(i%4)*.55,y:.46+Math.floor(i/4)*.42,z:2.05+(i%2)*.025,loaded:false,slot:null,rotation:(i%3-1)*.025
  }));
  let mode='ready',loaded=0,score=0,remaining=TIME_LIMIT,sceneTime=0,last=0,andrejX=3.45,blocked=false,drag=null;
  let andrejWalking=false,andrejDirection=1,walkClock=0;
  let feedbackUntil=0,blockFlash=0,winPulse=0;
  function feedback(text,type='good'){
    const el=$('feedback');el.textContent=text;el.className=`feedback show ${type}`;feedbackUntil=sceneTime+1.7;
  }
  function updateUI(){
    $('count').textContent=`${loaded}/${BOX_COUNT}`;$('score').textContent=score;$('timer').textContent=Math.ceil(remaining);
    $('progressFill').style.width=`${loaded/BOX_COUNT*100}%`;
    $('timer').parentElement.classList.toggle('urgent',remaining<11);
  }
  function begin(){
    mode='playing';loaded=0;score=0;remaining=TIME_LIMIT;sceneTime=0;drag=null;blockFlash=0;winPulse=0;feedbackUntil=0;
    unlockAndrejLaugh();
    if(!embedded){loadingMusic.currentTime=0;loadingMusic.play().catch(()=>{});}
    andrejLaugh.pause();andrejLaugh.currentTime=0;lastLaughAt=-Infinity;
    andrejWalking=false;andrejDirection=1;walkClock=0;
    boxes.forEach((b,i)=>{b.loaded=false;b.slot=null;b.y=.46+Math.floor(i/4)*.42;});
    $('startOverlay').hidden=true;$('endOverlay').hidden=true;$('stats').hidden=false;$('bottomBar').hidden=false;
    $('feedback').className='feedback';canvas.classList.remove('dragging');updateUI();
  }
  function end(won){
    mode=won?'won':'lost';drag=null;canvas.classList.remove('dragging');
    if(!embedded)loadingMusic.pause();
    $('endOverlay').hidden=false;$('endMark').textContent=won?'✓':'⏱';
    $('endEyebrow').textContent=t(won?'ready':'expired');
    $('endTitle').textContent=t(won?'won':'lost');
    $('endCopy').textContent=t(won?'wonCopy':'lostCopy',{count:BOX_COUNT,loaded,score});
    if(won)winPulse=3;
    notify('finished',{loaded,score});
  }
  function update(dt){
    sceneTime+=dt;
    if(mode==='playing'){remaining=Math.max(0,remaining-dt);updateUI();if(remaining===0)end(false);}
    const phase=mode==='playing'?sceneTime%3.5:-1;
    const previousX=andrejX;
    if(phase<0)andrejX=3.45;
    else if(phase<1.75)andrejX=3.45-6.9*phase/1.75;
    else andrejX=-3.45+6.9*(phase-1.75)/1.75;
    const stepDistance=Math.abs(andrejX-previousX);
    andrejWalking=mode==='playing';
    if(andrejWalking){walkClock+=stepDistance*3.3;andrejDirection=phase<1.75?-1:1;}
    blocked=mode==='playing'&&Math.abs(andrejX)<1.98;
    $('blocked').hidden=!blocked;
    if(blockFlash>0)blockFlash-=dt;
    if(winPulse>0)winPulse-=dt;
    if(feedbackUntil&&sceneTime>feedbackUntil){$('feedback').className='feedback';feedbackUntil=0;}
  }

  function cardboard(x,y,z,sx=.55,sy=.42,sz=.58,rot=0,highlight=false){
    draw('box',x,y,z,sx,sy,sz,C.cardboard,{angle:rot});
    draw('box',x,y+sy*.5+.006,z,sx*.96,.014,sz*.96,C.cardTop,{angle:rot});
    draw('box',x,y+sy*.5+.018,z,.095,.026,sz*.97,C.tape,{angle:rot});
    draw('box',x,y,z+sz*.5+.008,.055,sy*.78,.012,C.cardboardAlt,{angle:rot});
    if(highlight)draw('box',x,y,z,sx*1.12,sy*1.12,sz*1.12,C.orange,{angle:rot,alpha:.18,emissive:1});
  }
  function environment(){
    draw('box',0,-.13,0,33,.26,27,'#506476');
    for(let x=-14;x<=14;x+=3)draw('box',x,.004,0,.018,.01,27,'#6f8795',{alpha:.25});
    for(let z=-12;z<=12;z+=3)draw('box',0,.004,z,33,.01,.018,'#6f8795',{alpha:.25});
    draw('box',-3.25,.012,4.5,.08,.015,8.6,C.yellow);
    draw('box',3.55,.012,4.5,.08,.015,8.6,C.yellow);
    draw('box',0,.012,5.0,7.0,.015,.08,C.yellow);
    for(let i=0;i<7;i++){
      draw('box',-7.5+i*.45,.013,5.65,.20,.016,1.1,i%2?'#303d43':C.yellow,{angle:-.36});
    }
    // Tall corrugated warehouse wall and two loading bays.
    draw('box',0,4.2,-9.5,34,8.4,.3,'#273d4e');
    for(let x=-16;x<=16;x+=.95)draw('box',x,4.2,-9.30,.035,8.35,.08,'#375266');
    for(const x of [-9.7,8.5]){
      draw('box',x,2.65,-9.22,4.1,5.25,.1,'#1a3143');
      for(let y=.65;y<5.1;y+=.45)draw('box',x,y,-9.14,4.0,.035,.035,'#547184');
      draw('box',x-2.17,2.65,-9.1,.18,5.3,.2,'#7892a1');
      draw('box',x+2.17,2.65,-9.1,.18,5.3,.2,'#7892a1');
      draw('box',x,5.3,-9.08,4.5,.18,.19,'#7892a1');
    }
    for(const x of [-12,-5,5,12]){
      draw('box',x,4.2,-9.05,.3,8.4,.4,'#71858e');
      draw('box',x,1.0,-8.78,.48,2.0,.55,C.yellow);
      draw('box',x,.32,-8.46,.55,.09,.05,C.black);
      draw('box',x,.8,-8.46,.55,.09,.05,C.black);
    }
    // The racks stay behind the interactive van and give the depot real depth.
    for(const rackX of [-7.2,6.7]){
      for(const rackZ of [-5.5,-1.9]){
        for(const xx of [rackX-1.12,rackX+1.12])for(const zz of [rackZ-.67,rackZ+.67])
          draw('box',xx,2.38,zz,.11,4.76,.11,'#315c78');
        for(const shelfY of [1.2,2.65,4.1]){
          for(const zz of [rackZ-.67,rackZ+.67])draw('box',rackX,shelfY,zz,2.4,.13,.12,'#d78324');
          draw('box',rackX,shelfY-.10,rackZ,2.3,.06,1.35,'#8a9698');
          for(const xx of [rackX-.51,rackX+.51]){
            draw('box',xx,shelfY+.37,rackZ, .86,.64,.90,(shelfY===2.65?'#be8955':'#cb9964'));
            draw('box',xx,shelfY+.70,rackZ,.09,.018,.88,C.tape);
          }
        }
      }
    }
    // Steel roof trusses and bright warehouse fixtures.
    for(const z of [-8,-4,0,4]){
      draw('box',0,7.45,z,30,.22,.24,'#647985');
      for(const x of [-6,0,6]){
        draw('box',x,7.21,z,2.2,.08,.36,'#f2f1e7',{emissive:1});
        draw('box',x,7.07,z,2.4,.07,.48,'#fff4d4',{alpha:.11,emissive:1});
      }
    }
  }
  function van(){
    // Cargo body, open rear doors, and a visible load floor.
    draw('sphere',0,.045,-.36,2.65,.055,5.0,C.black,{alpha:.23});
    draw('box',0,.57,-.28,3.55,.28,5.92,C.vanTrim);
    draw('box',0,.79,-.28,3.24,.16,5.77,C.interior);
    draw('box',-1.66,2.26,-.31,.15,3.03,5.85,C.white);
    draw('box',1.66,2.26,-.31,.15,3.03,5.85,C.white);
    draw('box',0,3.82,-.35,3.48,.18,5.85,C.white);
    draw('box',-1.76,.75,-.30,.10,.20,5.83,'#59656b');
    draw('box',1.76,.75,-.30,.10,.20,5.83,'#59656b');
    draw('box',-1.75,3.73,-.30,.08,.12,5.84,'#d4dbdc');
    draw('box',0,2.26,-3.23,3.25,3.01,.12,C.innerWall);
    draw('box',0,3.53,-.25,3.24,.055,5.6,C.vanShadow);
    for(const z of [-2.55,-1.25,.05,1.35]){
      draw('box',-1.55,1.91,z,.035,.07,.72,C.steel);
      draw('box',1.55,1.91,z,.035,.07,.72,C.steel);
      draw('box',0,.87,z,3.18,.025,.035,C.floorLine);
    }
    for(const x of [-1.06,0,1.06])draw('box',x,.875,-.25,.033,.02,5.6,'#8e9b9f');
    for(const z of [-2.6,-1.2,.2,1.6]){
      draw('box',-1.55,2.6,z,.055,2.16,.075,'#d2dadb');
      draw('box',1.55,2.6,z,.055,2.16,.075,'#d2dadb');
    }
    for(const x of [-1.05,1.05]){
      draw('box',x,3.49,.55,.49,.05,1.05,'#f9f6e8',{emissive:1});
      draw('box',x,3.42,.55,.55,.05,1.1,'#ffe6aa',{alpha:.10,emissive:1});
    }
    // The placement guide lives inside the real 3D cargo space.
    const pulse=.19+.045*Math.sin(sceneTime*3);
    draw('box',0,.885,1.08,2.5,.015,1.72,blocked?C.red:C.orange,{alpha:pulse,emissive:1});
    for(const x of [-1.26,1.26])draw('box',x,.897,1.08,.035,.02,1.75,blocked?C.red:C.orange,{alpha:.83,emissive:1});
    for(const z of [.2,1.96])draw('box',0,.897,z,2.53,.02,.035,blocked?C.red:C.orange,{alpha:.83,emissive:1});
    // White rear frame and outward-opening doors.
    for(const x of [-1.55,1.55])draw('box',x,2.3,2.67,.10,2.86,.08,'#4f5c62');
    draw('box',-1.69,2.27,2.68,.16,3.23,.22,C.white);
    draw('box',1.69,2.27,2.68,.16,3.23,.22,C.white);
    draw('box',0,3.85,2.68,3.46,.16,.22,C.white);
    draw('box',-2.46,2.24,2.88,1.42,2.97,.10,C.white,{angle:-.35});
    draw('box',2.46,2.24,2.88,1.42,2.97,.10,C.white,{angle:.35});
    draw('box',-2.46,1.33,2.95,1.16,.53,.035,C.vanShadow,{angle:-.35});
    draw('box',2.46,1.33,2.95,1.16,.53,.035,C.vanShadow,{angle:.35});
    for(const x of [-1.74,1.74])for(const y of [1.14,2.35,3.43])
      draw('box',x,y,2.87,.24,.22,.11,'#8f999c');
    for(const x of [-2.46,2.46]){
      draw('box',x,1.57,3.03,.24,.40,.045,'#5d6b70');
      draw('box',x,2.67,3.02,1.08,.07,.055,C.orange);
      draw('box',x,3.35,3.02,1.08,.05,.055,'#d1d9da');
    }
    draw('quad',2.44,2.96,3.06,1.11,.43,1,C.white,{texture:logo,emissive:1});
    draw('box',0,3.85,2.81,3.05,.045,.035,C.orange);
    draw('box',0,.47,2.82,3.65,.22,.33,C.black);
    draw('box',0,.63,2.89,3.29,.10,.32,'#aab5b8');
    for(let i=-9;i<=9;i++)draw('box',i*.17,.68,3.07,.045,.012,.12,'#55636a');
    for(const x of [-1.27,1.27]){
      draw('box',x,.48,3.02,.62,.22,.04,C.red);
      draw('box',x,.48,3.05,.46,.085,.025,'#fbb05c',{emissive:.5});
    }
    draw('box',0,.41,3.05,.72,.19,.055,'#eef0e8');
    draw('box',0,.42,3.09,.60,.065,.015,'#495967');
    // Cab, dark glass, tires, and the recognisable white/orange livery.
    draw('box',0,1.49,-4.28,2.7,2.39,2.12,C.white);
    draw('box',0,1.14,-5.52,2.53,1.1,.8,C.white);
    draw('box',0,4.12,-2.82,1.92,.46,1.08,C.white);
    for(const y of [4.02,4.13,4.24])draw('box',0,y,-2.27,1.44,.035,.025,'#6d7e85');
    draw('box',0,2.31,-5.38,2.17,.88,.04,C.window);
    draw('box',-1.37,2.15,-4.39,.045,.94,1.22,C.window);
    draw('box',1.37,2.15,-4.39,.045,.94,1.22,C.window);
    draw('box',-1.40,1.42,-4.42,.04,.08,1.22,'#b5c0c3');
    draw('box',0,.91,-5.96,1.24,.38,.04,'#485960');
    for(const x of [-.42,0,.42])draw('box',x,.91,-5.99,.035,.32,.025,'#acb9bb');
    draw('box',0,.72,-5.94,2.46,.25,.12,C.vanTrim);
    for(const x of [-1.12,1.12])draw('box',x,1.02,-5.91,.34,.24,.08,'#f7e5a9',{emissive:.2});
    for(const x of [-1.55,1.55])for(const z of [-4.84,1.34]){
      draw('sphere',x,.52,z,.24,.51,.53,C.black);
      draw('sphere',x+(x>0?.19:-.19),.52,z,.055,.29,.29,C.steel);
    }
    draw('quad',-1.746,2.25,-.31,4.75,1.75,1,C.white,{angle:-Math.PI/2,texture:logo,emissive:1});
    draw('box',-1.76,1.06,-.31,.02,.38,5.7,C.vanTrim);
    // Side cargo door and subtle panel seams echo the original delivery truck.
    for(const z of [-2.66,-1.45,.25,1.72])draw('box',-1.768,2.27,z,.022,2.80,.025,'#c3cdcf');
    draw('box',-1.78,2.1,-1.25,.035,2.02,1.12,'#edf0ee');
    draw('box',-1.81,2.1,-1.25,.02,1.94,1.04,C.white);
    draw('box',-1.82,1.67,-1.24,.025,.10,.28,'#79868a');
    for(const z of [-2.55,-1.4,-.2,1.1,2.1])draw('box',-1.78,1.0,z,.028,.09,.18,'#e08317');
  }
  function rollCage(){
    const x=-4.29,z=2.05,left=x-1.17,right=x+1.17,front=z+.73,back=z-.73;
    draw('box',x,.17,z,2.52,.22,1.62,C.blue);
    draw('box',x,.29,z,2.42,.07,1.52,C.steel);
    for(const xx of [left,right])for(const zz of [front,back]){
      draw('box',xx,1.37,zz,.08,2.36,.08,C.blue);
      draw('sphere',xx,.12,zz,.13,.13,.13,C.black);
    }
    // The front face is open so the player can reach the boxes.
    draw('box',x,.33,front,2.42,.075,.08,C.blue);
    for(const yy of [.47,1.26,2.51]){
      draw('box',x,yy,back,2.42,.075,.08,C.blue);
      draw('box',left,yy,z,.075,.075,1.54,C.blue);
      draw('box',right,yy,z,.075,.075,1.54,C.blue);
    }
    for(let i=1;i<=5;i++){
      const xx=left+i*(right-left)/6;
      draw('box',xx,1.49,back,.035,2.0,.045,C.blueLight);
    }
  }
  function andrejShadow(){
    draw('sphere',andrejX,.04,3.54,.62,.055,.39,C.black,{alpha:.18});
  }
  function scene(){
    environment();van();
    boxes.forEach((b,i)=>{
      if(!b.loaded&&(!drag||drag.index!==i))cardboard(b.x,b.y,b.z,.51,.42,.58,b.rotation);
      if(b.loaded){const place=iToSlot(b.slot);cardboard(place.x,place.y,place.z,.62,.47,.72);}
    });
    rollCage();andrejShadow();
    if(drag){const p=drag.world;cardboard(p.x,p.y,p.z,.62,.47,.72,0,true);}
    if(winPulse>0)draw('sphere',0,1.7,1.05,2.3,2.3,2.3,C.good,{alpha:Math.min(.17,winPulse*.06),emissive:1});
  }
  function iToSlot(n){return{x:-.88+(n%3)*.88,y:1.15,z:1.49-Math.floor(n/3)*.94};}
  function drawFrame(now){
    const dt=Math.max(0,(now-last)/1000||0);last=now;
    resize();update(dt);
    opaque.length=0;translucent.length=0;scene();
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.disable(gl.BLEND);gl.depthMask(true);opaque.forEach(renderItem);
    translucent.forEach(item=>{const m=item.matrix;item.dist=(m[12]-camera[0])**2+(m[13]-camera[1])**2+(m[14]-camera[2])**2;});
    translucent.sort((a,b)=>b.dist-a.dist);
    gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);translucent.forEach(renderItem);gl.depthMask(true);
    const feet=project(andrejX,0,3.54),head=project(andrejX,3.65,3.54);
    if(feet&&head){
      const height=Math.max(1,feet.y-head.y),width=height*2/3;
      andrejSprite.style.width=`${width}px`;andrejSprite.style.height=`${height}px`;
      const left=canvas.clientWidth<600?Math.min(feet.x-width/2,canvas.clientWidth-width-8):feet.x-width/2;
      andrejSprite.style.left=`${left}px`;andrejSprite.style.top=`${feet.y-height}px`;
      const step=andrejWalking?Math.sin(walkClock):0;
      const bounce=andrejWalking?-Math.abs(Math.sin(walkClock))*3:0;
      const tilt=blockFlash>0?Math.sin(sceneTime*24)*4:step*.8;
      andrejSprite.style.transform=`translateY(${bounce}px) scaleX(${andrejDirection}) rotate(${tilt}deg)`;
      andrejParts.legLeft.style.transform=`rotate(${step*11}deg)`;
      andrejParts.legRight.style.transform=`rotate(${-step*11}deg)`;
      andrejParts.armLeft.style.transform=`rotate(${-step*6}deg)`;
      andrejParts.armRight.style.transform=`rotate(${step*6}deg)`;
      andrejParts.body.style.transform=`rotate(${step*.7}deg)`;
      andrejSprite.classList.toggle('blocking',blocked);
      andrejSprite.hidden=false;
    }else andrejSprite.hidden=true;
    if(mode==='playing'){
      const labels=[[document.querySelector('.cage-label'),project(-4.29,2.85,2.05)],
        [document.querySelector('.van-label'),project(0,4.11,2.7)]];
      for(const [el,p] of labels)if(el){el.classList.toggle('visible',!!p);if(p){el.style.left=`${p.x}px`;el.style.top=`${p.y}px`;}}
    }
    requestAnimationFrame(drawFrame);
  }

  function pointer(e){const r=canvas.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top};}
  function topBox(i){
    return !boxes.some((b,j)=>!b.loaded&&j%4===i%4&&b.y>boxes[i].y);
  }
  function settleBoxes(){
    for(let column=0;column<4;column++){
      boxes.map((box,index)=>({box,index})).filter(({box,index})=>!box.loaded&&index%4===column)
        .sort((a,b)=>a.box.y-b.box.y).forEach(({box},level)=>{box.y=.46+level*.42;});
    }
  }
  function pickBox(p){
    let best=-1,dist=Infinity;
    boxes.forEach((b,i)=>{if(b.loaded)return;const q=project(b.x,b.y,b.z+.32);if(!q)return;const d=Math.hypot(p.x-q.x,p.y-q.y);if(d<dist){dist=d;best=i;}});
    if(dist<Math.max(34,canvas.clientWidth*.035)&&best>=0&&topBox(best))return best;
    return -1;
  }
  canvas.addEventListener('pointerdown',e=>{
    if(mode!=='playing'||drag)return;
    if(laughContext?.state!=='running')unlockAndrejLaugh();
    const p=pointer(e),index=pickBox(p);if(index<0)return;
    drag={index,pointerId:e.pointerId,world:dragPoint(p.x,p.y)};
    canvas.setPointerCapture(e.pointerId);canvas.classList.add('dragging');e.preventDefault();
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.pointerId)return;
    const p=pointer(e);drag.world=dragPoint(p.x,p.y);e.preventDefault();
  });
  function finishDrag(e,cancel=false){
    if(!drag||e.pointerId!==drag.pointerId)return;
    const p=pointer(e),index=drag.index;drag=null;canvas.classList.remove('dragging');
    if(cancel)return;
    const polygon=openingPolygon();
    if(polygon.every(Boolean)&&insidePolygon(p,polygon)){
      if(blocked){blockFlash=.4;playAndrejLaugh();feedback(t('blockLines')[Math.floor(Math.random()*3)],'bad');}
      else{boxes[index].loaded=true;boxes[index].slot=loaded;settleBoxes();loaded++;score+=10;feedback(loaded===BOX_COUNT?t('last'):t('scored',{remaining:BOX_COUNT-loaded}));updateUI();if(loaded===BOX_COUNT)end(true);}
    }else feedback(t('missed'),'bad');
    e.preventDefault();
  }
  canvas.addEventListener('pointerup',e=>finishDrag(e));
  canvas.addEventListener('pointercancel',e=>finishDrag(e,true));
  $('start').addEventListener('click',begin);
  $('again').addEventListener('click',()=>{if(embedded){if(mode==='won'||mode==='lost')notify('continue');}else begin();});
  $('restart').addEventListener('click',()=>{if(!embedded)begin();});
  window.addEventListener('keydown',e=>{if(!embedded&&e.key.toLowerCase()==='r'&&mode==='playing')begin();});

  gl.enableVertexAttribArray(u.position);gl.enableVertexAttribArray(u.normal);gl.enableVertexAttribArray(u.uv);
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
  requestAnimationFrame(drawFrame);
})();
