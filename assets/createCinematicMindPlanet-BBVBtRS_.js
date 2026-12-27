import{s as u,n as ne,f as G,r as ke,b as C,e as Pe}from"./createStarfieldAndNebula-YhXxsbch.js";import{b as He,a as je,N as Ge,R as qe,s as I,V as se,m as $e,U as Ye,g as de,w as Je,d as k,i as ce,f as ve,c as pe,X as Xe,B as Ke}from"./vendor-three-CToy7pE-.js";const Qe=[3,20,18],Ze=[8,46,35],et=[16,104,66],tt=[28,152,94],ot=[26,126,114],at=[136,228,70],We=[180,234,176],Ae=[224,244,228];function T(e,t,n){const o=C(n);return[e[0]+(t[0]-e[0])*o,e[1]+(t[1]-e[1])*o,e[2]+(t[2]-e[2])*o]}function me(e,t){const{nx:n,ny:o,nz:s}=Pe(e,t),i=Math.hypot(n,o,s)||1;return[n/i,o/i,s/i]}const q=[{name:"southWest",dir:me(.152,.63),radius:.29,aspect:1.44,tiltBias:.16,swirl:1.65,eyeScale:.23,strength:.96},{name:"centerMain",dir:me(.258,.455),radius:.36,aspect:1.54,tiltBias:.22,swirl:1.9,eyeScale:.22,strength:1.06},{name:"northEast",dir:me(.338,.288),radius:.24,aspect:1.38,tiltBias:.12,swirl:1.55,eyeScale:.24,strength:.92}];function Le(e,t,n,o=!1){const i=Math.cos(.24),v=Math.sin(.24),p=e*i-t*v,b=e*v+t*i,r=n;let M=p,h=b,g=r,f=0,l=0,P=0;for(let E=0;E<q.length;E+=1){const d=q[E],X=d.dir[0]*i-d.dir[1]*v,K=d.dir[0]*v+d.dir[1]*i,Q=d.dir[2];if(p*X+b*K+r*Q<=.55)continue;let H=-Q,j=X;const he=Math.hypot(H,j)||1;H/=he,j/=he;const fe=K*j,ge=Q*H-X*j,ye=-K*H,Me=p-X,Be=b-K,xe=r-Q,we=Me*H+xe*j,Se=Me*fe+Be*ge+xe*ye,Z=Math.cos(d.tiltBias),ee=Math.sin(d.tiltBias),te=we*Z+Se*ee,oe=-we*ee+Se*Z,De=Math.hypot(te/d.aspect,oe);if(De<d.radius){const Ce=De/d.radius,ae=Math.pow(u(1,.04,Ce),1.45),ze=d.swirl*ae,be=Math.cos(ze),Ne=Math.sin(ze),Ee=te*be-oe*Ne,Oe=te*Ne+oe*be,_e=Ee-te,Re=Oe-oe,Ve=_e*Z-Re*ee,le=_e*ee+Re*Z;M+=(H*Ve+fe*le)*ae,h+=ge*le*ae,g+=(j*Ve+ye*le)*ae;const Ue=(ne(p*6.5+E*3.1,b*6.5,r*6.5,41+E*11)-.5)*.14,J=C(Ce+Ue),Te=(1-u(d.eyeScale*.38,d.eyeScale*1.55,J))*d.strength;f=Math.max(f,Te);const Fe=u(.96,.52,J)*u(d.eyeScale*.85,.42,J),Ie=u(.58,.32,J)*u(d.eyeScale*.55,d.eyeScale*1.35,J);l=Math.max(l,Fe*d.strength),P=Math.max(P,(Fe*.72+Ie*.45)*d.strength)}}const N=1-u(.52,.96,Math.abs(b))*.65,c=(G(M*1.35+1.1,h*1.85-.4,g*1.35+2,2,101)-.5)*.72,a=(G(M*1.35-2.2,h*1.85+1.5,g*1.35-.7,2,131)-.5)*.44,m=(G(M*1.35+.6,h*1.85+2.4,g*1.35-1.8,2,157)-.5)*.72,_=M+c,x=h+a,y=g+m,w=(ne(M*3.2,h*3.8+1.3,g*3.2,191)-.5)*.16,z=(ne(M*3.2-1.4,h*3.8,g*3.2+.9,211)-.5)*.1,R=1+1.45*N,V=(G(_*1.75+.5,x*(1.75*R)-.6,y*1.75+1.3,3,241)-.5)*3.2,F=ke((_+w)*3+.9,(x+z)*(3*R),y*3-.5,3,283),W=G((_+w)*5.8-.4,(x+z)*(5.8*(1+.8*N))+.7,y*5.8+.6,3,331),S=o?G((_+w)*13.5,(x+z)*16.5,y*13.5,2,389):.5,L=o?ne(_*32,x*36,y*32,433):.5,B=V*.46+(F-.42)*.74*N+(W-.5)*.42,D=B+l*.54+(S-.5)*.16-f*1.32,$=u(-.64,.6,B)*.022,A=Math.max(0,F-.4)*.012*N,O=P*.014,Y=u(.08,.92,f)*.022,U=-.01+$+A+O-Y;return{heightNorm:U,heightUnit:C((U+.022)/.05),altitude:D,macroBank:V,stormFronts:F,cumulusEddies:W,fineWisps:S,microVapor:L,eyeMask:f,eyewallLift:l,eqFactor:N,polarTeal:u(.28,.9,Math.abs(b)+V*.14)}}function nt(e=1280,t=640){const n=e*t,o=new Float32Array(n),s=new Uint8ClampedArray(n*4),i=new Uint8ClampedArray(n*4),v=new Uint8ClampedArray(n*4),p=new Uint8ClampedArray(n*4);for(let r=0;r<t;r+=1){const M=(r+.5)/t;for(let h=0;h<e;h+=1){const g=(h+.5)/e,f=r*e+h,l=f*4,{nx:P,ny:N,nz:c}=Pe(g,M),a=Le(P,N,c,!0);let m=T(Ze,et,u(-.48,.18,a.altitude));m=T(m,tt,u(.05,.54,a.altitude*.68+a.cumulusEddies*.34)),m=T(m,ot,a.polarTeal*.56*(1-C(a.altitude)));const _=u(.45,.9,a.stormFronts)*u(-.08,.52,a.altitude)*a.eqFactor,x=C(a.eyewallLift*.86*a.stormFronts+_*.64);m=T(m,at,u(.18,.84,x)*.74);const y=u(.44,.88,a.altitude*.62+a.fineWisps*.44)*(1-a.eyeMask);m=T(m,We,y*.66),m=T(m,Ae,u(.48,.94,y)*.52);const w=u(.08,.88,a.eyeMask);m=T(m,Qe,w*.95);const z=.96+(a.fineWisps-.5)*.09+(a.microVapor-.5)*.05;s[l]=Math.round(C(m[0]*z/255)*255),s[l+1]=Math.round(C(m[1]*z/255)*255),s[l+2]=Math.round(C(m[2]*z/255)*255),s[l+3]=255;const R=C(y*.65+x*.35),V=C(.94-R*.3+w*.06+(a.microVapor-.5)*.06),F=Math.round(V*255);i[l]=F,i[l+1]=F,i[l+2]=F,i[l+3]=255,o[f]=a.heightNorm*72+(a.stormFronts*.55*a.eqFactor+(a.fineWisps-.5)*.22+(a.microVapor-.5)*.06)*(.45+.55*a.eqFactor);const W=u(.14,.84,a.macroBank*.44+(a.fineWisps-.5)*1.12+a.eyewallLift*.36),S=T(We,Ae,u(.35,.88,a.fineWisps));p[l]=Math.round(S[0]),p[l+1]=Math.round(S[1]),p[l+2]=Math.round(S[2]),p[l+3]=Math.round(W*(1-w*.86)*165)}}const b=2.05;for(let r=0;r<t;r+=1){const M=Math.max(.34,Math.sin((r+.5)/t*Math.PI)),h=Math.max(0,r-1),g=Math.min(t-1,r+1),f=Math.max(0,r-4),l=Math.min(t-1,r+4),P=Math.max(0,r-11),N=Math.min(t-1,r+11);for(let c=0;c<e;c+=1){const a=(c-1+e)%e,m=(c+1)%e,_=(c-4+e)%e,x=(c+4)%e,y=(c-11+e)%e,w=(c+11)%e,z=r*e+c,R=o[z],V=(o[r*e+m]-o[r*e+a])/M*b,F=(o[g*e+c]-o[h*e+c])*b;let W=-V,S=F,L=1;const B=1/Math.sqrt(W*W+S*S+L*L);W*=B,S*=B,L*=B;const D=z*4;v[D]=Math.round((W*.5+.5)*255),v[D+1]=Math.round((S*.5+.5)*255),v[D+2]=Math.round((L*.5+.5)*255),v[D+3]=255;const $=(o[r*e+_]+o[r*e+x]+o[f*e+c]+o[l*e+c])*.25,A=(o[r*e+y]+o[r*e+w]+o[P*e+c]+o[N*e+c])*.25,O=C(($-R)*1.1),Y=C((A-R)*.72),U=C((R-$)*.85)*.11,E=C(1-O*.24-Y*.34+U);s[D]=Math.min(255,Math.max(0,Math.round(s[D]*E))),s[D+1]=Math.min(255,Math.max(0,Math.round(s[D+1]*E))),s[D+2]=Math.min(255,Math.max(0,Math.round(s[D+2]*E)))}}return{width:e,height:t,diffRgba:s,roughRgba:i,normRgba:v,cloudRgba:p,heightBuf:o}}function re(e,t,n,o){const s=document.createElement("canvas");s.width=t,s.height=n,s.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(e),t,n),0,0);const v=new He(s);return v.colorSpace=o?je:Ge,v.wrapS=qe,v.anisotropy=8,v}function rt(){const{width:e,height:t,diffRgba:n,roughRgba:o,normRgba:s,cloudRgba:i}=nt(1024,512);return{map:re(n,e,t,!0),roughnessMap:re(o,e,t,!1),normalMap:re(s,e,t,!1),cloudDensityMap:re(i,e,t,!0)}}const ie=new se(-18,14,16).normalize();function ue(e,t=!1){e.onBeforeCompile=n=>{n.uniforms.uSunDir={value:ie},n.vertexShader=n.vertexShader.replace("#include <common>",`#include <common>
        ${t?`attribute float aCloudHeight;
varying float vCloudHeight;`:""}
        varying vec3 vPlanetWorldNorm;
        varying vec3 vPlanetViewNorm;
        varying vec3 vPlanetViewDir;`).replace("#include <beginnormal_vertex>",`#include <beginnormal_vertex>
        vPlanetWorldNorm = normalize(mat3(modelMatrix) * objectNormal);
        vPlanetViewNorm = normalize(normalMatrix * objectNormal);`).replace("#include <project_vertex>",`#include <project_vertex>
        ${t?"vCloudHeight = aCloudHeight;":""}
        vPlanetViewDir = normalize(-mvPosition.xyz);`),n.fragmentShader=n.fragmentShader.replace("#include <common>",`#include <common>
        uniform vec3 uSunDir;
        ${t?"varying float vCloudHeight;":""}
        varying vec3 vPlanetWorldNorm;
        varying vec3 vPlanetViewNorm;
        varying vec3 vPlanetViewDir;`).replace("#include <dithering_fragment>",`float sunAlign = dot(normalize(vPlanetWorldNorm), normalize(uSunDir));
        float dayFactor = smoothstep(-0.32, 0.65, sunAlign);
        float nightBounce = smoothstep(0.20, -0.70, sunAlign);

        ${t?`
        // Depth-based self-shadowing inside recessed storm eyes & lower troughs
        float depthOcc = 0.56 + 0.44 * smoothstep(0.06, 0.52, vCloudHeight);
        gl_FragColor.rgb *= mix(1.0, depthOcc, 0.72);

        // Warm-emerald subsurface glow where upper cloud ridges catch sunlight
        float crestScatter = smoothstep(0.56, 0.94, vCloudHeight) * dayFactor;
        gl_FragColor.rgb += vec3(0.045, 0.105, 0.035) * crestScatter;
        `:""}

        // Subtle emerald-teal environmental fill on shadow hemisphere
        gl_FragColor.rgb += vec3(0.012, 0.048, 0.048) * nightBounce;

        // Soft cyan-green Rayleigh grazing aerial haze connecting cloud deck to limb
        float ndotv = clamp(dot(normalize(vPlanetViewNorm), normalize(vPlanetViewDir)), 0.0, 1.0);
        float limbVeil = pow(1.0 - ndotv, 2.7) * (0.18 + 0.82 * dayFactor) * 0.28;
        vec3 skyHue = mix(vec3(0.06, 0.28, 0.34), vec3(0.22, 0.78, 0.70), dayFactor);
        gl_FragColor.rgb = mix(gl_FragColor.rgb, skyHue, clamp(limbVeil, 0.0, 0.45));
        #include <dithering_fragment>`)},e.customProgramCacheKey=()=>`film_emerald_aerial_v3_${t?"h":"c"}`}function st(){const e=q.map(n=>new se(n.dir[0],n.dir[1],n.dir[2])),t=new se(q[0].radius,q[1].radius,q[2].radius);return new ve({transparent:!0,depthWrite:!1,blending:pe,uniforms:{uTime:{value:0},uSunDir:{value:ie},uStorm0:{value:e[0]},uStorm1:{value:e[1]},uStorm2:{value:e[2]},uRadii:{value:t}},vertexShader:`
      varying vec3 vObjDir;
      varying vec3 vWorldNorm;
      void main() {
        vObjDir = normalize(position);
        vWorldNorm = normalize(mat3(modelMatrix) * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec3 uStorm0;
      uniform vec3 uStorm1;
      uniform vec3 uStorm2;
      uniform vec3 uRadii;
      varying vec3 vObjDir;
      varying vec3 vWorldNorm;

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

      float turbulentFilament(vec3 p, vec3 center, float rad, float speed) {
        float d = distance(p, center);
        if (d > rad) return 0.0;
        vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), center));
        vec3 up = normalize(cross(center, right));
        vec3 delta = p - center;
        float lx = dot(delta, right) / 1.48;
        float ly = dot(delta, up);
        float normR = length(vec2(lx, ly)) / rad;
        float twist = uTime * speed + 1.4 * smoothstep(1.0, 0.0, normR);
        float c = cos(twist);
        float s = sin(twist);
        vec3 advected = vec3(lx * c - ly * s, lx * s + ly * c, normR) * 6.5;
        float n1 = noise3(advected);
        float n2 = noise3(advected * 2.15 + n1 * 1.4);
        float ringMask = smoothstep(0.20, 0.48, normR) * (1.0 - smoothstep(0.55, 0.96, normR));
        return smoothstep(0.45, 0.85, n1 * 0.55 + n2 * 0.55) * ringMask;
      }

      void main() {
        vec3 p = normalize(vObjDir);
        float w0 = turbulentFilament(p, uStorm0, uRadii.x, 0.16);
        float w1 = turbulentFilament(p, uStorm1, uRadii.y, 0.11);
        float w2 = turbulentFilament(p, uStorm2, uRadii.z, 0.21);
        float wisp = max(w0, max(w1, w2));
        float sunLit = smoothstep(-0.35, 0.65, dot(normalize(vWorldNorm), normalize(uSunDir))) * 0.86 + 0.14;
        float alpha = wisp * sunLit * 0.15;
        gl_FragColor = vec4(vec3(0.54, 0.92, 0.48) * alpha, alpha);
      }
    `})}function it(){return new ve({transparent:!0,depthWrite:!1,side:Xe,blending:pe,uniforms:{uColor:{value:new de("#4ADDB8")},uIntensity:{value:.85},uBaseOpacity:{value:.44},uSunDir:{value:ie}},vertexShader:`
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
    `})}function lt(){return new ve({transparent:!0,depthWrite:!1,side:Ke,blending:pe,uniforms:{uColor:{value:new de("#1B9B8E")},uSunDir:{value:ie}},vertexShader:`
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
    `})}function dt(e,t,n){const{radius:o}=t,s=new I(o,224,150),i=s.getAttribute("position"),v=new Float32Array(i.count),p=new se;for(let A=0;A<i.count;A+=1){p.fromBufferAttribute(i,A).normalize();const{heightNorm:O,heightUnit:Y}=Le(p.x,p.y,p.z,!1),U=o*(1+O);i.setXYZ(A,p.x*U,p.y*U,p.z*U),v[A]=Y}i.needsUpdate=!0,s.setAttribute("aCloudHeight",new $e(v,1)),s.computeVertexNormals();const{map:b,roughnessMap:r,normalMap:M,cloudDensityMap:h}=rt(),g=new Ye({map:b,roughnessMap:r,normalMap:M,normalScale:new Je(1.05,1.05),roughness:.9,metalness:.02,clearcoat:.12,clearcoatRoughness:.48,sheen:.28,sheenColor:new de("#8CE89E"),sheenRoughness:.68});ue(g,!0);const f=new k(s,g);f.userData.planetId=t.id,f.rotation.y=-.18,e.add(f);const l=new I(o*.976,96,64),P=new ce({color:"#063329",emissive:"#073B2E",emissiveIntensity:.22,roughness:.96,metalness:0}),N=new k(l,P);N.userData.planetId=t.id,f.add(N);const c=new I(o*1.029,72,54),a=st(),m=new k(c,a);f.add(m);const _=new I(o*1.035,72,54),x=new ce({map:h,transparent:!0,depthWrite:!1,opacity:.56,roughness:.9});ue(x,!1);const y=new k(_,x);y.rotation.z=.18,e.add(y);const w=h.clone();w.needsUpdate=!0;const z=new I(o*1.045,64,48),R=new ce({map:w,transparent:!0,depthWrite:!1,opacity:.36,roughness:.94});ue(R,!1);const V=new k(z,R);V.rotation.z=-.16,V.rotation.y=1.4,e.add(V);const F=new I(o*1.064,64,48),W=it(),S=new k(F,W);e.add(S);const L=new I(o*1.096,48,36),B=lt(),D=new k(L,B);return e.add(D),n.push(s,g,b,r,M,l,P,c,a,_,x,h,z,R,w,F,W,L,B),{bodyMesh:f,atmoMesh:S,animate:(A,O)=>{a.uniforms.uTime.value=A,y.rotation.y+=t.orbitSpeed*1.24*O,V.rotation.y+=t.orbitSpeed*1.62*O,w.offset.x=A*.008%1}}}export{dt as c};
