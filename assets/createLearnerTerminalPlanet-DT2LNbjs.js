import{f as z,r as T,s as d,b as F,e as Z,n as X}from"./createStarfieldAndNebula-YhXxsbch.js";import{b as uo,a as vo,N as go,R as po,s as O,V as Q,m as fo,U as Mo,w as yo,d as W,i as Co,f as J,g as oo,c as ao,X as xo,B as ho}from"./vendor-three-CToy7pE-.js";const bo=[7,14,38],So=[16,32,78],Y=[32,62,128],No=[114,174,224],E=[22,102,108],Fo=[44,158,152],Do=[96,212,186],_o=[166,238,224],q=[232,250,247],H=[238,248,254];function P(o,a,e){const t=F(e);return[o[0]+(a[0]-o[0])*t,o[1]+(a[1]-o[1])*t,o[2]+(a[2]-o[2])*t]}function eo(o,a,e,t=!1){const i=(z(o*1.42+.9,a*1.42-1.1,e*1.42+1.8,2,61)-.5)*.62,s=(z(o*1.42-1.6,a*1.42+1.3,e*1.42-.7,2,97)-.5)*.58,m=(z(o*1.42+.5,a*1.42+2.1,e*1.42-1.5,2,127)-.5)*.62,c=o+i,f=a+s,r=e+m,M=(X(o*4.4,a*4.4+.8,e*4.4-1.2,163)-.5)*.16,g=(X(o*4.4-1.4,a*4.4,e*4.4+1.6,199)-.5)*.16,y=(z(c*1.55+.4,f*1.55-.5,r*1.55+1.2,4,233)-.5)*3,p=T((c+M*.6)*2.85+.3,(f+g*.6)*2.85-.6,r*2.85+.9,4,271),u=T((c-g*.5)*6.2-.7,(f+M*.5)*6.2+.4,r*6.2-.3,3,313),b=T(o*9.5+.5,a*9.5-.8,e*9.5+.2,3,359),D=t?T(o*17-.4,a*17+.7,e*17,2,401):.45,l=t?z(o*26,a*26,e*26,2,443):.5,n=(o*.62+a*.68+e*.16)*.55,C=(z(c*1.38-.6,f*1.38+.7,r*1.38+.3,3,487)-.5)*2.2,x=(p-.42)*.32,S=n+C*.46+y*.24+x,N=d(-.14,.24,S),R=d(.08,.58,y*.5+.35)*N,v=d(.58,.9,1-y*.45-p*.65),h=Math.pow(d(.32,.9,p*.8+u*.22),1.38),_=d(.46,.8,h*.86+(b-.42)*.24),I=d(.45,.78,v),L=1-N*.22*(1-h),A=-.012*v+R*.013+h*.032*L+(b-.45)*.0022;return{heightNorm:A,heightUnit:F((A+.016)/.072),iceFactor:N,glacialPlateau:R,mountainMass:h,deepTrench:v,valleyIceMask:I,frostCaps:_,crevasseField:b,fineErosion:D,microFrost:l}}function wo(o=1280,a=640){const e=o*a,t=new Float32Array(e),i=new Float32Array(e),s=new Uint8ClampedArray(e*4),m=new Uint8ClampedArray(e*4),c=new Uint8ClampedArray(e*4);for(let r=0;r<a;r+=1){const M=(r+.5)/a;for(let g=0;g<o;g+=1){const y=(g+.5)/o,p=r*o+g,u=p*4,{nx:b,ny:D,nz:l}=Z(y,M),n=eo(b,D,l,!0);let C=P(bo,So,d(.08,.48,n.mountainMass+(1-n.deepTrench)*.25));C=P(C,Y,d(.32,.72,n.mountainMass)),C=P(C,No,d(.45,.82,n.frostCaps)*.75),C=P(C,q,d(.7,.96,n.frostCaps)*.82);let x=P(E,Fo,d(.06,.42,n.heightUnit));x=P(x,Do,d(.2,.62,n.glacialPlateau*.65+n.heightUnit*.45)),x=P(x,_o,d(.42,.78,n.glacialPlateau*.75+n.mountainMass*.35)),x=P(x,q,d(.48,.86,n.frostCaps+n.glacialPlateau*.28));let S=P(C,x,n.iceFactor);n.iceFactor<.35&&n.valleyIceMask>.2&&(S=P(S,Y,n.valleyIceMask*.35));const N=.93+(n.microFrost-.5)*.11+(n.fineErosion-.48)*.1;s[u]=Math.round(F(S[0]*N/255)*255),s[u+1]=Math.round(F(S[1]*N/255)*255),s[u+2]=Math.round(F(S[2]*N/255)*255),s[u+3]=255;const R=.86-n.frostCaps*.28,v=.34+n.frostCaps*.22+(1-n.glacialPlateau)*.12,h=F(R*(1-n.iceFactor)+v*n.iceFactor+(n.microFrost-.5)*.07),_=Math.round(h*255);m[u]=_,m[u+1]=_,m[u+2]=_,m[u+3]=255,t[p]=n.heightNorm*44+n.crevasseField*.16+n.fineErosion*.12+(n.microFrost-.5)*.05,i[p]=n.iceFactor}}const f=3.4;for(let r=0;r<a;r+=1){const M=Math.max(.28,Math.sin((r+.5)/a*Math.PI)),g=Math.max(0,r-1),y=Math.min(a-1,r+1),p=Math.max(0,r-3),u=Math.min(a-1,r+3),b=Math.max(0,r-8),D=Math.min(a-1,r+8);for(let l=0;l<o;l+=1){const n=(l-1+o)%o,C=(l+1)%o,x=(l-3+o)%o,S=(l+3)%o,N=(l-8+o)%o,R=(l+8)%o,v=r*o+l,h=t[v],_=(t[r*o+C]-t[r*o+n])/M*f,I=(t[y*o+l]-t[g*o+l])*f;let L=-_,A=I,B=1;const k=1/Math.sqrt(L*L+A*A+B*B);L*=k,A*=k,B*=k;const w=v*4;c[w]=Math.round((L*.5+.5)*255),c[w+1]=Math.round((A*.5+.5)*255),c[w+2]=Math.round((B*.5+.5)*255),c[w+3]=255;const $=(t[r*o+x]+t[r*o+S]+t[p*o+l]+t[u*o+l])*.25,to=(t[r*o+N]+t[r*o+R]+t[b*o+l]+t[D*o+l])*.25,no=F(($-h)*1.25),ro=F((to-h)*.85),so=F((h-$)*1.05)*.14,G=F(1-no*.22-ro*.26+so),co=F(Math.hypot(_,I)*.34),V=d(.28,.72,co)*.32*i[v],lo=s[w]*(1-V)+E[0]*V,io=s[w+1]*(1-V)+E[1]*V,mo=s[w+2]*(1-V)+E[2]*V;s[w]=Math.min(255,Math.max(0,Math.round(lo*G))),s[w+1]=Math.min(255,Math.max(0,Math.round(io*G))),s[w+2]=Math.min(255,Math.max(0,Math.round(mo*G)))}}return{width:o,height:a,diffRgba:s,roughRgba:m,normRgba:c,heightBuf:t}}function Po(o=768,a=384){const e=new Uint8ClampedArray(o*a*4);for(let t=0;t<a;t+=1){const i=(t+.5)/a;for(let s=0;s<o;s+=1){const m=(s+.5)/o,c=(t*o+s)*4,{nx:f,ny:r,nz:M}=Z(m,i),g=(z(f*2.1+.7,r*2.8,M*2.1-.5,2,751)-.5)*.78,y=(z(f*2.1-.6,r*2.8+1,M*2.1,2,797)-.5)*.78,p=(z((f+g)*2,r*2.7,(M+y)*2,3,839)-.5)*3,u=z((f+g)*7.8,r*9.5,(M+y)*7.8,3,881),b=d(.38,.86,Math.abs(r))*.22,D=d(.16,.78,p*.62+b+(u-.5)*1.15);e[c]=H[0],e[c+1]=H[1],e[c+2]=H[2],e[c+3]=Math.round(D*190)}}return{width:o,height:a,rgba:e}}function U(o,a,e,t){const i=document.createElement("canvas");i.width=a,i.height=e,i.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(o),a,e),0,0);const m=new uo(i);return m.colorSpace=t?vo:go,m.wrapS=po,m.anisotropy=8,m}function zo(){const{width:o,height:a,diffRgba:e,roughRgba:t,normRgba:i}=wo(1024,512),s=Po(640,320);return{map:U(e,o,a,!0),roughnessMap:U(t,o,a,!1),normalMap:U(i,o,a,!1),cloudMap:U(s.rgba,s.width,s.height,!0)}}const j=new Q(-18,14,16).normalize();function K(o,a=!0){o.onBeforeCompile=e=>{e.uniforms.uSunDir={value:j},e.vertexShader=e.vertexShader.replace("#include <common>",`#include <common>
        ${a?`attribute float aIceFactor;
varying float vIceFactor;`:""}
        varying vec3 vPlanetWorldNorm;
        varying vec3 vPlanetViewNorm;
        varying vec3 vPlanetViewDir;`).replace("#include <beginnormal_vertex>",`#include <beginnormal_vertex>
        vPlanetWorldNorm = normalize(mat3(modelMatrix) * objectNormal);
        vPlanetViewNorm = normalize(normalMatrix * objectNormal);`).replace("#include <project_vertex>",`#include <project_vertex>
        ${a?"vIceFactor = aIceFactor;":""}
        vPlanetViewDir = normalize(-mvPosition.xyz);`),e.fragmentShader=e.fragmentShader.replace("#include <common>",`#include <common>
        uniform vec3 uSunDir;
        ${a?"varying float vIceFactor;":""}
        varying vec3 vPlanetWorldNorm;
        varying vec3 vPlanetViewNorm;
        varying vec3 vPlanetViewDir;`).replace("#include <dithering_fragment>",`float sunAlign = dot(normalize(vPlanetWorldNorm), normalize(uSunDir));
        float dayFactor = smoothstep(-0.32, 0.65, sunAlign);
        float nightBounce = smoothstep(0.20, -0.70, sunAlign);

        ${a?`
        // Translucent glacial subsurface scatter inside seafoam-mint ice sheets
        float subsurface = smoothstep(-0.08, 0.72, sunAlign) * vIceFactor;
        gl_FragColor.rgb += vec3(0.055, 0.175, 0.165) * subsurface;
        `:""}

        // Cool midnight-indigo ambient starlight fill on shadow hemisphere
        gl_FragColor.rgb += vec3(0.016, 0.032, 0.085) * nightBounce;

        // Pale cyan-blue Rayleigh grazing aerial scattering near planetary limb
        float ndotv = clamp(dot(normalize(vPlanetViewNorm), normalize(vPlanetViewDir)), 0.0, 1.0);
        float limbVeil = pow(1.0 - ndotv, 2.55) * (0.20 + 0.80 * dayFactor) * 0.34;
        vec3 skyHue = mix(vec3(0.08, 0.22, 0.46), vec3(0.36, 0.82, 0.94), dayFactor);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, skyHue, clamp(limbVeil, 0.0, 0.50));
        #include <dithering_fragment>`)},o.customProgramCacheKey=()=>`code_glacial_v1_${a?"t":"c"}`}function Io(){return new J({transparent:!0,depthWrite:!1,side:xo,blending:ao,uniforms:{uColor:{value:new oo("#7CE6FA")},uIntensity:{value:.85},uBaseOpacity:{value:.54},uSunDir:{value:j}},vertexShader:`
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
    `})}function Ro(){return new J({transparent:!0,depthWrite:!1,side:ho,blending:ao,uniforms:{uColor:{value:new oo("#2B90C8")},uSunDir:{value:j}},vertexShader:`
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
        float glow = edgeFade * dayScatter * 0.34;
        gl_FragColor = vec4(uColor * glow, glow);
      }
    `})}function Vo(o,a,e){const{radius:t}=a,i=new O(t,240,160),s=i.getAttribute("position"),m=new Float32Array(s.count),c=new Q;for(let v=0;v<s.count;v+=1){c.fromBufferAttribute(s,v).normalize();const{heightNorm:h,iceFactor:_}=eo(c.x,c.y,c.z,!1),I=t*(1+h);s.setXYZ(v,c.x*I,c.y*I,c.z*I),m[v]=_}s.needsUpdate=!0,i.setAttribute("aIceFactor",new fo(m,1)),i.computeVertexNormals();const{map:f,roughnessMap:r,normalMap:M,cloudMap:g}=zo(),y=new Mo({map:f,roughnessMap:r,normalMap:M,normalScale:new yo(.9,.9),roughness:.86,metalness:.03,clearcoat:.18,clearcoatRoughness:.38});K(y,!0);const p=new W(i,y);p.userData.planetId=a.id,p.rotation.y=.08,o.add(p);const u=new O(t*1.05,72,54),b=new Co({map:g,transparent:!0,depthWrite:!1,opacity:.62,roughness:.92});K(b,!1);const D=new W(u,b);o.add(D);const l=new O(t*1.058,64,48),n=Io(),C=new W(l,n);o.add(C);const x=new O(t*1.09,48,36),S=Ro(),N=new W(x,S);return o.add(N),e.push(i,y,f,r,M,u,b,g,l,n,x,S),{bodyMesh:p,atmoMesh:C,animate:(v,h)=>{D.rotation.y+=a.orbitSpeed*1.28*h,g.offset.x=v*.005%1}}}export{Vo as c};
