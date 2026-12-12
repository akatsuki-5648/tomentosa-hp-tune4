/* TUNE4: adapt the older MediaQueryList listener interface before all TUNE4 layers. */
(function(){'use strict';var result={mediaQuery:'native',error:null};if(window.matchMedia){var nativeMatch=window.matchMedia,m=nativeMatch.call(window,'all');if(!m.addEventListener&&m.addListener){function add(type,fn){if(type==='change')this.addListener(fn);}function remove(type,fn){if(type==='change')this.removeListener(fn);}try{var p=Object.getPrototypeOf(m);Object.defineProperty(p,'addEventListener',{value:add,writable:true,configurable:true});Object.defineProperty(p,'removeEventListener',{value:remove,writable:true,configurable:true});}catch(e){window.matchMedia=function(q){var x=nativeMatch.call(window,q);if(!x.addEventListener){x.addEventListener=add;x.removeEventListener=remove;}return x;};}result.mediaQuery='legacy-listener-adapter';}}window.SptTune4Compatibility=result;})();
/* TUNE４: global navigation and page chapters. Logo04/content/motion are inherited. */
(function(){'use strict';
var root=document.querySelector('.spt');if(window.SptTune4Nav)return;if(!root){initBridge();return;}
var body=document.body,main=root.querySelector('main,.spt-main')||document.querySelector('main');if(!main)return;
var externalMain=!root.contains(main),ownLocal=!!document.querySelector('#kkg');if(externalMain)document.body.classList.add('t4-external-main');if(ownLocal)document.body.classList.add('t4-gallery-page');
body.classList.add('t4-refined');document.documentElement.classList.add('t4-refined-document');root.classList.add('t4-refined-root');
var head=root.querySelector('.site-head'),headWrap=head&&head.querySelector('.wrap'),gnav=root.querySelector('.gnav'),dock=root.querySelector('.t3-dock'),menu=root.querySelector('.menu-panel'),menuButton=root.querySelector('.menu-btn'),hero=main.querySelector('.t-hero,section.hero'),footer=document.querySelector('.site-foot');
if(headWrap&&gnav){var cta=headWrap.querySelector('.head-cta');headWrap.insertBefore(gnav,cta||null);gnav.inert=false;gnav.removeAttribute('aria-hidden');}
if(dock){dock.hidden=true;dock.inert=true;dock.setAttribute('aria-hidden','true');}
var latest=root.querySelector(':scope > .top-bar');if(latest&&!hero&&menu){latest.classList.add('t4-menu-news');menu.appendChild(latest);}
var motionControl=document.querySelector('.t4-motion-control');if(menu&&motionControl){motionControl.classList.add('t4-in-menu-control');var menuSmall=menu.querySelector('.menu-small');menu.insertBefore(motionControl,menuSmall||null);motionControl.dataset.t4Location='menu';}
function silent(){document.querySelectorAll('audio,video').forEach(function(v){v.muted=true;if(v.volume!==0)v.volume=0;});}
silent();new MutationObserver(silent).observe(document.documentElement,{subtree:true,childList:true});
document.addEventListener('play',silent,true);document.addEventListener('volumechange',function(e){if(e.target.matches&&e.target.matches('audio,video')&&(!e.target.muted||e.target.volume!==0))silent();},true);
var path=location.pathname.replace(/index\.html$/,'').replace(/\/$/,'')||'/';
function markGlobalCurrent(){if(gnav)gnav.querySelectorAll('.gn').forEach(function(g){var links=Array.from(g.querySelectorAll('a[href]')),current=links.some(function(a){var u=new URL(a.href,location.href);var p=u.pathname.replace(/\/$/,'')||'/';return p!=='/'&&u.origin===location.origin&&(!u.hash||u.hash===location.hash)&&(path===p||path.indexOf(p+'/')===0);});g.classList.toggle('t4-page-current',current);var a=g.querySelector('a.gn-top');if(a&&current)a.setAttribute('aria-current','page');});}
markGlobalCurrent();window.addEventListener('hashchange',markGlobalCurrent);
var bar=document.createElement('div');bar.className='t4-contextbar is-off';bar.innerHTML='<div class="t4-context-inner"><button class="t4-outline-toggle" type="button" aria-expanded="false" aria-controls="t4-page-outline" aria-label="このページの目次">目次 <span aria-hidden="true">＋</span></button><span class="t4-page-position"><span class="t4-position-number"></span><span class="t4-position-label"></span></span><div class="t4-chapter-arrows"><button type="button" data-t4-prev aria-label="前の章へ">←</button><button type="button" data-t4-next aria-label="次の章へ">→</button></div></div><span class="t4-reading-progress" aria-hidden="true"></span><nav id="t4-page-outline" class="t4-page-outline" aria-label="このページの目次" inert></nav>';
root.appendChild(bar);var toggle=bar.querySelector('.t4-outline-toggle'),outline=bar.querySelector('.t4-page-outline'),number=bar.querySelector('.t4-position-number'),label=bar.querySelector('.t4-position-label'),prev=bar.querySelector('[data-t4-prev]'),next=bar.querySelector('[data-t4-next]'),entries=[],active=0,signature='',raf=0,buildTimer=0,open=false;
function closeOutline(returnFocus){open=false;bar.classList.remove('is-open');toggle.setAttribute('aria-expanded','false');outline.inert=true;if(returnFocus)toggle.focus({preventScroll:true});}
function closeMega(){root.querySelectorAll('.gn.is-open').forEach(function(g){g.classList.remove('is-open');var b=g.querySelector('button.gn-top');if(b)b.setAttribute('aria-expanded','false');});root.classList.remove('mega-on');}
toggle.addEventListener('click',function(){if(open){closeOutline(false);return;}closeMega();open=true;bar.classList.add('is-open');toggle.setAttribute('aria-expanded','true');outline.inert=false;});
document.addEventListener('click',function(e){if(open&&!bar.contains(e.target))closeOutline(false);});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&open){e.preventDefault();closeOutline(true);}});
function introDone(){if(window.SptLogoStory&&typeof window.SptLogoStory.finish==='function')window.SptLogoStory.finish('chapter-navigation');}
function jump(index){var e=entries[index];if(!e)return;introDone();closeOutline(false);var a=outline.querySelectorAll('a')[index];if(a)a.click();}
prev.addEventListener('click',function(){jump(active-1);});next.addEventListener('click',function(){jump(active+1);});
function clean(s){return (s||'').replace(/\s+/g,' ').trim();}
function collect(){
 var sections=Array.from(main.children).filter(function(e){return e.matches('section,article')&&e.querySelector('h1,h2');});
 if(sections.length<2&&externalMain&&!ownLocal){var semantic=Array.from(main.querySelectorAll('section')).filter(function(e){var h=e.querySelector('h1,h2');return h&&h.closest('section')===e;});if(semantic.length>=2)sections=semantic;}
 if(sections.length<2)sections=Array.from(main.querySelectorAll('h2')).filter(function(e){return !e.closest('.kata-memo,.menu-panel,[hidden],.spt-logo-studio')&&e.getClientRects().length;});
 var found=sections.map(function(e){var h=e.matches('h2')?e:e.querySelector('h1,h2');return {element:e,title:clean(h&&h.textContent)};}).filter(function(e){return e.title;});
 var sig=found.map(function(e){return e.title;}).join('\u001f');if(sig===signature&&entries.length===found.length){requestUpdate();return;}signature=sig;
 entries=found;lastChapter=-1;outline.replaceChildren();entries.forEach(function(e,i){if(!e.element.id){var id='t4-chapter-'+String(i+1).padStart(2,'0');while(document.getElementById(id)&&document.getElementById(id)!==e.element)id+='-a';e.element.id=id;}e.id=e.element.id;var a=document.createElement('a'),n=document.createElement('span'),t=document.createElement('span');a.href='#'+encodeURIComponent(e.id);n.className='t4-outline-number';n.textContent=String(i+1).padStart(2,'0');t.textContent=e.title;a.append(n,t);a.addEventListener('click',function(){introDone();closeOutline(false);});outline.appendChild(a);});
 root.classList.toggle('has-t4-chapters',entries.length>1);requestUpdate();
}
var lastChapter=-1,lastLiveHead='',lastReadProgress='',readLine=bar.querySelector('.t4-reading-progress');function classState(el,name,on){if(el.classList.contains(name)!==on)el.classList.toggle(name,on);}
function update(){raf=0;var hh=head?head.getBoundingClientRect().height:0,contextHeight=bar.getBoundingClientRect().height||36,cursor=hh+contextHeight+Math.min(160,innerHeight*.2),over=!!hero&&hero.getBoundingClientRect().bottom>cursor,atFooter=!!footer&&footer.getBoundingClientRect().top<innerHeight*.65,menuOpen=root.classList.contains('menu-open'),portal=!!root.querySelector('.spt-logo-portal'),localDialogOpen=!!document.querySelector('#kkg-lb:not([hidden])'),tops=entries.map(function(e){return e.element.getBoundingClientRect().top;}),mr=main.getBoundingClientRect(),mh=main.scrollHeight;
var best=0;tops.forEach(function(t,i){if(t<=cursor)best=i;});active=best;var hidden=localDialogOpen||ownLocal||entries.length<2||over||atFooter||menuOpen||portal;
classState(body,'t4-over-hero',over);classState(body,'t4-at-footer',atFooter);if(hh+'px'!==lastLiveHead){lastLiveHead=hh+'px';root.style.setProperty('--t4-live-head',lastLiveHead);}if(head){var hi=portal||localDialogOpen;if(head.inert!==hi)head.inert=hi;if(head.getAttribute('aria-hidden')!==String(hi))head.setAttribute('aria-hidden',String(hi));}if(menuButton&&menuButton.inert!==localDialogOpen)menuButton.inert=localDialogOpen;
classState(bar,'is-off',hidden);if(bar.inert!==hidden)bar.inert=hidden;if(bar.getAttribute('aria-hidden')!==String(hidden))bar.setAttribute('aria-hidden',String(hidden));if(hidden&&open)closeOutline(false);
if(entries.length&&lastChapter!==active){lastChapter=active;number.textContent=String(active+1).padStart(2,'0')+' / '+String(entries.length).padStart(2,'0');label.textContent=entries[active].title;label.title=entries[active].title;outline.querySelectorAll('a').forEach(function(a,i){if(i===active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});bar.dataset.activeChapter=String(active);}
var pd=active<=0,nd=active>=entries.length-1;if(prev.disabled!==pd)prev.disabled=pd;if(next.disabled!==nd)next.disabled=nd;var progress=Math.max(0,Math.min(1,(-mr.top+hh)/(Math.max(1,mh-innerHeight+hh)))),key=progress.toFixed(4);if(key!==lastReadProgress){lastReadProgress=key;readLine.style.transform='scaleX('+key+')';}if(body.dataset.tune4Navigation!=='global-and-local-20261212')body.dataset.tune4Navigation='global-and-local-20261212';}
function requestUpdate(){if(!raf)raf=requestAnimationFrame(update);}
window.addEventListener('scroll',requestUpdate,{passive:true});window.addEventListener('resize',requestUpdate);window.addEventListener('pageshow',requestUpdate);window.addEventListener('hashchange',requestUpdate);document.addEventListener('spt:logo-story-ended',requestUpdate);
new MutationObserver(function(){clearTimeout(buildTimer);buildTimer=setTimeout(collect,90);}).observe(main,{childList:true,subtree:true});
new MutationObserver(requestUpdate).observe(root,{attributes:true,attributeFilter:['class'],childList:true});
if('ResizeObserver' in window)new ResizeObserver(requestUpdate).observe(main);
window.SptTune4Nav={getState:function(){return{version:'2026.12.12.12',page:root.dataset.page||'',viewport:{width:innerWidth,height:innerHeight},globalLinks:gnav?gnav.querySelectorAll('.gn-top').length:0,globalNavigationInert:gnav?gnav.closest('[inert]')!==null:null,menuOpen:root.classList.contains('menu-open'),localDialogOpen:!!document.querySelector('#kkg-lb:not([hidden])'),outlineOpen:open,outlineHidden:bar.inert,active:active,chapters:entries.map(function(e,i){return{index:i,id:e.id,title:e.title,top:Math.round(e.element.getBoundingClientRect().top)};}),header:head?head.getBoundingClientRect().toJSON():null,allMediaMuted:Array.from(document.querySelectorAll('audio,video')).every(function(v){return v.muted;})};}};

// The inherited gallery closes on Escape but allowed Tab to reach the footer.
var localDialog=document.getElementById('kkg-lb');
if(localDialog){
 var priorInert=new Map(),returnTo=null,wasOpen=false;
 document.addEventListener('focusin',function(e){if(localDialog.hidden&&!localDialog.contains(e.target))returnTo=e.target;});
 function syncLocalDialog(){
  var on=!localDialog.hidden;
  if(on&&!wasOpen){Array.from(document.body.children).forEach(function(e){if(e instanceof HTMLElement&&e!==localDialog&&!e.contains(localDialog)){priorInert.set(e,e.inert);e.inert=true;}});}
  if(!on&&wasOpen){priorInert.forEach(function(value,e){if(e.isConnected)e.inert=value;});priorInert.clear();var target=returnTo;requestAnimationFrame(function(){if(target&&target.isConnected&&!target.closest('[inert]'))target.focus({preventScroll:true});});}
  wasOpen=on;requestUpdate();
 }
 document.addEventListener('keydown',function(e){if(localDialog.hidden||e.key!=='Tab')return;var list=Array.from(localDialog.querySelectorAll('a[href],button:not([disabled]),[tabindex="0"]')).filter(function(x){return x.getClientRects().length;});if(!list.length)return;var first=list[0],last=list[list.length-1],focused=document.activeElement;if(e.shiftKey&&(focused===first||!localDialog.contains(focused))){e.preventDefault();last.focus();}else if(!e.shiftKey&&(focused===last||!localDialog.contains(focused))){e.preventDefault();first.focus();}},true);
 new MutationObserver(syncLocalDialog).observe(localDialog,{attributes:true,attributeFilter:['hidden']});syncLocalDialog();
}

collect();update();

function initBridge(){
 var script=document.currentScript,base=new URL('../../',script?script.src:location.href),rows=[['paulownia/','京都皇帝早生桐'],['lab/','ラボと育苗'],['paulownia-project/','植林プロジェクト'],['environment/','環境への貢献'],['nae/','苗の販売'],['sanrin/','山林の販売'],['news/','お知らせ'],['contact/#agency','代理店募集'],['company/','会社概要'],['contact/','お問い合わせ・Q&A']];
 var bar=document.createElement('div');bar.className='t4-site-bridge';var home=document.createElement('a');home.href=base.href;home.textContent='← 桐の事業案内へ';home.setAttribute('aria-label','株式会社SANSEIパウロウニア・トメントサのトップへ');var b=document.createElement('button');b.type='button';b.textContent='事業の案内 ＋';b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls','t4-bridge-links');var nav=document.createElement('nav');nav.id='t4-bridge-links';nav.setAttribute('aria-label','桐の事業サイトの案内');nav.inert=true;rows.forEach(function(row){var a=document.createElement('a');a.href=new URL(row[0],base).href;a.textContent=row[1];nav.appendChild(a);});bar.append(home,b,nav);var motion=document.querySelector('.t4-motion-control');if(motion){var oldSlot=motion.parentElement;motion.classList.add('t4-bridge-motion');bar.insertBefore(motion,b);if(oldSlot&&oldSlot.classList.contains('t6-motion-slot')&&!oldSlot.children.length)oldSlot.hidden=true;}document.body.prepend(bar);document.body.classList.add('t4-bridge-page');
 function close(){bar.classList.remove('is-open');b.setAttribute('aria-expanded','false');nav.inert=true;}b.addEventListener('click',function(){var on=!bar.classList.contains('is-open');bar.classList.toggle('is-open',on);b.setAttribute('aria-expanded',String(on));nav.inert=!on;});document.addEventListener('click',function(e){if(!bar.contains(e.target))close();});document.addEventListener('keydown',function(e){if(e.key==='Escape'&&bar.classList.contains('is-open')){close();b.focus({preventScroll:true});}});
 document.querySelectorAll('audio,video').forEach(function(v){v.muted=true;v.volume=0;});window.SptTune4Nav={getState:function(){return{version:'2026.12.12.11',bridge:true,globalLinks:rows.length,menuOpen:bar.classList.contains('is-open'),viewport:{width:innerWidth,height:innerHeight},allMediaMuted:Array.from(document.querySelectorAll('audio,video')).every(function(v){return v.muted;})};}};
}

})();

