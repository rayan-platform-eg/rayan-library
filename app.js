(function(){
'use strict';
var M=null, view=document.getElementById('view'), statsEl=document.getElementById('stats');
var stack=[{v:'home'}], cache={}, loadingCat={};
var CHUNK=400;
var FAV_KEY='rayanlib_favs_v1';
function favs(){try{return JSON.parse(localStorage.getItem(FAV_KEY)||'[]')}catch(e){return[]}}
function setFav(id){var f=favs(),i=f.indexOf(id);if(i<0)f.push(id);else f.splice(i,1);localStorage.setItem(FAV_KEY,JSON.stringify(f));return i<0}
function isFav(id){return favs().indexOf(id)>=0}
var DIAC=/[\u064B-\u0652\u0670\u0640]/g;
function norm(s){return (s||'').replace(DIAC,'').replace(/[إأآا]/g,'ا').replace(/[ىي]/g,'ي').replace(/ة/g,'ه').replace(/[^\w\u0600-\u06FF]+/g,' ').replace(/\s+/g,' ').trim()}

var IC={
 history:'<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><path d="M3 9.5 12 4l9 5.5"/><path d="M5 10v9M9.5 10v9M14.5 10v9M19 10v9"/><path d="M3 21h18"/></svg>',
 literature:'<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"><path d="M4 4.5h6.5a2 2 0 0 1 2 2V20a2.5 2.5 0 0 0-2.5-2.5H4z"/><path d="M20 4.5h-6.5a2 2 0 0 0-2 2V20a2.5 2.5 0 0 1 2.5-2.5H20z"/></svg>',
 geo:'<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"><path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>',
 social:'<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><circle cx="9" cy="8" r="3"/><circle cx="17" cy="9.5" r="2.3"/><path d="M3.5 19c.6-3 2.8-4.6 5.5-4.6S14 16 14.6 19"/><path d="M15.5 19c.4-2.2 1.9-3.4 3.7-3.4 1.3 0 2.4.5 3.1 1.5"/></svg>',
 philo:'<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><path d="M9 17.5h6"/><path d="M10 21h4"/><path d="M12 3a6 6 0 0 1 3.6 10.8c-.6.5-.9 1.1-.9 1.7H9.3c0-.6-.3-1.2-.9-1.7A6 6 0 0 1 12 3z"/></svg>',
 lang:'<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><path d="M3 6h9"/><path d="M7.5 4v2c0 4-2 7-4.5 9"/><path d="M5 11c1.2 2.4 3 4.3 5.5 5.5"/><path d="M12.5 20l4-10 4 10"/><path d="M14 16.5h5"/></svg>',
 science:'<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"><path d="M9 3h6"/><path d="M10 3v6l-5 9.5A2 2 0 0 0 6.8 21h10.4a2 2 0 0 0 1.8-2.5L14 9V3"/><path d="M7.5 15h9"/></svg>',
 religion:'<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"><path d="M5 20v-6a7 7 0 0 1 14 0v6"/><path d="M3 20h18"/><path d="M12 3v3"/><circle cx="12" cy="4" r="1.4"/></svg>',
 bio:'<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c.8-3.8 3.9-5.8 7.5-5.8s6.7 2 7.5 5.8"/></svg>',
 kids:'<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><path d="M12 21c4 0 6-2.4 6-5.2 0-3.3-2.7-5.8-6-5.8s-6 2.5-6 5.8C6 18.6 8 21 12 21z"/><path d="M12 10 10.5 5h3z"/></svg>',
 general:'<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"><rect x="4" y="4" width="6" height="16" rx="1.2"/><rect x="12" y="7" width="6" height="13" rx="1.2"/></svg>'
};
function icon(k){return IC[k]||IC.general}

function esc(s){return (s||'').replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function coverUrl(id){return isHd(id)?('https://downloads.hindawi.org/covers/304x406/'+encodeURIComponent(id.slice(2))+'.jpg'):('https://archive.org/services/img/'+encodeURIComponent(id))}
function isHd(id){return /^hd[0-9]{8}$/.test(id)}
function isWs(id){return /^ws[0-9]+$/.test(id)}
function isSh(id){return /^sh[0-9]+$/.test(id)}
function isHt(id){return id.slice(0,2)==='ht' && id.length>10}
function htUrl(id){return 'https://babel.hathitrust.org/cgi/pt?id='+encodeURIComponent(decodeURIComponent(id.slice(2).replace(/_/g,'%')))}
function shUrl(id){return 'https://shamela.ws/book/'+id.slice(2)}
function wsUrl(id){return 'https://ar.wikisource.org/?curid='+id.slice(2)}
var BADCOV={"AAlexandrina-066201":1,"AAlexandrina-070258":1,"AAlexandrina-079503":1,"AAlexandrina-092114":1,"AAlexandrina-112406":1,"AAlexandrina-145860":1,"AAlexandrina-150349":1,"AAlexandrina-161424":1,"AAlexandrina-190189":1,"AAlexandrina-196423":1,"AAlexandrina-204333":1,"AAlexandrina-204334":1,"AAlexandrina-223838":1,"AAlexandrina-223839":1,"AAlexandrina-223841":1,"AAlexandrina-223970":1,"AAlexandrina-223971":1,"AAlexandrina-223972":1,"AlAhkamAlMareyaFeyShaanAlAradeyAlMesreya":1,"AlAtyanWaAlDaraebFeyAlQotrAlMisry":1,"AlBayanWaAlIrab":1,"AlFatawaAlMahdeya01":1,"AlFatawaAlMahdeya03":1,"AlFatawaAlMahdeya04":1,"AlFatawaAlMahdeya05":1,"AlFatawaAlMahdeya07":1,"AtharAlImaraFeyAgdathSaqara":1,"GuideToTheCairoMuseum":1,"MajmuatKhotabMohamedTalaatHarbBey":1,"QamusAlLoghaAlQebteyaAlMesreya01":1,"QamusAlLoghaAlQebteyaAlMesreya02":1,"QamusAlLoghaAlQebteyaAlMesreya03":1,"QisatAlTagerNorAlDeen":1,"SorakhAlBareea":1,"TaqrirAnMaliatMisr":1,"TarikhAlQanunFeyMisr":1,"TarikhMisrAlHadith":1,"TarweehAlnafsFeyMadinatAlShams":1,"Wajadilhum":1,"al-taan-fey-al-ahkam":1,"ljs286":1,"ljs388":1,"ljs486":1,"mscodex1895":1,"qararat-1914":1};
function cover(id,title){var img=(isWs(id)||isSh(id)||isHt(id)||BADCOV[id])?'':'<img loading="lazy" decoding="async" alt="" src="'+coverUrl(id)+'" onload="this.style.opacity=1" onerror="this.remove()" style="opacity:0;transition:opacity .25s">';return '<div class="cv"><div class="fb">'+esc(title.slice(0,60))+'</div>'+img+'</div>'}
function card(b,catKey){var c=catKey||b[3];return '<a class="bcard" href="#/book/'+encodeURIComponent(b[0])+'" data-book="'+esc(b[0])+'">'+cover(b[0],b[1])+'<div class="tt">'+esc(b[1])+'</div>'+(isLatin(b[1])?'<div class="lat">العنوان في فهرس HathiTrust بالحروف اللاتينية'+(b[5]?' — بالعربي: '+esc(b[5]):'')+'</div>':'')+'<div class="au">'+esc(b[2]||'')+'</div></a>'}
function get(url){return fetch(url).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()})}
function catByKey(k){for(var i=0;i<M.cats.length;i++)if(M.cats[i].k===k)return M.cats[i];return null}

function renderHome(){
  var h='<div class="egbanner"><b>كنوز مصر</b><span>'+M.egypt+' كتاب لمؤلفين مصريين أو عن مصر — في كل الأقسام</span></div>';
  h+='<h2 class="sec">الأكثر قراءة <span class="more" data-go="cats">كل الأقسام</span></h2><div class="hrow">';
  M.featured.forEach(function(b){h+=card(b)});
  h+='</div><h2 class="sec">🗂️ الأقسام</h2><div class="cats">';
  M.cats.forEach(function(c){h+='<a class="catcard" href="#/cat/'+c.k+'" style="background:'+c.c+'"><div class="ic">'+c.i+'</div><div class="nm">'+esc(c.n)+'</div><div class="ct">'+c.n_count.toLocaleString('en-US')+' كتاب</div></a>'});
  h+='</div>';
  view.innerHTML=h;
}
function shade(hex){var n=parseInt(hex.slice(1),16),r=(n>>16)-40,g=((n>>8)&255)-30,b=(n&255)+30;r=Math.max(0,Math.min(255,r));g=Math.max(0,Math.min(255,g));b=Math.max(0,Math.min(255,b));return '#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1)}
function renderCats(){
  var h='<h2 class="sec">كل الأقسام</h2><div class="cats">';
  M.cats.forEach(function(c){h+='<a class="catcard" href="#/cat/'+c.k+'" style="background:'+c.c+'"><div class="ic">'+c.i+'</div><div class="nm">'+esc(c.n)+'</div><div class="ct">'+c.n_count.toLocaleString('en-US')+' كتاب</div></a>'});
  view.innerHTML=h+'</div>';
}
function renderCat(k){
  var c=catByKey(k); if(!c){view.innerHTML='<div class="empty">القسم غير موجود</div>';return}
  view.innerHTML='<h2 class="sec">'+icon(c.k)+' '+esc(c.n)+' <span class="more">'+c.n_count.toLocaleString('en-US')+'</span></h2><div class="grid" id="grid"></div><div id="sent"></div>';
  var grid=document.getElementById('grid'), page=0, done=false, busy=false, sentinel=document.getElementById('sent');
  function loadMore(){
    if(done||busy||!grid.isConnected)return; busy=true;
    get('data/c/'+k+'-'+page+'.json').then(function(list){
      busy=false;if(!grid.isConnected)return;list.forEach(function(b){grid.insertAdjacentHTML('beforeend',card(b,k))});
      page++; if(list.length<CHUNK){done=true;sentinel.innerHTML='<div class="loading">خلصت '+c.n_count.toLocaleString('en-US')+' كتاب في '+esc(c.n)+'</div>'}
      else sentinel.innerHTML='';
      io();
    }).catch(function(){busy=false;done=true;sentinel.innerHTML='<div class="empty">تعذر تحميل المزيد</div>'});
  }
  var sentinel=document.getElementById('sent');
  var obs=('IntersectionObserver' in window)?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)loadMore()})},{rootMargin:'600px'}):null;
  function io(){if(obs)obs.disconnect(); if(!done&&sentinel)obs&&obs.observe(sentinel)}
  loadMore();
}
function renderEgypt(){
  view.innerHTML='<div class="egbanner"><b>كنوز مصر</b><span>'+M.egypt+' كتاب لمؤلفين مصريين أو كتب عن مصر</span></div><div class="grid" id="grid"></div><div id="sent"></div>';
  var grid=document.getElementById('grid'), page=0, done=false, busy=false, sentinel=document.getElementById('sent');
  function load(){
    if(done||busy||!grid.isConnected)return; busy=true;
    get('data/e/'+page+'.json').then(function(list){
      busy=false;if(!grid.isConnected)return;list.forEach(function(b){grid.insertAdjacentHTML('beforeend',card(b,b[3]))});
      page++; if(list.length<CHUNK){done=true;sentinel.innerHTML='<div class="loading">خلصت '+M.egypt.toLocaleString('en-US')+' كتاب</div>'}
      if(!done){var s=document.getElementById('sent');var ob=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){ob.disconnect();load()}})},{rootMargin:'600px'});ob.observe(s)}
    }).catch(function(){busy=false;done=true;sentinel.innerHTML='<div class="empty">تعذر تحميل المزيد</div>'});
  }
  load();
}
function renderFavs(){
  var f=favs();
  if(!f.length){view.innerHTML='<div class="empty">مفيش كتب في المفضلة لسه.<br>دوس «أضف للمفضلة» في صفحة أي كتاب وهتلاقيه هنا.</div>';return}
  view.innerHTML='<h2 class="sec">المفضلة</h2><div class="grid" id="grid"><div class="loading">بتحمّل…</div></div>';
  var grid=document.getElementById('grid');grid.innerHTML='';
  get('data/fav.json').then(function(all){
    var map={};all.forEach(function(b){map[b[0]]=b});
    f.forEach(function(id){if(map[id])grid.insertAdjacentHTML('beforeend',card(map[id],map[id][3]))});
    if(!grid.children.length)grid.innerHTML='<div class="empty">الكتب دي مش موجودة في الكتالوج.</div>';
  }).catch(function(){grid.innerHTML='<div class="empty">تعذر تحميل المفضلة</div>'});
}
function isLatin(t){return !/[\u0600-\u06FF]/.test(t||'')}
function buildIndex(list){
  if(cache.sx&&cache.sx.length===list.length)return cache.sx;
  var a=new Array(list.length);
  for(var i=0;i<list.length;i++){var b=list[i];a[i]=[b,norm(b[1]),norm(b[2]||''),norm(b[5]||'')]}
  cache.sx=a;return a;
}
function renderSearch(q){
  var mode=cache.smode||'all';
  var h='<div class="searchbox"><input id="q" type="search" placeholder="ابحث باسم الكتاب أو المؤلف…" value="'+esc(q||'')+'" autocomplete="off"></div>'
   +'<div class="sfilter"><button data-m="all" class="'+(mode==='all'?'on':'')+'">الكل</button>'
   +'<button data-m="title" class="'+(mode==='title'?'on':'')+'">عنوان</button>'
   +'<button data-m="author" class="'+(mode==='author'?'on':'')+'">مؤلف</button></div><div id="res"></div>';
  if(!document.getElementById('q'))view.innerHTML=h; else{document.getElementById('q').value=q||'';var bs=view.querySelectorAll('.sfilter button');for(var i=0;i<bs.length;i++)bs[i].className=bs[i].getAttribute('data-m')===mode?'on':''}
  var input=document.getElementById('q'), res=document.getElementById('res'), t=null;
  input.oninput=function(){clearTimeout(t);t=setTimeout(function(){doSearch(input.value)},180)};
  var flt=view.querySelector('.sfilter');
  if(flt)flt.onclick=function(e){var b=e.target.closest('button');if(!b)return;cache.smode=b.getAttribute('data-m');renderSearch(input.value)};
  doSearch(q||'');
  function doSearch(val){
    var nq=norm(val);
    if(nq.length<2){res.innerHTML='<div class="empty">اكتب حرفين على الأقل.<br>البحث بيغطي كل الكتالوج ('+M.total.toLocaleString('en-US')+' كتاب) في العناوين وأسماء المؤلفين.</div>';return}
    res.innerHTML='<div class="loading">بيدوّر…</div>';
    (cache.search?Promise.resolve(cache.search):get('data/fav.json').then(function(rows){cache.search=rows;return rows})).then(function(list){
      if(input.value!==val||!res.isConnected)return;
      var idx=buildIndex(list);
      var exact=[],start=[],has=[],auth={},order=[];
      for(var i=0;i<idx.length;i++){
        var b=idx[i][0],nt=idx[i][1],na=idx[i][2],nz=idx[i][3];
        if(mode!=='author'){
          if(nt===nq||nz===nq)exact.push(b);
          else if(nt.indexOf(nq)===0||nz.indexOf(nq)===0)start.push(b);
          else if(nt.indexOf(nq)>=0||nz.indexOf(nq)>=0)has.push(b);
        }
        if(mode!=='title'&&((na&&na.indexOf(nq)>=0)||(nz&&nz.indexOf(nq)>=0))){
          var k=na;
          if(!auth[k]){auth[k]={name:b[2]||'',n:0,books:[]};order.push(k)}
          auth[k].n++; if(auth[k].books.length<120)auth[k].books.push(b);
        }
      }
      var best=null;
      for(var i=0;i<order.length;i++){var g=auth[order[i]];if(!best||g.n>best.n)best=g}
      var tOut=exact.concat(start,has).slice(0,60);
      if(!tOut.length&&!best){res.innerHTML='<div class="empty">مفيش نتايج لـ«'+esc(val)+'».</div>';return}
      var html='';
      var sum=[];
      if(tOut.length)sum.push(tOut.length+' نتيجة في العناوين');
      if(best)sum.push(best.n+' كتاب للمؤلف');
      html+='<div class="smeta">بتدوّر في '+(mode==='title'?'العناوين':mode==='author'?'المؤلفين':'العناوين والمؤلفين')+' — '+sum.join(' · ')+'</div>';
      var tSec=tOut.length?('<h2 class="sec">نتايج في العناوين <span class="more">'+tOut.length+'</span></h2><div class="grid">'+tOut.map(function(b){return card(b,b[3])}).join('')+'</div>'):'';
      var aSec=best?('<div class="acard"><div class="ava">👤</div><div><b>'+esc(best.name)+'</b><span>'+best.n+' كتاب</span></div></div><h2 class="sec">كتب '+esc(best.name)+' <span class="more">'+best.n+'</span></h2><div class="grid">'+best.books.map(function(b){return card(b,b[3])}).join('')+'</div>'):'';
      html+=(exact.length?tSec+aSec:aSec+tSec);
      res.innerHTML=html;
    }).catch(function(){res.innerHTML='<div class="empty">تعذر البحث</div>'});
  }
}
function renderBook(id){
  view.innerHTML='<div class="loading">بيفتح…</div>';
  get('data/fav.json').then(function(all){
    var b=null;for(var i=0;i<all.length;i++)if(all[i][0]===id){b=all[i];break}
    if(!b){view.innerHTML='<div class="empty">الكتاب مش موجود</div>';return}
    var c=catByKey(b[3])||{n:'كتاب',i:'📚',k:'general'};
    view.innerHTML='<div class="bookwrap"><div class="hero">'+cover(b[0],b[1])+'<div><h1>'+esc(b[1])+'</h1>'+(isLatin(b[1])?'<div class="lat">العنوان في فهرس HathiTrust بالحروف اللاتينية'+(b[5]?' — بالعربي: '+esc(b[5]):'')+'</div>':'')+'<div class="meta">'+(b[2]?'✍️ '+esc(b[2])+'<br>':'')+(b[4]?'📅 '+esc(b[4])+'<br>':'')+'📚 '+esc(c.n)+'</div><div class="tag">'+(isHd(id)?'PDF من الناشر':(isWs(id)?'نص كامل على ويكي مصدر':(isSh(id)?'نص كامل على المكتبة الشاملة':(isHt(id)?'كتاب كامل على HathiTrust':'كتاب كامل على أرشيف الإنترنت'))))+'</div></div></div><div class="btns"><button class="btn primary" id="read">📖 اقرأ الكتاب الآن</button><button class="btn ghost" id="fav">'+(isFav(id)?'★ في المفضلة':'☆ أضف للمفضلة')+'</button></div><div class="meta" style="margin-top:16px;font-size:12px">المصدر: '+(isHd(id)?'هنداوي / صفحات، PDF متاح من الناشر':(isWs(id)?'ويكي مصدر العربي، نص ملك عام':(isSh(id)?'المكتبة الشاملة، نص كامل لمؤلف متوفى قبل 1955':(isHt(id)?'HathiTrust، ملك عام عالمي (حقوق pd)':'أرشيف الإنترنت، ملك عام أو رخصة مفتوحة (علامة ملك عام أو CC0 أو نشر قبل 1929)'))))+'.</div></div>';
    document.getElementById('read').onclick=function(){openReader(id,b[1])};
    document.getElementById('fav').onclick=function(){var added=setFav(id);this.textContent=added?'★ في المفضلة':'☆ أضف للمفضلة'};
  }).catch(function(){view.innerHTML='<div class="empty">تعذر فتح الكتاب</div>'});
}
function readerUrl(id){
  if(isHd(id))return 'https://downloads.hindawi.org/books/'+encodeURIComponent(id.slice(2))+'.pdf';
  if(isWs(id))return wsUrl(id);
  if(isSh(id))return shUrl(id);
  if(isHt(id))return htUrl(id);
  return 'https://archive.org/embed/'+encodeURIComponent(id);
}
function openReader(id,title){
  var url=readerUrl(id);
  var kind=isHd(id)?'hd':isWs(id)?'ws':isSh(id)?'sh':isHt(id)?'ht':'ia';
  var d=document.createElement('div');d.className='reader';
  var bar='<div class="rbar"><button id="close">✕ رجوع</button><div class="t">'+esc(title||'')+'</div><a class="ropen" href="'+esc(url)+'" target="_blank" rel="noopener">↗ افتح الكتاب</a></div>';
  var body='';
  if(kind==='ht'){
    body='<div class="rnote"><b>الكتاب بيفتح في موقع HathiTrust</b><p>مكتبة HathiTrust بتمنع عرض كتبها جوه تطبيقات تانية، فبنفتحه في تاب جديد.</p><a class="btn primary" href="'+esc(url)+'" target="_blank" rel="noopener">افتح الكتاب في تاب جديد</a></div>';
  }else if(kind==='hd'){
    body='<object class="pdfobj" data="'+esc(url)+'" type="application/pdf"><div class="rnote"><b>المتصفح مش بيعرض PDF جوه الصفحة</b><p>افتح الملف في تاب جديد أو نزّله.</p><a class="btn primary" href="'+esc(url)+'" target="_blank" rel="noopener">افتح الـPDF</a></div></object>';
  }else{
    body='<iframe id="rframe" src="'+esc(url)+'" allowfullscreen webkitallowfullscreen mozallowfullscreen></iframe><div class="rnote hide" id="rfb"><b>الكتاب مش ظاهر جوه التطبيق؟</b><p>المصدر ده ممكن يمنع العرض جوه التطبيقات.</p><a class="btn primary" href="'+esc(url)+'" target="_blank" rel="noopener">افتح الكتاب في تاب جديد</a></div>';
  }
  d.innerHTML=bar+body;
  document.body.appendChild(d);
  d.querySelector('#close').onclick=function(){history.back()};
  if(kind==='ht'){try{window.open(url,'_blank','noopener')}catch(e){}}
  var fb=d.querySelector('#rfb');
  if(fb){
    var fr=d.querySelector('#rframe'),ok=false;
    if(fr)fr.onload=function(){ok=true};
    setTimeout(function(){if(!ok&&fb)fb.classList.remove('hide')},9000);
  }
  history.pushState({v:'reader'},'','#/read/'+id);
  stack.push({v:'reader',id:id,title:title});
}
function closeReader(){var r=document.querySelector('.reader');if(r)r.remove()}
function setTabs(name){var bs=document.querySelectorAll('#tabbar button');for(var i=0;i<bs.length;i++)bs[i].className=bs[i].dataset.go===name?'on':''}
function render(s){
  closeReader();
  window.scrollTo(0,0);
  if(s.v==='home'){renderHome();setTabs('home')}
  else if(s.v==='cats'){renderCats();setTabs('cats')}
  else if(s.v==='cat'){renderCat(s.k);setTabs('cats')}
  else if(s.v==='egypt'){renderEgypt();setTabs('egypt')}
  else if(s.v==='favs'){renderFavs();setTabs('favs')}
  else if(s.v==='search'){renderSearch(s.q);setTabs('')}
  else if(s.v==='book'){renderBook(s.id);setTabs('')}
  else if(s.v==='reader'){openReader(s.id,s.title);return}
}
function go(state,push){
  if(push!==false){stack.push(state);history.pushState(state,'',urlFor(state))}
  render(state);
}
function urlFor(s){
  if(s.v==='cat')return '#/cat/'+s.k;
  if(s.v==='book')return '#/book/'+s.id;
  if(s.v==='search')return '#/search';
  if(s.v==='egypt')return '#/egypt';
  if(s.v==='favs')return '#/favs';
  if(s.v==='cats')return '#/cats';
  return '#/';
}
function routeFromHash(){
  var r=location.hash||'';
  if(r.indexOf('#/cat/')===0)return {v:'cat',k:r.slice(6)};
  if(r.indexOf('#/book/')===0)return {v:'book',id:decodeURIComponent(r.slice(7))};
  if(r==='#/egypt')return {v:'egypt'};
  if(r==='#/favs')return {v:'favs'};
  if(r==='#/cats')return {v:'cats'};
  if(r.indexOf('#/search')===0)return {v:'search',q:''};
  return {v:'home'};
}
window.addEventListener('popstate',function(event){
  if(event&&event.state){if(stack.length>1)stack.pop();render(event.state);return}
  var st=routeFromHash();
  stack=st.v==='home'?[{v:'home'}]:[{v:'home'},st];
  render(st);
});
document.addEventListener('click',function(e){
  var t=e.target.closest('[data-go]');
  if(t){e.preventDefault();var g=t.dataset.go;
    if(g==='home')go({v:'home'});
    else if(g==='cats')go({v:'cats'});
    else if(g==='egypt')go({v:'egypt'});
    else if(g==='favs')go({v:'favs'});
    return}
  var ca=e.target.closest('a[href^="#/cat/"]');if(ca){e.preventDefault();go({v:'cat',k:ca.getAttribute('href').slice(6)});return}
  var a=e.target.closest('a[data-book]');
  if(a){e.preventDefault();go({v:'book',id:a.dataset.book});return}
});
document.getElementById('goSearch').onclick=function(){go({v:'search',q:''})};
fetch('data/manifest.json').then(function(r){return r.json()}).then(function(m){
  M=m;
  statsEl.innerHTML='<span class="pill">'+m.total.toLocaleString('en-US')+' كتاب</span><span class="pill">🇪🇬 '+m.egypt.toLocaleString('en-US')+' مصري</span><span class="pill">كتب من مصادر متعددة</span>';
  var route=location.hash;
  if(route.indexOf('#/cat/')===0){var k=route.slice(6);stack=[{v:'home'},{v:'cat',k:k}];render(stack[1]);history.replaceState({v:'cat',k:k},'','#/cat/'+k)}
  else if(route.indexOf('#/book/')===0){var id=decodeURIComponent(route.slice(7));stack=[{v:'home'},{v:'book',id:id}];render(stack[1])}
  else if(route==='#/egypt'){stack=[{v:'home'},{v:'egypt'}];render(stack[1])}
  else if(route==='#/favs'){stack=[{v:'home'},{v:'favs'}];render(stack[1])}
  else if(route==='#/cats'){stack=[{v:'home'},{v:'cats'}];render(stack[1])}
  else {history.replaceState({v:'home'},'','#/');render({v:'home'})}
}).catch(function(){view.innerHTML='<div class="empty">تعذر تحميل بيانات المكتبة. تأكد من الاتصال بالإنترنت.</div>'});
})();
