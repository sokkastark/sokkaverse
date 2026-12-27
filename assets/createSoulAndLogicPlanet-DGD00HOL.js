import{f as _,r as X,s as m,b as S,e as J,n as to}from"./createStarfieldAndNebula-YhXxsbch.js";import{b as co,a as Mo,N as yo,R as $,s as U,V as lo,i as ao,w as no,d as G,U as ho,g as oo,f as io,c as mo,X as xo,B as wo}from"./vendor-three-CToy7pE-.js";const zo=[5,30,84],So=[12,74,154],Co=[24,194,224],Do=[152,236,248],No=[234,168,52],bo=[208,130,34],_o=[156,84,28],j=[78,70,74],ro=[244,248,254],so=[108,196,236],Lo=[212,238,250],Z=[248,251,255];function P(o,e,t){const a=S(t);return[o[0]+(e[0]-o[0])*a,o[1]+(e[1]-o[1])*a,o[2]+(e[2]-o[2])*a]}function uo(o,e,t,a=!1){const u=(_(o*1.48+.8,e*1.48-1.2,t*1.48+1.9,2,51)-.5)*.64,l=(_(o*1.48-1.7,e*1.48+1.4,t*1.48-.5,2,83)-.5)*.6,n=(_(o*1.48+.4,e*1.48+2.3,t*1.48-1.6,2,113)-.5)*.64,g=o+u,v=e+l,d=t+n,s=(to(o*4.6,e*4.6+.9,t*4.6-1.1,149)-.5)*.16,y=(to(o*4.6-1.3,e*4.6,t*4.6+1.5,173)-.5)*.16,p=(_(g*1.75+.5,v*1.75-.3,d*1.75+1.1,4,211)-.5)*3.1,w=(_((o+s)*3.8,(e+y)*3.8,t*3.8+.6,3,251)-.5)*2.8,h=X((g+s*.6)*3.3-.4,(v+y*.6)*3.3+.8,d*3.3,4,293),c=X(o*7.8+.3,e*7.8-.8,t*7.8+.4,3,337),x=a?X(o*16.5-.5,e*16.5+.9,t*16.5,2,353):.45,C=a?_(o*26,e*26,t*26,2,379):.5,i=(_(o*3.2+.7,e*3.2,t*3.2-.9,3,409)-.5)*.28,r=e+i+(c-.45)*.16,f=m(.62,.76,r),N=m(.67,.83,r+p*.08),V=m(.6,.76,r+w*.1),L=m(-.78,-.94,e+i*.7),F=S(Math.max(V,L*.82)),A=1-m(.54,.68,r),R=(p*.56-.06+w*.3+(c-.45)*.24)*A+(N-.22)*m(.54,.72,r),M=R>0,b=!M,O=b?S(-R/.52):0,k=M?S(R/.78):0,D=Math.pow(m(.24,.86,h),1.32)*m(.02,.26,k),W=S(k*.44+D*.88+(c-.42)*.28),K=M?m(.54,.72,W+f*.65+L*.35):0;let E;if(b){const I=S(F-.32)*.008;E=I>.001?I:-.015*m(0,.85,O)}else{const I=m(0,.07,R)*.006,Y=k*.01+D*.028+N*.012;E=I+Y+(c-.45)*.005+(x-.45)*.002+(C-.5)*.0012}return{heightNorm:E,landField:R,isLand:M,isWater:b,waterDepth:O,landElev:k,ridgeLift:D,peakFactor:W,snowMask:K,iceMask:F,polarFreeze:f,polarLandMask:N,coastalCrag:c,fineRock:x,micro:C}}function Ao(o=1280,e=640){const t=o*e,a=new Float32Array(t),u=new Uint8Array(t),l=new Uint8ClampedArray(t*4),n=new Uint8ClampedArray(t*4),g=new Uint8ClampedArray(t*4),v=new Uint8ClampedArray(t*4);for(let s=0;s<e;s+=1){const y=(s+.5)/e;for(let p=0;p<o;p+=1){const w=(p+.5)/o,h=s*o+p,c=h*4,{nx:x,ny:C,nz:i}=J(w,y),r=uo(x,C,i,!0);let f=P(No,bo,m(.04,.34,r.landElev));if(f=P(f,_o,m(.24,.52,r.peakFactor)),f=P(f,j,m(.38,.64,r.peakFactor+(r.coastalCrag-.45)*.28)),f=P(f,ro,r.snowMask*.94),r.polarFreeze>.05){const M=P(so,ro,m(.14,.72,r.peakFactor*.5+r.polarLandMask*.6));f=P(f,M,m(.05,.48,r.polarFreeze))}const N=.9+(r.micro-.5)*.16+(r.fineRock-.48)*.14;l[c]=Math.round(S(f[0]*N/255)*255),l[c+1]=Math.round(S(f[1]*N/255)*255),l[c+2]=Math.round(S(f[2]*N/255)*255),l[c+3]=255;const V=S(.88-r.snowMask*.34-r.polarFreeze*.26+(r.micro-.5)*.08),L=Math.round(V*255);n[c]=L,n[c+1]=L,n[c+2]=L,n[c+3]=255,a[h]=Math.max(0,r.heightNorm)*48+r.coastalCrag*.28+r.fineRock*.22+(r.micro-.5)*.08,u[h]=r.isLand?1:0;const F=(r.micro-.5)*.06,A=S(m(0,.3,r.waterDepth+F));let z=P(Co,So,m(.04,.38,A));z=P(z,zo,m(.32,.86,A));const R=(1-m(0,.08,r.waterDepth))*m(.45,.8,r.micro);if(z=P(z,Do,R*.36),r.iceMask>.22){const M=P(so,Lo,m(.32,.86,r.iceMask*.72+r.coastalCrag*.35));z=P(z,M,m(.22,.68,r.iceMask))}g[c]=Math.round(z[0]),g[c+1]=Math.round(z[1]),g[c+2]=Math.round(z[2]),g[c+3]=255}}const d=4.6;for(let s=0;s<e;s+=1){const y=Math.max(.28,Math.sin((s+.5)/e*Math.PI)),p=Math.max(0,s-1),w=Math.min(e-1,s+1),h=Math.max(0,s-3),c=Math.min(e-1,s+3),x=Math.max(0,s-8),C=Math.min(e-1,s+8);for(let i=0;i<o;i+=1){const r=(i-1+o)%o,f=(i+1)%o,N=(i-3+o)%o,V=(i+3)%o,L=(i-8+o)%o,F=(i+8)%o,A=s*o+i,z=a[A],R=(a[s*o+f]-a[s*o+r])/y*d,M=(a[w*o+i]-a[p*o+i])*d;let b=-R,O=M,k=1;const H=1/Math.sqrt(b*b+O*O+k*k);b*=H,O*=H,k*=H;const D=A*4;v[D]=Math.round((b*.5+.5)*255),v[D+1]=Math.round((O*.5+.5)*255),v[D+2]=Math.round((k*.5+.5)*255),v[D+3]=255;const W=(a[s*o+N]+a[s*o+V]+a[h*o+i]+a[c*o+i])*.25,K=(a[s*o+L]+a[s*o+F]+a[x*o+i]+a[C*o+i])*.25,E=S((W-z)*1.25),I=S((K-z)*.85),Y=S((z-W)*1.05)*.12,q=S(1-E*.2-I*.24+Y),vo=S(Math.hypot(R,M)*.34),B=m(.28,.72,vo)*.36*u[A],po=l[D]*(1-B)+j[0]*B,go=l[D+1]*(1-B)+j[1]*B,fo=l[D+2]*(1-B)+j[2]*B;l[D]=Math.min(255,Math.max(0,Math.round(po*q))),l[D+1]=Math.min(255,Math.max(0,Math.round(go*q))),l[D+2]=Math.min(255,Math.max(0,Math.round(fo*q)))}}return{width:o,height:e,diffRgba:l,roughRgba:n,normRgba:v,waterRgba:g,heightBuf:a,landMask:u}}function Ro(o=768,e=384){const t=new Uint8ClampedArray(o*e*4);for(let a=0;a<e;a+=1){const u=(a+.5)/e;for(let l=0;l<o;l+=1){const n=(l+.5)/o,g=(a*o+l)*4,{nx:v,ny:d,nz:s}=J(n,u),y=(_(v*2.1+.9,d*2.7,s*2.1-.6,2,701)-.5)*.85,p=(_(v*2.1-.7,d*2.7+1.1,s*2.1,2,739)-.5)*.85,w=(_((v+y)*2.1,d*2.8,(s+p)*2.1,3,787)-.5)*3.1,h=_((v+y)*7.6,d*9.8,(s+p)*7.6,3,829),c=X((v+y)*4.5,d*5.8,(s+p)*4.5,2,859),x=m(.42,.82,Math.abs(d))*.18,C=m(.06,.74,w*.62+x+(h-.5)*1.15+(c-.45)*.35);t[g]=Z[0],t[g+1]=Z[1],t[g+2]=Z[2],t[g+3]=Math.round(C*228)}}return{width:o,height:e,rgba:t}}function T(o,e,t,a){const u=document.createElement("canvas");u.width=e,u.height=t,u.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(o),e,t),0,0);const n=new co(u);return n.colorSpace=a?Mo:yo,n.wrapS=$,n.anisotropy=8,n}function Oo(){const{width:o,height:e,diffRgba:t,roughRgba:a,normRgba:u,waterRgba:l}=Ao(1024,512),n=Ro(640,320);return{map:T(t,o,e,!0),roughnessMap:T(a,o,e,!1),normalMap:T(u,o,e,!1),waterMap:T(l,o,e,!0),cloudMap:T(n.rgba,n.width,n.height,!0)}}const eo=new lo(-18,14,16).normalize();function Po(){const e=new Float32Array(65536);for(let n=0;n<256;n+=1){const g=(n+.5)/256;for(let v=0;v<256;v+=1){const d=(v+.5)/256,{nx:s,ny:y,nz:p}=J(d,g);e[n*256+v]=_(s*26,y*26,p*26,2,643)}}const t=document.createElement("canvas");t.width=256,t.height=256;const a=t.getContext("2d"),u=a.createImageData(256,256);for(let n=0;n<256;n+=1){const g=(n-1+256)%256,v=(n+1)%256;for(let d=0;d<256;d+=1){const s=(d-1+256)%256,y=(d+1)%256,p=(e[n*256+y]-e[n*256+s])*2,w=(e[v*256+d]-e[g*256+d])*2;let h=-p,c=w,x=1;const C=1/Math.sqrt(h*h+c*c+x*x);h*=C,c*=C,x*=C;const i=(n*256+d)*4;u.data[i]=Math.round((h*.5+.5)*255),u.data[i+1]=Math.round((c*.5+.5)*255),u.data[i+2]=Math.round((x*.5+.5)*255),u.data[i+3]=255}}a.putImageData(u,0,0);const l=new co(t);return l.wrapS=$,l.wrapT=$,l}function Q(o,e=!1){o.onBeforeCompile=t=>{t.uniforms.uSunDir={value:eo},t.uniforms.uAerialStrength={value:e?.24:.34},t.vertexShader=t.vertexShader.replace("#include <common>",`#include <common>
        varying vec3 vPlanetWorldNorm;
        varying vec3 vPlanetViewNorm;
        varying vec3 vPlanetViewDir;`).replace("#include <beginnormal_vertex>",`#include <beginnormal_vertex>
        vPlanetWorldNorm = normalize(mat3(modelMatrix) * objectNormal);
        vPlanetViewNorm = normalize(normalMatrix * objectNormal);`).replace("#include <project_vertex>",`#include <project_vertex>
        vPlanetViewDir = normalize(-mvPosition.xyz);`),t.fragmentShader=t.fragmentShader.replace("#include <common>",`#include <common>
        uniform vec3 uSunDir;
        uniform float uAerialStrength;
        varying vec3 vPlanetWorldNorm;
        varying vec3 vPlanetViewNorm;
        varying vec3 vPlanetViewDir;`).replace("#include <dithering_fragment>",`float sunAlign = dot(normalize(vPlanetWorldNorm), normalize(uSunDir));
        float dayFactor = smoothstep(-0.32, 0.65, sunAlign);
        float nightBounce = smoothstep(0.20, -0.70, sunAlign);

        // Cool sapphire environmental bounce on shadow hemisphere
        gl_FragColor.rgb += vec3(0.018, 0.045, 0.095) * nightBounce;

        // Rayleigh atmospheric aerial haze near grazing planet horizon
        float ndotv = clamp(dot(normalize(vPlanetViewNorm), normalize(vPlanetViewDir)), 0.0, 1.0);
        float limbVeil = pow(1.0 - ndotv, 2.55) * (0.20 + 0.80 * dayFactor) * uAerialStrength;
        vec3 skyHue = mix(vec3(0.08, 0.22, 0.52), vec3(0.28, 0.68, 0.96), dayFactor);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, skyHue, clamp(limbVeil, 0.0, 0.52));
        #include <dithering_fragment>`)},o.customProgramCacheKey=()=>`soul_aerial_v1_${e?"w":"l"}`}function Fo(){return new io({transparent:!0,depthWrite:!1,side:xo,blending:mo,uniforms:{uColor:{value:new oo("#58BEFA")},uIntensity:{value:.85},uBaseOpacity:{value:.48},uSunDir:{value:eo}},vertexShader:`
      varying vec3 vNormal;
      varying vec3 vViewDir;
      varying vec3 vWorldNormal;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * mvPos;
      }
    `,fragmentShader:`
      uniform vec3 uColor;
      uniform float uIntensity;
      uniform float uBaseOpacity;
      uniform vec3 uSunDir;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      varying vec3 vWorldNormal;
      void main() {
        float ndotv = max(dot(normalize(vNormal), normalize(vViewDir)), 0.0);
        float limb = pow(clamp(1.0 - ndotv, 0.0, 1.0), 4.6) * smoothstep(0.0, 0.16, ndotv);
        float sunDot = dot(normalize(vWorldNormal), normalize(uSunDir));
        float dayScatter = smoothstep(-0.35, 0.65, sunDot) * 0.88 + 0.12;
        float glow = limb * dayScatter * uBaseOpacity * uIntensity;
        gl_FragColor = vec4(uColor * glow, glow);
      }
    `})}function ko(){return new io({transparent:!0,depthWrite:!1,side:wo,blending:mo,uniforms:{uColor:{value:new oo("#2478CC")},uSunDir:{value:eo}},vertexShader:`
      varying vec3 vNormal;
      varying vec3 vViewDir;
      varying vec3 vWorldNormal;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        vWorldNormal = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * mvPos;
      }
    `,fragmentShader:`
      uniform vec3 uColor;
      uniform vec3 uSunDir;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      varying vec3 vWorldNormal;
      void main() {
        float depth = clamp(-dot(normalize(vNormal), normalize(vViewDir)) * 2.75, 0.0, 1.0);
        float edgeFade = pow(depth, 3.2);
        float sunDot = dot(normalize(vWorldNormal), normalize(uSunDir));
        float dayScatter = smoothstep(-0.38, 0.62, sunDot) * 0.88 + 0.12;
        float glow = edgeFade * dayScatter * 0.30;
        gl_FragColor = vec4(uColor * glow, glow);
      }
    `})}function Bo(o,e,t){const{radius:a}=e,u=new U(a,240,160),l=u.getAttribute("position"),n=new lo;for(let M=0;M<l.count;M+=1){n.fromBufferAttribute(l,M).normalize();const{heightNorm:b}=uo(n.x,n.y,n.z,!1),O=a*(1+b);l.setXYZ(M,n.x*O,n.y*O,n.z*O)}l.needsUpdate=!0,u.computeVertexNormals();const{map:g,roughnessMap:v,normalMap:d,waterMap:s,cloudMap:y}=Oo(),p=new ao({map:g,roughnessMap:v,normalMap:d,normalScale:new no(1.05,1.05),roughness:.9,metalness:.02});Q(p,!1);const w=new G(u,p);w.userData.planetId=e.id,w.rotation.z=.08,o.add(w);const h=new U(a*1,112,72),c=Po(),x=new ho({map:s,normalMap:c,normalScale:new no(.24,.24),roughness:.14,metalness:.12,clearcoat:.9,clearcoatRoughness:.08,emissive:new oo("#072a5c"),emissiveIntensity:.18});Q(x,!0);const C=new G(h,x);C.userData.planetId=e.id,w.add(C);const i=new U(a*1.056,72,54),r=new ao({map:y,transparent:!0,depthWrite:!1,opacity:.78,roughness:.9});Q(r,!1);const f=new G(i,r);o.add(f);const N=new U(a*1.064,64,48),V=Fo(),L=new G(N,V);o.add(L);const F=new U(a*1.096,48,36),A=ko(),z=new G(F,A);return o.add(z),t.push(u,p,g,v,d,h,x,s,c,i,r,y,N,V,F,A),{bodyMesh:w,atmoMesh:L,animate:(M,b)=>{f.rotation.y+=e.orbitSpeed*1.32*b,y.offset.x=M*.004%1,c.offset.x=M*.012%1}}}export{Bo as c};
