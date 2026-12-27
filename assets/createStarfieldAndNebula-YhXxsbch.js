import{S as X,P as K,W as Q,A as ee,a as O,Y as te,Z as ae,_ as oe,$ as ne,a0 as ie,w as se,a1 as re,a2 as ce,g as Z,d as G,e as _,M as q,h as j,H as le,D as I,a3 as me,G as de,c as U,s as fe,f as Y,B as ue,l as $,m as L,o as pe,b as he,a4 as we,a5 as ve,V as N}from"./vendor-three-CToy7pE-.js";function C(e,s,c,o){let t=Math.imul(e|0,374761393)+Math.imul(s|0,668265263)+Math.imul(c|0,1274126177)+Math.imul(o|0,1442695041)|0;return t=Math.imul(t^t>>>15,2246822507),t=Math.imul(t^t>>>13,3266489909),t=(t^t>>>16)>>>0,t/4294967295}function V(e){return e*e*e*(e*(e*6-15)+10)}function D(e,s,c){return e+(s-e)*c}function W(e,s,c){const o=Math.max(0,Math.min(1,(c-e)/(s-e)));return o*o*(3-2*o)}function H(e){return e<0?0:e>1?1:e}function J(e,s,c,o=17){const t=Math.floor(e),a=Math.floor(s),n=Math.floor(c),r=V(e-t),m=V(s-a),l=V(c-n),w=C(t,a,n,o),d=C(t+1,a,n,o),M=C(t,a+1,n,o),p=C(t+1,a+1,n,o),g=C(t,a,n+1,o),f=C(t+1,a,n+1,o),S=C(t,a+1,n+1,o),b=C(t+1,a+1,n+1,o),P=D(w,d,r),i=D(M,p,r),y=D(g,f,r),v=D(S,b,r),u=D(P,i,m),h=D(y,v,m);return D(u,h,l)}function B(e,s,c,o=4,t=17){let a=0,n=.5,r=1,m=0;for(let l=0;l<o;l+=1)a+=n*J(e*r,s*r,c*r,t+l*31),m+=n,r*=2.04,n*=.5;return a/m}function Me(e,s,c,o=4,t=53){let a=0,n=.5,r=1,m=0;for(let l=0;l<o;l+=1){const w=J(e*r,s*r,c*r,t+l*37),d=1-Math.abs(w*2-1);a+=n*d*d,m+=n,r*=2.1,n*=.5}return a/m}function Se(e,s){const c=e*Math.PI*2,o=s*Math.PI,t=Math.sin(o);return{nx:-t*Math.cos(c),ny:Math.cos(o),nz:t*Math.sin(c)}}const ze=()=>new Promise(e=>{window.requestAnimationFrame(e)});function ke(){try{const e=document.createElement("canvas");return!!(window.WebGLRenderingContext&&(e.getContext("webgl2")||e.getContext("webgl")||e.getContext("experimental-webgl")))}catch{return!1}}function Pe(e){const s=e.clientWidth||window.innerWidth,c=e.clientHeight||window.innerHeight,o=new X,t=new K(48,s/c,.1,220);t.position.set(0,-.05,13.3),t.lookAt(0,-1,-14);const a=new Q({antialias:!0,powerPreference:"high-performance",alpha:!1});a.setPixelRatio(Math.min(window.devicePixelRatio||1,1.75)),a.setSize(s,c),a.toneMapping=ee,a.toneMappingExposure=1.08,a.outputColorSpace=O,e.appendChild(a.domElement);const n=new te(s,c,{type:ae,samples:0}),r=new oe(a,n),m=new ne(o,t),l=new ie(new se(s,c),.11,.22,1.12),w=new re;r.addPass(m),r.addPass(l),r.addPass(w);const d=new ce(a),M=new X;M.background=new Z("#040814");const p=new G(new _(18,18),new q({color:"#dbeafe",side:j}));p.position.set(-10,12,12),p.lookAt(0,0,0);const g=new G(new _(16,12),new q({color:"#38bdf8",side:j}));g.position.set(12,3,-10),g.lookAt(0,0,0),M.add(p,g);const f=d.fromScene(M,.04);o.environment=f.texture,o.environmentIntensity=0,p.geometry.dispose(),p.material.dispose(),g.geometry.dispose(),g.material.dispose(),d.dispose();const S=new le("#82b4f0","#050a18",0),b=new I("#fff7ed",0);b.position.set(-18,14,16);const P=new I("#60bdf8",0);P.position.set(16,-6,-24);const i=new I("#cbd5e1",0);return i.position.set(4,9,14),o.add(S,b,P,i),{scene:o,camera:t,renderer:a,composer:r,resize:(h,x)=>{if(h<=0||x<=0)return;const z=Math.min(window.devicePixelRatio||1,1.75);t.aspect=h/x,t.updateProjectionMatrix(),a.setPixelRatio(z),a.setSize(h,x),r.setPixelRatio(z),r.setSize(h,x)},applyLightReveal:(h,x)=>{o.environmentIntensity=.78*h,S.intensity=.52*h,b.intensity=2.55*h,P.intensity=1.15*h,i.intensity=1.05*x},dispose:()=>{f.dispose(),l.dispose(),m.dispose(),w.dispose(),n.dispose(),r.dispose(),a.dispose(),a.domElement.remove()}}}function ge(e,s,c){const t=document.createElement("canvas");t.width=512,t.height=512;const a=t.getContext("2d"),n=a.createImageData(512,512);for(let m=0;m<512;m+=1){const l=(m+.5)/512*2-1;for(let w=0;w<512;w+=1){const d=(w+.5)/512*2-1,M=Math.hypot(d,l*1.15),p=1-W(.24,.96,M),g=(B(d*1.8+1.4,l*1.8,e*.1,3,e)-.5)*.95,f=(B(d*1.8,l*1.8-1.5,e*.1,3,e+19)-.5)*.95,S=B((d+g)*2.1,(l+f)*2.1,e*.05,4,e+37),b=1-Math.abs(B((d-f)*3.2,(l+g)*3.2,.3,3,e+53)*2-1),P=B((d+f)*3.6,(l-g)*3.6,.6,3,e+71),i=W(.34,.78,S*.72+b*.28),y=H(i*(1-W(.44,.76,P)*.72)*p),v=W(.3,.74,S*.65+b*.35),u=(m*512+w)*4;n.data[u]=Math.round(s[0]*(1-v)+c[0]*v),n.data[u+1]=Math.round(s[1]*(1-v)+c[1]*v),n.data[u+2]=Math.round(s[2]*(1-v)+c[2]*v),n.data[u+3]=Math.round(y*255)}}a.putImageData(n,0,0);const r=new he(t);return r.colorSpace=O,r}function E({count:e,minRadius:s,maxRadius:c,minSize:o,maxSize:t,minBright:a,maxBright:n,flankBias:r=0,twinkleAmp:m=.1,paletteHex:l=["#f8fafc","#eef4ff","#dbeafe","#bfdbfe","#cbd5e1"]}){const w=new Float32Array(e*3),d=new Float32Array(e*3),M=new Float32Array(e),p=new Float32Array(e),g=l.map(i=>new Z(i));let f=0,S=0;for(;f<e&&S<e*10;){S+=1;const i=Math.random(),y=Math.random(),v=2*Math.PI*i,u=Math.acos(2*y-1),h=Math.sin(u)*Math.cos(v),x=Math.sin(u)*Math.sin(v),z=Math.cos(u);if(r>0){const k=Math.min(Math.hypot(h+.56,x*.85-.12),Math.hypot(h-.58,x*.85-.05)),F=1-W(.15,.92,k)*r;if(Math.random()>F)continue}const A=s+Math.random()*(c-s);w[f*3]=A*h,w[f*3+1]=A*x*.78,w[f*3+2]=A*z-14;const R=g[Math.floor(Math.random()*g.length)],T=a+Math.pow(Math.random(),2.2)*(n-a);d[f*3]=R.r*T,d[f*3+1]=R.g*T,d[f*3+2]=R.b*T,M[f]=o+Math.pow(Math.random(),2.4)*(t-o),p[f]=Math.random()*Math.PI*2,f+=1}const b=new $;b.setAttribute("position",new L(w.subarray(0,f*3),3)),b.setAttribute("aColor",new L(d.subarray(0,f*3),3)),b.setAttribute("aSize",new L(M.subarray(0,f),1)),b.setAttribute("aPhase",new L(p.subarray(0,f),1));const P=new Y({transparent:!0,depthWrite:!1,blending:U,uniforms:{uTime:{value:0},uTwinkleAmp:{value:m},uStarsReveal:{value:0}},vertexShader:`
      attribute vec3 aColor;
      attribute float aSize;
      attribute float aPhase;
      varying vec3 vColor;
      varying float vTwinkle;
      uniform float uTime;
      uniform float uTwinkleAmp;
      void main() {
        vColor = aColor;
        vTwinkle = (1.0 - uTwinkleAmp) + uTwinkleAmp * (0.5 + 0.5 * sin(uTime * 1.1 + aPhase));
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = clamp(aSize * (126.0 / max(-mvPosition.z, 14.0)), 0.7, 3.6);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,fragmentShader:`
      varying vec3 vColor;
      varying float vTwinkle;
      uniform float uStarsReveal;
      void main() {
        vec2 cxy = 2.0 * gl_PointCoord - 1.0;
        float r2 = dot(cxy, cxy);
        if (r2 > 1.0) discard;
        float core = exp(-r2 * 5.4);
        gl_FragColor = vec4(vColor, core * vTwinkle * uStarsReveal);
      }
    `});return new pe(b,P)}function be(){const e=new fe(148,48,36),s=new Y({side:ue,depthWrite:!1,uniforms:{uNebulaReveal:{value:0}},vertexShader:`
      varying vec3 vDir;
      uniform float uNebulaReveal;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      varying vec3 vDir;
      uniform float uNebulaReveal;

      float hash31(vec3 p) {
        p = fract(p * 0.1031);
        p += dot(p, p.yzx + 33.33);
        return fract((p.x + p.y) * p.z);
      }

      float noise3(vec3 x) {
        vec3 i = floor(x);
        vec3 f = fract(x);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(mix(hash31(i), hash31(i + vec3(1, 0, 0)), f.x),
              mix(hash31(i + vec3(0, 1, 0)), hash31(i + vec3(1, 1, 0)), f.x), f.y),
          mix(mix(hash31(i + vec3(0, 0, 1)), hash31(i + vec3(1, 0, 1)), f.x),
              mix(hash31(i + vec3(0, 1, 1)), hash31(i + vec3(1, 1, 1)), f.x), f.y),
          f.z
        );
      }

      float fbm(vec3 p) {
        float s = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          s += a * noise3(p);
          p *= 2.04;
          a *= 0.5;
        }
        return s;
      }

      void main() {
        vec3 d = normalize(vDir);
        vec3 voidColor = vec3(0.0005, 0.0013, 0.0040);

        // Domain-warped organic interstellar clouds & filamentary dust
        vec3 w1 = vec3(fbm(d * 1.9 + 1.1), fbm(d * 1.9 - 0.8), fbm(d * 1.9 + 2.5)) - 0.5;
        vec3 w2 = vec3(fbm(d * 3.4 + w1 * 1.2 + 0.4), fbm(d * 3.4 - w1 * 1.1), fbm(d * 3.4 + 1.7)) - 0.5;

        float macroCloud = fbm(d * 2.1 + w1 * 1.15 + w2 * 0.45);
        float fineWisp = fbm(d * 4.8 - w1 * 0.7 + w2 * 0.55);
        float ridge = 1.0 - abs(fbm(d * 3.2 + w2 * 0.85) * 2.0 - 1.0);
        float darkRift = smoothstep(0.40, 0.70, fbm(d * 3.6 + w1 * 0.55));

        // Flanking spatial composition: keep forward central viewing zone dark & clear
        float leftFlank = exp(-pow(d.x + 0.58, 2.0) * 4.5) * exp(-pow(d.y * 0.82 + d.x * 0.14, 2.0) * 2.5);
        float rightFlank = exp(-pow(d.x - 0.62, 2.0) * 4.0) * exp(-pow(d.y * 0.86 - (d.x - 0.56) * 0.78, 2.0) * 3.0);
        float centerClear = smoothstep(0.24, 0.66, length(vec2(d.x * 1.0, d.y * 1.2)));
        float periphMask = clamp(max(leftFlank, rightFlank) * 0.94 + centerClear * 0.08, 0.0, 1.0);

        float nebField = smoothstep(0.35, 0.76, macroCloud * 0.52 + fineWisp * 0.24 + ridge * 0.28);
        float nebDensity = clamp(nebField * periphMask * (1.0 - darkRift * 0.78), 0.0, 1.0);

        // Restrained linear-space astronomical palette (midnight blue, muted violet, deep teal, faint cyan)
        vec3 midnightBlue = vec3(0.0046, 0.0155, 0.054);
        vec3 mutedViolet = vec3(0.024, 0.0082, 0.056);
        vec3 deepTeal = vec3(0.0036, 0.024, 0.036);
        vec3 faintCyan = vec3(0.009, 0.048, 0.064);

        float violetZone = smoothstep(0.24, 0.74, (-d.x * 0.42 + d.y * 0.48 + 0.32) * 0.52 + macroCloud * 0.58);
        float tealZone = smoothstep(0.30, 0.76, (d.x * 0.40 - d.y * 0.28 + 0.32) * 0.52 + fineWisp * 0.54);
        float cyanCore = smoothstep(0.54, 0.84, ridge * 0.65 + fineWisp * 0.35) * smoothstep(0.32, 0.75, nebField);

        vec3 col = mix(midnightBlue, mutedViolet, violetZone * 0.82);
        col = mix(col, deepTeal, tealZone * 0.68);
        col = mix(col, faintCyan, cyanCore * 0.48);

        vec3 finalCol = mix(voidColor, col, clamp(nebDensity * 0.86, 0.0, 0.86)) * uNebulaReveal;
        gl_FragColor = vec4(finalCol, 1.0);
      }
    `}),c=new G(e,s);return c.name="DeepSpaceNebulaDome",c}function ye(e=200){const s=new Float32Array(e*6),c=new Float32Array(e);for(let n=0;n<e;n+=1){const r=Math.random()*Math.PI*2,m=3.5+Math.random()*18,l=Math.cos(r)*m,w=Math.sin(r)*m*.7,d=-45+Math.random()*65;s[n*6]=l,s[n*6+1]=w,s[n*6+2]=d,s[n*6+3]=l,s[n*6+4]=w,s[n*6+5]=d-1.8,c[n]=18+Math.random()*24}const o=new $;o.setAttribute("position",new L(s,3));const t=new we({color:"#7dd3fc",transparent:!0,opacity:0,blending:U,depthWrite:!1}),a=new ve(o,t);return a.userData.velocities=c,a.userData.count=e,a}function Ce(e){const s=new Z("#000000"),c=new Z("#03060e");e.background=s.clone(),e.fog=new me("#000000",.004);const o=new de;o.name="GalaxyEnvironment";const t=be();o.add(t);const a=E({count:720,minRadius:84,maxRadius:132,minSize:.78,maxSize:1.32,minBright:.22,maxBright:.54,flankBias:.58,twinkleAmp:.08}),n=E({count:340,minRadius:54,maxRadius:86,minSize:.95,maxSize:1.52,minBright:.34,maxBright:.7,flankBias:.32,twinkleAmp:.1}),r=E({count:85,minRadius:34,maxRadius:68,minSize:1.25,maxSize:1.92,minBright:.58,maxBright:.96,flankBias:.22,twinkleAmp:.14,paletteHex:["#f8fafc","#e0f2fe","#bfdbfe","#93c5fd"]}),m=E({count:26,minRadius:42,maxRadius:78,minSize:1.7,maxSize:2.25,minBright:.85,maxBright:1.08,flankBias:.25,twinkleAmp:.16,paletteHex:["#f8fafc","#dbeafe","#bae6fd"]}),l=E({count:64,minRadius:12,maxRadius:27,minSize:.8,maxSize:1.25,minBright:.15,maxBright:.32,flankBias:0,twinkleAmp:.1});o.add(a,n,r,m,l);const d=[{pos:[-34,13,-64],scale:[64,42,1],rotZ:-.25,opacity:.14,seed:103,a:[38,22,68],b:[14,46,68]},{pos:[-26,-12,-56],scale:[56,36,1],rotZ:.32,opacity:.13,seed:157,a:[14,48,66],b:[28,30,74]},{pos:[36,12,-70],scale:[68,42,1],rotZ:.42,opacity:.15,seed:241,a:[16,48,72],b:[36,22,68]},{pos:[28,-14,-60],scale:[60,38,1],rotZ:-.22,opacity:.12,seed:307,a:[34,20,66],b:[16,36,76]}].map(i=>{const y=ge(i.seed,i.a,i.b),v=new q({map:y,transparent:!0,opacity:0,depthWrite:!1,blending:U}),u=new G(new _(1,1),v);return u.position.set(...i.pos),u.scale.set(...i.scale),u.rotation.z=i.rotZ,u.userData.baseX=i.pos[0],u.userData.baseOpacity=i.opacity,o.add(u),u}),M=(i=1,y=1)=>{const v=H(i),u=H(y);e.background.copy(s).lerp(c,v),e.fog.color.copy(e.background),t.material.uniforms.uNebulaReveal.value=v,d.forEach(h=>{h.material.opacity=h.userData.baseOpacity*v}),[a,n,r,m,l].forEach(h=>{h.material.uniforms.uStarsReveal.value=u})},p=ye(),g=new N(0,0,-1),f=new N(0,0,-1),S=new N(0,1,0);return o.add(p),e.add(o),{root:o,setReveal:M,update:(i,y,v=0,u=null,h=null)=>{a.material.uniforms.uTime.value=i*.8,n.material.uniforms.uTime.value=i,r.material.uniforms.uTime.value=i*1.15,m.material.uniforms.uTime.value=i*.95,l.material.uniforms.uTime.value=i*1.3,t.rotation.y=i*.001,a.rotation.y=i*.002,n.rotation.y=i*.0038,r.rotation.y=i*.0062,m.rotation.y=i*.005,l.rotation.y=i*.013,d.forEach((z,A)=>{const R=A*1.4;z.position.x=z.userData.baseX+Math.sin(i*.032+R)*1.1});const x=Math.max(0,Math.min(1,v));if(p.material.opacity=x*.68,x>.01){if(h&&p.position.copy(h),u&&u.lengthSq()>1e-6){g.copy(u).normalize();const k=f.dot(g);k>.99999?p.quaternion.identity():k<-.99999?p.quaternion.setFromAxisAngle(S,Math.PI):p.quaternion.setFromUnitVectors(f,g)}const z=p.geometry.getAttribute("position"),A=p.userData.velocities,R=p.userData.count,T=1.6+x*8.5;for(let k=0;k<R;k+=1){let F=z.getZ(k*2)+A[k]*(.4+x*2.4)*y;F>20&&(F=-50-Math.random()*15),z.setZ(k*2,F),z.setZ(k*2+1,F-T)}z.needsUpdate=!0}},dispose:()=>{[a,n,r,m,l,p,t].forEach(i=>{i.geometry.dispose(),i.material.dispose()}),d.forEach(i=>{var y;i.geometry.dispose(),(y=i.material.map)==null||y.dispose(),i.material.dispose()}),e.remove(o)}}}export{Pe as a,H as b,Ce as c,Se as e,B as f,ke as i,J as n,Me as r,W as s,ze as w};