/* TUNE4 growth: existing photos/text/pin remain, local choices and reversible viewing. */
(function(){'use strict';
if(window.SptTune4Growth)return;
var flow=document.querySelector('.spt .t-flow'),track=flow&&flow.querySelector('.t-flow-track'),pin=flow&&flow.querySelector('.t-flow-pin'),stick=flow&&flow.querySelector('.t-flow-stick');if(!track||!pin||!stick)return;
var steps=Array.from(flow.querySelectorAll('.steps>.step')),media=matchMedia('(prefers-reduced-motion: reduce)'),selected=0,opened=false,zoomed=false,photo=0,origin=null,saved=[],oldOverflow='',oldY=0,oldWidth=innerWidth,oldScrollLeft=0,oldGutter='',raf=0;
if(!steps.length)return;
var items=steps.map(function(s,i){var img=s.querySelector('img'),sources=(img.getAttribute('srcset')||'').split(',').map(function(v){var p=v.trim().split(/\s+/);return{url:p[0],w:parseInt(p[1],10)||0};}).filter(function(x){return x.url;}).sort(function(a,b){return b.w-a.w;});return{step:s,img:img,title:s.querySelector('h3').textContent.trim(),text:s.querySelector('p').textContent.trim(),src:new URL(sources[0]?sources[0].url:img.src,location.href).href};});
var nav=document.createElement('nav');nav.className='t4-growth-nav';nav.setAttribute('aria-label','生長の5つの工程');
var progress=document.createElement('p');progress.className='t4-growth-position';progress.setAttribute('aria-live','off');nav.append(progress);
var choices=document.createElement('div');choices.className='t4-growth-choices';nav.append(choices);var buttons=items.map(function(it,i){var b=document.createElement('button');b.type='button';b.innerHTML='<span>'+String(i+1).padStart(2,'0')+'</span>';b.append(document.createTextNode(it.title));b.addEventListener('click',function(){select(i);});b.addEventListener('keydown',function(e){var j=i;if(e.key==='ArrowRight')j=Math.min(items.length-1,i+1);else if(e.key==='ArrowLeft')j=Math.max(0,i-1);else if(e.key==='Home')j=0;else if(e.key==='End')j=items.length-1;else return;e.preventDefault();buttons[j].focus({preventScroll:true});select(j);});choices.append(b);return b;});stick.insertBefore(nav,track);flow.classList.add('t4-growth-ready');
items.forEach(function(it,i){var ph=it.img.closest('.ph'),b=document.createElement('button');b.type='button';b.className='t4-growth-inspect';b.setAttribute('aria-label',it.title+'の写真を大きく見る');b.textContent='写真を大きく見る';b.addEventListener('click',function(){open(i,b);});ph.append(b);});
var renderedSelection=-1;function render(){if(renderedSelection===selected)return;renderedSelection=selected;buttons.forEach(function(b,i){b.classList.toggle('is-current',i===selected);b.setAttribute('aria-current',i===selected?'step':'false');});progress.textContent=String(selected+1).padStart(2,'0')+' / '+String(items.length).padStart(2,'0');}
function scroller(){var list=flow.querySelector('.steps');return list.scrollWidth>list.clientWidth+1?list:track;}
function update(){raf=0;var sc=scroller(),center=flow.classList.contains('is-pinned')?innerWidth*.52:sc.getBoundingClientRect().left+sc.clientWidth/2,best=0,dist=Infinity;items.forEach(function(it,i){var r=it.step.getBoundingClientRect(),d=Math.abs(r.left+r.width/2-center);if(d<dist){best=i;dist=d;}});selected=best;render();}
function schedule(){if(!raf)raf=requestAnimationFrame(update);}
function select(i,instant){var it=items[i],r=it.step.getBoundingClientRect(),behavior=instant||media.matches||document.body.classList.contains('t4-motion-off')?'instant':'smooth';selected=i;render();if(flow.classList.contains('is-pinned')){var m=new DOMMatrixReadOnly(getComputedStyle(track).transform==='none'?undefined:getComputedStyle(track).transform),distance=Math.max(0,track.scrollWidth-innerWidth),delta=Math.max(0,Math.min(distance,r.left+r.width/2-m.m41-innerWidth*.52));window.scrollTo({top:pin.getBoundingClientRect().top+scrollY+delta,behavior:behavior});}else{var sc=scroller(),tr=sc.getBoundingClientRect();sc.scrollTo({left:sc.scrollLeft+r.left-tr.left-(sc.clientWidth-r.width)/2,behavior:behavior});var chapterBar=document.querySelector('.t4-contextbar'),chapterHeight=chapterBar?chapterBar.getBoundingClientRect().height:36,top=(parseFloat(getComputedStyle(document.body).getPropertyValue('--t4-head-h'))||78)+chapterHeight+6;window.scrollTo({top:sc.getBoundingClientRect().top+scrollY-top-nav.offsetHeight-20,behavior:behavior});}schedule();}
window.addEventListener('scroll',schedule,{passive:true});track.addEventListener('scroll',schedule,{passive:true});flow.querySelector('.steps').addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);media.addEventListener('change',schedule);var lastFlowGeometry='';function flowGeometryChanged(){var signature=track.style.transform+'|'+flow.classList.contains('is-pinned');if(signature!==lastFlowGeometry){lastFlowGeometry=signature;schedule();}}var flowObserver=new MutationObserver(flowGeometryChanged);flowObserver.observe(track,{attributes:true,attributeFilter:['style']});flowObserver.observe(flow,{attributes:true,attributeFilter:['class']});if('ResizeObserver'in window){var flowSizeObserver=new ResizeObserver(schedule);flowSizeObserver.observe(track);flowSizeObserver.observe(flow.querySelector('.steps'));}render();schedule();
var dialog=document.createElement('div');dialog.className='t4-growth-viewer';dialog.hidden=true;dialog.setAttribute('role','dialog');dialog.setAttribute('aria-modal','true');dialog.setAttribute('aria-labelledby','t4-growth-title');dialog.setAttribute('data-native-scroll','');dialog.innerHTML='<div class="t4-growth-dialog"><header><p>FROM LAB TO FOREST <span data-growth-count></span></p><button type="button" class="t4-growth-close" aria-label="写真の閲覧を閉じる">閉じる <span aria-hidden="true">×</span></button></header><div class="t4-growth-stage"><div class="t4-growth-frame" data-native-scroll><button type="button" class="t4-growth-image-toggle" aria-pressed="false" aria-label="写真をさらに拡大"><img alt=""></button></div><div class="t4-growth-caption"><p class="t4-growth-kicker"></p><h2 id="t4-growth-title"></h2><p data-growth-description></p><button type="button" class="t4-growth-zoom" aria-pressed="false">さらに拡大</button><p class="t4-growth-hint">← →で写真を切り替え<br>Escで元の場所へ</p></div></div><footer><div class="t4-growth-arrows"><button type="button" data-growth-prev aria-label="前の工程の写真">←</button><button type="button" data-growth-next aria-label="次の工程の写真">→</button></div><nav class="t4-growth-thumbs" aria-label="生長工程の写真を選択"></nav></footer></div>';document.body.append(dialog);
var viewImg=dialog.querySelector('img'),closeBtn=dialog.querySelector('.t4-growth-close'),zoomBtn=dialog.querySelector('.t4-growth-zoom'),imageBtn=dialog.querySelector('.t4-growth-image-toggle'),frame=dialog.querySelector('.t4-growth-frame'),thumbs=items.map(function(it,i){var b=document.createElement('button');b.type='button';b.setAttribute('aria-label',it.title+'の写真を表示');var im=document.createElement('img');im.src=it.img.currentSrc||it.img.src;im.alt='';im.loading='lazy';b.append(im);b.addEventListener('click',function(){show(i);});dialog.querySelector('.t4-growth-thumbs').append(b);return b;});
function zoom(on){zoomed=on;dialog.classList.toggle('is-zoomed',on);zoomBtn.textContent=on?'全体を表示':'さらに拡大';zoomBtn.setAttribute('aria-pressed',String(on));imageBtn.setAttribute('aria-pressed',String(on));imageBtn.setAttribute('aria-label',on?'写真を全体表示':'写真をさらに拡大');frame.scrollTo(0,0);}
function show(i){var heldFocus=document.activeElement;photo=Math.max(0,Math.min(items.length-1,i));var it=items[photo];zoom(false);viewImg.src=it.src;viewImg.alt=it.img.alt;dialog.querySelector('#t4-growth-title').textContent=it.title;dialog.querySelector('[data-growth-description]').textContent=it.text;dialog.querySelector('.t4-growth-kicker').textContent=it.step.querySelector('.mono').textContent;dialog.querySelector('[data-growth-count]').textContent=String(photo+1).padStart(2,'0')+' / '+String(items.length).padStart(2,'0');dialog.querySelector('[data-growth-prev]').disabled=photo===0;dialog.querySelector('[data-growth-next]').disabled=photo===items.length-1;thumbs.forEach(function(b,j){b.setAttribute('aria-current',j===photo?'true':'false');});if(heldFocus&&heldFocus.disabled&&dialog.contains(heldFocus))thumbs[photo].focus({preventScroll:true});}
function open(i,button){if(opened)return;origin=button;opened=true;show(i);saved=Array.from(document.body.children).filter(function(e){return e!==dialog;}).map(function(e){var state={e:e,inert:e.inert};e.inert=true;return state;});oldY=scrollY;oldWidth=innerWidth;oldScrollLeft=scroller().scrollLeft;oldOverflow=document.documentElement.style.overflow;oldGutter=document.documentElement.style.scrollbarGutter;document.documentElement.style.scrollbarGutter='stable';document.documentElement.style.overflow='hidden';dialog.hidden=false;closeBtn.focus({preventScroll:true});}
function close(){if(!opened)return;opened=false;zoom(false);dialog.hidden=true;saved.forEach(function(s){s.e.inert=s.inert;});saved=[];document.documentElement.style.overflow=oldOverflow;document.documentElement.style.scrollbarGutter=oldGutter;if(oldWidth!==innerWidth){var sourceIndex=items.findIndex(function(it){return it.step.contains(origin);});if(sourceIndex>=0){select(sourceIndex,true);oldY=scrollY;oldScrollLeft=scroller().scrollLeft;}oldWidth=innerWidth;}else{scroller().scrollTo({left:oldScrollLeft,behavior:'instant'});window.scrollTo({top:oldY,behavior:'instant'});}if(origin&&origin.isConnected){origin.focus({preventScroll:true});var returnRect=origin.getBoundingClientRect();if(returnRect.bottom>innerHeight-12){oldY+=returnRect.bottom-innerHeight+12;window.scrollTo({top:oldY,behavior:'instant'});}}schedule();requestAnimationFrame(schedule);}
closeBtn.addEventListener('click',close);zoomBtn.addEventListener('click',function(){zoom(!zoomed);});imageBtn.addEventListener('click',function(){zoom(!zoomed);});dialog.querySelector('[data-growth-prev]').addEventListener('click',function(){show(photo-1);});dialog.querySelector('[data-growth-next]').addEventListener('click',function(){show(photo+1);});dialog.addEventListener('click',function(e){if(e.target===dialog)close();});dialog.addEventListener('keydown',function(e){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(zoomed){zoom(false);zoomBtn.focus({preventScroll:true});}else close();return;}if(e.key==='ArrowRight'||e.key==='ArrowLeft'||e.key==='Home'||e.key==='End'){e.preventDefault();show(e.key==='Home'?0:e.key==='End'?items.length-1:photo+(e.key==='ArrowRight'?1:-1));return;}if(e.key==='Tab'){var list=Array.from(dialog.querySelectorAll('button:not([disabled])')).filter(function(b){return b.getClientRects().length;});var first=list[0],last=list[list.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}});
window.SptTune4Growth={version:'2026.12.12.12',isPinned:function(){return flow.classList.contains('is-pinned');},getSelectionState:function(){return{selected:selected,steps:items.length,pinned:flow.classList.contains('is-pinned'),opened:opened};},getState:function(){return{selected:selected,photo:photo,opened:opened,zoomed:zoomed,steps:items.length,pinned:flow.classList.contains('is-pinned'),reduced:media.matches,originY:oldY,originWidth:oldWidth,originScrollLeft:oldScrollLeft,scrollLeft:scroller().scrollLeft,originIndex:items.findIndex(function(it){return it.step.contains(origin);}),focus:document.activeElement&&document.activeElement.getAttribute('aria-label')};},open:function(i,context){if(!Number.isInteger(i)||i<0||i>=items.length)return false;if(opened){show(i);return true;}var k=context&&Number.isInteger(context.originIndex)?context.originIndex:i;k=Math.max(0,Math.min(items.length-1,k));open(i,items[k].step.querySelector('.t4-growth-inspect'));if(context&&Number.isFinite(context.originY))oldY=Math.max(0,context.originY);if(context&&Number.isFinite(context.originScrollLeft))oldScrollLeft=Math.max(0,context.originScrollLeft);return true;},setOrigin:function(i,y){if(Number.isInteger(i)&&i>=0&&i<items.length)origin=items[i].step.querySelector(".t4-growth-inspect");if(Number.isFinite(y))oldY=Math.max(0,y);},select:select,show:show,close:close,setZoom:zoom};
})();

