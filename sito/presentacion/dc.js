/* HANDOVER · presentazione
   Piccolo motore che mostra le slide una alla volta, a schermo intero.
   Frecce ← → (o spazio) per muoversi, F per lo schermo intero. */
(function () {
  'use strict';

  /* ---------- componenti ---------- */
  class DCLogic {
    constructor(props) { this.props = props || {}; this.state = {}; }
    setState(p) {
      const next = typeof p === 'function' ? p(this.state) : p;
      this.state = Object.assign({}, this.state, next);
      if (this.__render) this.__render();
    }
    forceUpdate() { if (this.__render) this.__render(); }
    renderVals() { return {}; }
  }

  /* ---------- valori {{ percorso }} ---------- */
  const HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
  const ONLY = /^\s*\{\{\s*([^}]+?)\s*\}\}\s*$/;
  function lookup(path, scope) {
    path = path.trim();
    if (path === 'true') return true;
    if (path === 'false') return false;
    if (path === 'null') return null;
    if (/^-?\d+(\.\d+)?$/.test(path)) return parseFloat(path);
    if (/^(['"]).*\1$/.test(path)) return path.slice(1, -1);
    let v = scope;
    for (const k of path.split('.')) { if (v == null) return undefined; v = v[k]; }
    return v;
  }
  function interp(str, scope) {
    return str.replace(HOLE, (_, p) => { const v = lookup(p, scope); return v == null ? '' : String(v); });
  }

  /* ---------- da modello a DOM ---------- */
  const SVGNS = 'http://www.w3.org/2000/svg';
  const kidsOf = n => (n.content instanceof DocumentFragment ? n.content : n);
  function build(tplNode, scope, inSvg, out) {
    for (const n of tplNode.childNodes) {
      if (n.nodeType === 3) { out.push(document.createTextNode(interp(n.data, scope))); continue; }
      if (n.nodeType !== 1) continue;
      const tag = n.localName;
      if (tag === 'sc-if') {
        if (lookup((n.getAttribute('value') || '').replace(/[{}]/g, ''), scope)) build(kidsOf(n), scope, inSvg, out);
        continue;
      }
      if (tag === 'sc-for') {
        const list = lookup((n.getAttribute('list') || '').replace(/[{}]/g, ''), scope) || [];
        const as = n.getAttribute('as') || 'item';
        list.forEach((it, i) => build(kidsOf(n), Object.assign(Object.create(scope), { [as]: it, $index: i }), inSvg, out));
        continue;
      }
      const svg = inSvg || tag === 'svg';
      const el = svg ? document.createElementNS(SVGNS, n.tagName === 'svg' ? 'svg' : n.tagName) : document.createElement(tag);
      for (const a of n.attributes) {
        const name = a.name;
        if (name.startsWith('hint-')) continue;
        if (/^on[a-z]+$/i.test(name)) {
          const m = a.value.match(ONLY);
          const fn = m ? lookup(m[1], scope) : null;
          if (typeof fn === 'function') el['__' + name.toLowerCase()] = fn;
          continue;
        }
        el.setAttribute(name === 'classname' ? 'class' : name, interp(a.value, scope));
      }
      const kids = [];
      build(kidsOf(n), scope, svg && tag !== 'foreignObject', kids);
      kids.forEach(k => el.appendChild(k));
      out.push(el);
    }
    return out;
  }

  /* ---------- aggiorna il DOM senza ricrearlo (le animazioni CSS continuano) ---------- */
  function sameKind(a, b) {
    return a.nodeType === b.nodeType && (a.nodeType !== 1 || (a.namespaceURI === b.namespaceURI && a.localName === b.localName));
  }
  function patchAttrs(o, n) {
    for (const a of Array.from(o.attributes)) if (!n.hasAttribute(a.name)) o.removeAttribute(a.name);
    for (const a of n.attributes) if (o.getAttribute(a.name) !== a.value) o.setAttribute(a.name, a.value);
    for (const k of Object.keys(n)) if (k.startsWith('__on')) o[k] = n[k];
    for (const k of Object.keys(o)) if (k.startsWith('__on') && !(k in n)) delete o[k];
  }
  function patchChildren(parent, fresh) {
    const old = Array.from(parent.childNodes);
    for (let i = 0; i < fresh.length; i++) {
      const o = old[i], n = fresh[i];
      if (!o) { parent.appendChild(n); continue; }
      if (!sameKind(o, n)) { parent.replaceChild(n, o); continue; }
      if (o.nodeType === 3) { if (o.data !== n.data) o.data = n.data; continue; }
      patchAttrs(o, n);
      if (o.localName !== 'canvas') patchChildren(o, Array.from(n.childNodes));
    }
    for (let i = fresh.length; i < old.length; i++) parent.removeChild(old[i]);
  }

  /* eventi: un solo ascoltatore che cerca la funzione sull'elemento cliccato */
  function delegate(root) {
    ['click', 'pointerdown', 'mouseenter', 'mouseleave'].forEach(type => {
      root.addEventListener(type, ev => {
        let el = ev.target;
        while (el && el !== root.parentNode) {
          const fn = el['__on' + type];
          if (fn) { fn(ev); if (type === 'click') ev.stopPropagation(); return; }
          el = el.parentNode;
        }
      }, true);
    });
  }

  /* ---------- una slide ---------- */
  function mountSlide(def, host) {
    const style = document.createElement('style');
    style.textContent = def.css;
    document.head.appendChild(style);
    const tpl = document.createElement('template');
    tpl.innerHTML = def.tpl;
    let Comp = DCLogic;
    try { Comp = new Function('DCLogic', def.js + '\n;return typeof Component !== "undefined" ? Component : DCLogic;')(DCLogic); }
    catch (e) { console.error('Script della slide', def.name, e); }
    let inst;
    try { inst = new Comp({}); } catch (e) { console.error(e); inst = new DCLogic({}); }
    let queued = false;
    const render = () => {
      let vals = {};
      try { vals = inst.renderVals() || {}; } catch (e) { console.error(def.name, e); }
      patchChildren(host, build(tpl.content, vals, false, []));
    };
    inst.__render = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; if (inst.__alive) render(); }); };
    inst.__alive = true;
    render();
    try { inst.componentDidMount && inst.componentDidMount(); } catch (e) { console.error(def.name, e); }
    return {
      destroy() {
        inst.__alive = false;
        try { inst.componentWillUnmount && inst.componentWillUnmount(); } catch (e) { console.error(e); }
        host.innerHTML = '';
        style.remove();
      }
    };
  }

  /* ---------- la presentazione ---------- */
  const SLIDES = window.HANDOVER_SLIDES;
  const stage = document.getElementById('palco');
  const slot = document.getElementById('slide');
  const video = document.getElementById('video');
  const pos = document.getElementById('posizione');
  let current = null, idx = 0;
  delegate(slot);

  function fit() {
    const s = Math.min(window.innerWidth / 960, window.innerHeight / 540);
    stage.style.transform = 'translate(-50%, -50%) scale(' + s + ')';
  }
  window.addEventListener('resize', fit); fit();

  function show(i) {
    i = Math.max(0, Math.min(SLIDES.length - 1, i));
    if (current) { current.destroy(); current = null; }
    video.pause(); video.classList.remove('attivo');
    idx = i;
    const def = SLIDES[i];
    if (def.video) {
      video.classList.add('attivo');
      video.currentTime = 0;
      video.play().catch(() => {});
    } else {
      slot.classList.remove('entra'); void slot.offsetWidth; slot.classList.add('entra');
      current = mountSlide(def, slot);
    }
    pos.textContent = (i + 1) + ' / ' + SLIDES.length;
    try { history.replaceState(null, '', '#' + (i + 1)); } catch (e) {}
  }
  video.addEventListener('ended', () => show(idx + 1));

  document.addEventListener('keydown', e => {
    const k = e.key;
    if (k === 'ArrowRight' || k === 'PageDown' || k === ' ' || k === 'Enter') { e.preventDefault(); show(idx + 1); }
    else if (k === 'ArrowLeft' || k === 'PageUp' || k === 'Backspace') { e.preventDefault(); show(idx - 1); }
    else if (k === 'Home') show(0);
    else if (k === 'End') show(SLIDES.length - 1);
    else if (k === 'f' || k === 'F') {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
      else document.exitFullscreen();
    } else if (k === 'r' || k === 'R') show(idx);
  });
  /* i link "angolo" delle slide (utili sulla LIM touch) */
  slot.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    const href = a.getAttribute('href');
    const j = SLIDES.findIndex(s => s.name === href);
    e.preventDefault();
    if (j >= 0) show(j); else if (/^https?:/.test(href)) window.open(href, '_blank');
  });

  const start = parseInt((location.hash || '').slice(1), 10);
  show(isNaN(start) ? 0 : start - 1);
})();
