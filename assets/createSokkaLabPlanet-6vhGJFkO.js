import{f as z,r as J,b,s as l,e as ta,n as na}from"./createStarfieldAndNebula-YhXxsbch.js";import{b as ia,a as pa,N as Ma,R as ea,s as G,V as ca,U as ra,g as X,w as sa,d as H,i as ya,f as la,c as ma,X as ha,B as xa}from"./vendor-three-CToy7pE-.js";const Ca=[22,10,44],j=[66,26,114],ba=[116,52,178],wa=[194,128,244],za=[238,206,255],Da=[14,72,46],Sa=[28,134,76],Na=[62,186,128],_a=[10,42,104],Ra=[20,96,178],Y=[32,204,224],La=[124,240,248],Q=[236,232,252];function V(a,e,t){const o=b(t);return[a[0]+(e[0]-a[0])*o,a[1]+(e[1]-a[1])*o,a[2]+(e[2]-a[2])*o]}function ua(a,e,t,o=!1){const d=(z(a*1.44+.7,e*1.44-1,t*1.44+1.6,2,71)-.5)*.62,m=(z(a*1.44-1.5,e*1.44+1.2,t*1.44-.6,2,103)-.5)*.58,n=(z(a*1.44+.4,e*1.44+2,t*1.44-1.4,2,139)-.5)*.62,u=a+d,v=e+m,i=t+n,f=(na(a*4.2,e*4.2+.7,t*4.2-1.1,179)-.5)*.14,r=(na(a*4.2-1.2,e*4.2,t*4.2+1.5,223)-.5)*.14,h=u*.86-v*.42+f*.55,x=(z(u*1.85+.6,v*1.85-.4,i*1.85+1.1,3,257)-.5)*.88,M=Math.abs(h+x*.42),C=(z(u*1.65-1.3,v*1.65+.8,i*1.65-.7,3,293)-.5)*2.8,c=(1-l(.14,.48,M))*l(-.35,.85,t+.55),N=l(.28,.72,C)*(1-l(.2,.9,t)),p=b(Math.max(c,N*.92)),g=(z(u*1.58+.3,v*1.58-.5,i*1.58+1.3,4,331)-.5)*2.9,s=J((u+f*.6)*3.1+.4,(v+r*.6)*3.1-.7,i*3.1+.8,4,367),D=J((u-r*.5)*6.4-.5,(v+f*.5)*6.4+.5,i*6.4,3,409),A=o?J(a*14.5+.3,e*14.5-.6,t*14.5,2,449):.45,R=o?z(a*26,e*26,t*26,2,491):.5,B=(z((u+f)*3.1-.8,(v+r)*3.1+1.1,i*3.1,3,523)-.5)*2.9,L=l(.46,.78,B)*l(.42,.82,p),P=(z(a*2.9+1.1,e*2.9-.9,t*2.9,2,563)-.5)*.36,O=Math.abs(h+x*.42+P*.25),k=Math.abs(z((u+f)*3.4+P,(v+r)*3.4-.6,i*3.4,3,601)-.5),S=(1-l(.008,.028,O))*l(.32,.74,c),y=(1-l(.005,.018,k))*l(.36,.78,p)*(1-l(.15,.45,L)),w=b(Math.max(S,y*.78)),E=Math.max(L*.94,w*.98),W=E>.54,_=W?b((E-.54)/.46):0,I=Math.pow(l(.3,.9,s*.82+D*.22),1.34),q=(1-p*.76)*(.012+b(g*.4+.45)*.008),K=p*(.004+s*.008)*(1-l(.35,.65,E));let F;W?F=-.011*l(0,.85,_):F=.002+K+q+I*(.028*(1-p*.65))+(s-.45)*.003;const Z=l(.42,.84,I*.86+(A-.42)*.24)*(1-p*.65);return{heightNorm:F,heightUnit:b((F+.012)/.056),basinMask:p,crystalMass:I,crestFactor:Z,lakeBasin:L,cyanChannel:w,isWater:W,waterDepth:_,microCrags:A,microGrain:R}}function Aa(a=1280,e=640){const t=a*e,o=new Float32Array(t),d=new Uint8Array(t),m=new Uint8ClampedArray(t*4),n=new Uint8ClampedArray(t*4),u=new Uint8ClampedArray(t*4),v=new Uint8ClampedArray(t*4),i=new Uint8ClampedArray(t*4);for(let r=0;r<e;r+=1){const h=(r+.5)/e;for(let x=0;x<a;x+=1){const M=(x+.5)/a,C=r*a+x,c=C*4,{nx:N,ny:p,nz:g}=ta(M,h),s=ua(N,p,g,!0);let D=V(Ca,j,l(.05,.45,s.heightUnit));D=V(D,ba,l(.28,.68,s.crystalMass+s.heightUnit*.35)),D=V(D,wa,l(.32,.78,s.crestFactor)),D=V(D,za,l(.74,.96,s.crestFactor)*.72);let A=V(Da,Sa,l(.18,.75,s.basinMask*.8+(s.microGrain-.5)*.3));A=V(A,Na,l(.35,.9,s.cyanChannel*.85+s.lakeBasin*.35));let R=V(D,A,l(.26,.68,s.basinMask));const B=l(.25,.75,s.cyanChannel);R=V(R,Y,B*.55);const L=.92+(s.microGrain-.5)*.14+(s.microCrags-.48)*.12;m[c]=Math.round(b(R[0]*L/255)*255),m[c+1]=Math.round(b(R[1]*L/255)*255),m[c+2]=Math.round(b(R[2]*L/255)*255),m[c+3]=255;const P=.86-s.crestFactor*.34,O=b(P*(1-s.basinMask*.5)+.76*(s.basinMask*.5)+(s.microGrain-.5)*.08),k=Math.round(O*255);n[c]=k,n[c+1]=k,n[c+2]=k,n[c+3]=255,o[C]=Math.max(0,s.heightNorm)*44+s.microCrags*.2+(s.microGrain-.5)*.06,d[C]=s.basinMask<.45&&!s.isWater?1:0;const S=b(l(.04,.72,s.waterDepth));let y=V(Ra,_a,S);y=V(y,Y,l(.28,.75,s.cyanChannel)),y=V(y,La,l(.66,.96,s.cyanChannel)),v[c]=Math.round(y[0]),v[c+1]=Math.round(y[1]),v[c+2]=Math.round(y[2]),v[c+3]=255;const w=l(.42,.96,s.cyanChannel)*(1-l(.35,.85,s.lakeBasin)*.75);i[c]=Math.round(w*Y[0]*.45),i[c+1]=Math.round(w*Y[1]*.65),i[c+2]=Math.round(w*Y[2]*.72),i[c+3]=255}}const f=3.5;for(let r=0;r<e;r+=1){const h=Math.max(.28,Math.sin((r+.5)/e*Math.PI)),x=Math.max(0,r-1),M=Math.min(e-1,r+1),C=Math.max(0,r-3),c=Math.min(e-1,r+3),N=Math.max(0,r-8),p=Math.min(e-1,r+8);for(let g=0;g<a;g+=1){const s=(g-1+a)%a,D=(g+1)%a,A=(g-3+a)%a,R=(g+3)%a,B=(g-8+a)%a,L=(g+8)%a,P=r*a+g,O=o[P],k=(o[r*a+D]-o[r*a+s])/h*f,S=(o[M*a+g]-o[x*a+g])*f;let y=-k,w=S,E=1;const W=1/Math.sqrt(y*y+w*w+E*E);y*=W,w*=W,E*=W;const _=P*4;u[_]=Math.round((y*.5+.5)*255),u[_+1]=Math.round((w*.5+.5)*255),u[_+2]=Math.round((E*.5+.5)*255),u[_+3]=255;const I=(o[r*a+A]+o[r*a+R]+o[C*a+g]+o[c*a+g])*.25,q=(o[r*a+B]+o[r*a+L]+o[N*a+g]+o[p*a+g])*.25,K=b((I-O)*1.25),F=b((q-O)*.85),Z=b((O-I)*1.05)*.14,$=b(1-K*.22-F*.26+Z),va=b(Math.hypot(k,S)*.34),U=l(.3,.75,va)*.34*d[P],da=m[_]*(1-U)+j[0]*U,ga=m[_+1]*(1-U)+j[1]*U,fa=m[_+2]*(1-U)+j[2]*U;m[_]=Math.min(255,Math.max(0,Math.round(da*$))),m[_+1]=Math.min(255,Math.max(0,Math.round(ga*$))),m[_+2]=Math.min(255,Math.max(0,Math.round(fa*$)))}}return{width:a,height:e,diffRgba:m,roughRgba:n,normRgba:u,waterRgba:v,emissiveRgba:i,heightBuf:o}}function Pa(a=768,e=384){const t=new Uint8ClampedArray(a*e*4);for(let o=0;o<e;o+=1){const d=(o+.5)/e;for(let m=0;m<a;m+=1){const n=(m+.5)/a,u=(o*a+m)*4,{nx:v,ny:i,nz:f}=ta(n,d),r=(z(v*2.2+.8,i*2.7,f*2.2-.5,2,733)-.5)*.76,h=(z(v*2.2-.6,i*2.7+1,f*2.2,2,769)-.5)*.76,x=(z((v+r)*2.1,i*2.9,(f+h)*2.1,3,811)-.5)*3,M=z((v+r)*8,i*9.8,(f+h)*8,3,863),C=l(.32,.82,Math.abs(i))*.14,c=l(.18,.82,x*.6+C+(M-.5)*1.15);t[u]=Q[0],t[u+1]=Q[1],t[u+2]=Q[2],t[u+3]=Math.round(c*185)}}return{width:a,height:e,rgba:t}}function T(a,e,t,o){const d=document.createElement("canvas");d.width=e,d.height=t,d.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(a),e,t),0,0);const n=new ia(d);return n.colorSpace=o?pa:Ma,n.wrapS=ea,n.anisotropy=8,n}function Va(){const{width:a,height:e,diffRgba:t,roughRgba:o,normRgba:d,waterRgba:m,emissiveRgba:n}=Aa(1024,512),u=Pa(640,320);return{map:T(t,a,e,!0),roughnessMap:T(o,a,e,!1),normalMap:T(d,a,e,!1),waterMap:T(m,a,e,!0),emissiveMap:T(n,a,e,!0),cloudMap:T(u.rgba,u.width,u.height,!0)}}const oa=new ca(-18,14,16).normalize();function Oa(){const e=new Float32Array(65536);for(let n=0;n<256;n+=1){const u=(n+.5)/256;for(let v=0;v<256;v+=1){const i=(v+.5)/256,{nx:f,ny:r,nz:h}=ta(i,u);e[n*256+v]=z(f*24,r*24,h*24,2,709)}}const t=document.createElement("canvas");t.width=256,t.height=256;const o=t.getContext("2d"),d=o.createImageData(256,256);for(let n=0;n<256;n+=1){const u=(n-1+256)%256,v=(n+1)%256;for(let i=0;i<256;i+=1){const f=(i-1+256)%256,r=(i+1)%256,h=(e[n*256+r]-e[n*256+f])*2,x=(e[v*256+i]-e[u*256+i])*2;let M=-h,C=x,c=1;const N=1/Math.sqrt(M*M+C*C+c*c);M*=N,C*=N,c*=N;const p=(n*256+i)*4;d.data[p]=Math.round((M*.5+.5)*255),d.data[p+1]=Math.round((C*.5+.5)*255),d.data[p+2]=Math.round((c*.5+.5)*255),d.data[p+3]=255}}o.putImageData(d,0,0);const m=new ia(t);return m.wrapS=ea,m.wrapT=ea,m}function aa(a,e=!1){a.onBeforeCompile=t=>{t.uniforms.uSunDir={value:oa},t.uniforms.uAerialStrength={value:e?.22:.34},t.vertexShader=t.vertexShader.replace("#include <common>",`#include <common>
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

        // Deep violet-indigo environmental starlight fill on shadow hemisphere
        gl_FragColor.rgb += vec3(0.022, 0.015, 0.055) * nightBounce;

        // Subtle lavender-cyan Rayleigh grazing haze connecting crystalline peaks to rim
        float ndotv = clamp(dot(normalize(vPlanetViewNorm), normalize(vPlanetViewDir)), 0.0, 1.0);
        float limbVeil = pow(1.0 - ndotv, 2.55) * (0.20 + 0.80 * dayFactor) * uAerialStrength;
        vec3 skyHue = mix(vec3(0.18, 0.12, 0.36), vec3(0.56, 0.52, 0.92), dayFactor);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, skyHue, clamp(limbVeil, 0.0, 0.50));
        #include <dithering_fragment>`)},a.customProgramCacheKey=()=>`lab_violet_aerial_v1_${e?"w":"l"}`}function ka(){return new la({transparent:!0,depthWrite:!1,side:ha,blending:ma,uniforms:{uColor:{value:new X("#A47EF2")},uIntensity:{value:.85},uBaseOpacity:{value:.48},uSunDir:{value:oa}},vertexShader:`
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
    `})}function Ba(){return new la({transparent:!0,depthWrite:!1,side:xa,blending:ma,uniforms:{uColor:{value:new X("#4DA6E4")},uSunDir:{value:oa}},vertexShader:`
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
    `})}function Ia(a,e,t){const{radius:o}=e,d=new G(o,240,160),m=d.getAttribute("position"),n=new ca;for(let S=0;S<m.count;S+=1){n.fromBufferAttribute(m,S).normalize();const{heightNorm:y}=ua(n.x,n.y,n.z,!1),w=o*(1+y);m.setXYZ(S,n.x*w,n.y*w,n.z*w)}m.needsUpdate=!0,d.computeVertexNormals();const{map:u,roughnessMap:v,normalMap:i,waterMap:f,emissiveMap:r,cloudMap:h}=Va(),x=new ra({map:u,roughnessMap:v,normalMap:i,normalScale:new sa(.95,.95),emissiveMap:r,emissive:new X("#ffffff"),emissiveIntensity:.42,roughness:.86,metalness:.04,clearcoat:.16,clearcoatRoughness:.4});aa(x,!1);const M=new H(d,x);M.userData.planetId=e.id,M.rotation.y=0,a.add(M);const C=new G(o*1,112,72),c=Oa(),N=new ra({map:f,emissiveMap:r,emissive:new X("#ffffff"),emissiveIntensity:.42,normalMap:c,normalScale:new sa(.24,.24),roughness:.12,metalness:.1,clearcoat:.92,clearcoatRoughness:.06});aa(N,!0);const p=new H(C,N);p.userData.planetId=e.id,M.add(p);const g=new G(o*1.054,72,54),s=new ya({map:h,transparent:!0,depthWrite:!1,opacity:.68,roughness:.92});aa(s,!1);const D=new H(g,s);a.add(D);const A=new G(o*1.06,64,48),R=ka(),B=new H(A,R);a.add(B);const L=new G(o*1.092,48,36),P=Ba(),O=new H(L,P);return a.add(O),t.push(d,x,u,v,i,r,C,N,f,c,g,s,h,A,R,L,P),{bodyMesh:M,atmoMesh:B,animate:(S,y)=>{D.rotation.y+=e.orbitSpeed*1.3*y,h.offset.x=S*.005%1,c.offset.x=S*.014%1}}}export{Ia as c};
