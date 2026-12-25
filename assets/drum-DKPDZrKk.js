import{m as h}from"./shade-DLKC09pH.js";const u=`uniform sampler2D noise;uniform float spin,fill,k0,k1,k2,k3,k4,k5;
float n(vec2 p){return texture2D(noise,p/16.).r;}
float fbm(vec2 p){return n(p)*.55+n(p*2.1+3.7)*.3+n(p*4.3+9.1)*.15;}
vec2 warp(vec2 p){vec2 a=vec2(n(p*1.1+1.3),n(p*1.1+7.9))-.5;p+=a*2.1;vec2 b=vec2(n(p*1.7+4.1),n(p*1.7+11.3))-.5;return p+b*1.1;}
float fold(vec2 w){float r=1.-abs(2.*fbm(w*1.5)-1.)*1.6;return r*.7+.3*sin(w.x*3.1+w.y*2.3);}
vec3 dye(float v){v=smoothstep(.24,.76,v);float s=k0+k1+k2+k3+k4+k5;v*=s;vec3 c=vec3(.055,.10,.21);
 v-=k0;c=mix(c,vec3(.70,.79,.89),smoothstep(-.02,.02,v)*step(.001,k1));v-=k1;c=mix(c,vec3(.80,.26,.17),smoothstep(-.02,.02,v)*step(.001,k2));v-=k2;
 c=mix(c,vec3(.17,.40,.33),smoothstep(-.02,.02,v)*step(.001,k3));v-=k3;c=mix(c,vec3(.90,.86,.78),smoothstep(-.02,.02,v)*step(.001,k4));v-=k4;c=mix(c,vec3(.02,.02,.028),smoothstep(-.02,.02,v)*step(.001,k5));return c;}
void main(){
 vec2 p=(uv-.5)*2.;float r=length(p);float a=atan(p.y,p.x);vec3 c;
 if(r>.79){ // steel door ring
  float t=(r-.79)/.21,bevel=sin(t*3.1416);float l=.5+.5*sin(a*2.+.7),m=.5+.5*sin(a*5.-1.2);
  c=mix(vec3(.38,.41,.45),vec3(.97),pow(l,2.)*.8+m*.12)*(.55+.55*bevel);c*=.96+.04*n(vec2(r*90.,a*.4));
  float in1=smoothstep(.0,.09,t);c=mix(vec3(.025),c,in1);c=mix(c,vec3(.93,.95,.96),smoothstep(.93,1.,t)*.6);
 }else{
  float q=r/.79;vec2 g=p/.79;g*=1.-.12*(1.-sqrt(max(0.,1.-q*q)));
  // drum wall with holes, turning
  float cs=cos(spin),sn=sin(spin);vec2 d=mat2(cs,-sn,sn,cs)*g;float da=atan(d.y,d.x),dr=length(d);
  vec3 wall=mix(vec3(.30,.32,.34),vec3(.62,.65,.68),.5+.5*sin(a*3.+1.))*(1.15-.65*q);vec2 h=fract(vec2(da*8.28,dr*9.))-.5;h.x*=dr*1.1;wall*=mix(1.,.25,smoothstep(.2,.14,length(h))*step(.2,dr));
  float vane=smoothstep(.10,.05,abs(fract(da*.4775+.5)-.5)*dr*2.)*smoothstep(.45,.62,dr);wall=mix(wall,vec3(.78,.80,.82)*(1.2-.6*q),vane);
  // the load: rides up one side, falls back
  float top=mix(.62,-.62,fill)+.16*sin(g.x*2.6+time*1.1)+.10*(n(g*1.4+vec2(time*.35,spin*.6))-.5)*4.*(1.-abs(g.x)*.5)-g.x*.22;
  float ang=spin*.55+(1.-q)*.8;vec2 cl=mat2(cos(ang),-sin(ang),sin(ang),cos(ang))*g*1.55+vec2(time*.05,sin(time*.6)*.12);
  vec2 w=warp(cl);float f=fold(w),e=.045;float fx=fold(warp(cl+vec2(e,0.))),fy=fold(warp(cl+vec2(0.,e)));
  vec2 sl=vec2(fx-f,fy-f)/e;float ca=cos(-ang),sa=sin(-ang);sl=mat2(ca,-sa,sa,ca)*sl;vec3 nn=normalize(vec3(-sl*.55,1.));
  vec3 cloth=dye(fbm(w*.62+2.));float dif=clamp(dot(nn,normalize(vec3(-.45,-.7,.75))),0.,1.);float weave=.94+.12*n(cl*60.);
  cloth=cloth*(.22+1.05*dif)*weave*(.55+.45*smoothstep(-.4,.7,f))+vec3(.5,.55,.6)*pow(dif,14.)*.12;
  float edge=g.y-top;float on=smoothstep(-.02,.03,edge);cloth*=.72+.28*smoothstep(0.,.3,edge);wall*=1.-.45*smoothstep(-.3,0.,edge);c=mix(wall,cloth,on);
  // suds along the top of the load and clinging to the glass
  vec2 s=g*9.+vec2(time*.12,-time*.2);float suds=0.;for(int i=0;i<3;i++){vec2 b=fract(s)-.5;float o=.24+.22*n(floor(s)*3.3+float(i)*5.);float l=length(b);suds=max(suds,(smoothstep(o,o-.05,l)*.35+smoothstep(.05,0.,abs(l-o))*.65)*step(.45,n(floor(s)*1.7+float(i))));s=s*1.45+4.3;}
  float band=smoothstep(.20,.0,abs(edge-.02))+smoothstep(.6,.72,n(g*3.+vec2(0.,time*.06)))*.35*on;c=mix(c,vec3(.94,.97,1.),clamp(suds*band,0.,1.)*.75);c=mix(c,vec3(.55,.72,.86)*(.4+c),on*.10);
  // glass: dark lip, window light
  c*=1.-.75*smoothstep(.8,1.,q);float gl=smoothstep(.02,.0,abs(length(g-vec2(.10,.13))-.93)-.045)*smoothstep(.1,-.5,g.x+g.y);c+=vec3(.9,.95,1.)*gl*.34;
  vec2 k=(g-vec2(-.36,-.5))*mat2(.94,-.34,.34,.94);c+=vec3(.85,.93,1.)*smoothstep(.02,-.02,max(abs(k.x)-.17,abs(k.y)-.10))*step(.012,abs(k.x))*.16;
 }
 gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(.46)),1.);}`,f=document.createElement("canvas");f.width=f.height=256;{const i=f.getContext("2d"),c=i.createImageData(256,256),v=Float32Array.from({length:256},Math.random),n=t=>t*t*(3-2*t);for(let t=0;t<256;t++)for(let a=0;a<256;a++){const e=a>>4,o=t>>4,s=n(a%16/16),m=n(t%16/16),l=(d,g)=>v[d%16+g%16*16],r=(l(e,o)*(1-s)+l(e+1,o)*s)*(1-m)+(l(e,o+1)*(1-s)+l(e+1,o+1)*s)*m,p=(a+t*256)*4;c.data[p]=c.data[p+1]=c.data[p+2]=r*255,c.data[p+3]=255}i.putImageData(c,0,0)}function k(i,c){let v=.7,n={k0:1,k1:.5,k2:0,k3:.35,k4:0,k5:0,fill:.55},t=null;const a=h(i,{frag:u,images:{noise:f},uniforms:{spin:0,...n},maxDpr:innerWidth<700?1.6:1.4,onFrame(e,o,s){c||(v+=(.7-v)*e*.9,s.values.spin+=v*e);let m=!c;for(const l in n){const r=n[l]-s.values[l];Math.abs(r)>.002?(s.values[l]+=r*Math.min(1,e*4),m=!0):s.values[l]=n[l]}(m||t!==null)&&(s.dirty=!0)}});if(!a)return i.dataset.failed="",null;i.classList.add("live"),i.addEventListener("pointerdown",e=>{t=e.clientX}),addEventListener("pointermove",e=>{if(t===null)return;const o=e.clientX-t;t=e.clientX,a.values.spin+=o*.006,v=Math.max(-7,Math.min(7,o*.35)),a.dirty=!0});for(const e of["pointerup","pointercancel"])addEventListener(e,()=>{t=null});return{set(e,o){n={...n,...e,fill:o},a.dirty=!0}}}export{k as mountDrum};
