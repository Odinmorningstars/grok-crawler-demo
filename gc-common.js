/* Partilhado pelas páginas 2 e 3: pontuação transparente (heurística, não é uma verificação). */
(function(){
const KNOWN=/(^|\.)(wikipedia\.org|wikidata\.org|wikimedia\.org|wiktionary\.org|archive\.org|github\.com|github\.io|openlibrary\.org|crossref\.org|doi\.org|openalex\.org|ycombinator\.com|virustotal\.com|osirisai\.live|gov|edu|europa\.eu|gov\.pt|pt)$/i;
const BADTLD=/\.(zip|mov|xyz|top|click|link|work|gq|tk|ml|cf|ga|rest|country|loan|kim|cam)$/i;
function safety(u,o){o=o||{};const why=[];let s=50,x;
 try{x=new URL(u)}catch(e){return{s:0,why:['endereço inválido']}}
 const h=x.hostname;
 if(/\.onion$/i.test(h)){return{s:5,why:['endereço .onion: só abre no Tor, não verificado']}}
 if(x.protocol==='https:'){s+=20;why.push('+20 HTTPS')}else{s-=30;why.push('−30 sem HTTPS')}
 if(/^\d+\.\d+\.\d+\.\d+$/.test(h)||h.includes(':')){s-=30;why.push('−30 endereço IP')}
 if(KNOWN.test(h)){s+=20;why.push('+20 domínio conhecido')}
 if(BADTLD.test(h)){s-=20;why.push('−20 domínio de topo frequentemente abusado')}
 if(o.fav){s+=10;why.push('+10 favorito')}
 if(o.demo){s-=25;why.push('−25 site simulado da página 1 (não existe na internet)')}
 return{s:Math.max(0,Math.min(100,s)),why}}
function osirisLinks(){const b='https://www.osirisai.live/?layers=';return[['Osiris · marítimo',b+'maritime'],['Osiris · aviões',b+'flights'],['Osiris · câmaras',b+'cctv'],['Osiris · tudo',b+'flights,maritime,cctv']]}
const vt=u=>'https://www.virustotal.com/gui/search/'+encodeURIComponent(u);
async function copy(t){try{await navigator.clipboard.writeText(t);return true}catch(e){const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();const r=document.execCommand('copy');a.remove();return r}}

/* ---- Fontes públicas (CORS verificado) e objetivo partilhado ---- */
const strip=s=>String(s||'').replace(/<[^>]+>/g,'').replace(/&quot;/g,'"').replace(/&amp;/g,'&').replace(/&#0?39;/g,"'").trim();
async function j(sig,u){const c=new AbortController(),t=setTimeout(()=>c.abort('timeout'),15000),on=()=>c.abort('cancel');if(sig){if(sig.aborted)throw new Error('cancelado');sig.addEventListener('abort',on)}
 try{const r=await fetch(u,{signal:c.signal});if(!r.ok&&r.status!==202)throw new Error('HTTP '+r.status);return await r.json()}
 catch(e){throw new Error(sig&&sig.aborted?'cancelado':c.signal.aborted?'sem resposta (15 s)':(navigator.onLine?e.message:'sem internet'))}finally{clearTimeout(t);sig&&sig.removeEventListener('abort',on)}}
const E=encodeURIComponent;
// cada fonte: nome, autoridade (0–20), função que devolve [{t,u,s}]
const SRC=[
['Wikipédia (pt)',20,async (q,sig)=>(await j(sig,`https://pt.wikipedia.org/w/api.php?action=query&list=search&srsearch=${E(q)}&format=json&origin=*&srlimit=10`)).query.search.map(x=>({t:x.title,u:'https://pt.wikipedia.org/wiki/'+E(x.title.replace(/ /g,'_')),s:strip(x.snippet)}))],
['Wikidata',15,async (q,sig)=>(await j(sig,`https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${E(q)}&language=pt&uselang=pt&format=json&origin=*&limit=8`)).search.map(x=>({t:x.label||x.id,u:'https://www.wikidata.org/wiki/'+x.id,s:x.description||''}))],
['DuckDuckGo (resposta rápida)',12,async (q,sig)=>{const d=await j(sig,`https://api.duckduckgo.com/?q=${E(q)}&format=json&no_html=1&skip_disambig=1`),o=[];if(d.AbstractURL)o.push({t:d.Heading||q,u:d.AbstractURL,s:d.AbstractText||''});(d.RelatedTopics||[]).flatMap(x=>x.Topics||[x]).slice(0,8).forEach(x=>x.FirstURL&&o.push({t:strip(x.Text).slice(0,90)||x.FirstURL,u:x.FirstURL,s:strip(x.Text)}));return o}],
['Internet Archive',15,async (q,sig)=>(await j(sig,`https://archive.org/advancedsearch.php?q=${E(q)}&fl[]=identifier&fl[]=title&fl[]=description&rows=10&output=json`)).response.docs.map(x=>({t:strip(Array.isArray(x.title)?x.title[0]:x.title)||x.identifier,u:'https://archive.org/details/'+x.identifier,s:strip(Array.isArray(x.description)?x.description[0]:x.description).slice(0,200)}))],
['Open Library',14,async (q,sig)=>(await j(sig,`https://openlibrary.org/search.json?q=${E(q)}&limit=10&fields=key,title,author_name,first_publish_year`)).docs.map(x=>({t:x.title,u:'https://openlibrary.org'+x.key,s:[(x.author_name||[]).slice(0,2).join(', '),x.first_publish_year].filter(Boolean).join(' · ')}))],
['Crossref (artigos)',14,async (q,sig)=>(await j(sig,`https://api.crossref.org/works?query=${E(q)}&rows=8&select=DOI,title,container-title`)).message.items.map(x=>({t:(x.title||[])[0]||x.DOI,u:'https://doi.org/'+x.DOI,s:(x['container-title']||[])[0]||''}))],
['OpenAlex (artigos)',14,async (q,sig)=>{const d=await j(sig,`https://api.openalex.org/works?search=${E(q)}&per-page=8&select=id,doi,display_name,publication_year,primary_location&mailto=odinmorningstars@users.noreply.github.com`);
  return (d.results||[]).map(x=>{const doi=String(x.doi||'').replace(/^https?:\/\/doi\.org\//i,''),loc=x.primary_location||{},u=doi?('https://doi.org/'+doi):(loc.landing_page_url||x.id);const src=loc.source&&loc.source.display_name;
   return{t:strip(x.display_name)||u,u,s:[src,x.publication_year].filter(Boolean).join(' · ')}})}],
['GitHub',10,async (q,sig)=>(await j(sig,`https://api.github.com/search/repositories?q=${E(q)}&per_page=8`)).items.map(x=>({t:x.full_name,u:x.html_url,s:(x.description||'')+' · ★'+x.stargazers_count}))],
['Hacker News',8,async (q,sig)=>(await j(sig,`https://hn.algolia.com/api/v1/search?query=${E(q)}&hitsPerPage=8&tags=story`)).hits.filter(x=>x.url||x.objectID).map(x=>({t:x.title||x.story_title||'(sem título)',u:x.url||'https://news.ycombinator.com/item?id='+x.objectID,s:(x.points||0)+' pontos'}))]];

async function searchAll(q,sig,cb){await Promise.allSettled(SRC.map(async([n,a,f])=>{try{const raw=await f(q,sig);const r=(Array.isArray(raw)?raw:[]).filter(x=>x&&x.u).map(x=>({...x,src:n,auth:a}));cb(n,{s:r.length+' resultados',ok:1,n:r.length},r)}catch(e){cb(n,{s:'erro ('+e.message+')',err:1},null)}}))}
const GK='gc_goal_v1',GS='gc_goal_status_v1',FK='gc_found_v1',GU='gc_goal_user_v1';
const DEFAULT_GOALS=/^(web\s*crawler|webcrawler|crawler|spider)$/i;
function isDefaultGoal(g){return DEFAULT_GOALS.test(String(g||'').trim().toLowerCase().replace(/\s+/g,' '))}
function getGoal(){try{const g=JSON.parse(localStorage.getItem(GK));return g&&g.g?g:null}catch(e){return null}}
function getStatus(){try{return JSON.parse(localStorage.getItem(GS))}catch(e){return null}}
function hasUserGoal(){try{return localStorage.getItem(GU)==='1'&&!!getGoal()}catch(e){return false}}
function emit(n){dispatchEvent(new Event(n))}
function migrateGoal(){const G=getGoal(),user=(()=>{try{return localStorage.getItem(GU)==='1'}catch(e){return false}})();
 if(user&&G&&!isDefaultGoal(G.g))return;
 try{const F=JSON.parse(localStorage.getItem(FK)||'[]');const keep=F.filter(x=>{if(!x||!x.url)return false;if(x.objetivo&&(!user||isDefaultGoal(x.objetivo)))return false;if(/simulado/.test(x.origem||'')&&(!user||isDefaultGoal(x.objetivo)))return false;return true});localStorage.setItem(FK,JSON.stringify(keep))}catch(e){}
 try{localStorage.removeItem(GK);localStorage.removeItem(GS);localStorage.removeItem(GU)}catch(e){}
 emit('gc-goal');emit('gc-found');emit('gc-goal-status')}
function canon(u){try{const x=new URL(String(u||'').trim());if(x.protocol!=='http:'&&x.protocol!=='https:')return x.href;
 x.hash='';x.hostname=x.hostname.replace(/^www\./i,'').toLowerCase();
 [...x.searchParams.keys()].forEach(k=>{if(/^(utm_|ref$|fbclid|gclid|mc_|yclid|igshid|_ga|_gl)/i.test(k))x.searchParams.delete(k)});
 x.pathname=(x.pathname.replace(/\/{2,}/g,'/').replace(/\/+$/,'')||'/');return x.href}catch(e){return String(u||'')}}
function storeFound(g,items){try{let F=JSON.parse(localStorage.getItem(FK)||'[]');const have=new Set(F.map(x=>canon(x.url)));items.forEach(x=>{const u=canon(x.u);if(!u||have.has(u))return;have.add(u);F.push({k:u,titulo:x.t,url:u,resumo:(x.s||'').slice(0,200),fonte:x.src,objetivo:g,hora:Date.now(),origem:'objetivo «'+g+'» · '+x.src})});
 localStorage.setItem(FK,JSON.stringify(F.slice(-400)));emit('gc-found')}catch(e){}}
let gAC,gT;
function runGoal(g){clearTimeout(gT);if(gAC)gAC.abort();g=String(g||'').trim();if(!g)return;gT=setTimeout(async()=>{gAC=new AbortController();const sig=gAC.signal,st={g,state:'a procurar…',src:{},n:0,t:Date.now()};
 const put=()=>{if(sig.aborted)return;try{localStorage.setItem(GS,JSON.stringify(st))}catch(e){}emit('gc-goal-status')};SRC.forEach(([n])=>st.src[n]={s:'a procurar…'});put();
 const all=[];await searchAll(g,sig,(n,v,r)=>{if(sig.aborted)return;st.src[n]=v;if(r){all.push(...r);storeFound(g,r)}st.n=all.length;put()});
 if(sig.aborted)return;st.state=all.length+' links';st.done=Date.now();put()},200)}
function putStatus(o){try{localStorage.setItem(GS,JSON.stringify(Object.assign({t:Date.now()},o)))}catch(e){}emit('gc-goal-status')}
function setGoal(w,o){w=String(w||'').trim();o=o||{};const cur=getGoal();
 if(!w){try{localStorage.removeItem(GK);localStorage.removeItem(GS);localStorage.removeItem(GU)}catch(e){}if(gAC)gAC.abort();clearTimeout(gT);emit('gc-goal');return}
 if(!o.force&&w===(cur&&cur.g||'')&&hasUserGoal()){if(!o.noRun)runGoal(w);return}
 try{localStorage.setItem(GK,JSON.stringify({g:w,t:Date.now()}));if(!o.noUser)localStorage.setItem(GU,'1')}catch(e){}
 emit('gc-goal');if(!o.noRun)runGoal(w);else{if(gAC)gAC.abort();clearTimeout(gT);putStatus({g:w,state:'a procurar (página 3)…',src:{}})}}
/* Só procura quando o utilizador manda: Procurar, Enter ou ditado (compositionend). Não arranca no load nem no blur. */
function bindGoal(el,opts){if(!el||el._gcBound)return;el._gcBound=1;opts=opts||{};const on=typeof opts.onApply==='function'?opts.onApply:null;let t,lock=0,comp=0;
 const apply=(how)=>{clearTimeout(t);const w=String(el.value||'').trim();if(!w)return;
  if(how!=='enter'&&how!=='compose')return; /* input/blur/change não disparam a procura */
  if(lock)return;lock=1;setTimeout(()=>lock=0,400);
  const cur=getGoal();if(w===(cur&&cur.g||'')&&hasUserGoal()){runGoal(w);if(on)on(w,how);return}
  setGoal(w);if(on)on(w,how)};
 el.addEventListener('compositionstart',()=>{comp=1;clearTimeout(t)});
 el.addEventListener('compositionend',()=>{comp=0;clearTimeout(t);t=setTimeout(()=>apply('compose'),200)});
 el.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();clearTimeout(t);apply('enter');el.blur()}});
 el.addEventListener('search',e=>{e.preventDefault();clearTimeout(t);apply('enter')});
 const form=el.form||el.closest('form');
 if(form&&!form._gcBound){form._gcBound=1;form.addEventListener('submit',e=>{e.preventDefault();e.stopPropagation();clearTimeout(t);apply('enter');el.blur();return false})}
 addEventListener('gc-goal',()=>{const G=hasUserGoal()?getGoal():null;if(document.activeElement!==el)el.value=G?G.g:''});
 const G0=hasUserGoal()?getGoal():null;if(G0&&document.activeElement!==el)el.value=G0.g;else if(!G0)el.value='';
}
const VER='v13';
migrateGoal();
addEventListener('pageshow',migrateGoal);
function registerSW(){if(!('serviceWorker' in navigator))return;
 let had=navigator.serviceWorker.controller,reloading=0;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{
  if(!had){had=navigator.serviceWorker.controller;return} /* primeira activação: não recarrega */
  if(reloading)return;try{if(sessionStorage.getItem('gc_sw_rel')==='v13')return;sessionStorage.setItem('gc_sw_rel','v13')}catch(e){}
  reloading=1;location.reload();
 });
 navigator.serviceWorker.register('sw.js?v=13').then(r=>{try{r.update()}catch(e){}}).catch(()=>{});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',registerSW);else registerSW();
addEventListener('storage',e=>{if(e.key===GK)emit('gc-goal');if(e.key===GS)emit('gc-goal-status');if(e.key===FK)emit('gc-found')});
window.GCX={safety,osirisLinks,vt,copy,strip,canon,SRC,searchAll,getGoal,getStatus,hasUserGoal,isDefaultGoal,migrateGoal,setGoal,runGoal,storeFound,putStatus,bindGoal,registerSW,VER};
function offlineBar(){if(typeof document==='undefined'||document.getElementById('gcOff'))return;const b=document.createElement('div');b.id='gcOff';b.setAttribute('role','status');
 b.style.cssText='display:none;position:fixed;z-index:40;left:50%;transform:translateX(-50%);bottom:max(12px,env(safe-area-inset-bottom));background:#9a6700;color:#fff;padding:10px 16px;border-radius:12px;font:15px -apple-system,system-ui,sans-serif;max-width:min(92vw,420px);text-align:center;pointer-events:none';
 b.textContent='Sem internet — a mostrar o que está guardado neste aparelho.';document.body.appendChild(b);
 const on=()=>{b.style.display=navigator.onLine?'none':'block'};addEventListener('online',on);addEventListener('offline',on);on()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',offlineBar);else offlineBar();
})();
