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
