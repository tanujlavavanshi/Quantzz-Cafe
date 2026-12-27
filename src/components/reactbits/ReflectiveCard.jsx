'use client';

import { memo, useEffect, useLayoutEffect, useRef } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { CheckmarkBadge01Icon, FingerPrintIcon } from '@hugeicons/core-free-icons';
import './ReflectiveCard.css';

const THEMES = {
  dark: { '--rc-base': '#0d1b34', '--rc-shadow': '0 22px 44px -20px rgba(0,0,0,0.8), 0 6px 16px -8px rgba(0,0,0,0.5)', '--rc-ink': '#faf7f0', '--rc-muted': 'rgba(232,222,203,0.68)', '--rc-tile': 'linear-gradient(180deg, #223b68 0%, #0d1b34 100%)', '--rc-tile-edge': 'rgba(232,210,166,0.2)', '--rc-tile-highlight': 'rgba(255,255,255,0.16)', '--rc-tile-shadow': '0 4px 10px -4px rgba(0,0,0,0.7)', '--rc-rim': 'rgba(232,210,166,0.22)', '--rc-rim-highlight': 'rgba(255,255,255,0.16)' },
  light: { '--rc-base': '#e7e7ea', '--rc-shadow': '0 22px 44px -22px rgba(24,24,27,0.3)', '--rc-ink': '#18181b', '--rc-muted': 'rgba(24,24,27,0.6)', '--rc-tile': 'linear-gradient(180deg, #fff 0%, #f6f6f8 100%)', '--rc-tile-edge': 'rgba(24,24,27,0.08)', '--rc-tile-highlight': '#fff', '--rc-tile-shadow': '0 4px 10px -5px rgba(24,24,27,0.25)', '--rc-rim': 'rgba(24,24,27,0.08)', '--rc-rim-highlight': 'rgba(255,255,255,0.8)' }
};

const VERTEX = `#version 300 es
in vec2 aPosition; out vec2 vUv; void main(){ vUv=aPosition*0.5+0.5; gl_Position=vec4(aPosition,0.0,1.0); }`;

