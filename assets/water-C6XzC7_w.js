import{m as R}from"./shade-DLKC09pH.js";const D=`
uniform sampler2D drops,marks;uniform float hue;
float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
vec3 base(){return hue<.5?vec3(.003,.012,.045):hue<1.5?vec3(.11,.003,.006):vec3(.011,.013,.016);}
vec3 paint(vec2 u,float bare){
  float asp=size.x/size.y;vec2 q=vec2((u.x-.5)*asp,u.y);
  float y=q.y+.16*q.x*q.x-.05*q.x; vec3 c=base()*(1.5-.9*y);
  float blur=mix(.006,.035,bare);
  for(int i=0;i<4;i++){float k=float(i),yy=.13+k*.2+k*k*.018,w=.017+k*.006;float d=abs(y-yy-.03*sin(q.x*1.5+k));
    float bar=1.-smoothstep(w,w+blur,d);float ends=smoothstep(1.5,1.1,abs(q.x)+.05*k);
    c+=vec3(.93,.97,1.)*bar*ends*mix(1.,.5,bare)+vec3(.35,.45,.62)*exp(-d*mix(30.,15.,bare))*.075*ends;}
  float fl=hash(floor(u*size*.9));c+=base()*step(.93,fl)*2.2*(1.-bare*.7);
  vec2 s=(u-vec2(.22,.42))*vec2(asp,1.);float r=length(s);float sw=smoothstep(.985,1.,sin(r*260.+hash(floor(vec2(atan(s.y,s.x)*18.,r*30.)))*6.));
  c+=bare*(sw*.05*exp(-r*2.)+.022);return c;}
void main(){
  float bare=1.-smoothstep(.499,.501,uv.x);vec4 d=texture2D(drops,uv);float a=smoothstep(.42,.56,d.a);
  vec2 px=1./size;float sh=smoothstep(.3,.7,texture2D(drops,uv-vec2(1.5,5.)*px).a);
  vec3 c=paint(uv,bare);float m=texture2D(marks,uv).a*bare;c=mix(c,c*.8+vec3(.2),m*.55);c*=1.-.5*sh*(1.-a)*(1.-bare*.5);
  if(a>0.){vec2 n=(d.rg/max(d.a,.01)-.5)*2.;float l=clamp(length(n),0.,1.);
    vec3 w=paint(clamp(uv-n*mix(.085,.03,bare)*vec2(size.y/size.x,1.),.001,.999),bare);
    float hi=smoothstep(.34,.1,length(n-vec2(-.32,-.46))),lo=smoothstep(.55,.95,dot(n,vec2(.35,.85)))*(1.-smoothstep(.93,1.,l));
    w=w*mix(1.25,.45,pow(l,3.))+hi*mix(1.,.32,bare)+lo*vec3(.42,.5,.6)*mix(1.,.3,bare);c=mix(c,w,a);}
  c=mix(c,vec3(1),(1.-smoothstep(.7,1.6,abs(uv.x-.5)*size.x)));
  gl_FragColor=vec4(pow(c,vec3(.4545)),1.);}`,b=document.createElement("canvas");b.width=b.height=64;{const m=b.getContext("2d"),s=m.createImageData(64,64);for(let f=0;f<4096;f++){const h=(f%64-31.5)/32,c=((f>>6)-31.5)/32,r=Math.hypot(h,c);s.data.set([(h*.5+.5)*255,(c*.5+.5)*255,0,Math.max(0,Math.min(1,(1-r)*2.4))*255],f*4)}m.putImageData(s,0,0)}function E(m){const s=document.createElement("canvas"),f=s.getContext("2d"),h=document.createElement("canvas"),c=h.getContext("2d");let r=[],x=0,u=1,i=1,p=1,g=0;const n=R(m,{frag:D,images:{drops:null,marks:null},uniforms:{hue:0},onFrame:z});if(!n)return m.dataset.failed="",null;const l=Math.random;n.onResize=()=>{i=n.w,p=n.h,u=i<700?1.4:1,s.width=i*u,s.height=p*u,h.width=i,h.height=p,r=[],n.upload("drops",s),n.upload("marks",h),w||(w=!0,k(.35))};let w=!1;function M(t,v,e,a=0){const o=t<i/2;o?t=Math.min(t,i/2-e*2.4):t=Math.max(t,i/2+e*1.3),r.push({x:t,y:v,r:e,vy:a,bare:o,sx:o?1.1+l()*.9:1,sy:o?.75+l()*.4:1,hold:o?0:7+l()*5,life:0,dry:5+l()*4})}function k(t,v){x=t,g=0,m.dataset.at=""}function z(t){if(x>0){x-=t;const e=Math.ceil(i*p/9e4*4+1);for(let a=0;a<e&&r.length<520;a++){const o=l()*i;M(o,l()**1.4*p,o<i/2?7+l()**3*22:2.2+l()**3*10,0)}}if(!r.length){g++<2&&(f.clearRect(0,0,s.width,s.height),n.upload("drops",s));return}for(const e of r)e.life+=t,e.bare?e.r>15&&e.life<1.6&&(e.y+=t*26*(1.6-e.life),e.sy+=t*.25):(e.r>e.hold||e.vy)&&(e.vy=Math.min(900,e.vy+t*(240+e.r*34)),e.y+=e.vy*t,e.x+=Math.sin(e.y*.03+e.r)*t*14);const v=r.filter(e=>e.vy>0);for(const e of v)for(const a of r)a!==e&&!a.bare&&a.r&&Math.abs(a.x-e.x)<e.r+a.r&&Math.abs(a.y-e.y)<e.r+a.r+e.vy*t&&e.r&&(e.r=Math.min(17,Math.cbrt(e.r**3+a.r**3)),a.r=0);if(x<=0)for(const e of r)!e.bare&&!e.vy&&e.life>1&&l()<t*.5&&(e.hold=0);r=r.filter(e=>!e.r||e.y-e.r>p?!1:e.bare&&e.life>e.dry?(c.lineWidth=1.3,c.strokeStyle="rgb(255 255 255/.75)",c.fillStyle="rgb(255 255 255/.12)",c.beginPath(),c.ellipse(e.x,e.y,e.r*e.sx*.72,e.r*e.sy*.72,0,0,7),c.fill(),c.stroke(),n.upload("marks",h),!1):!0),f.clearRect(0,0,s.width,s.height);for(const e of r){const a=e.vy?1+e.vy/900:1,o=e.r*e.sx*2.5*u,d=e.r*e.sy*a*2.5*u;f.globalAlpha=e.bare?Math.max(.3,1-Math.max(0,e.life-e.dry+1.5)*.5):1,f.drawImage(b,e.x*u-o/2,e.y*u-d/2,o,d)}n.upload("drops",s)}return m.addEventListener("pointerdown",t=>{const v=m.getBoundingClientRect(),e=t.clientX-v.left,a=t.clientY-v.top;for(let o=0;o<46;o++){const d=l()*7,q=l()**.7*90,y=e+Math.cos(d)*q;y>0&&y<i&&M(y,a+Math.sin(d)*q,y<i/2?6+l()**2*18:2.5+l()**2*9)}}),{throw:()=>k(.9),wash(){c.clearRect(0,0,i,p),r=[],g=0,n.upload("marks",h)},colour(t){n.values.hue=t,n.dirty=!0}}}export{E as mountWater};