/* T4_TEXT_REVEAL_BUNDLE_BEGIN */
/* TUNE４: scroll-controlled text clarity. Source copy and layout remain in the document. */
(function () {
  'use strict';
  if (window.SptTune4TextReveal) return;
  var VERSION = '2026.12.12.17';
  var body = document.body, root = document.querySelector('.spt[data-page]') || document.querySelector('.spt') || body, main = root && (root.querySelector('main,.spt-main') || document.querySelector('main')), page = root && root.dataset.page || (location.pathname === '/' ? 'top' : location.pathname.split('/').filter(Boolean)[0] || 'top');
  if (!body || !root || !main) return;
  if (/\/(privacy|tokushoho)\.html$/.test(location.pathname)) { window.SptTune4TextRevealPolicy = { version: VERSION, mode: 'static-legal', path: location.pathname, reason: 'Legal reference text stays fully readable without progressive opacity.' }; return; }
  var plans = [
    { id: 'T4-TEXT-01', page: 'top', selector: '.t-figs h2.h-sec', role: '植林が始まったことを二行の題で読む' },
    { id: 'T4-TEXT-02', page: 'top', selector: '.t-env h2.h-sec', role: '実写から環境の説明へ渡す題' },
    { id: 'T4-TEXT-03', page: 'environment', selector: '.env-hero .lead', role: '環境の頁で読む範囲を示す導入' },
    { id: 'T4-TEXT-04', page: 'environment', selector: '.read .body > p', begins: '春、桐は薄紫の花をたくさん咲かせます。', role: '花と葉から生き物の居場所へつなぐ短い文' },
    { id: 'T4-TEXT-05', page: 'paulownia', selector: '.read .body > p', begins: '桐は、日本の暮らしの中で長く使われてきた木です。', role: '桐の用途から暮らしの記憶へ渡す短い文' }
  ];
  var reduce = matchMedia('(prefers-reduced-motion: reduce)');
  var nativeSegmenter=typeof Intl!=='undefined'&&typeof Intl.Segmenter==='function';
  var segmenter=nativeSegmenter?new Intl.Segmenter('ja',{granularity:'grapheme'}):{segment:function(text){var parts=[],offset=0,join=false;Array.from(text).forEach(function(char){var c=char.codePointAt(0),continuation=c>=768&&c<=879||c>=12441&&c<=12442||c>=65024&&c<=65039||c>=127995&&c<=127999||c===8205;if(parts.length&&(continuation||join))parts[parts.length-1].segment+=char;else parts.push({segment:char,index:offset});offset+=char.length;join=c===8205;});return parts;}};
  var records = [], errors = [], exclusions = [], readingParents = [], candidateCount = 0, frame = 0, measuring = false, destroyed = false, dirty = true, resizeObserver, horizontalPlaying = false;
  var clamp = function (x, lo, hi) { return Math.max(lo, Math.min(hi, x)); };
  var ease = function (x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  function stopped() { return reduce.matches || body.classList.contains('t4-paused') || body.classList.contains('t4-motion-off'); }
  function fail(record, error) {
    if (record) { record.active = false; record.el.classList.remove('is-t4-text-active'); record.reason = String(error && error.message || error); }
    errors.push({ id: record ? record.plan.id : 'initialization', message: String(error && error.message || error) });
  }
  function opaque(color) {
    if (!color || color === 'transparent') return false;
    var match = color.match(/^rgba?\(([^)]+)\)$/);
    if (!match) return true;
    var parts = match[1].split(/\s*,\s*/); return parts.length < 4 || parseFloat(parts[3]) > 0.01;
  }
  function visibleInk(el) {
    var style = getComputedStyle(el), original = { color: style.color, textFill: style.webkitTextFillColor, background: style.backgroundImage, clip: style.backgroundClip };
    if (opaque(style.color) && opaque(style.webkitTextFillColor || style.color)) return { color: style.color, from: 'original computed color', original: original };
    if ((style.backgroundClip || style.webkitBackgroundClip).indexOf('text') >= 0) {
      var colors = style.backgroundImage.match(/rgba?\([^)]+\)/g) || [];
      for (var i = 0; i < colors.length; i++) if (opaque(colors[i])) return { color: colors[i], from: 'first visible stop of the original text gradient', original: original };
    }
    for (var parent = el.parentElement; parent; parent = parent.parentElement) {
      var inherited = getComputedStyle(parent).color;
      if (opaque(inherited)) return { color: inherited, from: 'nearest visible ancestor color', original: original };
    }
    throw Error('no visible theme ink; enhancement not applied');
  }
  function sourceNodes(el) {
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = [], n;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !n.nodeValue.trim() || n.parentElement.closest('[aria-hidden="true"],script,style,.t4-text-visual')) continue;
      nodes.push(n);
    }
    return nodes;
  }
  function relaxReadingParents(el) {
    Array.from(el.querySelectorAll('.t3-reveal,.rv,span,strong,em,b,i,small')).forEach(function(p){if(readingParents.some(function(item){return item.el===p;}))return;readingParents.push({el:p,original:p.classList.contains('t4-text-reading-container')});p.classList.add('t4-text-reading-container');});
    for (var p = el.parentElement; p && p !== main && p !== root && p !== body; p = p.parentElement) {
      if (!p.matches('.t3-reveal,.rv,[data-reveal]')) continue;
      if (readingParents.some(function (item) { return item.el === p; })) continue;
      readingParents.push({ el: p, original: p.classList.contains('t4-text-reading-container') });
      p.classList.add('t4-text-reading-container');
    }
  }
  function eligibility(el) {
    if (el.closest('.t4h100-signature')) return 'static corporate signature';
    if (el.closest('details,a,button,summary,[role="button"],nav,.site-head,.hd,footer,form,.kata-memo,.menu-panel,.t3-opening,.spt-logo-portal,.spt-logo-studio,.t4-growth-viewer,#kkg-lb,[hidden],[aria-hidden="true"]')) return 'navigation/control/hidden or editorial material';
    if (el.querySelector('a,button,input,select,textarea,ruby,[contenteditable="true"]')) return 'contains interactive or ruby content';
    var content = el.textContent.trim();
    if (content.length < (el.tagName === 'P' ? 4 : 1)) return 'empty or short utility text';
    if (el.tagName === 'P' && el.matches('.mono,.small,.note,.fig-note,.caption,.meta,.kicker,[class*="note"],[class*="caption"],.t4-growth-position,.t4-growth-rail-hint,[data-count]')) return 'counter, annotation or small utility text';
    return '';
  }
  function build(plan, el) {
    if (!segmenter) return;
    if (el.querySelector('a,button,input,select,textarea,ruby,[contenteditable="true"]')) return;
    relaxReadingParents(el);
    var vertical = getComputedStyle(el).writingMode.indexOf('vertical') === 0;
    var rec = { plan: plan, el: el, vertical: vertical, text: el.textContent, sources: [], glyphs: [], lines: [], progress: 0, reason: '', active: false, ink: visibleInk(el), oldInk: el.style.getPropertyValue('--t4-text-ink') };
    try {
      sourceNodes(el).forEach(function (node) {
        var span = document.createElement('t4-text-source'); span.className = 't4-text-source';
        node.parentNode.insertBefore(span, node); span.appendChild(node); rec.sources.push({ node: node, wrapper: span });
      });
      var layer = document.createElement('t4-text-visual'); layer.className = 't4-text-visual'; layer.setAttribute('aria-hidden', 'true');
      el.appendChild(layer); rec.layer = layer; el.style.setProperty('--t4-text-ink', rec.ink.color); el.classList.add('t4-text-reveal'); el.dataset.t4TextReveal = plan.id;
      records.push(rec); measure(rec);
    } catch (e) { records.indexOf(rec) < 0 && records.push(rec); fail(rec, e); }
  }
  function measure(rec) {
    if (!rec.layer) return; rec.needsMeasure=false; if(renderStats)renderStats.totalMeasures++;
    rec.el.classList.remove('is-t4-text-active'); rec.active = false;
    rec.layer.replaceChildren(); rec.glyphs = []; rec.lines = []; rec.progress = -1; rec.lastStill = null;
    var box = rec.el.getBoundingClientRect(), originX = box.left + rec.el.clientLeft, originY = box.top + rec.el.clientTop;
    if (box.width < 8 || box.height < 8) { rec.reason = 'hidden or zero-size; plain text retained'; return; }
    rec.sources.forEach(function (source) {
      var node = source.node, style = getComputedStyle(node.parentElement), range = document.createRange();
      Array.from(segmenter.segment(node.nodeValue)).forEach(function (part) {
        if (!part.segment.trim()) return;
        range.setStart(node, part.index); range.setEnd(node, part.index + part.segment.length);
        var r = range.getBoundingClientRect();
        if (r.width < 0.1 || r.height < 1) return;
        var glyph = document.createElement('t4-text-glyph'); glyph.className = 't4-text-glyph'; glyph.dataset.glyph = part.segment;
        glyph.style.left = (r.left - originX) + 'px'; glyph.style.top = (r.top - originY) + 'px';
        glyph.style.width = r.width + 'px'; glyph.style.height = r.height + 'px';
        ['fontFamily','fontSize','fontStyle','fontWeight','fontStretch','fontVariantCaps','fontKerning'].forEach(function(key){glyph.style[key]=style[key];}); glyph.style.lineHeight = (rec.vertical ? r.width : r.height) + 'px'; glyph.style.letterSpacing = style.letterSpacing;
        glyph.style.writingMode = style.writingMode; glyph.style.textOrientation = style.textOrientation;
        glyph.style.fontFeatureSettings = style.fontFeatureSettings; glyph.style.fontVariationSettings = style.fontVariationSettings;
        glyph.style.color = style.color; rec.layer.appendChild(glyph);
        var linePosition = rec.vertical ? r.left - originX : r.top - originY;
        var line = rec.lines.findIndex(function (l) { return Math.abs(l.position - linePosition) < 3; });
        if (line < 0) { line = rec.lines.length; rec.lines.push({ position: linePosition, glyphs: [] }); }
        var g = { element: glyph, line: line, char: part.segment, left: r.left - originX, top: r.top - originY, width: r.width, height: r.height, clarity: 0, x: 0, y: 0 };
        rec.glyphs.push(g); rec.lines[line].glyphs.push(g);
      });
    });
    if (rec.el.textContent !== rec.text) throw Error('source text changed; plain text retained');
    if (!rec.glyphs.length) { rec.reason = 'no measurable glyphs; plain text retained'; return; }
    rec.distance = Math.min(12, parseFloat(getComputedStyle(rec.el).fontSize) * 0.28); rec.reason = ''; rec.active = true; rec.el.classList.add('is-t4-text-active');
  }
  // Only observed paulownia photo-overlay headings use the photo arrival context.
  function stickyPhotoReading(rec) {
    if (page !== 'paulownia' || rec.vertical || !rec.el.matches('.read .side > h2')) return null;
    var host = rec.el.closest('.read .side'), photo = host && host.querySelector(':scope > .ph');
    if (!host || !photo || getComputedStyle(host).position !== 'sticky' || getComputedStyle(photo).position !== 'absolute') return null;
    var hr = host.getBoundingClientRect(), tr = rec.el.getBoundingClientRect();
    if (hr.height < innerHeight * 0.65 || hr.width < 8) return null;
    var pinTop = parseFloat(getComputedStyle(host).top);
    if (!Number.isFinite(pinTop)) return null;
    var titleOffset = tr.top - hr.top, start = Math.max(pinTop + 48, innerHeight * 1.04 - titleOffset);
    return { mode: 'sticky-photo-arrival', hostTop: hr.top, titleOffset: titleOffset, start: start, completeAt: pinTop,
      progress: clamp((start - hr.top) / Math.max(48, start - pinTop), 0, 1) };
  }
  function draw(rec, off, prepared) {
    if (!rec.active) return;
    var r = prepared.rect, vh = innerHeight;
    var span = clamp(vh * 0.32, 190, 360), horizontal = horizontalPlaying && rec.el.closest('.t-flow .step');
    if (!off && ((r.top > vh * 1.12 && rec.progress === 0) || (r.bottom < -32 && rec.progress === 1) || (r.left > innerWidth * 1.12 && rec.progress === 0) || (r.right < -32 && rec.progress === 1))) { renderStats.skipped++; return; }
    renderStats.drawn++; var distance = rec.distance;
    var sum = 0, complete = true, photoReading = prepared.photo;
    rec.readingContext = photoReading;
    rec.lines.forEach(function(line, lineIndex){
      var lp = off ? 1 : photoReading ? clamp(photoReading.progress - lineIndex * 0.025 * (1 - photoReading.progress), 0, 1) : horizontal ? clamp((innerWidth * 1.04 - r.left) / clamp(innerWidth * 0.36, 220, 600) - lineIndex * 0.025, 0, 1) : clamp((vh * 1.04 - (r.top + (rec.vertical ? 0 : line.position))) / span, 0, 1);
      var denominator = Math.max(1, line.glyphs.length - 1);
      line.glyphs.forEach(function(g, index){
        var p = off ? 1 : rec.vertical && !horizontal ? ease((vh * 1.04 - (r.top + g.top)) / span) : ease((lp - index / denominator * 0.74) / 0.26);
        var motion = rec.vertical ? p : ease(lp), sign = lineIndex % 2 ? 1 : -1;
        var x = sign * distance * (1 - motion), y = (4 + lineIndex % 3 * 2) * (1 - motion);
        g.clarity = p; g.x = x; g.y = y; sum += p; complete = complete && p >= 1;
        var alpha = String(p), transform = 'translate3d(' + x.toFixed(3) + 'px,' + y.toFixed(3) + 'px,0)';
        if(g.lastAlpha !== alpha){g.element.style.opacity = alpha;g.lastAlpha = alpha;renderStats.writes++;}
        if(g.lastTransform !== transform){g.element.style.transform = transform;g.lastTransform = transform;renderStats.writes++;}
      });
    });
    rec.progress = rec.glyphs.length ? sum / rec.glyphs.length : 1;
    var still=off || complete;if(rec.lastStill !== still){rec.el.style.setProperty('--t4-text-source-opacity',still?'1':'0.24');rec.el.classList.toggle('is-t4-text-still',still);rec.lastStill=still;}
  }
  var renderStats={frames:0,drawn:0,skipped:0,writes:0,totalMeasures:0};
  function render() {
    frame = 0; if (destroyed) return;
    renderStats.frames++; renderStats.drawn=0;renderStats.skipped=0;renderStats.writes=0; var off = stopped();
    horizontalPlaying = !!(window.SptTune4Growth && (window.SptTune4Growth.isPinned ? window.SptTune4Growth.isPinned() : window.SptTune4Growth.getState().pinned));
    records.forEach(function(rec){try{if(dirty||rec.needsMeasure)measure(rec);}catch(e){fail(rec,e);}});
    var prepared=records.map(function(rec){return {rect:rec.el.getBoundingClientRect(),photo:stickyPhotoReading(rec)};});
    records.forEach(function (rec,i) { try { draw(rec, off,prepared[i]); } catch (e) { fail(rec, e); } });
    dirty = false;
  }
  function schedule() { if (!frame && !destroyed) frame = requestAnimationFrame(render); }
  function remeasure() { dirty = true; schedule(); }
  var measuredViewportWidth=innerWidth;function viewportChanged(){if(innerWidth!==measuredViewportWidth){measuredViewportWidth=innerWidth;remeasure();}else schedule();}
  function getState() {
    return { version: VERSION, segmentation:nativeSegmenter?'Intl.Segmenter':'code-point-groups', render: Object.assign({},renderStats), page: page, coverage: { candidates: candidateCount, enhanced: records.length, exclusions: exclusions.slice() }, stopped: stopped(), reduced: reduce.matches, connected: true, errors: errors.slice(),
      targets: records.map(function (rec) { return { id: rec.plan.id, selector: rec.plan.selector, role: rec.plan.role, text: rec.text,
        readingContext: rec.readingContext || null, textUnchanged: rec.el.textContent === rec.text, active: rec.active, reason: rec.reason, progress: rec.progress, writing: rec.vertical ? 'vertical' : 'horizontal', lines: rec.lines.length,
        characters: rec.glyphs.length, rect: rec.el.getBoundingClientRect().toJSON(), sourceOpacity: rec.sources[0] ? getComputedStyle(rec.sources[0].wrapper).opacity : null,
        paint: { ink: rec.ink, color: getComputedStyle(rec.el).color, textFill: getComputedStyle(rec.el).webkitTextFillColor, background: getComputedStyle(rec.el).backgroundImage, clip: getComputedStyle(rec.el).backgroundClip, overlayDisplay: rec.layer ? getComputedStyle(rec.layer).display : null, glyphColor: rec.glyphs[0] ? getComputedStyle(rec.glyphs[0].element).color : null, glyphTextFill: rec.glyphs[0] ? getComputedStyle(rec.glyphs[0].element).webkitTextFillColor : null },
        glyphs: rec.glyphs.map(function (g) { return { char: g.char, line: g.line, clarity: g.clarity, x: g.x, y: g.y, source: { left: g.left, top: g.top, width: g.width, height: g.height } }; }) }; }) };
  }
  function destroy() {
    destroyed = true; cancelAnimationFrame(frame);
    window.removeEventListener('scroll', schedule); window.removeEventListener('resize', viewportChanged); window.removeEventListener('pageshow', remeasure);
    if (resizeObserver) resizeObserver.disconnect(); if (bodyObserver) bodyObserver.disconnect();
    if (reduce.removeEventListener) reduce.removeEventListener('change', remeasure);
    if (document.fonts && document.fonts.removeEventListener) document.fonts.removeEventListener('loadingdone', remeasure);
    document.removeEventListener('visibilitychange', schedule); window.removeEventListener('beforeprint', beforePrint); window.removeEventListener('afterprint', remeasure);
    readingParents.forEach(function (item) { if (!item.original) item.el.classList.remove('t4-text-reading-container'); });
    records.forEach(function (rec) { rec.el.classList.remove('t4-text-reveal', 'is-t4-text-active', 'is-t4-text-still'); rec.el.style.removeProperty('--t4-text-source-opacity');
      if (rec.oldInk) rec.el.style.setProperty('--t4-text-ink', rec.oldInk); else rec.el.style.removeProperty('--t4-text-ink'); delete rec.el.dataset.t4TextReveal; if (rec.layer) rec.layer.remove(); rec.sources.forEach(function (s) { s.wrapper.replaceWith(s.node); }); rec.active = false; });
  }
  function beforePrint() { records.forEach(function (rec) { rec.el.classList.add('is-t4-text-still'); }); }
  var bodyObserver = new MutationObserver(schedule);
  window.SptTune4TextReveal = { version: VERSION, getState: getState, refresh: remeasure, destroy: destroy };
  function init() {
    if (destroyed) return;
    try { plans.filter(function (p) { return p.page === page; }).forEach(function (plan) {
      var candidates = Array.from(main.querySelectorAll(plan.selector));
      var el = plan.begins ? candidates.find(function (e) { return e.textContent.trim().indexOf(plan.begins) === 0; }) : candidates[0];
      if (el) build(plan, el); else errors.push({ id: plan.id, message: 'target absent; no replacement or invented copy' });
    });
      var allBlocks = Array.from(main.querySelectorAll('h1,h2,h3,p')); candidateCount = allBlocks.length;
      allBlocks.forEach(function (el, index) {
        if (records.some(function (r) { return r.el === el; })) return;
        var reason = eligibility(el); if (reason) { exclusions.push({ tag: el.tagName, text: el.textContent.trim().slice(0,100), reason: reason }); return; }
        build({ id: 'T4-READ-' + page + '-' + String(index+1).padStart(3,'0'), page: page, selector: el.tagName.toLowerCase() + '[' + (index+1) + ']', role: el.matches('h1,h2,h3') ? '見出しを画面下から一文字・行ごとに読む' : '本文を元の行組みで薄い状態から鮮明に読む' }, el);
      });
      dirty=false;
      if ('ResizeObserver' in window) { resizeObserver = new ResizeObserver(function(entries){var changed=false;entries.forEach(function(e){var rec=records.find(function(r){return r.el===e.target;});if(!rec)return;var key=e.contentRect.width.toFixed(2)+'|'+e.contentRect.height.toFixed(2);if(rec.resizeKey!==undefined&&rec.resizeKey!==key){rec.needsMeasure=true;changed=true;}rec.resizeKey=key;});if(changed)schedule();}); records.forEach(function (r) { resizeObserver.observe(r.el); }); }
      bodyObserver.observe(body, { attributes: true, attributeFilter: ['class'] });
      window.addEventListener('scroll', schedule, { passive: true }); window.addEventListener('resize', viewportChanged); window.addEventListener('pageshow', remeasure);
      reduce.addEventListener('change', remeasure); document.addEventListener('visibilitychange', schedule);
      if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', remeasure);
      window.addEventListener('beforeprint', beforePrint); window.addEventListener('afterprint', remeasure); schedule();
    } catch (e) { records.forEach(function (r) { fail(r, e); }); }
  }
  Promise.resolve(document.fonts ? document.fonts.ready : null).then(init).catch(function (e) { fail(null, e); });
})();