const PLATE = `#version 300 es
precision highp float; in vec2 vUv; out vec4 fragColor;
uniform vec2 uSize; uniform float uRadius; uniform float uScale; uniform mat3 uRotate;
uniform float uRough; uniform float uMetal; uniform vec3 uTint; uniform float uWarp; uniform float uWarpScale;
uniform float uShine; uniform float uBevel; uniform float uGlare; uniform vec2 uPointer; uniform float uTheme;
const float VIEW = 900.0;
float hash(vec2 p){ vec3 q=fract(vec3(p.xyx)*0.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
vec2 hash2(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(0.1031,0.103,0.0973)); q+=dot(q,q.yzx+33.33); return fract((q.xx+q.yz)*q.zy)*2.0-1.0; }
vec3 gn(vec2 p){ vec2 i=floor(p),f=fract(p),u=f*f*f*(f*(f*6.0-15.0)+10.0),du=30.0*f*f*(f*(f-2.0)+1.0); vec2 ga=hash2(i),gb=hash2(i+vec2(1,0)),gc=hash2(i+vec2(0,1)),gd=hash2(i+vec2(1,1)); float va=dot(ga,f),vb=dot(gb,f-vec2(1,0)),vc=dot(gc,f-vec2(0,1)),vd=dot(gd,f-vec2(1,1)),k=va-vb-vc+vd; return vec3(va+u.x*(vb-va)+u.y*(vc-va)+u.x*u.y*k, ga+u.x*(gb-ga)+u.y*(gc-ga)+u.x*u.y*(ga-gb-gc+gd)+du*(u.yx*k+vec2(vb,vc)-va)); }
float erfA(float x){ float x2=x*x; return sign(x)*sqrt(1.0-exp(-x2*(1.2732395+0.147*x2)/(1.0+0.147*x2))); }
float bnd(float x,float hw,float sg){ float s=1.4142136*max(sg,0.0001); return 0.5*(erfA((x+hw)/s)-erfA((x-hw)/s)); }
float strip(vec2 q,vec2 c,vec2 d,float hw,vec2 sg){ vec2 n=vec2(-d.y,d.x); return bnd(dot(q-c,n),hw,length(sg*n)); }
void main(){
  vec2 p=vec2(vUv.x-0.5,0.5-vUv.y)*uSize, hs=uSize*0.5; float r=min(uRadius,min(hs.x,hs.y));
  vec2 c=abs(p)-hs+r, sd=vec2(p.x>=0.0?1.0:-1.0,p.y>=0.0?1.0:-1.0);
  float d; vec2 ow; if(c.x>0.0&&c.y>0.0){d=length(c)-r;ow=normalize(c)*sd;} else if(c.x>c.y){d=c.x-r;ow=vec2(sd.x,0);} else {d=c.y-r;ow=vec2(0,sd.y);}
  float cov=clamp(0.5-d*uScale,0.0,1.0); float cw=min(uBevel,max(r,1.0)); float ch=cw>0.01?1.0-smoothstep(0.0,cw,-d):0.0;
  vec2 wp=p/(220.0*uWarpScale); vec2 rip=(gn(wp).yz+gn(wp*2.07+13.7).yz*0.5)*uWarp; vec2 sl=ow*ch+rip*0.008;
  vec3 norm=uRotate*normalize(vec3(sl,1.0)), pos=uRotate*vec3(p,0.0), vw=normalize(pos-vec3(0,0,VIEW)), bn=reflect(vw,norm);
  vec2 q=bn.xy/max(bn.z,0.2); vec2 sg=vec2(0.02,0.05)*uRough+0.012;
  float sb=strip(q,vec2(-0.1,-0.16),normalize(vec2(0.5,0.86)),0.024,sg+0.018)+bnd(q.y+0.6,0.12,sg.y+0.05)*0.8+bnd(q.x-0.46,0.05,sg.x+0.05)*0.35;
  float rm=mix(0.85,0.14,smoothstep(-0.55,0.5,q.y));
  vec2 tp=(uPointer-p)/140.0; float rch=dot(tp,tp); float glr=(exp(-rch*1.6)+exp(-rch*0.35)*0.15)*max(1.0+3.0*dot(sl,tp),0.0)*uGlare;
  float hi=(sb*uShine+glr)*mix(0.4,1.0,uMetal);
  vec3 dark=vec3(0.01,0.02,0.048)+uTint*(rm*0.07*uMetal+hi*0.38);
  vec3 light=uTint*(vec3(0.83,0.83,0.85)+hi*0.35);
  vec3 col=mix(dark,light,uTheme); col=min(col,0.7)+0.3*(1.0-exp(-max(col-0.7,0.0)/0.3));
  col=pow(clamp(col,0.0,1.0),vec3(1.0/2.2))+(hash(gl_FragCoord.xy)-0.5)/255.0;
  fragColor=vec4(clamp(col,0.0,1.0)*cov,cov);
}`;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const parseColor = v => { const h = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(v||'').trim()); if(!h) return [1,1,1]; const f=h[1].length===3?h[1].replace(/./g,d=>d+d):h[1]; return [0,2,4].map(i=>parseInt(f.slice(i,i+2),16)/255); };

