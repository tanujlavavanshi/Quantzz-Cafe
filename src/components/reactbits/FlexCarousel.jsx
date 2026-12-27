'use client';

import { useEffect, useRef, useState } from 'react';
import { Renderer, Program, Mesh, Triangle, Plane, Texture, RenderTarget } from 'ogl';
import './FlexCarousel.css';

const BEND_PRESETS = {
  liquid: { lensWidth: 0.74, lensHeight: 1.18, tilt: 62, roundness: 1, bend: 0.34, reach: 0.38, curl: 'twist', dispersion: 0.45, liquid: 0, followCursor: false },
  ribbon: { lensWidth: 0.8, lensHeight: 0.8, tilt: 0, roundness: 1, bend: 0.34, reach: 0.34, curl: 'twist', dispersion: 0.4, liquid: 0, followCursor: false },
  vortex: { lensWidth: 0.7, lensHeight: 0.95, tilt: 30, roundness: 1, bend: 0.46, reach: 0.3, curl: 'twist', dispersion: 0.5, liquid: 0, followCursor: false },
  arch: { lensWidth: 0.8, lensHeight: 0.8, tilt: 0, roundness: 1, bend: 0.3, reach: 0.36, curl: 'rise', dispersion: 0.4, liquid: 0, followCursor: false }
};
const FIT_ASPECT = { portrait: 0.75, square: 1, landscape: 4 / 3 };
const TAPS = 12;
const PIXEL_BUDGET = 4.5e6;
const INTRO_DURATION = { rise: 1.8, bloom: 1.4, spin: 2.0, deal: 1.4, fade: 0.35 };
const wrap = (v, s) => ((((v + s / 2) % s) + s) % s) - s / 2;
const clamp01 = v => Math.min(Math.max(v, 0), 1);
const easeOut = v => 1 - Math.pow(1 - clamp01(v), 3);
const easeOutQuint = v => 1 - Math.pow(1 - clamp01(v), 5);
const easeInOut = v => { const t = clamp01(v); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

const cardVertex = `#version 300 es
in vec3 position; in vec2 uv; uniform vec4 uRect; uniform vec2 uResolution; out vec2 vUv; out vec2 vLocal;
void main(){ vUv=uv; vLocal=vec2(position.x,-position.y)*uRect.zw; vec2 px=uRect.xy+vLocal; gl_Position=vec4(px.x/uResolution.x*2.0-1.0,1.0-px.y/uResolution.y*2.0,0.0,1.0); }`;

const cardFragment = `#version 300 es
precision highp float; uniform sampler2D tMap; uniform vec2 uSize; uniform vec2 uImage; uniform float uRadius; uniform float uAlpha; uniform float uReady; uniform float uShift; uniform float uDpr; uniform vec3 uPlaceholder; in vec2 vUv; in vec2 vLocal; out vec4 fragColor;
float roundedBox(vec2 p, vec2 b, float r){ vec2 q=abs(p)-b+r; return length(max(q,0.0))+min(max(q.x,q.y),0.0)-r; }
void main(){
  float sd=roundedBox(vLocal,uSize*0.5,min(uRadius,min(uSize.x,uSize.y)*0.5));
  float mask=clamp(0.5-sd*uDpr,0.0,1.0);
  vec2 local=vLocal/uSize+0.5; float ca=uSize.x/uSize.y; float ia=uImage.x/max(uImage.y,1.0);
  vec2 sc=ia>ca?vec2(ca/ia,1.0):vec2(1.0,ia/ca); sc/=1.08;
  vec2 uv=vec2(local.x,1.0-local.y); uv=(uv-0.5)*sc+0.5; uv.x+=uShift*(1.0-sc.x)*0.5;
  vec3 col=mix(uPlaceholder,texture(tMap,uv).rgb,uReady); float a=mask*uAlpha; fragColor=vec4(col*a,a);
}`;

const lensVertex = `#version 300 es
in vec2 position; void main(){ gl_Position=vec4(position,0.0,1.0); }`;

const lensFragment = `#version 300 es
precision highp float; uniform sampler2D tScene; uniform vec2 uResolution; uniform float uDpr; uniform vec2 uCenter; uniform vec2 uHalf; uniform float uAngle; uniform float uExponent; uniform float uInner; uniform float uOuter; uniform float uFlow; uniform float uCurl; uniform float uDispersion; uniform float uStrength; uniform float uSceneAlpha; out vec4 fragColor;
void main(){
  vec2 frag=gl_FragCoord.xy/uDpr; vec2 uv=frag/uResolution; vec2 rel=frag-vec2(uCenter.x,uResolution.y-uCenter.y);
  float ca=cos(uAngle), sa=sin(uAngle); vec2 local=vec2(ca*rel.x+sa*rel.y,-sa*rel.x+ca*rel.y);
  vec2 k=max(abs(local)/uHalf,vec2(1e-5)); float nd=pow(pow(k.x,uExponent)+pow(k.y,uExponent),1.0/uExponent);
  vec2 grad=pow(k,vec2(uExponent-1.0))*sign(local)/uHalf*pow(nd,1.0-uExponent); float glen=max(length(grad),1e-6);
  float edge=(nd-1.0)/glen; vec2 outward=grad/glen; vec2 normal=vec2(ca*outward.x-sa*outward.y,sa*outward.x+ca*outward.y); vec2 along=vec2(-normal.y,normal.x);
  float t=clamp((edge+uInner)/(uInner+uOuter),0.0,1.0); float ramp=t*t*t*(t*(t*6.0-15.0)+10.0); float slope=16.0*t*t*(1.0-t)*(1.0-t);
  float reachX=rel.x/(uResolution.x*0.5); float side=smoothstep(0.02,0.3,abs(reachX))*(uCurl==0.0?sign(reachX):uCurl);
  float lift=ramp*side*uFlow*uStrength; vec2 swirl=along*along.y*side*slope*uFlow*uStrength*0.35;
  vec2 shifted=uv+(vec2(0.0,-lift)-swirl)/uResolution;
  vec2 texels=uResolution*uDpr; vec2 gx=dFdx(shifted), gy=dFdy(shifted);
  gx*=min(1.0,3.0/max(length(gx*texels),1e-4)); gy*=min(1.0,3.0/max(length(gy*texels),1e-4));
  vec4 color=textureGrad(tScene,shifted,gx,gy);
  vec2 spread=vec2(0.0,side*slope*uFlow*uStrength)/uResolution*uDispersion; float spx=length(spread*texels);
  if(color.a>0.002 && spx>0.25){
    vec3 base=color.rgb/color.a, sumC=vec3(0.0), sumW=vec3(0.0);
    for(int i=0;i<${TAPS};i++){ float s=(float(i)+0.5)/float(${TAPS}); vec4 c=textureGrad(tScene,shifted+spread*(s-0.5),gx,gy); vec3 w=max(1.0-abs(vec3(s)-vec3(0.15,0.5,0.85))*2.6,0.0)*c.a; sumC+=c.rgb*(w/max(c.a,0.002)); sumW+=w; }
    vec3 split=mix(base,sumC/max(sumW,vec3(1e-4)),clamp(sumW*2.0,0.0,1.0));
    color.rgb=mix(color.rgb,clamp(split,0.0,1.0)*color.a,smoothstep(0.25,1.5,spx));
  }
  fragColor=color*uSceneAlpha;
}`;

const Digits = ({ value }) => (
  <span className="flex-carousel__digits">
    {String(value).padStart(2, '0').split('').map((d, i) => (
      <span key={i} className="flex-carousel__digit">
        <span className="flex-carousel__reel" style={{ transform: `translateY(${-Number(d) * 10}%)` }}>
          {'0123456789'.split('').map(n => <span key={n}>{n}</span>)}
        </span>
      </span>
    ))}
  </span>
);

export default function FlexCarousel({
  items = [], preset = 'liquid', intro = 'rise', cardHeight = 0.56, gap = 14, radius = 18, fit = 'portrait',
  lensWidth, lensHeight, tilt, roundness, bend, reach, curl, dispersion, liquid, followCursor,
  squeeze = 0.2, focusOnClick = true, autoplay = false, interval = 4, captions = true, captureWheel = false,
  onChange, onSelect, className = '', style
}) {
  const containerRef = useRef(null), settingsRef = useRef(null), itemsRef = useRef(items), engineRef = useRef(null), callbacksRef = useRef({ onChange, onSelect });
  const [active, setActive] = useState(0), [revealed, setRevealed] = useState(false), [focusOpen, setFocusOpen] = useState(false);
  const base = BEND_PRESETS[preset] || BEND_PRESETS.liquid;
  const pick = (v, k) => (v === undefined || v === null ? base[k] : v);
  const list = items || [], itemsKey = list.map(i => i.src).join('|');

  useEffect(() => {
    itemsRef.current = list; callbacksRef.current = { onChange, onSelect };
    settingsRef.current = { intro, cardHeight, gap, radius, fit, lensWidth: pick(lensWidth,'lensWidth'), lensHeight: pick(lensHeight,'lensHeight'), tilt: pick(tilt,'tilt'), roundness: pick(roundness,'roundness'), bend: pick(bend,'bend'), reach: pick(reach,'reach'), curl: pick(curl,'curl'), dispersion: pick(dispersion,'dispersion'), liquid: pick(liquid,'liquid'), followCursor: pick(followCursor,'followCursor'), squeeze, focusOnClick, autoplay, interval, captureWheel };
    engineRef.current?.wake();
  });
  useEffect(() => { engineRef.current?.setItems(itemsRef.current); }, [itemsKey]);

  useEffect(() => {
    const container = containerRef.current; if (!container) return undefined;
    const renderer = new Renderer({ dpr: Math.min(window.devicePixelRatio || 1, 2), alpha: true, premultipliedAlpha: true, antialias: false, depth: false });
    const gl = renderer.gl; if (!renderer.isWebgl2) { gl.getExtension('WEBGL_lose_context')?.loseContext(); return undefined; }
    gl.clearColor(0, 0, 0, 0);
    const canvas = gl.canvas; canvas.style.display = 'block'; canvas.style.width = '100%'; canvas.style.height = '100%'; canvas.setAttribute('aria-hidden', 'true');
    container.prepend(canvas);

    const cardProgram = new Program(gl, { vertex: cardVertex, fragment: cardFragment, transparent: true, depthTest: false, depthWrite: false, uniforms: { tMap: { value: new Texture(gl) }, uRect: { value: [0,0,1,1] }, uResolution: { value: [1,1] }, uSize: { value: [1,1] }, uImage: { value: [1,1] }, uRadius: { value: 18 }, uAlpha: { value: 1 }, uReady: { value: 0 }, uShift: { value: 0 }, uDpr: { value: 1 }, uPlaceholder: { value: [0.08,0.14,0.25] } } });
    cardProgram.setBlendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const cardMesh = new Mesh(gl, { geometry: new Plane(gl), program: cardProgram });
    const target = new RenderTarget(gl, { width: 2, height: 2, depth: false, minFilter: gl.LINEAR_MIPMAP_LINEAR, magFilter: gl.LINEAR });
    const lensUniforms = { tScene: { value: target.texture }, uResolution: { value: [1,1] }, uDpr: { value: 1 }, uCenter: { value: [0,0] }, uHalf: { value: [1,1] }, uAngle: { value: 0 }, uExponent: { value: 2 }, uInner: { value: 60 }, uOuter: { value: 80 }, uFlow: { value: 0 }, uCurl: { value: 0 }, uDispersion: { value: 0 }, uStrength: { value: 0 }, uSceneAlpha: { value: 0 } };
    const lensMesh = new Mesh(gl, { geometry: new Triangle(gl), program: new Program(gl, { vertex: lensVertex, fragment: lensFragment, uniforms: lensUniforms, depthTest: false, depthWrite: false }) });

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    let slots = [], width = 1, height = 1, pos = 0, vel = 0, goal = 0, mode = 'spring', wheelAt = 0, raf = 0, last = performance.now(), visible = true, alive = true, dirty = true, activeIndex = -1, interactedAt = -Infinity, autoplayAt = performance.now(), layout = null, resnap = false, lift = 1, energy = 0, lastPos = 0, instances = [];
    const pointer = { x: 0, y: 0, over: false, down: false, id: -1, startX: 0, startY: 0, startPos: 0, dragging: false, touch: false, samples: [] };
    const introState = { kind: 'none', t: 0, running: false, done: false, readyAt: 0 };
    const focus = { index: -1, pending: -1, t: 0, v: 0, target: 0 };

    const loadSlot = (item, index) => {
      const texture = new Texture(gl, { generateMipmaps: true, minFilter: gl.LINEAR_MIPMAP_LINEAR, magFilter: gl.LINEAR });
      const slot = { item, index, texture, aspect: 0.78, loaded: false, failed: false, ready: 0, color: [0.08, 0.14, 0.25], image: [1, 1], dispose: () => {} };
      const image = new Image(); image.crossOrigin = 'anonymous'; image.decoding = 'async';
      image.onload = () => { if (!alive || !slots.includes(slot)) return; texture.image = image; texture.update(); slot.image = [image.naturalWidth||1, image.naturalHeight||1]; slot.aspect = slot.image[0]/slot.image[1]; slot.loaded = true; dirty = true; start(); };
      image.onerror = () => { if (!alive) return; slot.failed = true; dirty = true; start(); };
      image.src = item.src;
      slot.dispose = () => { image.onload = null; image.onerror = null; gl.deleteTexture(texture.texture); };
      return slot;
    };

    const setItems = next => { slots.forEach(s => s.dispose()); slots = next.map(loadSlot); activeIndex = -1; layout = null; resnap = true; focus.target = 0; focus.t = 0; focus.v = 0; focus.pending = -1; setFocusOpen(false); introState.readyAt = performance.now(); dirty = true; start(); };
    const metrics = s => { const cardH = Math.max(24, s.cardHeight * height), fixed = FIT_ASPECT[s.fit], widths = slots.map(sl => (fixed || sl.aspect) * cardH), centers = []; let c = 0; for (let i = 0; i < widths.length; i++) { centers.push(c + widths[i]/2); c += widths[i] + s.gap; } return { cardH, widths, centers, gap: s.gap, loop: Math.max(c, 1) }; };
    const nearest = (m, at) => { let b = 0, bd = Infinity; for (let i = 0; i < m.centers.length; i++) { const d = Math.abs(wrap(m.centers[i]-at, m.loop)); if (d < bd) { bd = d; b = i; } } return b; };
    const snapPoint = (m, at) => { const i = nearest(m, at); return at + wrap(m.centers[i]-at, m.loop); };
    const step = (m, delta) => { let at = snapPoint(m, goal), idx = nearest(m, at), n = m.centers.length; for (let k = 0; k < Math.abs(delta); k++) { const nx = (idx + (delta>0?1:n-1)) % n; at += delta>0 ? m.widths[idx]/2+m.gap+m.widths[nx]/2 : -(m.widths[nx]/2+m.gap+m.widths[idx]/2); idx = nx; } goal = at; mode = 'spring'; dirty = true; start(); };
    const closeFocus = () => { focus.pending = -1; if (focus.target === 0) return false; focus.target = 0; setFocusOpen(false); dirty = true; start(); return true; };
    const openFocus = idx => { focus.index = idx; focus.pending = -1; focus.target = 1; setFocusOpen(true); dirty = true; start(); };
    const skipIntro = () => { if (introState.running) introState.t = 1; };

    let resizePending = false;
    const applyResize = () => { width = Math.max(1, container.clientWidth); height = Math.max(1, container.clientHeight); renderer.dpr = Math.min(window.devicePixelRatio||1, 2, Math.sqrt(PIXEL_BUDGET/(width*height))); renderer.setSize(width, height); target.setSize(Math.max(2, Math.round(width*renderer.dpr)), Math.max(2, Math.round(height*renderer.dpr))); lensUniforms.tScene.value = target.texture; dirty = true; };
    const resize = () => { resizePending = true; start(); };

    const frame = now => {
      raf = 0; if (resizePending) { resizePending = false; applyResize(); } if (!alive) return;
      const s = settingsRef.current; const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000)); last = now;
      if (!s || !slots.length) { if (visible) raf = requestAnimationFrame(frame); return; }
      const m = metrics(s), n = slots.length; let animating = false;
      if (resnap) { goal = snapPoint(m, goal); pos = goal; vel = 0; resnap = false; }
      layout = m;
      if (!introState.running && !introState.done && (slots.every(sl => sl.loaded || sl.failed) || now - introState.readyAt > 3000)) {
        goal = snapPoint(m, goal); pos = goal;
        const kind = reducedMotion && s.intro !== 'none' ? 'fade' : s.intro;
        introState.kind = INTRO_DURATION[kind] ? kind : 'none'; introState.running = introState.kind !== 'none'; introState.done = !introState.running; introState.t = 0;
        if (introState.done) setRevealed(true);
      }
      if (introState.running) { introState.t = Math.min(1, introState.t + dt / (INTRO_DURATION[introState.kind]||1)); if (introState.t >= 1) { introState.running = false; introState.done = true; setRevealed(true); } animating = true; }
      if (mode === 'wheel' && now - wheelAt > 150) { goal = snapPoint(m, goal); mode = 'spring'; }
      if (!pointer.dragging) {
        const k = mode === 'wheel' ? 80 : 55, c = 2*Math.sqrt(k), steps = Math.ceil(dt/(1/240)), h = dt/steps;
        for (let i=0;i<steps;i++) { vel += (k*(goal-pos)-c*vel)*h; pos += vel*h; }
        if (Math.abs(goal-pos)<0.05 && Math.abs(vel)<0.5) { pos = goal; vel = 0; } else animating = true;
      } else animating = true;
      const current = nearest(m, pos);
      if (current !== activeIndex) { activeIndex = current; setActive(current); callbacksRef.current.onChange?.(current, itemsRef.current[current]); }
      if (focus.pending >= 0 && mode === 'spring' && Math.abs(goal-pos)<1.5 && Math.abs(vel)<30) { if (current === focus.pending) openFocus(current); else focus.pending = -1; }
      if (s.autoplay && !reducedMotion && introState.done && focus.target===0 && !pointer.over && !pointer.down && mode==='spring' && Math.abs(goal-pos)<1 && now-interactedAt>3000 && now-autoplayAt>s.interval*1000) { autoplayAt = now; step(m, 1); }
      if (s.autoplay && !reducedMotion) animating = true;
      energy += (Math.min(Math.abs(pos-lastPos)/dt/2600, 1) - energy) * (1 - Math.exp(-dt/0.15)); lastPos = pos; if (energy > 0.001) animating = true;
      focus.v += (64*(focus.target-focus.t)-16*focus.v)*dt; focus.t += focus.v*dt;
      if (Math.abs(focus.target-focus.t)<0.0005 && Math.abs(focus.v)<0.001) { focus.t = focus.target; focus.v = 0; } else animating = true;
      const fa = clamp01(focus.t), fe = easeInOut(fa), fw = focus.index>=0 && focus.index<n ? m.widths[focus.index] : m.cardH;
      const fs = Math.max(1, Math.min(1.22, (height*0.8)/m.cardH, (width*0.88)/fw));
      lift = 1 + (fs-1)*fe; container.style.setProperty('--flex-carousel-lift', lift.toFixed(4));
      for (let i=0;i<n;i++) if (slots[i].loaded && slots[i].ready<1) { slots[i].ready = Math.min(1, slots[i].ready+dt/0.45); animating = true; }

      if (dirty || animating || pointer.dragging) {
        dirty = false; instances = [];
        const t = introState.running ? introState.t : introState.done ? 1 : 0;
        const strength = t>=1 ? 1 : easeInOut((t-0.3)/0.65);
        cardProgram.uniforms.uResolution.value = [width, height]; cardProgram.uniforms.uDpr.value = renderer.dpr; cardProgram.uniforms.uRadius.value = s.radius;
        const shrink = 1 - clamp01(s.squeeze)*energy, draws = [];
        for (let i=0;i<n;i++) {
          const w = m.widths[i], baseRel = wrap(m.centers[i]-pos, m.loop);
          for (let k=-3;k<=3;k++) {
            const rel = baseRel + k*m.loop; if (Math.abs(rel)-w/2 > width+40) continue;
            let yOff = 0, sc = shrink, al = t>=1?1:easeOut(t);
            if (t<1 && introState.kind==='rise') { const dl = Math.min(Math.abs(rel)/(width*0.6),1)*0.34, lc = clamp01((t-dl)/0.6); al = clamp01(lc*4); yOff = (1-easeOutQuint(lc))*height*0.55; sc *= 0.55+0.45*easeInOut((lc-0.18)/0.82); }
            let x = width/2 + rel;
            if (fa>0) { if (i===focus.index && Math.abs(rel)<w) sc *= 1+(fs-1)*fe; else { const part = easeInOut(fa*1.25 - Math.min(Math.abs(rel)/width,1)*0.25); x += Math.sign(rel)*part*width*0.7; al *= 1-part; } }
            const cw = w*sc; if (al<=0.001 || x+cw/2<-40 || x-cw/2>width+40) continue;
            draws.push({ i, rel, x, y: height/2+yOff, cw, ch: m.cardH*sc, al });
          }
        }
        draws.sort((a,b) => Math.abs(b.rel)-Math.abs(a.rel));
        let first = true;
        for (const d of draws) {
          const sl = slots[d.i]; cardProgram.uniforms.tMap.value = sl.texture; cardProgram.uniforms.uRect.value = [d.x,d.y,d.cw+2,d.ch+2]; cardProgram.uniforms.uSize.value = [d.cw,d.ch]; cardProgram.uniforms.uImage.value = sl.image; cardProgram.uniforms.uAlpha.value = d.al; cardProgram.uniforms.uReady.value = sl.ready; cardProgram.uniforms.uShift.value = Math.max(-1,Math.min(1,d.rel/(width*0.75))); cardProgram.uniforms.uPlaceholder.value = sl.color;
          renderer.render({ scene: cardMesh, target, clear: first }); first = false;
          instances.push({ index: d.i, x0: d.x-d.cw/2, x1: d.x+d.cw/2, y0: d.y-d.ch/2, y1: d.y+d.ch/2 });
        }
        if (first) { renderer.bindFramebuffer(target); gl.viewport(0,0,target.width,target.height); gl.clear(gl.COLOR_BUFFER_BIT); }
        renderer.bindFramebuffer(); target.texture.bind(); gl.generateMipmap(gl.TEXTURE_2D);
        const hw = Math.max((s.lensWidth*width)/2,1), hh = Math.max((s.lensHeight*width)/2,1), inner = Math.max(4, s.reach*(hw+hh)*0.5);
        Object.assign(lensUniforms, {});
        lensUniforms.uResolution.value=[width,height]; lensUniforms.uDpr.value=renderer.dpr; lensUniforms.uCenter.value=[width/2,height/2]; lensUniforms.uHalf.value=[hw,hh];
        lensUniforms.uAngle.value=(s.tilt*Math.PI)/180; lensUniforms.uExponent.value=2+Math.pow(1-clamp01(s.roundness),1.5)*10;
        lensUniforms.uInner.value=inner; lensUniforms.uOuter.value=inner*1.6; lensUniforms.uFlow.value=s.bend*(hw+hh)*0.45;
        lensUniforms.uCurl.value=s.curl==='rise'?1:s.curl==='fall'?-1:0; lensUniforms.uDispersion.value=s.dispersion*0.12;
        lensUniforms.uStrength.value=strength*(1-fe); lensUniforms.uSceneAlpha.value=t>=1?1:easeOut(t);
        renderer.render({ scene: lensMesh });
      }
      if (visible && (animating || !introState.done || dirty || pointer.down)) raf = requestAnimationFrame(frame);
    };

    const start = () => { if (raf || !visible || !alive) return; last = performance.now(); raf = requestAnimationFrame(frame); };
    const pt = e => { const r = container.getBoundingClientRect(); return [e.clientX-r.left, e.clientY-r.top]; };
    const onDown = e => { if (e.button>0) return; skipIntro(); const [x,y]=pt(e); pointer.down=true; pointer.id=e.pointerId; pointer.touch=e.pointerType==='touch'; pointer.startX=x; pointer.startY=y; pointer.x=x; pointer.y=y; pointer.startPos=pos; pointer.dragging=false; pointer.samples=[{x,t:performance.now()}]; interactedAt=performance.now(); dirty=true; start(); };
    const onMove = e => { const [x,y]=pt(e); pointer.x=x; pointer.y=y; pointer.over=true; if (pointer.down && e.pointerId===pointer.id) { const dx=x-pointer.startX, dy=y-pointer.startY, sl=pointer.touch?10:5; if (!pointer.dragging) { if (pointer.touch && Math.abs(dy)>sl && Math.abs(dy)>Math.abs(dx)) { pointer.down=false; return; } if (Math.abs(dx)>sl) { pointer.dragging=true; pointer.startX=x; pointer.startPos=pos; closeFocus(); try{container.setPointerCapture(e.pointerId);}catch{} container.setAttribute('data-dragging',''); } } if (pointer.dragging) { pos=pointer.startPos-(x-pointer.startX); goal=pos; vel=0; pointer.samples.push({x,t:performance.now()}); while(pointer.samples.length>2 && performance.now()-pointer.samples[0].t>100) pointer.samples.shift(); } } dirty=true; start(); };
    const onUp = e => { if (!pointer.down || e.pointerId!==pointer.id) return; pointer.down=false; container.removeAttribute('data-dragging'); const s=settingsRef.current; if(!s) return; const m=metrics(s); interactedAt=performance.now(); if (pointer.dragging) { pointer.dragging=false; const f=pointer.samples[0], l=pointer.samples[pointer.samples.length-1]; let v=0; if(f&&l&&l.t>f.t&&performance.now()-l.t<70) v=-((l.x-f.x)/(l.t-f.t))*1000; vel=v; goal=snapPoint(m,pos+v*0.32); if(Math.abs(v)>400&&Math.abs(goal-pos)<1) step(m,v>0?1:-1); mode='spring'; start(); return; } if(closeFocus()) return; const [x,y]=pt(e); const hit=instances.find(it=>x>=it.x0&&x<=it.x1&&y>=it.y0&&y<=it.y1); if(!hit) return; callbacksRef.current.onSelect?.(hit.index, itemsRef.current[hit.index]); if(hit.index===activeIndex && Math.abs(goal-pos)<2) { if(s.focusOnClick) openFocus(hit.index); } else { goal=snapPoint(m,pos+(hit.x0+hit.x1)/2-width/2); mode='spring'; start(); } };
    const onLeave = () => { pointer.over=false; dirty=true; start(); };
    const onWheel = e => { const s=settingsRef.current; if(!s||e.ctrlKey) return; const h=Math.abs(e.deltaX)>Math.abs(e.deltaY)*1.1; if(!h) return; e.preventDefault(); skipIntro(); closeFocus(); goal+=Math.max(-120,Math.min(120,e.deltaX))*1.25; mode='wheel'; wheelAt=performance.now(); start(); };
    const onKey = e => { const s=settingsRef.current; if(!s) return; const m=metrics(s); if(e.key==='ArrowRight'){e.preventDefault();skipIntro();closeFocus();step(m,1);} else if(e.key==='ArrowLeft'){e.preventDefault();skipIntro();closeFocus();step(m,-1);} else if(e.key==='Escape') closeFocus(); };

    container.addEventListener('pointerdown', onDown); container.addEventListener('pointermove', onMove); container.addEventListener('pointerup', onUp); container.addEventListener('pointerleave', onLeave); container.addEventListener('wheel', onWheel, { passive: false }); container.addEventListener('keydown', onKey);
    const ro = new ResizeObserver(resize); ro.observe(container);
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; start(); }); io.observe(container);
    engineRef.current = { wake: () => { dirty = true; start(); }, setItems };
    resize(); setItems(itemsRef.current);
    return () => { alive=false; visible=false; engineRef.current=null; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); container.removeEventListener('pointerdown',onDown); container.removeEventListener('pointermove',onMove); container.removeEventListener('pointerup',onUp); container.removeEventListener('pointerleave',onLeave); container.removeEventListener('wheel',onWheel); container.removeEventListener('keydown',onKey); slots.forEach(s=>s.dispose()); gl.getExtension('WEBGL_lose_context')?.loseContext(); if(canvas.parentNode) canvas.parentNode.removeChild(canvas); };
  }, []);

  const current = list[active] || list[0];
  return (
    <div ref={containerRef} className={`flex-carousel ${className}`.trim()} style={{ ...style, '--flex-carousel-half': `${Math.min(Math.max(cardHeight,0.05),1)*50}%` }} role="region" aria-roledescription="carousel" aria-label="Menu showcase" tabIndex={0}>
      {captions && current && revealed && (
        <div className="flex-carousel__caption" aria-hidden="true">
          <span key={active} className="flex-carousel__title font-display">
            {current.title || current.alt}
            {current.subtitle && <span className="flex-carousel__subtitle font-mono">{current.subtitle}</span>}
          </span>
          <span className="flex-carousel__count font-mono" data-hidden={focusOpen ? '' : undefined}>
            <Digits value={active + 1} /><span className="flex-carousel__slash">/</span><span>{String(list.length).padStart(2, '0')}</span>
          </span>
        </div>
      )}
    </div>
  );
}