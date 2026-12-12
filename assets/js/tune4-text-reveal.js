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