/* T4_TEXT_REVEAL_BUNDLE_END */

/* T4_PHOTO_HISTORY_BUNDLE_BEGIN */
/* TUNE４: one parent photo state in history; zoom remains local. */
(function(){'use strict';
var api=window.SptTune4Growth,viewer=document.querySelector('.t4-growth-viewer');if(!api||!viewer||window.SptTune4PhotoHistory)return;
var KEY='__spt_t4_photo_v1',applying=false,pending=false,destroyed=false,queued=false,resizeFrame=0,lastError=null,initialRestoration=(history.state&&history.state[KEY]&&history.state[KEY].previousRestoration)||history.scrollRestoration,token=window.crypto&&crypto.randomUUID?crypto.randomUUID():String(Date.now());
function state(){return api.getState();}
function photoHash(){var m=/^#t4-photo=([1-5])$/.exec(location.hash);return m?Number(m[1])-1:null;}
function objectState(){return history.state&&typeof history.state==='object'&&!Array.isArray(history.state)?history.state:{};}
function meta(){var m=objectState()[KEY];return m&&m.version===1&&typeof m.baseUrl==='string'&&new URL(m.baseUrl,location.href).origin===location.origin&&new URL(m.baseUrl,location.href).pathname===location.pathname?m:null;}
function ownUrl(i){return location.pathname+location.search+'#t4-photo='+(i+1);}
function write(m,push){var data=Object.assign({},objectState());data[KEY]=m;try{history[push?'pushState':'replaceState'](data,'',ownUrl(m.photo));lastError=null;}catch(e){lastError=String(e);}}
function unmark(m){var data=Object.assign({},objectState());delete data[KEY];try{history.replaceState(data,'',m.baseUrl);}catch(e){lastError=String(e);}history.scrollRestoration=initialRestoration;}
function observe(){if(destroyed||applying||pending)return;var s=state(),m=meta();if(s.opened){history.scrollRestoration='manual';if(!m||photoHash()===null){write({version:1,token:token,pushed:true,baseUrl:location.pathname+location.search+location.hash,photo:s.photo,originIndex:s.originIndex,originY:s.originY,originScrollLeft:s.originScrollLeft,previousRestoration:initialRestoration,viewportWidth:innerWidth},true);}else if(m.photo!==s.photo){write(Object.assign({},m,{photo:s.photo}),false);}}else if(m&&photoHash()!==null){if(m.pushed){pending=true;history.back();}else unmark(m);}}
function queue(){if(!queued){queued=true;queueMicrotask(function(){queued=false;observe();});}}
function restore(){if(destroyed)return;var wasPending=pending;pending=false;applying=true;var i=photoHash(),m=meta();if(i!==null){if(window.SptLogoStory&&window.SptLogoStory.getState&&!window.SptLogoStory.getState().finished)window.SptLogoStory.finish('photo-link');history.scrollRestoration='manual';if(!m){if(api.select)api.select(i,true);m={version:1,token:token,pushed:false,baseUrl:location.pathname+location.search,photo:i,originIndex:i,originY:scrollY,originScrollLeft:state().scrollLeft,previousRestoration:initialRestoration,viewportWidth:innerWidth};write(m,false);}if(m.viewportWidth&&m.viewportWidth!==innerWidth&&api.select){api.select(m.originIndex,true);m=Object.assign({},m,{originY:scrollY,originScrollLeft:state().scrollLeft,viewportWidth:innerWidth});write(m,false);}var s=state();if(!s.opened){window.scrollTo({top:m.originY,behavior:'instant'});api.open(i,{originY:m.originY,originIndex:m.originIndex,originScrollLeft:m.originScrollLeft});}else if(s.photo!==i)api.show(i);}else{var wasOpen=state().opened;api.close();if(wasOpen||wasPending){var returnY=state().originY;requestAnimationFrame(function(){window.scrollTo({top:returnY,behavior:'instant'});history.scrollRestoration=initialRestoration;});}else history.scrollRestoration=initialRestoration;}queueMicrotask(function(){applying=false;});}
var observer=new MutationObserver(queue);observer.observe(viewer,{attributes:true,childList:true,subtree:true,characterData:true});window.addEventListener('popstate',restore);window.addEventListener('hashchange',restore);window.addEventListener('pageshow',restore);
window.SptTune4PhotoHistory={version:'2026.12.12.08',getState:function(){return{photoHash:photoHash(),entry:meta(),pending:pending,error:lastError,scrollRestoration:history.scrollRestoration,destroyed:destroyed};},destroy:function(){if(destroyed)return;destroyed=true;observer.disconnect();window.removeEventListener('popstate',restore);window.removeEventListener('hashchange',restore);window.removeEventListener('pageshow',restore);document.removeEventListener('DOMContentLoaded',restore);var m=meta();api.close();if(m&&photoHash()!==null)unmark(m);history.scrollRestoration=initialRestoration;}};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',restore,{once:true});else restore();
})();
/* T4_PHOTO_HISTORY_BUNDLE_END */

/* T4_GROWTH_RAIL_BUNDLE_BEGIN */
/* TUNE４ T4P-C01: move the growth-stage-name viewport, never the selected growth stage. */
(function () {
  'use strict';
  if (window.SptTune4GrowthRail) return;
  var VERSION='2026.12.12.04', flow=document.querySelector('.spt .t-flow');
  if (!flow) return;
  var nav, choices, counter, previous, next, hint, oldId, assignedId=null, hintId, frame=0, destroyed=false, waiting, resizeObserver, choiceObserver;
  var reduce=matchMedia('(prefers-reduced-motion: reduce)'), narrow=matchMedia('(max-width:899px)'), bodyObserver, smoothTarget=null, lastAction=null, lastSelection=-1, lastLayout="";
  var clamp=function(x,lo,hi){return Math.max(lo,Math.min(hi,x));};
  function motionOff(){return reduce.matches||document.body.classList.contains('t4-paused')||document.body.classList.contains('t4-motion-off');}
  function buttons(){return choices?Array.from(choices.children).filter(function(e){return e.matches('button');}):[];}
  function growth(full){var a=window.SptTune4Growth;return a&&a.getState?(full||!a.getSelectionState?a.getState():a.getSelectionState()):null;}
  function geometry(){
    if(!nav||!choices||!counter)return null;
    var bs=buttons(),ns=getComputedStyle(nav),content=bs.length?bs[bs.length-1].getBoundingClientRect().right-bs[0].getBoundingClientRect().left:0;
    var natural=nav.clientWidth-(parseFloat(ns.paddingLeft)||0)-(parseFloat(ns.paddingRight)||0)-counter.getBoundingClientRect().width-(parseFloat(ns.columnGap)||0);
    return{contentWidth:content,naturalAvailable:natural,clientWidth:choices.clientWidth,scrollWidth:choices.scrollWidth,left:choices.scrollLeft,max:Math.max(0,choices.scrollWidth-choices.clientWidth),nav:nav.getBoundingClientRect().toJSON(),viewport:choices.getBoundingClientRect().toJSON()};
  }
  function position(){var g=growth(),list=flow.querySelector('.steps'),track=flow.querySelector('.t-flow-track');return{windowX:scrollX,windowY:scrollY,selected:g?g.selected:null,steps:g?g.steps:null,stepScrollLeft:list?list.scrollLeft:null,trackScrollLeft:track?track.scrollLeft:null,railLeft:choices?choices.scrollLeft:null,url:location.href};}
  function describe(on){
    var tokens=(choices.getAttribute('aria-describedby')||'').split(/\s+/).filter(Boolean).filter(function(id){return id!==hintId;});
    if(on)tokens.push(hintId);if(tokens.length)choices.setAttribute('aria-describedby',tokens.join(' '));else choices.removeAttribute('aria-describedby');
  }
  function update(){
    frame=0;if(destroyed||!nav)return;
    var g=geometry(),overflow=!!(g&&g.contentWidth>g.naturalAvailable+1&&g.nav.width>0);
    nav.classList.toggle('is-rail-overflow',overflow);previous.hidden=!overflow;next.hidden=!overflow;hint.hidden=!overflow;describe(overflow);
    g=geometry();var bs=buttons(),gs=growth(),selected=gs?gs.selected:bs.findIndex(function(b){return b.getAttribute('aria-current')==='step';}),layoutKey=[g.clientWidth,g.contentWidth,overflow].join('|'),changed=layoutKey!==lastLayout,focused=bs.indexOf(document.activeElement),selectionChanged=selected!==lastSelection;
    lastSelection=selected;lastLayout=layoutKey;
    if(focused>=0&&changed)revealButton(bs[focused],'focus-after-resize');
    else if(focused<0&&(selectionChanged||changed)&&selected>=0&&bs[selected])revealButton(bs[selected],selectionChanged?'selected-stage-changed':'rail-resized');
    g=geometry();previous.disabled=!overflow||g.left<=1;next.disabled=!overflow||g.left>=g.max-1;
    if(smoothTarget!==null&&Math.abs(g.left-smoothTarget)<1)smoothTarget=null;
    if(lastAction)lastAction.after=position();
  }
  function schedule(){if(!frame&&!destroyed)frame=requestAnimationFrame(update);}
  function move(direction){
    if(destroyed||!choices)return;var g=geometry();if(!g||!nav.classList.contains('is-rail-overflow'))return;
    var vr=choices.getBoundingClientRect(),visibleLeft=vr.left+choices.clientLeft+4,visibleRight=vr.left+choices.clientLeft+choices.clientWidth-4,bs=buttons(),ordered=direction>0?bs:bs.slice().reverse(),candidate=ordered.find(function(b){var r=b.getBoundingClientRect();return direction>0?r.right>visibleRight+.5:r.left<visibleLeft-.5;});
    var target=candidate?g.left+(direction>0?candidate.getBoundingClientRect().left-visibleLeft:candidate.getBoundingClientRect().right-visibleRight):direction>0?g.max:0,off=motionOff();target=clamp(target,0,g.max);
    lastAction={trigger:direction<0?'viewport-previous':'viewport-next',before:position(),target:target,alignedChoice:candidate?bs.indexOf(candidate):null,behavior:off?'instant':'smooth'};
    smoothTarget=off?null:target;choices.scrollTo({left:target,behavior:off?'instant':'smooth'});schedule();
  }
  function previousClick(){move(-1);}function nextClick(){move(1);}
  function revealButton(b,trigger){
    if(destroyed||!choices||!b)return;
    var g=geometry(),r=b.getBoundingClientRect(),vr=choices.getBoundingClientRect(),left=vr.left+choices.clientLeft+4,right=vr.left+choices.clientLeft+choices.clientWidth-4,target=g.left;
    if(r.left<left)target+=r.left-left;else if(r.right>right)target+=r.right-right;
    target=clamp(target,0,g.max);if(Math.abs(target-g.left)<.5)return;
    lastAction={trigger:trigger,choice:buttons().indexOf(b),before:position(),target:target,behavior:'instant'};smoothTarget=null;choices.scrollTo({left:target,behavior:'instant'});schedule();
  }
  function focusChoice(event){if(destroyed||!choices)return;var b=event.target.closest('button');if(b&&b.parentElement===choices)revealButton(b,'focus-choice');}
  function clearPending(){smoothTarget=null;}
  function motionChanged(){if(!destroyed&&choices&&motionOff()&&smoothTarget!==null){var target=clamp(smoothTarget,0,Math.max(0,choices.scrollWidth-choices.clientWidth));smoothTarget=null;choices.scrollTo({left:target,behavior:'instant'});}schedule();}
  function uniqueId(base){var id=base,n=1;while(document.getElementById(id))id=base+'-'+n++;return id;}
  function attach(){
    nav=flow.querySelector('.t4-growth-nav');choices=nav&&nav.querySelector('.t4-growth-choices');counter=nav&&nav.querySelector('.t4-growth-position');
    if(!nav||!choices||!counter||!buttons().length)return false;
    oldId=choices.getAttribute('id');if(!oldId){assignedId=uniqueId('t4-growth-choice-viewport');choices.id=assignedId;}
    hintId=uniqueId('t4-growth-rail-hint');hint=document.createElement('p');hint.className='t4-growth-rail-hint';hint.id=hintId;hint.textContent='工程名を左右に送る';hint.hidden=true;
    previous=document.createElement('button');previous.type='button';previous.className='t4-growth-rail-button t4-growth-rail-prev';previous.setAttribute('aria-label','工程名の表示範囲を左へ送る');previous.setAttribute('aria-controls',choices.id);previous.innerHTML='<span aria-hidden="true">←</span>';previous.hidden=true;
    next=document.createElement('button');next.type='button';next.className='t4-growth-rail-button t4-growth-rail-next';next.setAttribute('aria-label','工程名の表示範囲を右へ送る');next.setAttribute('aria-controls',choices.id);next.innerHTML='<span aria-hidden="true">→</span>';next.hidden=true;
    nav.insertBefore(previous,choices);choices.after(next);nav.append(hint);nav.classList.add('t4-growth-rail-ready');
    previous.addEventListener('click',previousClick);next.addEventListener('click',nextClick);choices.addEventListener('focusin',focusChoice);
    choices.addEventListener('scroll',schedule,{passive:true});choices.addEventListener('pointerdown',clearPending,{passive:true});choices.addEventListener('wheel',clearPending,{passive:true});
    window.addEventListener('resize',schedule);reduce.addEventListener('change',motionChanged);bodyObserver=new MutationObserver(motionChanged);bodyObserver.observe(document.body,{attributes:true,attributeFilter:['class']});
    if('ResizeObserver'in window){resizeObserver=new ResizeObserver(schedule);resizeObserver.observe(nav);resizeObserver.observe(counter);resizeObserver.observe(choices);buttons().forEach(function(b){resizeObserver.observe(b);});}
    choiceObserver=new MutationObserver(schedule);choiceObserver.observe(choices,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-current']});
    if(document.fonts){document.fonts.ready.then(schedule);if(document.fonts.addEventListener)document.fonts.addEventListener('loadingdone',schedule);}
    update();return true;
  }
  function getState(){
    var g=geometry(),rect=choices&&choices.getBoundingClientRect(),bs=buttons();
    return{version:VERSION,connected:!!choices,destroyed:destroyed,narrow:narrow.matches,lastSelection:lastSelection,reduced:reduce.matches,motionOff:motionOff(),mode:destroyed?'released':!nav?'waiting':nav.classList.contains('is-rail-overflow')?'overflow-controls':'original-rail',geometry:g,previous:previous?{hidden:previous.hidden,disabled:previous.disabled,connected:previous.isConnected,rect:previous.getBoundingClientRect().toJSON()}:null,next:next?{hidden:next.hidden,disabled:next.disabled,connected:next.isConnected,rect:next.getBoundingClientRect().toJSON()}:null,hint:hint?{hidden:hint.hidden,text:hint.textContent,connected:hint.isConnected,rect:hint.getBoundingClientRect().toJSON()}:null,growth:growth(true),position:position(),buttons:bs.map(function(b,i){var r=b.getBoundingClientRect();return{index:i,text:b.textContent,current:b.getAttribute('aria-current'),focused:document.activeElement===b,rect:r.toJSON(),fullyVisible:!!rect&&r.left>=rect.left+choices.clientLeft-.5&&r.right<=rect.left+choices.clientLeft+choices.clientWidth+.5,fontSize:getComputedStyle(b).fontSize};}),lastAction:lastAction};
  }
  function destroy(){
    if(destroyed)return;destroyed=true;cancelAnimationFrame(frame);if(waiting)waiting.disconnect();if(resizeObserver)resizeObserver.disconnect();if(choiceObserver)choiceObserver.disconnect();if(bodyObserver)bodyObserver.disconnect();
    window.removeEventListener('resize',schedule);reduce.removeEventListener('change',motionChanged);if(document.fonts&&document.fonts.removeEventListener)document.fonts.removeEventListener('loadingdone',schedule);
    if(choices){choices.removeEventListener('focusin',focusChoice);choices.removeEventListener('scroll',schedule);choices.removeEventListener('pointerdown',clearPending);choices.removeEventListener('wheel',clearPending);choices.scrollTo({left:choices.scrollLeft,behavior:'instant'});smoothTarget=null;describe(false);if(assignedId&&choices.id===assignedId)choices.removeAttribute('id');}
    if(previous){previous.removeEventListener('click',previousClick);previous.remove();}if(next){next.removeEventListener('click',nextClick);next.remove();}if(hint)hint.remove();if(nav)nav.classList.remove('t4-growth-rail-ready','is-rail-overflow');
  }
  window.SptTune4GrowthRail={version:VERSION,getState:getState,refresh:schedule,destroy:destroy};
  if(!attach()){waiting=new MutationObserver(function(){if(destroyed)return;if(attach()){waiting.disconnect();waiting=null;}});waiting.observe(flow,{subtree:true,childList:true});}
})();

/* T4_GROWTH_RAIL_BUNDLE_END */

/* T4_SECTION_SCENES_BUNDLE_BEGIN */
/* TUNE4 section scenes v2026.12.12.02 — decorative geometry only. */
(function () {
  'use strict';
  if (window.SptTune4SectionScenes) return;
  var VERSION='2026.12.12.02';
  var root=document.querySelector('.spt[data-page]')||document.querySelector('.spt');
  if (!root) return;
  var main=root.querySelector('main')||document.querySelector('main');
  var scope=main||root;
  var route=root.dataset.page||location.pathname.split('/').filter(Boolean)[0]||'top';
  var plans={
  "top": [
    [
      ".t-flow",
      "growth",
      "瓶から森へ進む一本の経路"
    ],
    [
      ".t-feature",
      "terrain",
      "斜面と植林の広がり"
    ],
    [
      ".t-env",
      "water",
      "環境へ渡す水と土の曲線"
    ],
    [
      ".t-about",
      "grain",
      "木の素材と縦書き"
    ],
    [
      ".t-news",
      "editorial",
      "日付を読む静かな紙面"
    ]
  ],
  "environment": [
    [
      ".read:nth-of-type(2)",
      "air",
      "空気の通り道"
    ],
    [
      ".read:nth-of-type(3)",
      "watershed",
      "土の層と水の流れ"
    ],
    [
      ".read:nth-of-type(4)",
      "habitat",
      "花と葉の広がり"
    ],
    [
      ".read:nth-of-type(5)",
      "cycle",
      "地域で使い切る循環"
    ]
  ],
  "paulownia": [
    [
      ".p-hero",
      "paper",
      "桐の花を主役に残す紙面"
    ],
    [
      ".read:nth-of-type(2)",
      "grain",
      "木の繊維"
    ],
    [
      ".read:nth-of-type(3)",
      "fold",
      "暮らしの中で受け継ぐ紙と余白"
    ],
    [
      ".read:nth-of-type(4)",
      "stems",
      "まっすぐ育つ幹"
    ],
    [
      ".read:nth-of-type(5)",
      "rings",
      "素材を使い切る木口の連なり"
    ],
    [
      ".read:nth-of-type(6)",
      "horizon",
      "植えた先の地平"
    ]
  ],
  "lab": [
    [
      ".l-hero",
      "glass",
      "培養庫の透明な奥行き"
    ],
    [
      "#fac-lab",
      "shelves",
      "瓶が並ぶ棚と光の間隔"
    ],
    [
      "#fac-house",
      "canopy",
      "外へ慣らすハウスと光"
    ],
    [
      "#fac-show",
      "exhibit",
      "展示の暗さと局所の光"
    ],
    [
      "#products",
      "joinery",
      "製品の木の面"
    ]
  ],
  "paulownia-project": [
    [
      "#planting",
      "terrain",
      "斜面に植える実写真へ接続"
    ],
    [
      "#locations",
      "contours",
      "二拠点の地図に続く等高線"
    ],
    [
      "#numbers",
      "measure",
      "数値と条件を読む静かな測定面"
    ]
  ]
};
  var shapes={
  "growth": [
    "M-80 140 C200 90 260 560 510 520 S760 1000 1080 1120",
    "M-80 140 C200 90 260 560 510 520 S760 1000 1080 1120"
  ],
  "terrain": [
    "M-100 1080 Q260 670 520 790 T1120 650",
    "M-100 1130 Q260 720 520 840 T1120 700",
    "M-100 1180 Q260 770 520 890 T1120 750"
  ],
  "water": [
    "M780 -60 C430 250 1050 500 710 790 S430 1110 650 1270"
  ],
  "watershed": [
    "M-60 760 Q200 660 480 820 T1100 770",
    "M-60 820 Q200 720 480 880 T1100 830",
    "M-60 900 Q200 800 480 960 T1100 910",
    "M730 -80 C620 300 920 440 700 850 S650 1140 520 1300"
  ],
  "air": [
    "M-100 230 C300 40 680 380 1100 160",
    "M-100 330 C300 140 680 480 1100 260",
    "M-100 430 C300 240 680 580 1100 360"
  ],
  "habitat": [
    "M1060 1120 C600 1020 650 700 720 510 C800 210 1000 280 980 540 C950 840 720 930 610 780 C430 540 450 260 600 310 C800 370 650 800 420 930"
  ],
  "cycle": [
    "M1010 320 C580 -100 300 340 530 650 S1000 700 900 1050",
    "M900 1050 L920 950 M900 1050 L800 1020"
  ],
  "grain": [
    "M100 0 C190 250 10 460 100 710 S170 1010 110 1200",
    "M150 0 C240 250 60 460 150 710 S220 1010 160 1200",
    "M220 0 C310 250 130 460 220 710 S290 1010 230 1200",
    "M800 0 C720 300 920 660 810 1200"
  ],
  "fold": [
    "M-80 1000 L650 760 L1090 930",
    "M650 760 L780 990 L1090 930"
  ],
  "stems": [
    "M80 1250 C180 800 80 350 140 -80",
    "M180 1250 C280 800 180 350 240 -80",
    "M870 1250 C820 730 950 300 870 -80"
  ],
  "rings": [
    "M1050 100 Q450 180 600 620 T1050 1150",
    "M1050 180 Q530 250 670 620 T1050 1070",
    "M1050 270 Q610 330 750 620 T1050 980"
  ],
  "horizon": [
    "M-100 880 Q100 620 340 810 T720 760 T1100 860",
    "M-100 980 Q200 760 500 900 T1100 940"
  ],
  "glass": [
    "M650 -100 L650 1300 M830 -100 L830 1300 M650 200 L1100 200 M650 500 L1100 500 M650 800 L1100 800"
  ],
  "shelves": [
    "M0 280 L1000 280 M0 600 L1000 600 M0 920 L1000 920",
    "M760 0 L760 1200"
  ],
  "canopy": [
    "M-50 1200 L-50 430 Q500 -200 1050 430 L1050 1200",
    "M80 1200 L80 450 Q500 -80 920 450 L920 1200"
  ],
  "exhibit": [
    "M40 200 L40 1000 M40 200 L400 200 M40 1000 L400 1000",
    "M960 200 L960 1000 M960 200 L600 200 M960 1000 L600 1000"
  ],
  "joinery": [
    "M0 330 L1000 330 M0 370 L1000 370 M250 0 L250 1200 M290 0 L290 1200"
  ],
  "contours": [
    "M1100 100 C450 -40 350 450 690 600 S990 980 510 1290",
    "M1100 170 C520 30 420 450 760 600 S1060 1050 580 1360",
    "M1100 240 C590 100 490 450 830 600 S1130 1120 650 1430"
  ],
  "measure": [
    "M0 200 L1000 200 M0 1000 L1000 1000 M90 180 L90 220 M300 180 L300 220 M510 180 L510 220 M720 180 L720 220 M930 180 L930 220"
  ],
  "paper": [],
  "editorial": [
    "M40 210 L960 210 M40 230 L660 230"
  ]
};
  var entries=[],missing=[];
  var ns='http://www.w3.org/2000/svg';
  (plans[route]||[]).forEach(function(plan){
    var target=scope.querySelector(plan[0]);
    if(!target){missing.push(plan[0]);return;}
    if(target.hasAttribute('data-t4-scene')){missing.push('already-owned:'+plan[0]);return;}
    var layer=document.createElement('div');
    layer.className='t4-scene-art';layer.setAttribute('aria-hidden','true');
    var svg=document.createElementNS(ns,'svg');
    svg.setAttribute('viewBox','0 0 1000 1200');svg.setAttribute('preserveAspectRatio','none');
    svg.setAttribute('focusable','false');
    (shapes[plan[1]]||[]).forEach(function(d,i){
      if(i===0){var band=document.createElementNS(ns,'path');band.setAttribute('d',d);band.setAttribute('class','t4-scene-band');svg.appendChild(band);}
      var line=document.createElementNS(ns,'path');line.setAttribute('d',d);line.setAttribute('class','t4-scene-line');svg.appendChild(line);
    });
    layer.appendChild(svg);target.prepend(layer);
    target.classList.add('t4-scene-section');target.setAttribute('data-t4-scene',plan[1]);
    entries.push({element:target,layer:layer,selector:plan[0],motif:plan[1],meaning:plan[2]});
  });
  window.SptTune4SectionScenes={version:VERSION,getState:function(){return {version:VERSION,route:route,count:entries.length,missing:missing.slice(),paused:document.body.classList.contains('t4-paused'),reduced:matchMedia('(prefers-reduced-motion: reduce)').matches,entries:entries.map(function(e){return {selector:e.selector,motif:e.motif,meaning:e.meaning,art:e.layer.isConnected,rect:e.element.getBoundingClientRect().toJSON()};})};},destroy:function(){entries.forEach(function(e){e.layer.remove();e.element.classList.remove('t4-scene-section');e.element.removeAttribute('data-t4-scene');});entries=[];delete window.SptTune4SectionScenes;}};
})();
/* T4_SECTION_SCENES_BUNDLE_END */

/* T4_DIRECT_NAV_BUNDLE_BEGIN */
/* TUNE4 independent direct-navigation candidate v2026.12.12.04.
 * Existing routes/actions are read from the current document. No new overlay,
 * history mutation, media, main-content rewrite, or global scroll handler.
 */
(function () {
  'use strict';
  if (window.SptTune4DirectNav) return;
  var version='2026.12.12.04', body=document.body;
  var root=document.querySelector('.spt');
  var head=root&&root.querySelector('.site-head');
  var sourceNav=root&&root.querySelector('.gnav');
  var bridge=!head&&document.querySelector('.t4-site-bridge');
  var sourceMotion=document.querySelector('.t4-motion-control');
  var host=head||bridge, wrap=head&&head.querySelector(':scope > .wrap');
  var ready=false, active=false, destroyed=false, listeners=[], observers=[], created=[], groups=[];
  var modeQuery=matchMedia('(max-width:1240px)');
  var oldHeadVar=body.style.getPropertyValue('--t4-direct-head-h');
  var oldContextVar=body.style.getPropertyValue('--t4-direct-context-h');
  var lastHeight='', raf=0, missing=[];
  if (!host||!sourceMotion||(head&&(!wrap||!sourceNav))) {
    window.SptTune4DirectNav={version:version,getState:function(){return {version:version,ready:false,missing:['header/navigation or existing motion control']};},destroy:function(){delete window.SptTune4DirectNav;}};
    return;
  }
  function listen(el,type,fn,options){el.addEventListener(type,fn,options);listeners.push(function(){el.removeEventListener(type,fn,options);});}
  function canonical(a){return a&&new URL(a.href,location.href).pathname.replace(/index\.html$/,'').replace(/\/$/,'');}
  function routeLink(a,label,en){return {source:a,label:label||a.textContent.trim(),en:en||'',href:a.getAttribute('href')};}
  var sourceMenu=root&&root.querySelector('.menu-panel');
  var originalLinks=Array.from((sourceMenu||bridge||root||document).querySelectorAll('a[href]'));
  var company=originalLinks.find(function(a){return /\/company$/.test(canonical(a));});
  var contact=head?head.querySelector('.head-cta'):originalLinks.find(function(a){return /\/contact$/.test(canonical(a))&&!new URL(a.href,location.href).hash;});
  var logoAction=(sourceMenu||document).querySelector('.t2-logo-motion');
  var sourceRoutes=[];
  if(head){
    Array.from(sourceNav.querySelectorAll('.gn')).forEach(function(g){
      var top=g.querySelector('.gn-top'),ja=g.querySelector('.gn-ja'),en=g.querySelector('.gn-en');
      if(!top)return;
      var label=ja?ja.textContent.trim():top.textContent.trim();
      if(top.matches('a[href]'))groups.push({label:label,links:[routeLink(top,label,en&&en.textContent.trim())]});
      else{
        var rows=Array.from(g.querySelectorAll('.mega a[href]')).map(function(a){
          var same=originalLinks.find(function(x){return canonical(x)===canonical(a)&&x.textContent.trim().length<24;});
          var h=a.querySelector('h2,h3,h4');
          return routeLink(a,same?same.textContent.trim():h?h.textContent.trim():a.textContent.trim());
        });
        groups.push({label:label,links:rows,sales:true});
      }
    });
    if(groups.length!==7)missing.push('expected seven current categories including agency');
    if(company)groups.push({label:company.textContent.trim(),links:[routeLink(company)],utility:true});else missing.push('company route');
  }else{
    var bnav=bridge.querySelector('nav');
    if(!bnav)missing.push('bridge routes');
    else Array.from(bnav.querySelectorAll('a[href]')).forEach(function(a){groups.push({label:a.textContent.trim(),links:[routeLink(a)],utility:true});});
  }
  if(!contact)missing.push('contact route');
  var saleRoutes=groups.reduce(function(a,g){return a.concat(g.links.filter(function(l){return /\/(nae|sanrin)$/.test(canonical(l.source));}));},[]);
  if(saleRoutes.length!==2)missing.push('two sales routes');
  if(missing.length){window.SptTune4DirectNav={version:version,getState:function(){return{version:version,ready:false,missing:missing};},destroy:function(){delete window.SptTune4DirectNav;}};return;}
  var legacyButton=root&&root.querySelector('.menu-btn');
  if(legacyButton&&root.classList.contains('menu-open'))legacyButton.click();
  var rail=document.createElement('nav');rail.hidden=true;rail.className='t4-direct-rail';rail.setAttribute('aria-label','サイトの案内');
  var prev=document.createElement('button'),next=document.createElement('button');
  prev.type=next.type='button';prev.className='t4-direct-arrow t4-direct-prev';next.className='t4-direct-arrow t4-direct-next';
  prev.textContent='←';next.textContent='→';prev.setAttribute('aria-label','前の行き先を表示');next.setAttribute('aria-label','次の行き先を表示');
  var track=document.createElement('div');track.className='t4-direct-track';track.tabIndex=0;track.setAttribute('aria-label','横に送れるサイトの案内');
  var items=document.createElement('div');items.className='t4-direct-items';track.appendChild(items);rail.append(prev,track,next);
  var anchors=[],stops=[];
  var page=location.pathname.replace(/index\.html$/,'').replace(/\/$/,'');
  groups.forEach(function(g){
    var group=document.createElement('div');group.className='t4-direct-group'+(g.sales?' t4-direct-sales':'')+(g.utility?' t4-direct-utility':'');
    if(g.sales){var cap=document.createElement('span');cap.className='t4-direct-group-label';cap.textContent=g.label;group.setAttribute('role','group');group.setAttribute('aria-label',g.label);group.appendChild(cap);}
    var links=document.createElement('div');links.className='t4-direct-links';group.appendChild(links);
    g.links.forEach(function(l){
      var a=document.createElement('a');a.className='t4-direct-link';a.setAttribute('href',l.href);
      var ja=document.createElement('span');ja.className='t4-direct-ja';ja.textContent=l.label;a.appendChild(ja);
      if(l.en){var en=document.createElement('span');en.className='t4-direct-en';en.textContent=l.en;a.appendChild(en);}
      if(canonical(l.source)===page&&(!new URL(l.source.href).hash||new URL(l.source.href).hash===location.hash))a.setAttribute('aria-current','page');
      links.appendChild(a);anchors.push(a);stops.push(a);sourceRoutes.push({label:l.label,href:l.source.href});
    });items.appendChild(group);
  });
  function proxy(source,cls){var b=document.createElement('button');b.type='button';b.className=cls;listen(b,'click',function(){source.click();syncActions();});return b;}
  var motion=proxy(sourceMotion,'t4-direct-motion');motion.hidden=true;
  var logo=logoAction&&proxy(logoAction,'t4-direct-logo-action');
  if(logo){items.appendChild(logo);stops.push(logo);}
  function syncActions(){
    var paused=body.classList.contains('t4-paused')||sourceMotion.getAttribute('aria-pressed')==='true';
    motion.textContent=paused?'▶':'Ⅱ';motion.setAttribute('aria-pressed',String(paused));motion.setAttribute('aria-label',paused?'全体の動きを再開':'全体の動きを止める');motion.title=motion.getAttribute('aria-label');
    if(logo){var on=logoAction.getAttribute('aria-pressed')==='true';logo.textContent=on?'ロゴの動きを再開':'ロゴの動きを止める';logo.setAttribute('aria-pressed',String(on));}
  }
  if(bridge){
    wrap=document.createElement('div');wrap.hidden=true;wrap.className='t4-direct-brand';
    var oldHome=bridge.querySelector('a[href]'),home=oldHome.cloneNode(true);home.className='t4-direct-home';wrap.appendChild(home);
    var ask=contact.cloneNode(true);ask.className='t4-direct-contact';ask.textContent='お問い合わせ';wrap.appendChild(ask);bridge.appendChild(wrap);created.push(wrap);
  }
  wrap.appendChild(motion);host.appendChild(rail);created.push(motion,rail);
  body.classList.add('t4-direct-installed');ready=true;syncActions();
  function restoreVariables(){
    if(oldHeadVar)body.style.setProperty('--t4-direct-head-h',oldHeadVar);else body.style.removeProperty('--t4-direct-head-h');
    if(oldContextVar)body.style.setProperty('--t4-direct-context-h',oldContextVar);else body.style.removeProperty('--t4-direct-context-h');
  }
  function applyMode(){
    if(destroyed)return;
    var on=modeQuery.matches,focused=document.activeElement;
    if(active===on){schedule();return;}
    var focusedNew=rail.contains(focused)||focused===motion;
    var focusedOriginal=head&&(sourceNav.contains(focused)||focused===legacyButton||focused===head.querySelector('.t4h100-motion-proxy'));
    active=on;rail.hidden=!on;motion.hidden=!on;if(bridge)wrap.hidden=!on;
    body.classList.toggle('t4-direct-ready',on);body.classList.toggle('t4-direct-bridge',!!bridge&&on);lastHeight='';
    if(!on){restoreVariables();if(focusedNew){var safe=head?head.querySelector('.brand'):oldHome;if(safe)safe.focus({preventScroll:true});}}
    else if(focusedOriginal){requestAnimationFrame(function(){if(active&&!destroyed){var target=anchors.find(function(a){return a.hasAttribute('aria-current');})||anchors[0];if(target){target.focus({preventScroll:true});reveal(target,true);}}});}
    schedule();
  }
  function behavior(){return body.classList.contains('t4-paused')||matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth';}
  function reveal(el,instant){
    var r=el.getBoundingClientRect(),t=track.getBoundingClientRect(),delta=r.left<t.left+6?r.left-t.left-6:r.right>t.right-6?r.right-t.right+6:0;
    if(delta)track.scrollTo({left:track.scrollLeft+delta,behavior:instant?'instant':behavior()});
  }
  function move(dir){
    var t=track.getBoundingClientRect(),ordered=dir>0?stops:stops.slice().reverse();
    var el=ordered.find(function(x){var r=x.getBoundingClientRect();return dir>0?r.right>t.right-5:r.left<t.left+5;});
    if(!el)return;
    var r=el.getBoundingClientRect(),delta=dir>0?r.left-t.left-6:r.right-t.right+6;
    if(dir>0&&delta<1)delta=r.right-t.right+6;
    if(dir<0&&delta>-1)delta=r.left-t.left-6;
    track.scrollTo({left:track.scrollLeft+delta,behavior:behavior()});
  }
  function edges(){var max=Math.max(0,track.scrollWidth-track.clientWidth);prev.disabled=track.scrollLeft<1;next.disabled=track.scrollLeft>max-1;}
  function layout(){
    raf=0;if(destroyed||!active)return;
    var full=rail.clientWidth-16,need=items.scrollWidth>full+1;
    rail.classList.toggle('has-overflow',need);edges();
    var hh=Math.ceil(host.getBoundingClientRect().height),ch=document.querySelector('.t4-contextbar');
    body.style.setProperty('--t4-direct-context-h',(ch?Math.ceil(ch.getBoundingClientRect().height):0)+'px');
    if(hh+'px'!==lastHeight){lastHeight=hh+'px';body.style.setProperty('--t4-direct-head-h',lastHeight);}
    var focus=document.activeElement;if(track.contains(focus)&&focus!==track)reveal(focus,true);
  }
  function schedule(){if(!raf)raf=requestAnimationFrame(layout);}
  listen(prev,'click',function(){move(-1);});listen(next,'click',function(){move(1);});
  listen(track,'scroll',edges,{passive:true});listen(track,'focusin',function(e){if(e.target!==track)reveal(e.target,true);});
  listen(track,'keydown',function(e){if(e.target!==track)return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(e.key==='ArrowRight'?1:-1);}else if(e.key==='Home'||e.key==='End'){e.preventDefault();track.scrollTo({left:e.key==='Home'?0:track.scrollWidth,behavior:behavior()});}});
  listen(window,'resize',schedule);
  if(modeQuery.addEventListener)listen(modeQuery,'change',applyMode);
  else {modeQuery.addListener(applyMode);listeners.push(function(){modeQuery.removeListener(applyMode);});}
  if('ResizeObserver'in window){var ro=new ResizeObserver(schedule);ro.observe(host);ro.observe(rail);ro.observe(items);observers.push(ro);}
  var mo=new MutationObserver(function(){syncActions();});mo.observe(sourceMotion,{attributes:true,attributeFilter:['aria-pressed']});mo.observe(body,{attributes:true,attributeFilter:['class']});if(logoAction)mo.observe(logoAction,{attributes:true,attributeFilter:['aria-pressed']});observers.push(mo);
  applyMode();requestAnimationFrame(function(){if(destroyed||!active)return;var current=anchors.find(function(a){return a.hasAttribute('aria-current');});if(current)reveal(current,true);edges();});
  if(document.fonts)document.fonts.ready.then(function(){if(!destroyed)schedule();});
  window.SptTune4DirectNav={version:version,getState:function(){return {
    version:version,ready:ready,active:active,mode:active?'direct-rail':'existing-desktop',bridge:!!bridge,categoryCount:head?7:null,sales:saleRoutes.map(function(x){return x.source.href;}),routes:sourceRoutes,
    contact:contact.href,company:company&&company.href,hasLogoAction:!!logo,paused:body.classList.contains('t4-paused'),
    viewport:{width:innerWidth,height:innerHeight},header:host.getBoundingClientRect().toJSON(),headVariable:getComputedStyle(body).getPropertyValue('--t4-head-h'),
    rail:{left:track.scrollLeft,width:track.clientWidth,total:track.scrollWidth,overflow:rail.classList.contains('has-overflow'),prevDisabled:prev.disabled,nextDisabled:next.disabled},
    menuDisplay:legacyButton?getComputedStyle(legacyButton).display:null,missing:missing.slice(),
    targets:stops.map(function(a){return {label:a.textContent,href:a.href||null,rect:a.getBoundingClientRect().toJSON()};})
  };},destroy:function(){
    if(destroyed)return;destroyed=true;cancelAnimationFrame(raf);listeners.forEach(function(f){f();});observers.forEach(function(o){o.disconnect();});created.reverse().forEach(function(e){e.remove();});
    body.classList.remove('t4-direct-ready','t4-direct-bridge','t4-direct-installed');restoreVariables();
    ready=false;delete window.SptTune4DirectNav;
  }};
})();
/* T4_DIRECT_NAV_BUNDLE_END */

/* T4_MEDIA_VISIBILITY_BUNDLE_BEGIN */
/* TUNE4: stop video decoding outside its visible owner. Invisible canvas sources belong to the visible intro. */
(function(){'use strict';if(window.SptTune4MediaVisibility)return;var VERSION='2026.12.12.01',records=new Map(),owners=new Map(),frame=0,destroyed=false,reduce=matchMedia('(prefers-reduced-motion: reduce)'),count={pauses:0,resumes:0,checks:0};
function owner(v){return v.closest('.spt-layers43')||v.closest('.t4h100-film-host')||v;}
function off(){return reduce.matches||document.body.classList.contains('t4-paused')||document.body.classList.contains('t4-motion-off');}
function showing(el){if(document.body.classList.contains('t4-mobile-menu-open')&&!el.closest('.menu-panel,.t4-mobile-menu-sheet'))return false;if(!el.isConnected||el.closest('[hidden],[inert]'))return false;var r=el.getBoundingClientRect();if(r.width<1||r.height<1||r.bottom<=0||r.top>=innerHeight||r.right<=0||r.left>=innerWidth)return false;for(var p=el;p&&p!==document.body;p=p.parentElement){var s=getComputedStyle(p);if(s.display==='none'||s.visibility==='hidden'||parseFloat(s.opacity)===0)return false;}return true;}
function allowed(rec){return !document.hidden&&!off()&&showing(rec.owner);}
function pause(rec){if(rec.video.paused)return;rec.intent=true;rec.pauseIssued=true;rec.video.pause();count.pauses++;}
function pageHide(){records.forEach(pause);}
function update(){frame=0;if(destroyed)return;count.checks++;var visible=new Map();records.forEach(function(rec,v){if(!v.isConnected){records.delete(v);return;}var show=visible.get(rec.owner);if(show===undefined){show=!document.hidden&&!off()&&showing(rec.owner);visible.set(rec.owner,show);}rec.visible=show;if(!show){pause(rec);return;}if(rec.intent&&v.paused&&v.readyState>=1){rec.intent=false;count.resumes++;v.play().catch(function(){});}});owners.forEach(function(_,o){if(!o.isConnected){owners.delete(o);if(io)io.unobserve(o);}});}
function schedule(){if(!frame&&!destroyed)frame=requestAnimationFrame(update);}
var io='IntersectionObserver'in window?new IntersectionObserver(schedule,{threshold:0.001}):null,styleObserver=new MutationObserver(function(changes){if(changes.some(function(c){return c.oldValue!==c.target.getAttribute(c.attributeName);}))schedule();}),childObserver=new MutationObserver(function(changes){var removed=false;changes.forEach(function(c){c.addedNodes.forEach(function(n){if(n.nodeType!==1)return;if(n.tagName==='VIDEO')register(n);else if(n.childElementCount)n.querySelectorAll('video').forEach(register);});c.removedNodes.forEach(function(n){if(n.nodeType===1&&(n.tagName==='VIDEO'||n.childElementCount&&n.querySelector('video')))removed=true;});});if(removed)schedule();});
function register(v){if(records.has(v))return;var o=owner(v),rec={video:v,owner:o,intent:false,pauseIssued:false,visible:false};records.set(v,rec);if(!owners.has(o)){owners.set(o,true);if(io)io.observe(o);for(var p=o;p&&p!==document.body;p=p.parentElement)styleObserver.observe(p,{attributes:true,attributeOldValue:true,attributeFilter:['class','hidden','inert']});}schedule();}
function playEvent(e){if(e.target.tagName!=='VIDEO')return;register(e.target);var rec=records.get(e.target);if(!allowed(rec))pause(rec);else rec.intent=false;}
function pauseEvent(e){var rec=records.get(e.target);if(!rec)return;if(rec.pauseIssued){rec.pauseIssued=false;return;}rec.intent=false;}
document.querySelectorAll('video').forEach(register);childObserver.observe(document.body,{childList:true,subtree:true});styleObserver.observe(document.body,{attributes:true,attributeOldValue:true,attributeFilter:['class','hidden','inert']});document.addEventListener('play',playEvent,true);document.addEventListener('pause',pauseEvent,true);document.addEventListener('visibilitychange',schedule);window.addEventListener('pagehide',pageHide);window.addEventListener('pageshow',schedule);window.addEventListener('resize',schedule);if(!io)window.addEventListener('scroll',schedule,{passive:true});if(reduce.addEventListener)reduce.addEventListener('change',schedule);
window.SptTune4MediaVisibility={version:VERSION,getState:function(){return{version:VERSION,hidden:document.hidden,stopped:off(),counts:Object.assign({},count),videos:Array.from(records.values()).filter(function(r){return r.video.isConnected;}).map(function(r){return{src:r.video.currentSrc||r.video.getAttribute('src')||'',paused:r.video.paused,time:r.video.currentTime,visible:showing(r.owner),resumeIntent:r.intent,canvasSource:r.owner.classList.contains('spt-layers43'),muted:r.video.muted,volume:r.video.volume};})};},refresh:schedule,destroy:function(){destroyed=true;cancelAnimationFrame(frame);if(io)io.disconnect();styleObserver.disconnect();childObserver.disconnect();document.removeEventListener('play',playEvent,true);document.removeEventListener('pause',pauseEvent,true);document.removeEventListener('visibilitychange',schedule);window.removeEventListener('pageshow',schedule);window.removeEventListener('pagehide',pageHide);window.removeEventListener('resize',schedule);if(!io)window.removeEventListener('scroll',schedule);if(reduce.removeEventListener)reduce.removeEventListener('change',schedule);records.clear();owners.clear();delete window.SptTune4MediaVisibility;}};})();
/* T4_MEDIA_VISIBILITY_BUNDLE_END */

/* T4_MOBILE_MENU_BUNDLE_BEGIN */
/* TUNE4: mobile hamburger reuses the original menu and its focus loop; bridges have an owned sheet. */
(function(){'use strict';if(window.SptTune4MobileMenu)return;var VERSION='2026.12.12.03',body=document.body,root=document.querySelector('.spt'),head=root&&root.querySelector('.site-head'),legacy=root&&root.querySelector(':scope > .menu-btn'),oldPanel=root&&root.querySelector(':scope > .menu-panel'),slot=document.querySelector('.t4-direct-motion'),bridge=document.querySelector('.t4-site-bridge'),query=matchMedia('(max-width:1240px)'),enabled=false,created=!legacy,button=legacy,sheet=oldPanel,marker=null,saved=[],priorOverflow='',destroyed=false,observers=[],listeners=[],retiredMenu=[],wasOpen=false;if(!slot||(!head&&!bridge))return;
function listen(el,n,fn,opt){el.addEventListener(n,fn,opt);listeners.push(function(){el.removeEventListener(n,fn,opt);});}function flag(el,c,on){if(el.classList.contains(c)!==on)el.classList.toggle(c,on);}
if(legacy){marker=document.createComment('TUNE4 original menu button position');legacy.before(marker);}else{button=document.createElement('button');button.type='button';button.innerHTML='<span></span><span></span><span></span>';sheet=document.createElement('section');sheet.className='t4-mobile-menu-sheet';sheet.id='t4-mobile-menu-sheet';sheet.hidden=true;sheet.setAttribute('role','dialog');sheet.setAttribute('aria-modal','true');sheet.setAttribute('aria-label','サイトの案内');var title=document.createElement('h2');title.textContent='サイトの案内';sheet.appendChild(title);var links=document.createElement('nav');links.setAttribute('aria-label','サイトの案内');document.querySelectorAll('.t4-direct-link').forEach(function(a){var b=a.cloneNode(true);b.className='t4-mobile-sheet-link';links.appendChild(b);});sheet.appendChild(links);var source=document.querySelector('.t4-bridge-motion,.t4-motion-control'),motion=document.createElement('button');motion.type='button';motion.className='t4-mobile-sheet-motion';if(source){sheet.appendChild(motion);listen(motion,'click',function(){source.click();syncMotion();});function syncMotion(){var p=source.getAttribute('aria-pressed')==='true'||body.classList.contains('t4-paused');motion.textContent=p?'動きを再開':'動きを止める';motion.setAttribute('aria-pressed',String(p));}syncMotion();var mm=new MutationObserver(syncMotion);mm.observe(source,{attributes:true,attributeFilter:['aria-pressed']});observers.push(mm);}var close=document.createElement('button');close.type='button';close.className='t4-mobile-sheet-close';close.textContent='閉じる';listen(close,'click',function(){setOpen(false,true);});sheet.appendChild(close);body.appendChild(sheet);listen(sheet,'click',function(e){if(e.target.closest('a'))setOpen(false,false);});}
if(oldPanel){oldPanel.querySelectorAll('video.t2-menu-art').forEach(function(v){var img=document.createElement('img'),src=v.getAttribute('src');img.className='t2-menu-art t4-mobile-menu-symbol';img.alt='';img.setAttribute('aria-hidden','true');img.src=new URL('../brand/header100/tune4-realflower-icon-512-v18.png',document.currentScript.src).href;v.pause();v.removeAttribute('src');v.load();v.replaceWith(img);retiredMenu.push({video:v,image:img,src:src});});}
button.classList.add('t4-mobile-menu-toggle');button.setAttribute('aria-label','メニューを開く');button.setAttribute('aria-controls',sheet.id||'site-menu');
function isOpen(){return created?!sheet.hidden:root.classList.contains('menu-open');}
function sync(){var on=isOpen();if(on&&!wasOpen)sheet.scrollTop=0;wasOpen=on;button.setAttribute('aria-expanded',String(on));button.setAttribute('aria-label',on?'メニューを閉じる':'メニューを開く');flag(body,'t4-mobile-menu-open',on);}
function setOpen(on,focus){if(created){if(on){priorOverflow=document.documentElement.style.overflow;document.documentElement.style.overflow='hidden';saved=Array.from(body.children).filter(function(e){return e!==sheet&&e!==bridge;}).map(function(e){var s={el:e,inert:e.inert};e.inert=true;return s;});sheet.hidden=false;requestAnimationFrame(function(){var a=sheet.querySelector('a,button');if(a)a.focus({preventScroll:true});});}else{sheet.hidden=true;saved.forEach(function(s){s.el.inert=s.inert;});saved=[];document.documentElement.style.overflow=priorOverflow;if(focus)button.focus({preventScroll:true});}sync();}else{if(isOpen()!==on)button.click();if(!on&&focus)button.focus({preventScroll:true});sync();}}
if(created)listen(button,'click',function(){setOpen(!isOpen(),false);});else{var mo=new MutationObserver(sync);mo.observe(root,{attributes:true,attributeFilter:['class']});observers.push(mo);}
function change(){if(destroyed)return;var on=query.matches,held=button===document.activeElement||sheet.contains(document.activeElement);if(on===enabled)return;if(!on&&isOpen())setOpen(false,true);enabled=on;flag(body,'t4-mobile-menu-enabled',on);if(on)slot.before(button);else if(created)button.remove();else marker.parentNode.insertBefore(button,marker.nextSibling);if(!on&&held){var safe=head&&head.querySelector('.brand')||bridge&&bridge.querySelector('a[href]');if(safe)safe.focus({preventScroll:true});}sync();}
listen(document,'keydown',function(e){if(!enabled||!isOpen())return;if(e.key==='Escape'){e.preventDefault();setOpen(false,true);}else if(created&&e.key==='Tab'){var all=Array.from(sheet.querySelectorAll('a,button')).filter(function(x){return !x.disabled&&x.getClientRects().length;});all.push(button);var i=all.indexOf(document.activeElement);e.preventDefault();all[e.shiftKey?(i<=0?all.length-1:i-1):(i<0||i===all.length-1?0:i+1)].focus({preventScroll:true});}},created);if(query.addEventListener)listen(query,'change',change);change();
window.SptTune4MobileMenu={version:VERSION,getState:function(){return{version:VERSION,enabled:enabled,open:isOpen(),type:created?'bridge-sheet':'original-menu',width:innerWidth,button:button.getBoundingClientRect().toJSON(),panel:sheet.getBoundingClientRect().toJSON(),label:button.getAttribute('aria-label'),icon:button.textContent,stopInside:!!sheet.querySelector('.t4-in-menu-control,.t4-mobile-sheet-motion'),globalStopIcon:getComputedStyle(slot).display};},destroy:function(){if(destroyed)return;if(isOpen())setOpen(false,false);destroyed=true;retiredMenu.forEach(function(r){r.image.replaceWith(r.video);if(r.src)r.video.setAttribute('src',r.src);});listeners.forEach(function(f){f();});observers.forEach(function(o){o.disconnect();});if(created){button.remove();sheet.remove();}else{marker.parentNode.insertBefore(button,marker.nextSibling);marker.remove();button.classList.remove('t4-mobile-menu-toggle');}body.classList.remove('t4-mobile-menu-enabled','t4-mobile-menu-open');delete window.SptTune4MobileMenu;}};})();
/* T4_MOBILE_MENU_BUNDLE_END */
