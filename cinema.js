const $=s=>document.querySelector(s),video=$("video"),dialog=$("#cinema"),stage=$("#stage");
const icon=(body,solid=false)=>'<svg aria-hidden="true" viewBox="0 0 24 24" class="'+(solid?'solid':'')+'">'+body+'</svg>';
const triangle=icon('<path d="M6 3.8Q6 2 7.6 3L21 11Q22.4 12 21 13L7.6 21Q6 22 6 20Z"/>',true);
const link=icon('<path d="M9 15l6-6M8 10l-2 2a5 5 0 007 7l2-2M16 14l2-2a5 5 0 00-7-7l-2 2"/>');
const closeIcon=icon('<path d="M6 6l12 12M6 18L18 6"/>');
const spotlight=[];
const eastern = new Intl.DateTimeFormat('sv-SE',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'});
let featuredId,midnightTimer;
function syncSpotlight(){
 const now=new Date(), day=eastern.format(now);
 const lead=day==='2026-12-31'?'the-wishing-star':
  day>='2026-12-26'?'the-littlest-brave-heart':'my-first-snowflake';
 if(lead!==featuredId){
  featuredId=lead;
  const order=[...new Set([lead,'my-first-snowflake','first-snow','the-littlest-brave-heart','the-wishing-star'])];
  spotlight.length=0;
  spotlight.push(...order.map(key=>films.find(f=>f.id===key)).filter(Boolean));
  spotlight.push(...films.filter(f=>!spotlight.includes(f)));
  feature(0);
 }
 clearTimeout(midnightTimer);
 midnightTimer=setTimeout(syncSpotlight,60100-(now.getSeconds()*1000+now.getMilliseconds()));
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncSpotlight()});
addEventListener('pageshow',syncSpotlight);
let current=0,playing=null,notice;
const filmUrl=f=>'films/'+f.id+'.mp4'+(f.version?'?v='+encodeURIComponent(f.version):'');
const poster=f=>'films/'+f.id+'.jpg';
const id=f=>'#watch/'+f.id;
const pad=x=>String(x).padStart(2,'0');
const duration=f=>Math.floor(f.seconds/60)+':'+pad(f.seconds%60);
$('#copy').innerHTML=link;$('.share').innerHTML=link+'<span>Copy link</span>';$('#watch').innerHTML=triangle+'Watch film';
$('#prev').innerHTML=icon('<path d="M15 5l-7 7 7 7"/>');$('#next').innerHTML=icon('<path d="M9 5l7 7-7 7"/>');
$('#info').onclick=()=>$('#about').showModal();
for(const d of document.querySelectorAll('dialog')){
 const close=d.querySelector('.dismiss');close.innerHTML=closeIcon;close.onclick=()=>d.close();d.onclick=e=>{if(e.target===d)d.close()}
}
films.forEach((f,i)=>{
 let bg=document.createElement('div');bg.className='sky';bg.setAttribute('aria-hidden','true');bg.innerHTML='<img src="'+poster(f)+'" alt="" style="transform:scaleX('+(f.flip?-1:1)+')">';stage.append(bg);
 let tile=document.createElement('button');tile.className='tile';tile.innerHTML='<span class="art"><img src="films/'+f.card+'" alt=""><span class="circle">'+triangle+'</span><time>'+duration(f)+'</time></span><h3>'+f.title+'</h3><small>Howard &amp; '+f.creator+'</small>';if(f.soon){tile.querySelector('time').textContent='Coming soon';tile.querySelector('.circle').remove();tile.onclick=()=>{feature(spotlight.indexOf(f));stage.scrollIntoView()}}else tile.onclick=()=>openFilm(i);
 if(f.series){
  const badge=document.createElement('span');
  badge.className='episode';
  badge.textContent='Episode '+pad(f.episode);
  tile.querySelector('h3').before(badge);
 }
 $('#'+(f.series||'shorts')+' .grid').append(tile);
});
$('#about-series').onclick=()=>$('#about').close();
function feature(i){
 const n=spotlight.length,pos=(i+n)%n;const f=spotlight[pos];current=films.indexOf(f);
 document.querySelectorAll('.sky').forEach((bg,j)=>bg.classList.toggle('active',current===j));
 $('h1').innerHTML=f.title.replace(/ ([^ ]+)$/,' <i>$1</i>');
 $('#watch').innerHTML=f.soon?'Coming soon':triangle+'Watch film';$('#watch').disabled=!!f.soon;$('#copy').hidden=!!f.soon;$('#copy').style.display=f.soon?'none':'grid';$('.meta').innerHTML='<b>3D Animation</b><em></em>'+(f.soon?'Coming soon':duration(f))+'<em></em>'+f.year+'<em></em>'+f.creator;
 $('#desc').textContent=f.summary;
 $('#label').textContent='Featured film';
 if(f.series){
  const seriesLink=document.createElement('a');
  seriesLink.href='#'+f.series;
  seriesLink.textContent=$('#series-title').textContent+' · Ep. '+pad(f.episode);
  $('#label').replaceChildren(seriesLink);
 }
 const bar=$('.number');bar.innerHTML='<span>'+pad(pos+1)+'</span>';
 spotlight.forEach((a,j)=>{const b=document.createElement('button');b.className='index'+(pos===j?' active':'');b.setAttribute('aria-label','Feature '+a.title);b.onclick=()=>feature(j);bar.append(b)});
 bar.insertAdjacentHTML('beforeend','<span>'+pad(films.length)+'</span>');
 $('.controls').style.display=films.length>1?'flex':'none';
}
$('#prev').onclick=()=>feature(spotlight.indexOf(films[current])-1);$('#next').onclick=()=>feature(spotlight.indexOf(films[current])+1);
function openFilm(i,shared=false){
 const f=films[i];if(f.soon)return;playing=i;$('#title').textContent=f.title;$('.fallback').hidden=true;$('#copied').textContent='';
 if(!shared)history.pushState({film:true},'',id(f));
 video.poster=poster(f);video.src=filmUrl(f);$('.fallback a').href=video.src;
 dialog.showModal();video.play().catch(()=>{});
}
video.onerror=()=>{if(playing!==null&&video.hasAttribute('src'))$('.fallback').hidden=false};
dialog.onclose=()=>{video.pause();video.removeAttribute('src');video.load();playing=null;
 if(location.hash.startsWith('#watch/')){if(history.state?.film)history.back();else history.replaceState(null,'',location.pathname+location.search)}
};
function route(){const i=films.findIndex(f=>location.hash===id(f));if(i>=0){feature(spotlight.indexOf(films[i]));if(playing!==i)openFilm(i,true)}else if(dialog.open)dialog.close()}
addEventListener('popstate',route);
document.addEventListener('keydown',e=>{if($('dialog[open]')||e.altKey||e.ctrlKey||e.metaKey)return;if(e.key==='ArrowLeft')feature(spotlight.indexOf(films[current])-1);if(e.key==='ArrowRight')feature(spotlight.indexOf(films[current])+1)});
$('#watch').onclick=()=>openFilm(current);
async function copy(){
 const f=films[playing??current];const url=new URL(id(f),location.origin+location.pathname).href;
 try{await navigator.clipboard.writeText(url)}catch{prompt('Copy this film link',url);return}
 const n=dialog.open?$('#copied'):$('#notice');clearTimeout(notice);$('#notice').textContent='';n.textContent='Link copied for '+f.title;if(dialog.open)n.style.cssText='padding:12px 20px;color:#ffda96';notice=setTimeout(()=>{n.textContent='';n.style.cssText=''},2500)
}
$('#copy').onclick=$('.share').onclick=copy;syncSpotlight();route();
