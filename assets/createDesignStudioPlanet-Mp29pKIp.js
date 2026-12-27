import{s as v,r as Z,n as k,f as X,b as z,e as $}from"./createStarfieldAndNebula-YhXxsbch.js";import{b as J,a as ie,R as j,N as ye,s as I,V as ce,i as te,w as oe,d as U,U as xe,g as Q,f as le,c as me,X as we,B as ze}from"./vendor-three-CToy7pE-.js";const ae=[154,62,40],De=[136,52,34],Se=[184,86,54],ne=[212,134,88],re=[220,182,140],Ce=[234,212,182],be=[242,229,208],Ne=[10,62,118],Re=[20,120,184],_e=[36,174,200],Ae=[184,232,244];function A(e,t,o){const a=z(o);return[e[0]+(t[0]-e[0])*a,e[1]+(t[1]-e[1])*a,e[2]+(t[2]-e[2])*a]}function V(e,t,o,a,c){const n=(X(e,t,o,a,c)-.5)*3.4;return n<-1?-1:n>1?1:n}function Pe(e,t){const o=z(e)*t,a=Math.floor(o),c=o-a;return(a+v(.15,.85,c))/t}function ue(e,t,o,a=!1){const c=V(e*1.55+1.3,t*1.55-.7,o*1.55+2.1,2,41)*.58,n=V(e*1.55-2.4,t*1.55+1.8,o*1.55-.6,2,73)*.58,i=V(e*1.55+.5,t*1.55+2.9,o*1.55-1.9,2,97)*.58,m=e+c,g=t+n,f=o+i,r=(k(e*5.2,t*5.2+1.2,o*5.2-.9,131)-.5)*.22,h=(k(e*5.2-1.6,t*5.2,o*5.2+1.7,157)-.5)*.22,p=V(m*1.65+.7,g*1.65-.4,f*1.65+1.5,3,193),b=V((e+r)*3.4,(t+h)*3.4,o*3.4+.8,3,229),M=Z((e+r*.5)*5.6+.4,(t+h*.5)*5.6-1.1,o*5.6+.7,3,263),d=V(m*1.18+r*.6,g*1.18+h*.6,f*1.18+2.3,3,311),D=V(e*1.75-1.1,t*1.75+.4,o*1.75+2.7,2,349),x=Math.max(0,.145+D*.15),l=x>.01?1-v(x*.32,x,Math.abs(d)):0,s=1-Z((m+r)*2.8,(g+h)*2.8,f*2.8-.6,2,389),T=v(.56,.86,s)*v(.55,-.35,p),u=p*.58+.27+b*.19+(M-.45)*.1-l*.52-T*.24,N=u<0,P=N?z(-u/.44):0,_=N?0:z(u/.86),S=v(-.36,.72,t+p*.16),B=Pe(_*.84+S*.16,4),w=_*.48+B*.52,C=v(.22,.38,w),y=v(.56,.72,w+S*.16),W=a?X(e*26,t*26,o*26,2,421):.5,O=a?k(e*62,t*62,o*62,443):.5,R=a?Z(e*13,t*13-.7,o*13+.9,2,467):.4;let F;if(N)F=-.015*v(0,.85,P);else{const L=v(0,.09,u)*.01,G=C*.012+y*.011,Y=Math.max(0,M-.36)*.008*(1-y*.6);F=L+w*.01+G+Y+(W-.5)*.0012}return{heightNorm:F,netElevation:u,isWater:N,waterDepth:P,landNorm:_,mesaTier:C,highPlateau:y,crag:M,micro:W,fineGrit:O,fissures:R,northBias:S,southBias:v(.18,-.72,t-p*.14)}}function Be(e=1024,t=512){const o=e*t,a=new Float32Array(o),c=new Uint8Array(o),n=new Uint8ClampedArray(o*4),i=new Uint8ClampedArray(o*4),m=new Uint8ClampedArray(o*4),g=new Uint8ClampedArray(o*4);for(let r=0;r<t;r+=1){const h=(r+.5)/t;for(let p=0;p<e;p+=1){const b=(p+.5)/e,M=r*e+p,d=M*4,{nx:D,ny:x,nz:l}=$(b,h),s=ue(D,x,l,!0),T=Math.sin(s.heightNorm*320+s.crag*3.5+s.micro*1.6)*.5+.5,E=k(D*7.2+.6,x*7.2-1.1,l*7.2+.4,521);let u=A(Se,De,s.southBias*.74);u=A(u,ne,v(.28,.78,s.crag)*(1-s.southBias*.38)*.54),u=A(u,re,v(.45,.88,E)*.22);const N=z(s.highPlateau*.86+s.mesaTier*.3)*(.14+s.northBias*.86);u=A(u,re,v(.24,.56,N+s.mesaTier*.14*s.northBias)),u=A(u,Ce,v(.42,.74,N)),u=A(u,be,v(.68,.94,s.highPlateau*s.northBias));const P=s.isWater?.35:1-v(0,.03,s.netElevation);u=A(u,ae,P*.15);const _=v(.76,.96,s.fissures)*.09,S=.94+(s.micro-.5)*.13+(s.fineGrit-.5)*.07-_;n[d]=Math.round(z(u[0]*S/255)*255),n[d+1]=Math.round(z(u[1]*S/255)*255),n[d+2]=Math.round(z(u[2]*S/255)*255),n[d+3]=255;const B=Math.round(z(.9-s.crag*.1+(s.fineGrit-.5)*.08)*255);i[d]=B,i[d+1]=B,i[d+2]=B,i[d+3]=255,a[M]=Math.max(0,s.heightNorm)*22+T*.025+(1-s.fissures)*.065+(s.crag-.5)*.1+(s.micro-.5)*.055+(s.fineGrit-.5)*.032,c[M]=s.isWater?1:0;const w=(s.micro-.5)*.11,C=z(v(0,.72,s.waterDepth+w));let y=A(_e,Re,v(.06,.44,C));y=A(y,Ne,v(.44,.96,C));const W=(1-v(0,.14,s.waterDepth))*v(.48,.82,s.micro);y=A(y,Ae,W*.26),m[d]=Math.round(y[0]),m[d+1]=Math.round(y[1]),m[d+2]=Math.round(y[2]),m[d+3]=255}}const f=3.1;for(let r=0;r<t;r+=1){const h=Math.max(.28,Math.sin((r+.5)/t*Math.PI)),p=Math.max(0,r-1),b=Math.min(t-1,r+1),M=Math.max(0,r-3),d=Math.min(t-1,r+3),D=Math.max(0,r-8),x=Math.min(t-1,r+8);for(let l=0;l<e;l+=1){const s=(l-1+e)%e,T=(l+1)%e,E=(l-3+e)%e,u=(l+3)%e,N=(l-8+e)%e,P=(l+8)%e,_=r*e+l,S=a[_],B=(a[r*e+T]-a[r*e+s])/h*f,w=(a[b*e+l]-a[p*e+l])*f;let C=-B,y=w,W=1;const O=1/Math.sqrt(C*C+y*y+W*W);C*=O,y*=O,W*=O;const R=_*4;g[R]=Math.round((C*.5+.5)*255),g[R+1]=Math.round((y*.5+.5)*255),g[R+2]=Math.round((W*.5+.5)*255),g[R+3]=255;const F=z(Math.hypot(B,w)*.42),L=v(.28,.78,F),G=(a[r*e+E]+a[r*e+u]+a[M*e+l]+a[d*e+l])*.25,Y=(a[r*e+N]+a[r*e+P]+a[D*e+l]+a[x*e+l])*.25,de=z((G-S)*1.15),ve=z((Y-S)*.8),ge=z((S-G)*.9)*.08,q=z(1-de*.11-ve*.16+ge),fe=Math.sin(S*11.5)*.5+.5,K=A(ae,ne,fe*.65+.22),pe=n[R]*(1-L*.28)+K[0]*(L*.28),he=n[R+1]*(1-L*.28)+K[1]*(L*.28),Me=n[R+2]*(1-L*.28)+K[2]*(L*.28);n[R]=Math.min(255,Math.max(0,Math.round(pe*q))),n[R+1]=Math.min(255,Math.max(0,Math.round(he*q))),n[R+2]=Math.min(255,Math.max(0,Math.round(Me*q)))}}return{width:e,height:t,diffRgba:n,roughRgba:i,normRgba:g,waterRgba:m,heightBuf:a,waterMask:c}}function H(e,t,o,a){const c=document.createElement("canvas");c.width=t,c.height=o;const n=c.getContext("2d"),i=new ImageData(new Uint8ClampedArray(e),t,o);n.putImageData(i,0,0);const m=new J(c);return m.colorSpace=a?ie:ye,m.wrapS=j,m.anisotropy=8,m}function We(){const{width:e,height:t,diffRgba:o,roughRgba:a,normRgba:c,waterRgba:n}=Be(1024,512);return{map:H(o,e,t,!0),roughnessMap:H(a,e,t,!1),normalMap:H(c,e,t,!1),waterMap:H(n,e,t,!0)}}function Ve(e=640,t=320){const o=new Uint8ClampedArray(e*t*4);for(let a=0;a<t;a+=1){const c=(a+.5)/t;for(let n=0;n<e;n+=1){const i=(n+.5)/e,m=(a*e+n)*4,{nx:g,ny:f,nz:r}=$(i,c),h=V(g*2.1,f*2.6,r*2.1,2,887)*.42,p=V(g*2+h,f*3.2-.5,r*2-h,3,911),b=X(g*7.5+h*1.4,f*9,r*7.5+1.2,3,977),M=v(.16,.78,p+(b-.5)*.92);o[m]=248,o[m+1]=250,o[m+2]=254,o[m+3]=Math.round(M*155)}}return{width:e,height:t,rgba:o}}function Te(){const{width:e,height:t,rgba:o}=Ve(640,320),a=document.createElement("canvas");a.width=e,a.height=t,a.getContext("2d").putImageData(new ImageData(o,e,t),0,0);const n=new J(a);return n.colorSpace=ie,n.wrapS=j,n}const ee=new ce(-18,14,16).normalize();function se(e,t=!1){e.onBeforeCompile=o=>{o.uniforms.uSunDir={value:ee},o.uniforms.uAerialStrength={value:t?.22:.34},o.vertexShader=o.vertexShader.replace("#include <common>",`#include <common>
        varying vec3 vPlanetWorldNorm;
        varying vec3 vPlanetViewNorm;
        varying vec3 vPlanetViewDir;`).replace("#include <beginnormal_vertex>",`#include <beginnormal_vertex>
        vPlanetWorldNorm = normalize(mat3(modelMatrix) * objectNormal);
        vPlanetViewNorm = normalize(normalMatrix * objectNormal);`).replace("#include <project_vertex>",`#include <project_vertex>
        vPlanetViewDir = normalize(-mvPosition.xyz);`),o.fragmentShader=o.fragmentShader.replace("#include <common>",`#include <common>
        uniform vec3 uSunDir;
        uniform float uAerialStrength;
        varying vec3 vPlanetWorldNorm;
        varying vec3 vPlanetViewNorm;
        varying vec3 vPlanetViewDir;`).replace("#include <dithering_fragment>",`float sunAlign = dot(normalize(vPlanetWorldNorm), normalize(uSunDir));
        float dayFactor = smoothstep(-0.32, 0.65, sunAlign);
        float nightBounce = smoothstep(0.20, -0.70, sunAlign);

        // Subtle cool deep-space environmental illumination on the shadow hemisphere
        gl_FragColor.rgb += vec3(0.032, 0.058, 0.115) * nightBounce;

        // Rayleigh surface aerial haze near the outer limb connecting surface into atmosphere
        float ndotv = clamp(dot(normalize(vPlanetViewNorm), normalize(vPlanetViewDir)), 0.0, 1.0);
        float limbVeil = pow(1.0 - ndotv, 2.55) * (0.22 + 0.78 * dayFactor) * uAerialStrength;
        vec3 skyHue = mix(vec3(0.16, 0.36, 0.64), vec3(0.42, 0.78, 0.96), dayFactor);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, skyHue, clamp(limbVeil, 0.0, 0.55));
        #include <dithering_fragment>`)},e.customProgramCacheKey=()=>`design_aerial_${t?"w":"t"}`}function Le(){return new le({transparent:!0,depthWrite:!1,side:we,blending:me,uniforms:{uColor:{value:new Q("#6BC6F2")},uIntensity:{value:.85},uBaseOpacity:{value:.5},uSunDir:{value:ee}},vertexShader:`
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
    `})}function Ee(){return new le({transparent:!0,depthWrite:!1,side:ze,blending:me,uniforms:{uColor:{value:new Q("#3B8FD8")},uSunDir:{value:ee}},vertexShader:`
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
        float glow = edgeFade * dayScatter * 0.32;
        gl_FragColor = vec4(uColor * glow, glow);
      }
    `})}function Oe(){const t=new Float32Array(65536);for(let i=0;i<256;i+=1){const m=(i+.5)/256;for(let g=0;g<256;g+=1){const f=(g+.5)/256,{nx:r,ny:h,nz:p}=$(f,m);t[i*256+g]=X(r*24,h*24,p*24,2,823)}}const o=document.createElement("canvas");o.width=256,o.height=256;const a=o.getContext("2d"),c=a.createImageData(256,256);for(let i=0;i<256;i+=1){const m=(i-1+256)%256,g=(i+1)%256;for(let f=0;f<256;f+=1){const r=(f-1+256)%256,h=(f+1)%256,p=(t[i*256+h]-t[i*256+r])*2.2,b=(t[g*256+f]-t[m*256+f])*2.2;let M=-p,d=b,D=1;const x=1/Math.sqrt(M*M+d*d+D*D);M*=x,d*=x,D*=x;const l=(i*256+f)*4;c.data[l]=Math.round((M*.5+.5)*255),c.data[l+1]=Math.round((d*.5+.5)*255),c.data[l+2]=Math.round((D*.5+.5)*255),c.data[l+3]=255}}a.putImageData(c,0,0);const n=new J(o);return n.wrapS=j,n.wrapT=j,n}function Ue(e,t,o){const{radius:a}=t,c=new I(a,240,160),n=c.getAttribute("position"),i=new ce;for(let w=0;w<n.count;w+=1){i.fromBufferAttribute(n,w).normalize();const{heightNorm:C}=ue(i.x,i.y,i.z,!1),y=a*(1+C);n.setXYZ(w,i.x*y,i.y*y,i.z*y)}n.needsUpdate=!0,c.computeVertexNormals();const{map:m,roughnessMap:g,normalMap:f,waterMap:r}=We(),h=new te({map:m,roughnessMap:g,normalMap:f,normalScale:new oe(.95,.95),roughness:.9,metalness:.02});se(h,!1);const p=new U(c,h);p.userData.planetId=t.id,p.rotation.z=.14,e.add(p);const b=new I(a*1,112,72),M=Oe(),d=new xe({map:r,normalMap:M,normalScale:new oe(.24,.24),roughness:.15,metalness:.1,clearcoat:.85,clearcoatRoughness:.1,emissive:new Q("#0a3b5c"),emissiveIntensity:.18});se(d,!0);const D=new U(b,d);D.userData.planetId=t.id,p.add(D);const x=new I(a*1.068,64,48),l=Te(),s=new te({map:l,transparent:!0,depthWrite:!1,opacity:.64,roughness:.92}),T=new U(x,s);e.add(T);const E=new I(a*1.056,64,48),u=Le(),N=new U(E,u);e.add(N);const P=new I(a*1.092,48,36),_=Ee(),S=new U(P,_);return e.add(S),o.push(c,h,m,g,f,b,d,r,M,x,s,l,E,u,P,_),{bodyMesh:p,atmoMesh:N,animate:(w,C)=>{T.rotation.y+=t.orbitSpeed*1.3*C,M.offset.x=w*.015%1}}}export{Ue as c};
