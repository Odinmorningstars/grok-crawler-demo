/* Partilhado pelas páginas 2 e 3: pontuação transparente (heurística, não é uma verificação). */
(function(){
const KNOWN=/(^|\.)(wikipedia\.org|wikidata\.org|wikimedia\.org|wiktionary\.org|archive\.org|github\.com|github\.io|openlibrary\.org|crossref\.org|doi\.org|openalex\.org|ycombinator\.com|virustotal\.com|duckduckgo\.com|stackexchange\.com|stackoverflow\.com|doaj\.org|osirisai\.live|gov|edu|europa\.eu|gov\.pt)$/i;
const BADTLD=/\.(zip|mov|xyz|top|click|link|work|gq|tk|ml|cf|ga|rest|country|loan|kim|cam)$/i;
const SHORTENER=/^(bit\.ly|t\.co|tinyurl\.com|tiny\.cc|goo\.gl|ow\.ly|is\.gd|cutt\.ly|rebrand\.ly|shorturl\.at|lnkd\.in|buff\.ly|adf\.ly|bit\.do|s\.id|v\.gd|trib\.al|rb\.gy|tiny\.one|soo\.gd|clck\.ru|short\.io|qr\.ae)$/i;
const EXE=/\.(exe|apk|dmg|scr|bat|cmd|msi|jar|vbs|ps1|dll|hta)(?:$|[?#])/i;
function looksHomograph(h){return /[A-Za-z]/.test(h)&&/[\u0400-\u04FF\u0370-\u03FF]/.test(h)}
function safety(u,o){o=o||{};const why=[];let s=50,x,danger=false,hint='';
 try{x=new URL(u)}catch(e){return{s:0,why:['endereço inválido'],color:'vermelho',danger:true,line:'Endereço inválido · heurística, não é uma análise de segurança.',hint:'endereço inválido'}}
 const h=x.hostname;
 if(/\.onion$/i.test(h)){return{s:5,why:['endereço .onion: só abre no Tor, não verificado'],color:'vermelho',danger:true,line:'Endereço .onion: só abre no Tor · heurística, não é uma análise de segurança.',hint:'.onion'}}
 if(x.protocol==='https:'){s+=20;why.push('+20 HTTPS')}else{s-=30;why.push('−30 sem HTTPS');danger=true;hint=hint||'sem HTTPS'}
 if(/^\d+\.\d+\.\d+\.\d+$/.test(h)||(h.includes(':')&&!h.includes('.'))){s-=30;why.push('−30 endereço IP');danger=true;hint=hint||'o anfitrião é um endereço IP'}
 if(/xn--/i.test(h)){s-=25;why.push('−25 punycode (pode imitar outro domínio)');danger=true;hint=hint||'domínio em punycode (pode imitar outro)'}
 if(looksHomograph(h)){s-=25;why.push('−25 caracteres que podem imitar outro domínio');danger=true;hint=hint||'caracteres que podem imitar outro domínio'}
 if(SHORTENER.test(h.replace(/^www\./i,''))){s-=25;why.push('−25 encurtador de URL');danger=true;hint=hint||'encurtador de URL'}
 if(EXE.test(x.pathname)){s-=40;why.push('−40 ficheiro executável no endereço');danger=true;hint=hint||'ficheiro executável no endereço'}
 if(x.username||x.password){s-=40;why.push('−40 credenciais no URL');danger=true;hint=hint||'credenciais no endereço'}
 if(KNOWN.test(h)){s+=20;why.push('+20 domínio conhecido')}
 if(BADTLD.test(h)){s-=20;why.push('−20 domínio de topo frequentemente abusado');danger=true;hint=hint||'domínio de topo frequentemente abusado'}
 if(o.fav){s+=10;why.push('+10 favorito')}
 if(o.demo){s-=25;why.push('−25 site simulado da página 1 (não existe na internet)');danger=true;hint=hint||'site simulado'}
 s=Math.max(0,Math.min(100,s));
 if(danger)s=Math.min(s,39);
 if(s<40)danger=true;
 const color=s<40?'vermelho':s<60?'azul':s<80?'verde':'dourado';
 const good=why.filter(w=>w&&w[0]==='+').map(w=>w.replace(/^\+\d+\s/,'')).slice(0,2);
 const line=(danger?(hint||'Este endereço tem sinais de risco'):(good.join(' · ')||'Sem sinais graves no endereço'))+' · heurística, não é uma análise de segurança.';
 return{s,why,color,danger,line,hint}}
function isDanger(u,o){return !!safety(u,o).danger}
function ddgSearchUrl(q){return 'https://duckduckgo.com/?q='+encodeURIComponent(String(q||'').trim())}
function warnOpen(u){
  return new Promise(resolve=>{
    try{const old=document.getElementById('gcWarn');if(old)old.remove()}catch(e){}
    const S=safety(u),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const w=document.createElement('div');w.id='gcWarn';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');w.setAttribute('aria-labelledby','gcWarnT');
    w.innerHTML='<div class="gcWarnBox"><h2 id="gcWarnT">Este link parece pouco seguro</h2><p class="gcWarnWhy">'+esc(S.line)+'</p><p class="gcWarnUrl">'+esc(u)+'</p><p class="gcWarnNote">Isto é só uma heurística com base no endereço (HTTPS, domínio, etc.). O VirusTotal não analisou este link daqui — se quiseres uma verificação, abre-o lá tu.</p><div class="gcWarnBtns"><a class="gcWarnGo" href="'+esc(u)+'" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">Abrir</a><a class="gcWarnVt" href="'+esc(vt(u))+'" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">Ver no VirusTotal</a><button type="button" class="gcWarnNo">Cancelar</button></div></div>';
    const close=(ok)=>{try{w.remove()}catch(e){}resolve(!!ok)};
    w.addEventListener('click',e=>{if(e.target===w)close(false)});
    w.querySelector('.gcWarnNo').addEventListener('click',()=>close(false));
    w.querySelector('.gcWarnGo').addEventListener('click',()=>{try{if(window.GCX&&GCX.markOpened)GCX.markOpened(u)}catch(e){}close(true)});
    if(!document.getElementById('gcWarnCss')){const c=document.createElement('style');c.id='gcWarnCss';c.textContent='#gcWarn{position:fixed;inset:0;z-index:80;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center;padding:16px;padding-bottom:max(16px,env(safe-area-inset-bottom));font:17px -apple-system,system-ui,sans-serif}#gcWarn .gcWarnBox{background:#161b22;color:#e6edf3;border:1px solid #f85149;border-radius:16px;padding:18px 16px;max-width:480px;width:100%;box-shadow:0 12px 40px #0008}#gcWarn h2{margin:0 0 8px;font-size:20px;color:#ff7b72}#gcWarn .gcWarnWhy{margin:0 0 8px;line-height:1.4}#gcWarn .gcWarnUrl{margin:0 0 8px;color:#8b949e;font-size:13px;word-break:break-all}#gcWarn .gcWarnNote{margin:0 0 14px;color:#8b949e;font-size:13px;line-height:1.4}#gcWarn .gcWarnBtns{display:flex;flex-direction:column;gap:8px}#gcWarn a,#gcWarn button{min-height:48px;border-radius:12px;font:600 16px inherit;display:flex;align-items:center;justify-content:center;text-decoration:none;border:1px solid #30363d;cursor:pointer;touch-action:manipulation}#gcWarn .gcWarnGo{background:#da3633;color:#fff;border-color:#da3633}#gcWarn .gcWarnVt{background:#21262d;color:#e6edf3}#gcWarn .gcWarnNo{background:transparent;color:#e6edf3}';document.head.appendChild(c)}
    document.body.appendChild(w);
    try{w.querySelector('.gcWarnNo').focus()}catch(e){}
  })}
function isDdgItem(x){return /duckduckgo/i.test(String((x&&(x.fonte||x.src||x.origem))||''))}
function diversify(items,cap){cap=cap==null?3:cap;const lead=[],rest=[];
 items.forEach(x=>{(isDdgItem(x)&&lead.length<20?lead:rest).push(x)});
 const n={},out=lead.slice(),post=[];
 out.forEach(x=>{const h=hostOf(x.url||x.u||'');if(h)n[h]=(n[h]||0)+1});
 rest.forEach(x=>{const h=hostOf(x.url||x.u||'')||'_';if((n[h]||0)<cap){out.push(x);n[h]=(n[h]||0)+1}else post.push(x)});
 return out.concat(post)}
function osirisLinks(){const b='https://www.osirisai.live/?layers=';return[['Osiris · marítimo',b+'maritime'],['Osiris · aviões',b+'flights'],['Osiris · câmaras',b+'cctv'],['Osiris · tudo',b+'flights,maritime,cctv']]}
const vt=u=>'https://www.virustotal.com/gui/search/'+encodeURIComponent(u);
async function copy(t){try{await navigator.clipboard.writeText(t);return true}catch(e){const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();const r=document.execCommand('copy');a.remove();return r}}

/* ---- Fontes públicas (CORS verificado) e objetivo partilhado ---- */
const strip=s=>String(s||'').replace(/<[^>]+>/g,'').replace(/&quot;/g,'"').replace(/&amp;/g,'&').replace(/&#0?39;/g,"'").trim();
async function j1(sig,u){const c=new AbortController(),t=setTimeout(()=>c.abort('timeout'),15000),on=()=>c.abort('cancel');if(sig){if(sig.aborted)throw new Error('cancelado');sig.addEventListener('abort',on)}
 try{const r=await fetch(u,{signal:c.signal});if(!r.ok&&r.status!==202){const er=new Error('HTTP '+r.status);er.http=r.status;throw er}return await r.json()}
 catch(e){if(e&&e.http)throw e;throw new Error(sig&&sig.aborted?'cancelado':c.signal.aborted?'sem resposta (15 s)':(navigator.onLine?e.message:'sem internet'))}finally{clearTimeout(t);sig&&sig.removeEventListener('abort',on)}}
/* Uma segunda tentativa quando a rede falha ou a fonte responde 5xx/429 (ex.: Internet Archive lento). Nunca em 4xx definitivos. */
async function j(sig,u){try{return await j1(sig,u)}catch(e){
 if(sig&&sig.aborted)throw e;
 const m=String(e&&e.message||'');
 if(e&&e.http&&e.http<500)throw e;
 if(/HTTP 4\d\d/.test(m))throw e;
 await new Promise(r=>setTimeout(r,700));
 if(sig&&sig.aborted)throw e;
 return j1(sig,u)}}
const E=encodeURIComponent;
// cada fonte: nome, autoridade (0–20), função que devolve [{t,u,s}]
function wikiSrc(lang,label,auth){return [label,auth,async (q,sig)=>{
  const d=await j(sig,`https://${lang}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${E(q)}&format=json&origin=*&srlimit=30`);
  return ((d.query&&d.query.search)||[]).map(x=>({t:x.title,u:'https://'+lang+'.wikipedia.org/wiki/'+E(x.title.replace(/ /g,'_')),s:strip(x.snippet)}))}] }
const SRC=[
['DuckDuckGo (resposta rápida)',20,async (q,sig)=>{
  const d=await j(sig,`https://api.duckduckgo.com/?q=${E(q)}&format=json&no_html=1&skip_disambig=1`),o=[],seen=new Set();
  const add=(t,u,s)=>{if(!u||seen.has(u))return;seen.add(u);o.push({t:strip(t).slice(0,120)||u,u,s:strip(s||'')})};
  if(d.AbstractURL)add(d.Heading||q,d.AbstractURL,d.AbstractText||'');
  (d.Results||[]).forEach(x=>x&&x.FirstURL&&add(x.Text||x.FirstURL,x.FirstURL,x.Text));
  const walk=xs=>{(xs||[]).forEach(x=>{if(x&&x.FirstURL)add(x.Text||x.FirstURL,x.FirstURL,x.Text);if(x&&x.Topics)walk(x.Topics)})};
  walk(d.RelatedTopics);return o.slice(0,40)}],
wikiSrc('pt','Wikipédia (pt)',20),
wikiSrc('en','Wikipédia (en)',16),
wikiSrc('es','Wikipédia (es)',14),
['Wikidata',15,async (q,sig)=>(await j(sig,`https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${E(q)}&language=pt&uselang=pt&format=json&origin=*&limit=25`)).search.map(x=>({t:x.label||x.id,u:'https://www.wikidata.org/wiki/'+x.id,s:x.description||''}))],
['Wikimedia Commons',12,async (q,sig)=>{const d=await j(sig,`https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=${E(q)}&format=json&origin=*&srlimit=20`);
  return ((d.query&&d.query.search)||[]).map(x=>({t:x.title,u:'https://commons.wikimedia.org/wiki/'+E(x.title.replace(/ /g,'_')),s:strip(x.snippet)}))}],
['Wikcionário (pt)',12,async (q,sig)=>{const d=await j(sig,`https://pt.wiktionary.org/w/api.php?action=query&list=search&srsearch=${E(q)}&format=json&origin=*&srlimit=15`);
  return ((d.query&&d.query.search)||[]).map(x=>({t:x.title,u:'https://pt.wiktionary.org/wiki/'+E(x.title.replace(/ /g,'_')),s:strip(x.snippet)}))}],
['Internet Archive',15,async (q,sig)=>(await j(sig,`https://archive.org/advancedsearch.php?q=${E(q)}&fl[]=identifier&fl[]=title&fl[]=description&rows=30&output=json`)).response.docs.map(x=>({t:strip(Array.isArray(x.title)?x.title[0]:x.title)||x.identifier,u:'https://archive.org/details/'+x.identifier,s:strip(Array.isArray(x.description)?x.description[0]:x.description).slice(0,200)}))],
['Open Library',14,async (q,sig)=>(await j(sig,`https://openlibrary.org/search.json?q=${E(q)}&limit=30&fields=key,title,author_name,first_publish_year`)).docs.map(x=>({t:x.title,u:'https://openlibrary.org'+x.key,s:[(x.author_name||[]).slice(0,2).join(', '),x.first_publish_year].filter(Boolean).join(' · ')}))],
['Crossref (artigos)',14,async (q,sig)=>(await j(sig,`https://api.crossref.org/works?query=${E(q)}&rows=20&select=DOI,title,container-title`)).message.items.map(x=>({t:(x.title||[])[0]||x.DOI,u:'https://doi.org/'+x.DOI,s:(x['container-title']||[])[0]||''}))],
['OpenAlex (artigos)',14,async (q,sig)=>{const d=await j(sig,`https://api.openalex.org/works?search=${E(q)}&per-page=25&select=id,doi,display_name,publication_year,primary_location&mailto=odinmorningstars@users.noreply.github.com`);
  return (d.results||[]).map(x=>{const doi=String(x.doi||'').replace(/^https?:\/\/doi\.org\//i,''),loc=x.primary_location||{},u=doi?('https://doi.org/'+doi):(loc.landing_page_url||x.id);const src=loc.source&&loc.source.display_name;
   return{t:strip(x.display_name)||u,u,s:[src,x.publication_year].filter(Boolean).join(' · ')}})}],
['DOAJ (revistas abertas)',13,async (q,sig)=>{const d=await j(sig,`https://doaj.org/api/search/articles/${E(q)}?page=1&pageSize=20`);
  return (d.results||[]).map(x=>{const b=x.bibjson||{},dois=(b.identifier||[]).filter(i=>i&&i.type==='doi').map(i=>i.id),links=(b.link||[]).map(l=>l&&l.url).filter(Boolean);
    const https=links.find(u=>/^https:/i.test(u));const u=(dois[0]?('https://doi.org/'+dois[0]):https)||links[0];
    return u&&{t:strip(b.title)||u,u,s:strip((b.journal&&b.journal.title)||'')} }).filter(Boolean)}],
['Stack Overflow',10,async (q,sig)=>{const d=await j(sig,`https://api.stackexchange.com/2.3/search/advanced?order=desc&sort=relevance&q=${E(q)}&site=stackoverflow&pagesize=20&filter=default`);
  return (d.items||[]).filter(x=>x&&x.link).map(x=>({t:strip(x.title)||x.link,u:x.link,s:(x.score||0)+' votos · '+(x.tags||[]).slice(0,3).join(', ')}))}],
['GitHub',10,async (q,sig)=>(await j(sig,`https://api.github.com/search/repositories?q=${E(q)}&per_page=20`)).items.map(x=>({t:x.full_name,u:x.html_url,s:(x.description||'')+' · ★'+x.stargazers_count}))],
['Wikivoyage (en)',11,async (q,sig)=>{const d=await j(sig,`https://en.wikivoyage.org/w/api.php?action=query&list=search&srsearch=${E(contentWords(q).join(' ')||q)}&format=json&origin=*&srlimit=8&srprop=snippet`);
  return ((d.query&&d.query.search)||[]).map(x=>({t:x.title,u:'https://en.wikivoyage.org/wiki/'+E(x.title.replace(/ /g,'_')),s:strip(x.snippet)}))}],
['Wikivoyage (pt)',11,async (q,sig)=>{const d=await j(sig,`https://pt.wikivoyage.org/w/api.php?action=query&list=search&srsearch=${E(contentWords(q).join(' ')||q)}&format=json&origin=*&srlimit=8&srprop=snippet`);
  return ((d.query&&d.query.search)||[]).map(x=>({t:x.title,u:'https://pt.wikivoyage.org/wiki/'+E(x.title.replace(/ /g,'_')),s:strip(x.snippet)}))}],
['Stack Exchange (Gaming)',10,async (q,sig)=>{const d=await j(sig,`https://api.stackexchange.com/2.3/search/advanced?order=desc&sort=relevance&q=${E(contentWords(q).join(' ')||q)}&site=gaming&pagesize=12&filter=default`);
  return (d.items||[]).filter(x=>x&&x.link).map(x=>({t:strip(x.title)||x.link,u:x.link,s:(x.score||0)+' votos · '+(x.tags||[]).slice(0,3).join(', ')}))}],
wikiExtSrc('en','Ligações citadas na Wikipédia (en)'),
wikiExtSrc('pt','Ligações citadas na Wikipédia (pt)'),
['Hacker News',8,async (q,sig)=>(await j(sig,`https://hn.algolia.com/api/v1/search?query=${E(q)}&hitsPerPage=20&tags=story`)).hits.filter(x=>x.url||x.objectID).map(x=>({t:x.title||x.story_title||'(sem título)',u:x.url||'https://news.ycombinator.com/item?id='+x.objectID,s:(x.points||0)+' pontos'}))]];


const STOPW=new Set('a o os as um uma uns umas de da do das dos e em no na nos nas por para com sem ao aos the of and or to in on for from with by an is at as how what best top como mais seu sua seus suas que qual quais ou'.split(' '));
const GENERIC=new Set('receitas receita guia guias melhores melhor best top como how dicas dica tutorial tutoriais review reviews comprar preco preço precos online gratis free'.split(' '));
function contentWords(q){return fold(q).split(/\s+/).filter(w=>w&&!STOPW.has(w)&&(w.length>=2||/\d/.test(w)))}
function queryVariants(q){const cw=contentWords(q),out=[],add=s=>{s=String(s||'').trim();if(s&&!out.some(x=>fold(x)===fold(s)))out.push(s)};
 add(q); if(cw.length) add(cw.join(' '));
 if(cw.length>=3){ if(GENERIC.has(cw[0])) add(cw.slice(1).join(' ')); add(cw.slice(0,2).join(' ')); add(cw.slice(-2).join(' ')); }
 return out.slice(0,4)}
function wordHit(hay,w){return expand(w).some(a=>a&&hasWord(hay,a))}
function distinctiveWords(q){const cw=contentWords(q);const d=cw.filter(w=>!GENERIC.has(w));return d.length?d:cw}
/* Mantém um resultado só se falar do objetivo. Palavras genéricas (receitas, guia…) não contam sozinhas. */
function relevantEnough(q,x){if(x&&x.via)return true;const dw=distinctiveWords(q);if(!dw.length)return true;
 const titleUrl=fold([x.t||x.titulo||'',x.u||x.url||''].join(' '));
 const hay=fold([x.t||x.titulo||'',x.s||x.resumo||'',x.u||x.url||''].join(' '));
 let hits=0,titleHits=0;dw.forEach(w=>{if(wordHit(hay,w))hits++;if(wordHit(titleUrl,w))titleHits++});
 const need=dw.length>=3?2:dw.length>=2?2:1;
 return hits>=need && titleHits>=1}
function realUrl(u){try{const x=new URL(String(u||''));if(x.protocol!=='http:'&&x.protocol!=='https:')return false;const h=x.hostname.replace(/^www\./i,'').toLowerCase();
 if(!h||h==='grok.x'||h==='wiki.org'||/\.onion$/i.test(h))return false;return true}catch(e){return false}}
function wikiExtSrc(lang,label){return [label,11,async (q,sig)=>{
  const sq=contentWords(q).join(' ')||q;
  const d=await j(sig,`https://${lang}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${E(sq)}&format=json&origin=*&srlimit=8&srprop=snippet`);
  const dw=distinctiveWords(q);const pages=((d.query&&d.query.search)||[]).map(x=>({title:x.title,s:strip(x.snippet)})).filter(p=>relevantEnough(q,{t:p.title,s:p.s,u:''})).slice(0,3);
  const out=[],seen=new Set();
  for(const p of pages){
    if(sig&&sig.aborted)break;
    let e;try{e=await j(sig,`https://${lang}.wikipedia.org/w/api.php?action=query&prop=extlinks&ellimit=40&titles=${E(p.title)}&format=json&origin=*`)}catch(err){continue}
    const pg=Object.values((e.query&&e.query.pages)||{})[0];
    ((pg&&pg.extlinks)||[]).forEach(l=>{const u=l['*']||l.url||'';if(!realUrl(u)||seen.has(u))return;
      let h='';try{h=new URL(u).hostname.replace(/^www\./i,'')}catch(_){}
      if(/(^|\.)(wikipedia|wikimedia|wikidata|wiktionary|mediawiki)\.org$/i.test(h))return;
      if(/web\.archive\.org\/web\/\d+\/https?:/i.test(u))return;
      if(/(^|\.)(semanticscholar\.org|worldcat\.org|doi\.org)$/i.test(h)&&/api\.semanticscholar|worldcat/i.test(u))return;
      if(/api\.semanticscholar\.org/i.test(h))return; /* cópia arquivada de outro link já listado */
      seen.add(u);let path='';try{const z=new URL(u);path=decodeURIComponent(z.pathname).replace(/\/$/,'')}catch(_){}
      out.push({t:(h+(path&&path!=='/'?path:'')).slice(0,110),u,s:'Citado na Wikipédia ('+lang+'): '+p.title,via:p.title})});
  }
  return out.slice(0,30)}]}

async function searchAll(q,sig,cb){const variants=queryVariants(q);await Promise.allSettled(SRC.map(async([n,a,f])=>{try{
  const bag=[],seen=new Set();let lastErr=null,okAny=0;
  const jobs=/citadas na Wikipédia|Wikivoyage|Gaming|OpenAlex/.test(n)?[variants[1]||q]:variants;
  for(const qq of jobs){ if(sig&&sig.aborted)break;
    try{const raw=await f(qq,sig);okAny=1;(Array.isArray(raw)?raw:[]).forEach(x=>{if(!x||!x.u||!realUrl(x.u))return;const k=canon(x.u);if(seen.has(k))return;seen.add(k);bag.push({...x,src:n,auth:a})})}
    catch(e){lastErr=e;if(sig&&sig.aborted)break}
  }
  if(!okAny&&lastErr)throw lastErr;
  const kept=bag.filter(x=>/duckduckgo/i.test(n)||relevantEnough(q,x));
  const dropped=bag.length-kept.length;
  cb(n,{s:kept.length+' resultados'+(dropped?' · '+dropped+' fora do objetivo':''),ok:1,n:kept.length},kept)
 }catch(e){cb(n,{s:'erro ('+e.message+')',err:1},null)}}))}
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
const GH='gc_goal_hist_v1',GO='gc_opened_v1',LK='gc_links_v1';
const SYN=[['porta','portas','door','doors','gate','gates','portal','portals','portao','portoes','gateway'],
['janela','janelas','window','windows'],['livro','livros','book','books','obra','obras'],
['cidade','cidades','city','cities','vila'],['navio','navios','ship','ships','barco','barcos','boat','boats'],
['aviao','avioes','plane','planes','aircraft','airplane','aeronave','voo','flight','flights'],
['casa','casas','house','houses','home','homes','habitacao'],['agua','water','mar','sea','ocean','oceano'],
['ponte','bridge','bridges'],['rio','river','rivers'],['montanha','mountain','mountains','serra'],
['ilha','island','islands'],['escola','escolas','school','schools','ensino','educacao','education'],
['universidade','university','college','faculdade'],['saude','health','medicina','medicine','medico'],
['lei','leis','law','laws','legal','direito'],['guerra','war','conflito','conflict','batalha','battle'],
['musica','music','cancao','cancoes','song','songs'],['filme','filmes','movie','movies','cinema','film','films'],
['jogo','jogos','game','games'],['historia','history','historico','historical'],
['ciencia','science','cientifico','scientific'],['computador','computer','computers','informatica'],
['mapa','map','maps','cartografia'],['comida','food','alimento','cozinhar','cooking'],
['arte','art','arts','artista','artist'],['pessoa','person','people','gente'],
['crianca','criancas','child','children','kid','kids'],['trabalho','work','emprego','job','jobs'],
['internet','web'],['aranha','spider','spiders','crawler','rastreio','rastreador'],
['lapas','lapa','limpet','limpets'],['acores','azores','acoriano','acoriana','acorianos','azorean'],['receitas','receita','recipe','recipes']];
const SYNMAP=(()=>{const m={};SYN.forEach(g=>g.forEach(w=>{m[w]=g}));return m})();
function fold(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()}
function expand(w){const a=new Set([w]);(SYNMAP[w]||[]).forEach(x=>a.add(x));if(w.length>3&&w.endsWith('s'))a.add(w.slice(0,-1));else if(w.length>2)a.add(w+'s');return [...a]}
function hasWord(hay,w){if(!w)return false;return (' '+hay+' ').indexOf(' '+w+' ')>=0}
function hostOf(u){try{return new URL(u).hostname.replace(/^www\./i,'').toLowerCase()}catch(e){return ''}}
function isOnion(u){return /\.onion$/i.test(hostOf(u)||u)}
function favicon(u){const h=hostOf(u);if(!h||/\.onion$/i.test(h))return '';
 /* No Android, ícone local: evita pedidos antes da procura e erros 404 de favicons inexistentes. */
 if(/Android/i.test(navigator.userAgent))return 'icon.svg';
 return 'https://icons.duckduckgo.com/ip3/'+h+'.ico'}
function relevance(q,t,s,u){q=fold(q);const why=[];if(!q)return{r:0,why:['sem termo']};
 const title=fold(t),sum=fold(s),url=fold(u).replace(/https?|www/g,' ');
 const words=q.split(/\s+/).filter(w=>w.length>=2);let r=16,hits=0;
 if(q.length>=3&&(/\s/.test(q)?title.includes(q):hasWord(title,q))){r+=40;why.push('+40 frase no título')}
 else if(q.length>=3&&(/\s/.test(q)?sum.includes(q):hasWord(sum,q))){r+=18;why.push('+18 frase no resumo')}
 words.forEach(w=>{const alts=expand(w),inT=alts.some(a=>hasWord(title,a)),inS=alts.some(a=>hasWord(sum,a)),inU=alts.some(a=>hasWord(url,a)||url.includes(a));
  if(inT){r+=22;hits++;why.push('+22 «'+w+'» no título')}else if(inS){r+=10;hits++;why.push('+10 «'+w+'» no resumo')}else if(inU){r+=6;hits++;why.push('+6 «'+w+'» no endereço')}else{r-=18;why.push('−18 sem «'+w+'»')}});
 if(!hits){r-=22;why.push('−22 irrelevante para o objetivo')}
 if(sum.length>40){r+=6;why.push('+6 tem descrição')}
 return{r:Math.max(0,Math.min(100,r)),why}}
function coverage(q,t,s,u){const dw=distinctiveWords(q);if(!dw.length)return 1;const hay=fold([t||'',s||'',u||''].join(' '));let h=0;dw.forEach(w=>{if(wordHit(hay,w))h++});return h/dw.length}
function rank(q,url,o){o=o||{};const S=safety(url,{demo:!!o.demo,fav:!!o.fav});const R=relevance(q,o.t||o.titulo||'',o.s||o.resumo||o.res||'',url);
 let sc=q?Math.round(S.s*.4+R.r*.6):S.s;
 if(q){const cov=coverage(q,o.t||o.titulo||'',o.s||o.resumo||o.res||'',url);sc=Math.round(sc*(0.55+0.45*cov));R.why.push('cobertura do objetivo '+Math.round(cov*100)+'%');
  const dw=distinctiveWords(q), uh=fold(url); let uhits=0; dw.forEach(w=>{if(wordHit(uh,w))uhits++});
  if(dw.length>=2 && uhits>=2){sc=Math.min(100,sc+12);R.why.push('+12 endereço contém o objetivo')}}
 if(o.demo)sc=Math.round(sc*.45);if(o.fav)sc=Math.min(100,sc+8);
 return{sc:Math.max(0,Math.min(100,sc)),c:S.color,seg:S.s,rel:R.r,why:S.why.concat(R.why),line:S.line,danger:S.danger}}
function getHist(){try{const a=JSON.parse(localStorage.getItem(GH));return(Array.isArray(a)?a:[]).map(x=>String(x||'').trim()).filter(x=>x&&!isDefaultGoal(x)).filter((x,i,arr)=>arr.findIndex(y=>y.toLowerCase()===x.toLowerCase())===i).slice(0,8)}catch(e){return[]}}
function pushHist(g){g=String(g||'').trim();if(!g||isDefaultGoal(g))return;try{localStorage.setItem(GH,JSON.stringify([g,...getHist().filter(x=>x.toLowerCase()!==g.toLowerCase())].slice(0,8)))}catch(e){}emit('gc-hist')}
function getOpened(){try{const a=JSON.parse(localStorage.getItem(GO));return Array.isArray(a)?a:[]}catch(e){return[]}}
function isOpened(u){const cu=canon(u);return!!cu&&getOpened().includes(cu)}
function markOpened(u){const cu=canon(u);if(!cu)return;try{localStorage.setItem(GO,JSON.stringify([cu,...getOpened().filter(x=>x!==cu)].slice(0,400)))}catch(e){}emit('gc-opened')}
function listSaved(){try{const a=JSON.parse(localStorage.getItem(LK));return Array.isArray(a)?a.filter(x=>x&&x.u):[]}catch(e){return[]}}
function isFav(u){const cu=canon(u);return!!cu&&listSaved().some(x=>x.f&&canon(x.u)===cu)}
function toggleFav(t,u){const cu=canon(u);if(!cu)return false;let L=listSaved(),i=L.findIndex(x=>canon(x.u)===cu);
 if(i>=0){L[i].f=!L[i].f;if(t&&!L[i].t)L[i].t=t}else L.unshift({t:t||cu,u:cu,f:true});
 try{localStorage.setItem(LK,JSON.stringify(L.slice(0,200)))}catch(e){}emit('gc-fav');return isFav(cu)}
function storeFound(g,items){try{let F=JSON.parse(localStorage.getItem(FK)||'[]');const idx=new Map();F.forEach((x,i)=>{if(x&&x.url)idx.set(canon(x.url),i)});
 items.forEach(x=>{if(!x||!realUrl(x.u))return;const u=canon(x.u);if(!u)return;
  if(idx.has(u)){const old=F[idx.get(u)]; if(old&&String(old.objetivo||'').toLowerCase()!==String(g||'').toLowerCase()){old.objetivo=g;old.origem='objetivo «'+g+'» · '+(x.src||old.fonte||'');if(x.t)old.titulo=x.t;if(x.s)old.resumo=String(x.s).slice(0,200);if(x.src)old.fonte=x.src} return}
  idx.set(u,F.length);F.push({k:u,titulo:x.t,url:u,resumo:(x.s||'').slice(0,200),fonte:x.src,objetivo:g,hora:Date.now(),origem:'objetivo «'+g+'» · '+x.src})});
 localStorage.setItem(FK,JSON.stringify(F.slice(-800)));emit('gc-found')}catch(e){}}
let gAC,gT;
function runGoal(g){clearTimeout(gT);if(gAC)gAC.abort();g=String(g||'').trim();if(!g)return;gT=setTimeout(async()=>{gAC=new AbortController();const sig=gAC.signal,st={g,state:'a procurar…',src:{},n:0,t:Date.now()};
 const put=()=>{if(sig.aborted)return;try{localStorage.setItem(GS,JSON.stringify(st))}catch(e){}emit('gc-goal-status')};SRC.forEach(([n])=>st.src[n]={s:'a procurar…'});put();
 const all=[];await searchAll(g,sig,(n,v,r)=>{if(sig.aborted)return;st.src[n]=v;if(r){all.push(...r);storeFound(g,r)}st.n=all.length;put()});
 if(sig.aborted)return;st.state=all.length+' links';st.done=Date.now();put()},200)}
function stopGoal(){if(gAC)gAC.abort();clearTimeout(gT);gAC=null;const G=getGoal(),st=getStatus()||{};
 putStatus({g:G&&G.g,state:'parado'+(st.n?' · '+st.n+' links':''),src:st.src||{},n:st.n||0,done:Date.now(),stopped:1})}
function isSearching(){try{const st=getStatus();return!!(st&&st.g&&!st.done&&!st.stopped)}catch(e){return false}}
function putStatus(o){try{localStorage.setItem(GS,JSON.stringify(Object.assign({t:Date.now()},o)))}catch(e){}emit('gc-goal-status')}
function setGoal(w,o){w=String(w||'').trim();o=o||{};const cur=getGoal();
 if(!w){try{localStorage.removeItem(GK);localStorage.removeItem(GS);localStorage.removeItem(GU)}catch(e){}if(gAC)gAC.abort();clearTimeout(gT);emit('gc-goal');return}
 if(!o.force&&w===(cur&&cur.g||'')&&hasUserGoal()){if(!o.noRun)runGoal(w);return}
 try{localStorage.setItem(GK,JSON.stringify({g:w,t:Date.now()}));if(!o.noUser){localStorage.setItem(GU,'1');pushHist(w)}}catch(e){}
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
const VER='v22';
migrateGoal();
addEventListener('pageshow',migrateGoal);
function registerSW(){if(!('serviceWorker' in navigator))return;
 let had=navigator.serviceWorker.controller,reloading=0;
 navigator.serviceWorker.addEventListener('controllerchange',()=>{
  if(!had){had=navigator.serviceWorker.controller;return} /* primeira activação: não recarrega */
  if(reloading)return;try{if(sessionStorage.getItem('gc_sw_rel')==='v22')return;sessionStorage.setItem('gc_sw_rel','v22')}catch(e){}
  reloading=1;location.reload();
 });
 navigator.serviceWorker.register('sw.js?v=22').then(r=>{try{r.update()}catch(e){}}).catch(()=>{});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',registerSW);else registerSW();
addEventListener('storage',e=>{if(e.key===GK)emit('gc-goal');if(e.key===GS)emit('gc-goal-status');if(e.key===FK)emit('gc-found')});


const NK='gc_notes_v1';
function notesAll(){try{const o=JSON.parse(localStorage.getItem(NK)||'{}');return o&&typeof o==='object'&&!Array.isArray(o)?o:{}}catch(e){return{}}}
function getNote(u){const cu=canon(u);const n=cu&&notesAll()[cu];return n&&n.t?String(n.t):''}
function setNote(u,txt){const cu=canon(u);if(!cu)return false;txt=String(txt||'').trim().slice(0,500);const o=notesAll();
 if(txt)o[cu]={t:txt,at:Date.now()};else delete o[cu];
 const ks=Object.keys(o);if(ks.length>300)ks.sort((a,b)=>(o[a].at||0)-(o[b].at||0)).slice(0,ks.length-300).forEach(k=>delete o[k]);
 try{localStorage.setItem(NK,JSON.stringify(o))}catch(e){return false}emit('gc-notes');return true}
function listNotes(){const o=notesAll();return Object.keys(o).map(u=>({u,t:o[u].t,at:o[u].at||0}))}
/* Folha de baixo que se fecha ao deslizar para baixo pelo puxador (dedo ou Pencil). Ideia de bottom sheet; código próprio. */
function swipeClose(handle,box,close){
 if(!handle||!box)return;let y0=0,dy=0,id=null;
 handle.style.touchAction='none';
 handle.addEventListener('pointerdown',e=>{id=e.pointerId;y0=e.clientY;dy=0;try{handle.setPointerCapture(id)}catch(_){}box.style.transition='none'});
 handle.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;dy=Math.max(0,e.clientY-y0);box.style.transform='translateY('+dy+'px)'});
 const end=e=>{if(e.pointerId!==id)return;id=null;box.style.transition='transform .15s ease-out';
  if(dy>90){close('swipe')}else{box.style.transform=''}dy=0};
 handle.addEventListener('pointerup',end);handle.addEventListener('pointercancel',end);
}

function peekLink(x){
  x=x||{};const u=x.u||x.url||'';
  return new Promise(resolve=>{
    try{const old=document.getElementById('gclPeek');if(old)old.remove()}catch(e){}
    const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const w=document.createElement('div');w.id='gclPeek';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');w.setAttribute('aria-labelledby','gclPeekT');
    const onion=typeof isOnion==='function'&&isOnion(u);
    const danger=typeof isDanger==='function'&&!!u&&isDanger(u);
    const title=x.t||x.titulo||u||'Link';
    const host=x.host||(typeof hostOf==='function'?hostOf(u):'');
    const line=x.line||'';
    const res=x.resumo||x.s||'';
    const fonte=x.fonte||x.src||'';
    w.innerHTML='<div class="gclPeekBox"><div class="gclGrab" aria-label="Desliza para baixo para fechar" role="separator"><i></i></div><h2 id="gclPeekT">Inspecionar</h2><p class="gclPeekTitle">'+esc(title)+'</p><p class="gclPeekUrl">'+esc(host?(host+' · '+u):u)+'</p>'
      +(fonte?'<p class="gclPeekMeta">Fonte: '+esc(fonte)+'</p>':'')
      +(line?'<p class="gclPeekWhy">'+esc(line)+'</p>':'')
      +(res?'<p class="gclPeekRes">'+esc(String(res).slice(0,220))+'</p>':'')
      +'<p class="gclPeekNote">Isto é só uma vista do endereço e da heurística. O VirusTotal não analisou este link daqui.</p>'
      +(u?'<label class="gclPeekLb" for="gclPeekN">Nota (fica só neste aparelho)</label><textarea id="gclPeekN" rows="3" maxlength="500" placeholder="Escreve, ou rabisca com o Apple Pencil…" autocomplete="off" spellcheck="false"></textarea>':'')
      +'<div class="gclPeekBtns">'
      +(onion?'<span class="gclPeekOff">.onion — só no Tor</span>':(u?('<button type="button" class="gclPeekGo">Abrir</button>'):''))
      +(u?'<button type="button" class="gclPeekCp">Copiar endereço</button>':'')
      +(u?'<a class="gclPeekVt" href="'+esc(vt(u))+'" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">Ver no VirusTotal</a>':'')
      +'<button type="button" class="gclPeekNo">Fechar</button></div></div>';
    const ta=w.querySelector('#gclPeekN');let nt=0;
    if(ta){ta.value=getNote(u);ta.addEventListener('input',()=>{clearTimeout(nt);nt=setTimeout(()=>setNote(u,ta.value),250)})}
    const close=(how)=>{if(ta){clearTimeout(nt);try{if(getNote(u)!==ta.value.trim())setNote(u,ta.value)}catch(e){}}try{w.remove()}catch(e){}document.removeEventListener('keydown',esc_,true);resolve(how||'close')};
    const esc_=e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close('esc')}};document.addEventListener('keydown',esc_,true);
    swipeClose(w.querySelector('.gclGrab'),w.querySelector('.gclPeekBox'),close);
    w.addEventListener('click',e=>{if(e.target===w)close('backdrop')});
    w.querySelector('.gclPeekNo').addEventListener('click',()=>close('close'));
    const cp=w.querySelector('.gclPeekCp');
    if(cp)cp.addEventListener('click',async()=>{try{await copy(u);cp.textContent='Copiado ✓';setTimeout(()=>cp.textContent='Copiar endereço',1200)}catch(e){}});
    const go=w.querySelector('.gclPeekGo');
    if(go)go.addEventListener('click',()=>{
      if(danger){close('open');try{warnOpen(u)}catch(e){}return}
      try{if(window.GCX&&GCX.markOpened)GCX.markOpened(u)}catch(e){}
      try{const nw=window.open(u,'_blank','noopener,noreferrer');if(nw)try{nw.opener=null}catch(e){}}catch(e){}
      close('open');
    });
    if(!document.getElementById('gclPeekCss')){
      const c=document.createElement('style');c.id='gclPeekCss';
      c.textContent='#gclPeek{position:fixed;inset:0;z-index:79;background:rgba(0,0,0,.5);display:flex;align-items:flex-end;justify-content:center;padding:16px;padding-bottom:max(16px,env(safe-area-inset-bottom));font:17px -apple-system,system-ui,sans-serif}'
        +'#gclPeek .gclPeekBox{background:#161b22;color:#e6edf3;border:1px solid #30363d;border-radius:16px;padding:18px 16px;max-width:480px;width:100%;box-shadow:0 12px 40px #0008}'
        +'#gclPeek h2{margin:0 0 8px;font-size:20px}'
        +'#gclPeek .gclPeekTitle{margin:0 0 6px;font-weight:600;line-height:1.3}'
        +'#gclPeek .gclPeekUrl,#gclPeek .gclPeekMeta,#gclPeek .gclPeekWhy,#gclPeek .gclPeekRes,#gclPeek .gclPeekNote{margin:0 0 8px;color:#8b949e;font-size:13px;line-height:1.4;word-break:break-all}'
        +'#gclPeek .gclPeekWhy{color:#ffd24a;word-break:normal}'
        +'#gclPeek .gclPeekBtns{display:flex;flex-direction:column;gap:8px;margin-top:10px}'
        +'#gclPeek a,#gclPeek button{min-height:48px;border-radius:12px;font:600 16px inherit;display:flex;align-items:center;justify-content:center;text-decoration:none;border:1px solid #30363d;cursor:pointer;touch-action:manipulation;color:#e6edf3;background:#21262d}'
        +'#gclPeek .gclPeekGo{background:#238636;border-color:#238636;color:#fff}'
        +'#gclPeek .gclPeekNo{background:transparent}'
        +'#gclPeek .gclGrab{display:flex;justify-content:center;align-items:center;min-height:48px;margin:-10px 0 0;cursor:grab}#gclPeek .gclGrab i{display:block;width:44px;height:5px;border-radius:3px;background:#484f58}'
        +'#gclPeek .gclPeekLb{display:block;margin:6px 0 4px;color:#8b949e;font-size:13px}'
        +'#gclPeek textarea{width:100%;box-sizing:border-box;min-height:84px;border-radius:12px;border:1px solid #30363d;background:#0d1117;color:#e6edf3;padding:10px;font:16px -apple-system,system-ui,sans-serif;-webkit-user-select:text;user-select:text;resize:vertical}';
      document.head.appendChild(c);
    }
    document.body.appendChild(w);
    try{(w.querySelector('.gclPeekNo')||w).focus()}catch(e){}
  })}
window.GCX={safety,isDanger,warnOpen,peekLink,swipeClose,getNote,setNote,listNotes,diversify,isDdgItem,ddgSearchUrl,osirisLinks,vt,copy,strip,canon,hostOf,isOnion,favicon,fold,relevance,rank,SRC,searchAll,getGoal,getStatus,hasUserGoal,isDefaultGoal,migrateGoal,setGoal,runGoal,stopGoal,isSearching,storeFound,putStatus,bindGoal,registerSW,getHist,pushHist,getOpened,isOpened,markOpened,isFav,toggleFav,listSaved,VER};
function offlineBar(){if(typeof document==='undefined'||document.getElementById('gcOff'))return;const b=document.createElement('div');b.id='gcOff';b.setAttribute('role','status');
 b.style.cssText='display:none;position:fixed;z-index:40;left:50%;transform:translateX(-50%);bottom:max(12px,env(safe-area-inset-bottom));background:#9a6700;color:#fff;padding:10px 16px;border-radius:12px;font:15px -apple-system,system-ui,sans-serif;max-width:min(92vw,420px);text-align:center;pointer-events:none';
 b.textContent='Sem internet — a mostrar o que está guardado neste aparelho.';document.body.appendChild(b);
 const on=()=>{b.style.display=navigator.onLine?'none':'block'};addEventListener('online',on);addEventListener('offline',on);on()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',offlineBar);else offlineBar();
})();