const ReflectiveCard = ({
  name = 'Quantzz Member', role = 'Estate Circle · Indiranagar', badge = 'Verified', status = 'Active', statusColor = '#4ecb8d',
  idLabel = 'Member ID', idValue = 'QZ08 2026 0429', photo = null, onPhotoClick, children, theme = 'dark', tint = '#e8d2a6',
  metalness = 1, roughness = 0.28, warp = 0.55, warpScale = 1, shine = 1.15, bevel = 3, glare = 0.65,
  enableTilt = true, tiltStrength = 12, intro = true, width = 320, height = 420, radius = 24, className = '', style
}) => {
  const rootRef = useRef(null), bodyRef = useRef(null), canvasRef = useRef(null), wakeRef = useRef(null);
  const s = { tint: parseColor(tint).map(c=>Math.pow(c,2.2)), metalness: clamp(metalness,0,1), roughness: clamp(roughness,0,1), warp: clamp(warp,0,2), warpScale: clamp(warpScale,0.2,4), shine: clamp(shine,0,3), bevel: clamp(bevel,0,16), glare: clamp(glare,0,1), enableTilt, tiltStrength: clamp(tiltStrength,0,30), radius: Math.max(0,radius), theme: theme==='light'?1:0, intro };
  const sRef = useRef(s); sRef.current = s;
  useEffect(() => { wakeRef.current?.(); });
  useLayoutEffect(() => { if(rootRef.current && sRef.current.intro && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) { rootRef.current.style.setProperty('--rc-presence','0'); rootRef.current.style.setProperty('--rc-lift','14px'); } }, []);

  useEffect(() => {
    const root=rootRef.current, body=bodyRef.current, canvas=canvasRef.current; if(!root||!body||!canvas) return;
    const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false});
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let prog=null, vao=null, buf=null, u={};
    if(gl){
      const comp=(t,src)=>{const sh=gl.createShader(t);gl.shaderSource(sh,src);gl.compileShader(sh);return gl.getShaderParameter(sh,gl.COMPILE_STATUS)?sh:null;};
      const vs=comp(gl.VERTEX_SHADER,VERTEX), fs=comp(gl.FRAGMENT_SHADER,PLATE);
      if(vs&&fs){ prog=gl.createProgram(); gl.attachShader(prog,vs); gl.attachShader(prog,fs); gl.bindAttribLocation(prog,0,'aPosition'); gl.linkProgram(prog); gl.deleteShader(vs); gl.deleteShader(fs);
        const cnt=gl.getProgramParameter(prog,gl.ACTIVE_UNIFORMS); for(let i=0;i<cnt;i++){const info=gl.getActiveUniform(prog,i); if(info) u[info.name]=gl.getUniformLocation(prog,info.name);}
        vao=gl.createVertexArray(); gl.bindVertexArray(vao); buf=gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER,buf); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
      }
    }
    const x={p:0,v:0,t:0}, y={p:0,v:0,t:0}, lt={p:0,t:0}, ptr={x:0,y:0}, sz={w:body.offsetWidth,h:body.offsetHeight,sc:1};
    let presence=1, pStart=0, raf=0, last=0, touchId=null; const rot=new Float32Array(9);
    const resize=()=>{ sz.w=body.offsetWidth||320; sz.h=body.offsetHeight||420; sz.sc=Math.min(window.devicePixelRatio||1,2); canvas.width=Math.max(1,Math.round(sz.w*sz.sc)); canvas.height=Math.max(1,Math.round(sz.h*sz.sc)); wake(); };
    const draw=()=>{
      if(!gl||!prog) return; const st=sRef.current, a=(st.enableTilt&&!reduced?st.tiltStrength:0)*(Math.PI/180);
      const rx=y.p*a, ry=-x.p*a, cx=Math.cos(rx), sx=Math.sin(rx), cy=Math.cos(ry), sy=Math.sin(ry);
      rot.set([cy,sx*sy,-cx*sy,0,cx,sx,sy,-sx*cy,cx*cy]);
      gl.viewport(0,0,canvas.width,canvas.height); gl.useProgram(prog); gl.bindVertexArray(vao);
      gl.uniform2f(u.uSize,sz.w,sz.h); gl.uniform1f(u.uRadius,st.radius); gl.uniform1f(u.uScale,canvas.width/Math.max(1,sz.w));
      gl.uniformMatrix3fv(u.uRotate,false,rot); gl.uniform1f(u.uRough,st.roughness); gl.uniform1f(u.uMetal,st.metalness);
      gl.uniform3fv(u.uTint,st.tint); gl.uniform1f(u.uWarp,st.warp); gl.uniform1f(u.uWarpScale,st.warpScale);
      gl.uniform1f(u.uShine,st.shine); gl.uniform1f(u.uBevel,st.bevel); gl.uniform1f(u.uGlare,st.glare*lt.p);
      gl.uniform2f(u.uPointer,ptr.x,ptr.y); gl.uniform1f(u.uTheme,st.theme); gl.drawArrays(gl.TRIANGLES,0,3);
    };
    const frame=now=>{
      raf=0; const dt=Math.min(0.05,(now-last)/1000||0); last=now;
      for(const ax of [x,y]){ ax.v+=(110*(ax.t-ax.p)-16*ax.v)*dt; ax.p+=ax.v*dt; }
      lt.p+=(lt.t-lt.p)*(1-Math.exp(-dt/0.22)); if(presence<1) presence=clamp((now-pStart)/600,0,1);
      const ang=sRef.current.enableTilt&&!reduced?sRef.current.tiltStrength:0, e=1-Math.pow(1-presence,3);
      root.style.setProperty('--rc-rotate-x',`${(y.p*ang).toFixed(3)}deg`); root.style.setProperty('--rc-rotate-y',`${(-x.p*ang).toFixed(3)}deg`);
      root.style.setProperty('--rc-presence',e.toFixed(4)); root.style.setProperty('--rc-lift',`${((1-e)*14).toFixed(2)}px`);
      draw();
      if(Math.abs(x.t-x.p)>0.001||Math.abs(y.t-y.p)>0.001||Math.abs(lt.t-lt.p)>0.004||presence<1) raf=requestAnimationFrame(frame);
    };
    const wake=()=>{ if(raf) return; last=performance.now(); raf=requestAnimationFrame(frame); }; wakeRef.current=wake;
    const aim=ev=>{ const r=root.getBoundingClientRect(); if(!r.width||!r.height) return; const nx=((ev.clientX-r.left)/r.width)*2-1, ny=((ev.clientY-r.top)/r.height)*2-1; ptr.x=nx*sz.w*0.5; ptr.y=ny*sz.h*0.5; x.t=clamp(nx,-1,1); y.t=clamp(ny,-1,1); lt.t=1; wake(); };
    const rel=()=>{ x.t=0; y.t=0; lt.t=0; wake(); };
    const onMove=ev=>{ if(ev.pointerType==='mouse'||ev.pointerId===touchId) aim(ev); };
    const onDown=ev=>{ if(ev.pointerType!=='mouse'){ touchId=ev.pointerId; aim(ev); } };
    const onUp=ev=>{ if(ev.pointerId===touchId){ touchId=null; rel(); } };
    root.addEventListener('pointermove',onMove); root.addEventListener('pointerleave',rel); root.addEventListener('pointerdown',onDown); root.addEventListener('pointerup',onUp); root.addEventListener('pointercancel',onUp);
    const ro=new ResizeObserver(resize); ro.observe(body);
    if(sRef.current.intro&&!reduced){ x.p=0.55; y.p=-0.45; lt.p=1; presence=0; pStart=performance.now(); }
    resize();
    return ()=>{ cancelAnimationFrame(raf); ro.disconnect(); root.removeEventListener('pointermove',onMove); root.removeEventListener('pointerleave',rel); root.removeEventListener('pointerdown',onDown); root.removeEventListener('pointerup',onUp); root.removeEventListener('pointercancel',onUp); if(gl&&!gl.isContextLost()){ if(prog) gl.deleteProgram(prog); if(buf) gl.deleteBuffer(buf); if(vao) gl.deleteVertexArray(vao); } };
  }, []);

  const corner=Math.max(0,radius);
  return (
    <div ref={rootRef} className={`reflective-card ${className}`.trim()} style={{ ...THEMES[theme==='light'?'light':'dark'], '--rc-width': typeof width==='number'?`${width}px`:width, '--rc-height': typeof height==='number'?`${height}px`:height, '--rc-radius': `${corner}px`, '--rc-pad': '22px', '--rc-tile-radius': '12px', '--rc-status': statusColor, ...style }}>
      <div ref={bodyRef} className="reflective-card__body">
        <canvas ref={canvasRef} className="reflective-card__canvas" aria-hidden="true" />
        <div className="reflective-card__content">
          {children ?? (
            <>
              <div className="reflective-card__header">
                <span className="reflective-card__badge"><HugeiconsIcon icon={CheckmarkBadge01Icon} size={16} strokeWidth={1.8} />{badge}</span>
                <span className="reflective-card__status"><span className="reflective-card__dot" />{status}</span>
              </div>
              <div style={{ margin: 'auto 0 14px', display: 'flex', justifyContent: 'center' }}>
  <button
    type="button"
    onClick={onPhotoClick}
    title="Add or change member photo"
    style={{
      width: 112, height: 112, borderRadius: 999, overflow: 'hidden', padding: 0,
      border: photo ? '2px solid rgba(245, 208, 138, 0.85)' : '1.5px dashed rgba(245, 208, 138, 0.55)',
      background: photo ? 'transparent' : 'rgba(245, 208, 138, 0.08)',
      boxShadow: '0 12px 28px rgba(0,0,0,0.45)',
      cursor: onPhotoClick ? 'pointer' : 'default',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4,
      color: '#f5d08a', fontSize: 11, fontWeight: 500
    }}
  >
    {photo ? (
      <img src={photo} alt={name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
    ) : (
      <>
        <span style={{ fontSize: 24, lineHeight: 1 }}>+</span>
        <span>Add Photo</span>
      </>
    )}
  </button>
</div>
<div className="reflective-card__identity" style={{ marginTop: 0, textAlign: 'center' }}>
                <h3 className="reflective-card__name font-display">{name}</h3>
                <p className="reflective-card__role">{role}</p>
              </div>
              <div className="reflective-card__footer">
                <div className="reflective-card__id">
                  <span className="reflective-card__label">{idLabel}</span>
                  <span className="reflective-card__value">{idValue}</span>
                </div>
                <span className="reflective-card__tile"><HugeiconsIcon icon={FingerPrintIcon} size={22} strokeWidth={1.6} /></span>
              </div>
            </>
          )}
        </div>
        <span className="reflective-card__rim" />
      </div>
    </div>
  );
};

export default memo(ReflectiveCard);