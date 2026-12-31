/* gc-v22 — ajustes para Android (Chrome e Samsung Internet). */
(()=>{'use strict';
const H=document.documentElement;
if(!/Android/i.test(navigator.userAgent))return;
const $=id=>document.getElementById(id);
const phone=H.classList.contains('gc-phone');
const index=()=>!!$('goalForm')&&!!$('dock');

let man=document.querySelector('link[rel="manifest"]');
if(!man){man=document.createElement('link');man.rel='manifest';document.head.appendChild(man);}
man.href='manifest-android.json';
if(!document.querySelector('link[rel="icon"]')){const ic=document.createElement('link');ic.rel='icon';ic.type='image/svg+xml';ic.href='icon.svg';document.head.appendChild(ic);}

let orientW=innerWidth,land=innerWidth>innerHeight;
let baseH=Math.max(innerHeight,window.visualViewport?visualViewport.height:0);
let kb=false,revealT=0,lastLayout='';
const editable=e=>!!e&&(e.isContentEditable||e.tagName==='TEXTAREA'||(e.tagName==='INPUT'&&/^(text|search|url|email|number|tel|password)$/.test(e.type)));

function relayout(){
 if(!phone||!index())return;
 const top=$('top');if(top)H.style.setProperty('--gc-top',Math.ceil(top.getBoundingClientRect().height)+'px');
 const C=window.__grokCrawler;if(C&&C.relayout)C.relayout();
}
let raf=0;function schedule(){if(raf)return;raf=requestAnimationFrame(()=>{raf=0;relayout();});}

function viewport(){
 const vv=window.visualViewport;
 const rotated=Math.abs(innerWidth-orientW)>80;
 if(rotated){orientW=innerWidth;land=innerWidth>innerHeight;baseH=Math.max(innerHeight,vv?vv.height:0);}
 const vh=vv?vv.height:innerHeight,vt=vv?vv.offsetTop:0;
 const editing=editable(document.activeElement);
 const current=Math.min(innerHeight,vh);
 if(current>baseH)baseH=current;
 const was=kb;
 kb=editing&&(baseH-current>120);
 if(!editing){
   // sem teclado, acompanhar a barra do browser e a orientação
   land=innerWidth>innerHeight;
   if(current<baseH)baseH=current;
 }
 H.classList.toggle('gc-land',land);H.classList.toggle('gc-port',!land);
 H.classList.toggle('gc-kb',kb);
 H.style.setProperty('--gc-vt',(kb?vt:0)+'px');
 H.style.setProperty('--gc-vh',Math.round(kb?vh:innerHeight)+'px');
 const key=[land,kb,Math.round(vh),Math.round(vt)].join(':');
 if(key!==lastLayout){lastLayout=key;if(!kb)schedule();}
 if(kb||was){clearTimeout(revealT);revealT=setTimeout(reveal,100);}
}
function reveal(){
 const e=document.activeElement;if(!editable(e))return;
 const vv=window.visualViewport,top=vv?vv.offsetTop:0,bottom=top+(vv?vv.height:innerHeight);
 const r=e.getBoundingClientRect();
 if(index()){
   if(e.closest('#gclDr')){e.scrollIntoView({block:'nearest',inline:'nearest'});}
   return;
 }
 const nav=$('gcnav');let upper=top+8;
 if(nav){const n=nav.getBoundingClientRect();if(!nav.contains(e))upper=Math.max(upper,n.bottom+8);}
 // se a navegação ocupar demasiado quando o teclado está aberto, dar prioridade ao campo
 if(upper>bottom-r.height-8)upper=top+8;
 if(r.top<upper)window.scrollBy(0,r.top-upper);
 else if(r.bottom>bottom-8)window.scrollBy(0,r.bottom-(bottom-8));
}

function init(){
 if(phone&&index())setupIndex();
 if(phone)setupSecondary();
 androidHelp();
 setupSpeech();
 viewport();
 if(window.visualViewport){visualViewport.addEventListener('resize',viewport);visualViewport.addEventListener('scroll',viewport);}
 addEventListener('resize',viewport);
 addEventListener('orientationchange',()=>setTimeout(()=>{orientW=innerWidth;land=innerWidth>innerHeight;baseH=innerHeight;viewport();schedule();},300));
 document.addEventListener('focusin',e=>{if(editable(e.target)){setTimeout(()=>{viewport();reveal();},250);setTimeout(()=>{viewport();reveal();},600);}});
 document.addEventListener('focusout',()=>setTimeout(viewport,150));
}

function setupIndex(){
 const form=$('goalForm'),box=$('goalBox');
 const extra=document.createElement('div');extra.id='gcMobExtra';extra.setAttribute('aria-label','Mais opções da procura');
 ['goalStop','goalDDG','goalHist','goalSrc'].forEach(id=>{const e=$(id);if(e)extra.appendChild(e);});
 box.appendChild(extra);
 const syncExtra=()=>{const hide=![...extra.children].some(e=>!e.hidden);if(extra.hidden!==hide)extra.hidden=hide;};
 new MutationObserver(syncExtra).observe(extra,{attributes:true,subtree:true,attributeFilter:['hidden']});syncExtra();

 const som=$('bSom'),tema=$('bTema');
 if(tema)tema.setAttribute('aria-label','Tema: '+(($('temaNome')||{}).textContent||''));
 const fixSom=()=>{if(!som||som.querySelector('.gc-tool-label'))return;const txt=som.textContent.trim(),p=txt.split(/\s+/);
   if(p.length>1){som.textContent=p[0];const s=document.createElement('span');s.className='gc-tool-label';s.textContent=' '+p.slice(1).join(' ');som.appendChild(s);som.setAttribute('aria-label',p.slice(1).join(' '));}};
 if(som){new MutationObserver(fixSom).observe(som,{childList:true});fixSom();}
 if(tema)new MutationObserver(()=>tema.setAttribute('aria-label','Tema: '+$('temaNome').textContent)).observe($('temaNome'),{childList:true,characterData:true,subtree:true});

 const dock=$('dock'),panel=$('panel'),hint=$('hint');
 if(hint)dock.appendChild(hint);
 const toggle=document.createElement('button');toggle.type='button';toggle.id='gcDockToggle';toggle.textContent='⚙ Controlos';toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls','dock');dock.appendChild(toggle);
 function setDock(on){dock.classList.toggle('gc-open',on);toggle.textContent=on?'Fechar controlos':'⚙ Controlos';toggle.setAttribute('aria-expanded',on?'true':'false');}
 toggle.addEventListener('click',()=>{const on=!dock.classList.contains('gc-open');setDock(on);if(on){panel.classList.add('closed');document.body.classList.remove('sheet-open');}relayout();});
 panel.classList.add('closed');document.body.classList.remove('sheet-open');
 $('sheetHead').addEventListener('click',()=>{if(!panel.classList.contains('closed'))setDock(false);schedule();});

 const dr=$('gclDr');
 if(dr){
   const g=document.createElement('button');g.type='button';g.id='gcGraphToggle';g.textContent='Grafo';g.setAttribute('aria-pressed','false');g.setAttribute('aria-controls','gclG');
   dr.querySelector('.gclH').insertBefore(g,$('gclExBtn'));
   const showGraph=(on,keepScroll)=>{dr.classList.toggle('gc-show-graph',on);g.textContent=on?'Lista':'Grafo';g.setAttribute('aria-pressed',on?'true':'false');g.setAttribute('aria-label',on?'Mostrar lista de links':'Mostrar grafo');
     if(!keepScroll)dr.scrollTop=0;
     requestAnimationFrame(()=>{if(on&&window.__gclGraph)dispatchEvent(new Event('gc-android-graph'));});};
   g.setAttribute('aria-label','Mostrar grafo');
   g.addEventListener('click',()=>showGraph(!dr.classList.contains('gc-show-graph')));
   addEventListener('gc-focus-android',()=>showGraph(false));
   addEventListener('gc-goal',()=>showGraph(false));
   new MutationObserver(()=>{if(window.__gclGraph)dispatchEvent(new Event('gc-android-graph'));}).observe(H,{attributes:true,attributeFilter:['class']});
 }
 if(window.ResizeObserver){let last='';new ResizeObserver(()=>{const r=$('top').getBoundingClientRect(),k=Math.round(r.width)+'x'+Math.round(r.height);if(k!==last){last=k;H.style.setProperty('--gc-top',Math.ceil(r.height)+'px');if(!kb)schedule();}}).observe($('top'));}
 relayout();
}

function setupSecondary(){
 const pn=$('gcp');
 const shrink=()=>{if(!pn||$('gcMiniToggle'))return;pn.classList.add('gc-mini');const b=document.createElement('button');b.type='button';b.id='gcMiniToggle';b.textContent='🕷️ Crawler ▴';b.setAttribute('aria-expanded','false');
   b.addEventListener('click',()=>{const mini=pn.classList.toggle('gc-mini');b.textContent=mini?'🕷️ Crawler ▴':'Fechar painel do crawler ▾';b.setAttribute('aria-expanded',mini?'false':'true');});pn.prepend(b);};
 if(pn)shrink();
 let anchor=null;
 if($('goalSt'))anchor=$('gf');
 else if($('q')&&$('resH'))anchor=$('f');
 if(anchor){
   const wait=document.createElement('p');wait.className='hint';wait.id='gcAndroidWait';wait.textContent='À espera do objetivo.';
   anchor.insertAdjacentElement('afterend',wait);
   const update=()=>{const active=window.GCX?GCX.hasUserGoal():false;const searched=$('resH')&&$('res')&&$('res').children.length;wait.hidden=!!(active||searched);};
   ['gc-goal','gc-goal-status','gc-found'].forEach(n=>addEventListener(n,update));
   if($('res'))new MutationObserver(update).observe($('res'),{childList:true});
   update();
 }
}
if(phone&&!index()){
 addEventListener('load',()=>{
   const pn=$('gcp');if(pn&&!$('gcMiniToggle')){
     pn.classList.add('gc-mini');const b=document.createElement('button');b.type='button';b.id='gcMiniToggle';b.textContent='🕷️ Crawler ▴';b.setAttribute('aria-expanded','false');
     b.addEventListener('click',()=>{const mini=pn.classList.toggle('gc-mini');b.textContent=mini?'🕷️ Crawler ▴':'Fechar painel do crawler ▾';b.setAttribute('aria-expanded',mini?'false':'true');});pn.prepend(b);
   }
 });
}

function androidHelp(){
 document.querySelectorAll('main p.hint').forEach(p=>{
  const t=p.textContent.trim();
  if(t.startsWith('No iPad:')){
    const a=p.querySelector('a');
    p.textContent='No Android: abre o menu do browser e escolhe «Adicionar ao ecrã principal» ou «Instalar aplicação». ';
    if(a){p.appendChild(document.createTextNode('Página de tempo real: '));p.appendChild(a);}
  }else if(t.startsWith('No iPad,')){
    p.textContent='No Android, toca no 🎤 ao lado do campo ou usa o microfone do teclado para ditar. A página junta resultados de várias fontes públicas numa só lista.';
  }
 });
}

function setupSpeech(){
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return;
 const id=$('goalForm')?'goal':$('goalIn')?'goalIn':($('f')&&$('q'))?'q':$('city')?'city':null;
 const input=id&&$(id);if(!input||!input.form)return;
 const form=input.form,b=document.createElement('button');b.type='button';b.className='gcMic';b.id='gcMic';b.textContent='🎤';b.title='Ditar objetivo';b.setAttribute('aria-label','Ditar objetivo');b.setAttribute('aria-pressed','false');
 input.insertAdjacentElement('afterend',b);
 const status=document.createElement('div');status.id='gcMicStatus';status.setAttribute('role','status');status.setAttribute('aria-live','polite');status.hidden=true;document.body.appendChild(status);
 let active=null,timer=0;
 const say=(t,ms)=>{clearTimeout(timer);status.textContent=t;status.hidden=!t;if(t&&ms)timer=setTimeout(()=>{status.hidden=true;},ms);};
 const reset=()=>{active=null;b.setAttribute('aria-pressed','false');b.setAttribute('aria-label','Ditar objetivo');};
 b.addEventListener('click',()=>{
   if(active){try{active.stop();}catch(e){reset();}return;}
   let rec;try{rec=new SR();}catch(e){say('O ditado não está disponível. Usa o microfone do teclado.',4000);return;}
   rec.lang='pt-PT';rec.continuous=false;rec.interimResults=false;rec.maxAlternatives=1;
   let text='',failed=false,cancelled=false;
   rec.onresult=e=>{let s='';for(let i=0;i<e.results.length;i++){if(e.results[i].isFinal!==false)s+=e.results[i][0].transcript;}text=s.trim();};
   rec.onerror=e=>{failed=true;const err=e&&e.error;say(err==='not-allowed'||err==='service-not-allowed'?'Sem acesso ao microfone. Permite o microfone ou usa o ditado do teclado.':err==='no-speech'?'Não ouvi nada. Tenta novamente.':'O ditado falhou. Tenta novamente ou usa o microfone do teclado.',4500);};
   rec.onend=()=>{if(active!==rec)return;reset();if(failed||cancelled)return;if(!text){say('Não ouvi nada. Tenta novamente.',3500);return;}
     say('');input.value=text;input.dispatchEvent(new Event('input',{bubbles:true}));
     if(form.requestSubmit)form.requestSubmit();else form.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));
   };
   try{input.blur();active=rec;b.setAttribute('aria-pressed','true');b.setAttribute('aria-label','Parar ditado');rec.start();say('A ouvir… toca novamente para parar.');}
   catch(e){reset();say('O ditado não está disponível. Usa o microfone do teclado.',4000);}
   addEventListener('pagehide',()=>{cancelled=true;try{rec.abort();}catch(e){}reset();},{once:true});
 });
}
window.GCAndroid={get phone(){return phone;},get landscape(){return land;},get keyboard(){return kb;}};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
