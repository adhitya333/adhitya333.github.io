const v=`#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uDpr; uniform vec4 uWin; uniform float uFloor; // css pixels, y down
uniform sampler2D uDay, uNight; uniform float uNightK, uOpen, uVel, uTime, uLight; uniform vec4 uKind; // sheer, blackout, roman, roller
uniform vec3 uCloth; uniform float uCrop;
out vec4 o;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float box(float a,float lo,float hi,float s){return smoothstep(lo-s,lo+s,a)*(1.-smoothstep(hi-s,hi+s,a));}
vec3 lin(vec3 c){return c*c*(.6+.4*c);}
vec3 view(vec2 p,float blur){
  vec2 q=(p-uWin.xy)/(uWin.zw-uWin.xy); float asp=(uWin.z-uWin.x)/(uWin.w-uWin.y), ta=1500./1100.;
  vec2 uv=asp<ta?vec2((q.x-.5)*asp/ta+uCrop,q.y):vec2(q.x,(q.y-.5)*ta/asp+.5);
  uv=clamp(uv,.002,.998);
  vec3 d=lin(textureLod(uDay,uv,blur).rgb)*1.22,n=lin(textureLod(uNight,uv,blur).rgb)*1.35;
  return mix(d,n,uNightK);
}
vec3 amb(){return mix(vec3(1.,.985,.95)*uLight,vec3(.60,.42,.25)*1.02,uNightK);}
// how much daylight passes at x, for the floor and the wall glow
float gap(float x){
  float c=(uWin.x+uWin.z)*.5,h=(uWin.z-uWin.x)*.5;
  float cur=1.-smoothstep(uOpen*h*.88-14.,uOpen*h*.88+26.,abs(x-c));
  float bl=box(x,uWin.x,uWin.z,10.)*uOpen;
  float m=(uKind.x+uKind.y)*cur+(uKind.z+uKind.w)*bl;
  return mix(m,1.,uKind.x*.5+uKind.w*.12+uKind.z*.1)*box(x,uWin.x-20.,uWin.z+20.,30.);
}
vec3 lit(vec3 cloth,float shade,float ao){
  vec3 a=amb(); return cloth*(a*(.34+.74*shade)*ao+vec3(1.,.72,.42)*uNightK*.10*shade);
}
float weave(vec2 p){return (noise(vec2(p.x*1.3,p.y*.11))+noise(vec2(p.x*.11,p.y*1.3))-1.);}
vec4 curtain(vec2 p,float side){
  float c=(uWin.x+uWin.z)*.5,over=min(46.,uWin.x*.72),top=uWin.y-26.,bot=uFloor-3.,yn=(p.y-top)/(bot-top);
  if(yn<0.||yn>1.02)return vec4(0);
  float closed=c-(uWin.x-over)+3.,w=mix(closed,closed*.2+10.,uOpen),k=closed/w;
  float x=side<0.?p.x-(uWin.x-over):(uWin.z+over)-p.x;
  float N=floor(closed/clamp(closed*.105,30.,50.));
  float sway=uVel*side*-1.*(26.*pow(yn,1.7)+5.*sin(yn*7.-uTime*6.)*yn);
  float u0=clamp(x/w,0.,1.); x+=sway*u0;
  float flare=1.+.035*yn*k*.35+.012*sin(yn*5.+side); // bunched cloth spreads a little towards the floor
  float u=x/(w*flare); if(u<-.02||u>1.02)return vec4(0);
  float wander=(noise(vec2(u*N*.55+side*9.,yn*1.6))-.5);
  float ph=6.28318*(u*N+.16*sin(u*23.+side*2.)+wander*.62*yn);
  float head=smoothstep(4.,74.,p.y-top), amp=(.62+.26*(k-1.))*mix(.75,1.,head); amp=min(amp,1.55);
  float ph2=ph+.45*sin(ph); float h=.5+.5*cos(ph2), s=-sin(ph2)*amp;
  h=mix(h,smoothstep(0.,1.,h),.5);
  vec3 n=normalize(vec3(s*side*-1.,-.06,1.));
  float shade=clamp(dot(n,normalize(vec3(mix(.42,-.62,uNightK),.25,.86))),0.,1.);
  float ao=mix(.34,1.,smoothstep(-.05,.85,h))*mix(.86,1.,smoothstep(0.,90.,p.y-top));
  float fine=noise(vec2(ph*2.3,yn*5.))*.07+weave(p)*.07;
  float hem=smoothstep(1.4,.2,abs(p.y-(bot-30.-h*2.)));
  float tape=smoothstep(1.3,.2,abs(p.y-(top+24.)));
  vec3 base=uCloth*(1.+fine)*(1.-.16*hem-.14*tape);
  float edge=smoothstep(-.006,.004,u)*(1.-smoothstep(.996,1.004,u))*(1.-smoothstep(bot-3.+h*3.,bot-1.8+h*3.,p.y))*smoothstep(top,top+1.5,p.y);
  if(uKind.x>.5){
    float dens=1.-pow(.60,.62/ max(.24,n.z)*mix(1.,1.35,h)); dens=clamp(dens+hem*.22+tape*.2+(p.y<top+24.?.18:0.),0.,.97);
    float inside=box(p.x,uWin.x,uWin.z,3.)*box(p.y,uWin.y,uWin.w,3.);
    vec3 back=mix(amb()*.55,view(p,4.5)*mix(1.12,1.3,uNightK)+mix(.16,.0,uNightK),inside);
    vec3 col=mix(vec3(1),uCloth,.62)*(back*mix(.92,.62,h*.6)+amb()*mix(.16,.42,uNightK)*(.5+shade*.7))*(1.+fine);
    return vec4(col,edge*dens);
  }
  vec3 col=lit(base,shade,ao);
  col+=uCloth*(1.-uNightK)*.05*pow(1.-n.z,2.);
  // daylight wraps the leading edge
  col+=vec3(1.,.96,.88)*(1.-uNightK)*.20*smoothstep(.975,1.,u)*step(.03,uOpen)*box(p.y,uWin.y,uWin.w,8.);
  return vec4(col,edge);
}
vec4 roman(vec2 p){
  float L=uWin.x-10.,R=uWin.z+10.,top=uWin.y-20.,full=uWin.w+14.-top,ph=full/7.,sway=uVel*5.;
  float yh=mix(full,ph*1.12,uOpen),y=p.y-top,a=box(p.x,L,R,.7); if(y<0.||a<=0.)return vec4(0);
  float nf=(full-yh)/ph; // folds gathered at the bottom
  float sag=(1.-pow(abs((p.x-(L+R)*.5)/((R-L)*.5)),4.))*3.*min(nf,3.);
  float stack=min(nf,6.)*7.+0., yb=yh+stack; if(y>yb+sag+1.)return vec4(0);
  float shade,ao=1.; vec3 base=uCloth*(1.+weave(p)*.08);
  if(y<yh-ph*.42||nf<.05){ float f=fract(y/ph); shade=.86-.10*smoothstep(.86,1.,f)+.08*smoothstep(0.,.12,f)-.05*f; ao=1.-.34*smoothstep(.985,.999,f)-.12*smoothstep(.9,1.,f); }
  else { float t0=yh-ph*.42, span=(yb+sag-t0), n=clamp(nf,1.,6.)+.0, v=clamp((y-t0)/span,0.,1.); float g=pow(v,.72)*n, f=fract(g); if(v>=.999)f=1.; shade=.98-.42*f*f; ao=(.62+.38*smoothstep(0.,.22,f))*(1.-.25*smoothstep(.86,1.,f)); }
  float e=1.-smoothstep(yb+sag-.8,yb+sag+.6,y);
  vec3 col=lit(base,shade,ao); float ins=box(p.x,uWin.x,uWin.z,4.)*box(p.y,uWin.y,uWin.w,4.);
  col+=mix(vec3(1),uCloth,.8)*uCloth*view(p,6.)*ins*(1.-uNightK)*.34*(y<yh-ph*.42?1.:.35);
  return vec4(col,a*e);
}
vec4 roller(vec2 p){
  float L=uWin.x-8.,R=uWin.z+8.,top=uWin.y-26.,full=uWin.w+12.-top,y=p.y-top,yb=mix(full,34.,uOpen);
  if(p.x<L-5.||p.x>R+5.||y<0.||y>yb+1.)return vec4(0);
  if(y<20.){float t=y/20.;vec3 c=lit(p.x<L-1.||p.x>R+1.?vec3(.62):uCloth*.96,.25+.85*sin(3.14*clamp(t*.86+.06,0.,1.)),1.);return vec4(c,box(p.x,L-4.,R+4.,.6)*box(y,.5,19.5,.6));}
  float a=box(p.x,L,R,.7)*(1.-smoothstep(yb-.7,yb+.7,y)); float bar=smoothstep(yb-11.,yb-10.,y);
  float shade=.84+.05*sin((p.x-L)/(R-L)*5.+1.)+uVel*.1*sin(y*.03);
  vec3 col=lit(uCloth*(1.+weave(p)*.06),bar>.5?.45+.6*sin(3.14*(yb-y)/11.):shade,1.-.3*smoothstep(30.,20.,y));
  float ins=box(p.x,uWin.x,uWin.z,4.)*box(p.y,uWin.y,uWin.w,4.);
  float fr=1.-.35*(1.-box(abs(p.x-(uWin.x+uWin.z)*.5),3.,1e4,3.));
  col+=mix(vec3(1),uCloth,.75)*uCloth*view(p,5.)*ins*fr*(1.-uNightK)*.42*(1.-bar);
  return vec4(col,a);
}
vec3 scene(vec2 p){
  vec3 a=amb(); float inX=box(p.x,uWin.x,uWin.z,.6),inY=box(p.y,uWin.y,uWin.w,.6);
  float dx=max(max(uWin.x-p.x,p.x-uWin.z),0.),dy=max(max(uWin.y-p.y,p.y-uWin.w),0.),d=length(vec2(dx,dy));
  vec3 wall=vec3(.80,.77,.69)*a; wall*=1.+(noise(p*.9)-.5)*.018;
  wall*=mix(.80+.20*smoothstep(0.,uRes.x*.42,d),1.,uNightK*.6); // the wall next to a bright window looks darker
  wall+=vec3(1.,.97,.9)*(1.-uNightK)*exp(-d*.045)*.10*uLight;
  vec2 lamp=vec2(uWin.x*.42,uFloor*.36); wall+=vec3(1.,.62,.28)*uNightK*.26*exp(-dot((p-lamp)/vec2(uRes.x*.42,uRes.y*.5),(p-lamp)/vec2(uRes.x*.42,uRes.y*.5)));
  wall*=1.-.22*smoothstep(uFloor-70.,uFloor,p.y);
  float sk=box(p.y,uFloor-20.,uFloor,.6); wall=mix(wall,vec3(.86,.84,.79)*a*(.86+.2*step(p.y,uFloor-18.)),sk);
  vec3 col=wall;
  // window: reveal, slim frame, three panes
  float rev=box(p.x,uWin.x-7.,uWin.z+7.,.6)*box(p.y,uWin.y-7.,uWin.w+7.,.6);
  col=mix(col,vec3(.88,.86,.8)*a*mix(.72,1.05,smoothstep(uWin.y,uWin.w,p.y)),rev);
  if(inX*inY>0.){
    vec3 v=view(p,0.); float W=uWin.z-uWin.x,n=W<420.?2.:3.,q=(p.x-uWin.x)/W*n,f=abs(fract(q+.5)-.5)*W/n;
    float fr=max(1.-smoothstep(3.4,4.4,f),max(1.-box(p.x,uWin.x+6.,uWin.z-6.,.6),1.-box(p.y,uWin.y+6.,uWin.w-7.,.6)));
    fr=max(fr,box(p.y,uWin.w-92.,uWin.w-86.,.6)*step(W,99999.)*.0);
    vec3 fc=vec3(.045,.05,.05)*(1.+a)+.03*box(f,2.6,3.6,.4);
    v+=vec3(1.,.62,.3)*uNightK*.035*(1.+sin(p.x*.01+p.y*.004)); // the lit room in the glass
    col=mix(col,mix(v,fc,fr),inX*inY);
  }
  // soft shadow of the cloth on the wall and the track
  float tr=box(p.y,uWin.y-34.,uWin.y-26.,.6)*box(p.x,uWin.x-min(54.,uWin.x*.8),uWin.z+min(54.,uWin.x*.8),.6);
  col=mix(col,vec3(.93,.92,.88)*a*(.7+.4*smoothstep(uWin.y-26.,uWin.y-34.,p.y)),tr*(1.-uKind.w));
  if(uKind.x+uKind.y>.5){
    float sd=p.x<(uWin.x+uWin.z)*.5?-1.:1.; // one half per pixel: Windows drivers took minutes to prepare both
    vec4 s=curtain(p+vec2(9.*sd,-7.),sd); col*=1.-.26*s.a*uKind.y;
    vec4 l=curtain(p,sd); col=mix(col,l.rgb,l.a);
  } else {
    vec4 s=uKind.z>.5?roman(p+vec2(-3.,-12.)):roller(p+vec2(-2.,-8.)); col*=1.-.3*s.a;
    vec4 b=uKind.z>.5?roman(p):roller(p); col=mix(col,b.rgb,b.a);
  }
  return col;
}
void main(){
  vec2 p=vec2(gl_FragCoord.x,uRes.y*uDpr-gl_FragCoord.y)/uDpr; vec3 col;
  float d=max(p.y-uFloor,0.); col=scene(d>0.?vec2(p.x,uFloor-d*2.1-2.):p); // below the floor line this is the reflection
  if(d>0.){
    float D=max(uRes.y-uFloor,1.),t=d/D; vec3 a=amb();
    float persp=.35+.65*t,wx=(p.x-uRes.x*.5)/persp; float slab=min(smoothstep(0.,1.6,abs(fract(wx/250.+.5)-.5)*250.*persp),smoothstep(0.,1.2,abs(fract(log2(1.+t*2.6)*2.)-.5)*60.));
    vec3 fl=vec3(.55,.49,.40)*(.93+.1*noise(vec2(wx*.012,t*4.))+.05*noise(vec2(wx*.05,t*22.)))*mix(.78,1.,slab);
    float g=0.; for(int i=-2;i<=2;i++)g+=gap(p.x+float(i)*(14.+60.*t)-t*24.)*.2;
    vec3 r=col; col=fl*a*(.5+.32*t)+fl*vec3(1.,.95,.84)*(1.-uNightK)*g*(1.05-.35*t);
    
    col=mix(col,r,.24*(1.-.5*t)); col*=1.-.45*exp(-d*.16);
  }
  float vg=length((p/uRes-.5)*vec2(1.,.8)); col*=1.-.24*vg*vg;
  col=col/(1.+max(col-.72,0.)*.8); col=pow(clamp(col,0.,1.),vec3(1./2.15)); col+=(hash(p+uTime)-.5)/255.;
  o=vec4(col,1.);
}`,y=`#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;async function d(a,m){const e=a.getContext("webgl2",{antialias:!1,alpha:!1,powerPreference:"low-power"});if(!e)return null;const s=(o,n)=>{const r=e.createShader(o);return e.shaderSource(r,n),e.compileShader(r),r},i=e.createProgram();e.attachShader(i,s(e.VERTEX_SHADER,y)),e.attachShader(i,s(e.FRAGMENT_SHADER,v)),e.linkProgram(i);const c=e.getExtension("KHR_parallel_shader_compile");if(c)for(;!e.isContextLost()&&!e.getProgramParameter(i,c.COMPLETION_STATUS_KHR);)await new Promise(o=>setTimeout(o,30));if(!e.getProgramParameter(i,e.LINK_STATUS))return console.warn(e.getProgramInfoLog(i)||e.getShaderInfoLog(e.getAttachedShaders(i)[1])),null;e.useProgram(i),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW);const f=e.getAttribLocation(i,"a");e.enableVertexAttribArray(f),e.vertexAttribPointer(f,2,e.FLOAT,!1,0,0);const t={};for(const o of["uRes","uDpr","uWin","uFloor","uDay","uNight","uNightK","uOpen","uVel","uTime","uLight","uKind","uCloth","uCrop"])t[o]=e.getUniformLocation(i,o);const h=(o,n)=>{const r=e.createTexture();e.activeTexture(e.TEXTURE0+o),e.bindTexture(e.TEXTURE_2D,r),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,new Uint8Array([...n,255])),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)};h(0,[168,190,214]),h(1,[22,24,30]),e.uniform1i(t.uDay,0),e.uniform1i(t.uNight,1);let l=0,p=0,u;const x={lost:!1,get geo(){return u},image(o,n){e.activeTexture(e.TEXTURE0+o),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,n),e.generateMipmap(e.TEXTURE_2D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR)},size(o){l=a.clientWidth,p=a.clientHeight,u=m(l,p),a.width=Math.round(l*o),a.height=Math.round(p*o),e.viewport(0,0,a.width,a.height),e.uniform2f(t.uRes,l,p),e.uniform1f(t.uDpr,a.width/l),e.uniform4fv(t.uWin,u.win),e.uniform1f(t.uFloor,u.floor),e.uniform1f(t.uCrop,u.crop)},draw(o){e.uniform1f(t.uNightK,o.night),e.uniform1f(t.uOpen,o.open),e.uniform1f(t.uVel,o.vel),e.uniform1f(t.uTime,o.time),e.uniform1f(t.uLight,o.light),e.uniform4fv(t.uKind,["sheer","blackout","roman","roller"].map(n=>+(n===o.kind))),e.uniform3fv(t.uCloth,o.cloth),e.drawArrays(e.TRIANGLES,0,3)}};return a.addEventListener("webglcontextlost",()=>{x.lost=!0}),x}export{d as createScene};
