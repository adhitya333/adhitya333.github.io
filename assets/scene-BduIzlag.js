import{R as Tt}from"./RoundedBoxGeometry-Bb-SXVGO.js";import{createStage as It,studioEnv as Ct,step as Z,damp as se}from"./stage-C38xVm-m.js";import{ap as Ye,aq as At,N as qt,D as Nt,a4 as Dt,ar as Ft,as as Rt,I as Bt,J as Lt,r as j,p as Ut,at as Xe,K as de,au as Ke,M as $,P as Me,_ as Re,a5 as Ze,b as Qe,ah as Ot,f as _t,d as Et,v as at,B as rt,F as it,m as Ht,V as Wt,u as Gt,G as Je,ae as le,Y as $e,av as Vt,L as nt,aw as jt,ax as Yt,ay as Xt,Q as Kt,az as Zt,g as Qt,ac as Jt}from"./three.module-BmmTtoDB.js";import"./motion-CXSS6F_W.js";const ke=`
uniform sampler3D uNoise;
float n3(vec3 p){ vec3 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); return textureLod(uNoise, (i + f + .5) / 32., 0.).r; }
float fbm(vec3 p){ return n3(p) * .5 + n3(p * 2.1 + 7.) * .27 + n3(p * 4.3 + 3.) * .15 + n3(p * 8.7) * .08; }
`,$t=`
#ifdef FLOOR
#define FIND 20
#define TAPS 40
#define TURN 6.2832 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))))
#define WIDEST .05
#else
#define FIND 8
#define TAPS 20
#define TURN 0.
#define WIDEST .020
#endif
float areaShadow(sampler2D map, vec3 c){
  float turn = TURN, sum = 0., hits = 0.;
  for (int i = 0; i < FIND; i++) { float a = float(i) * 2.39996 + turn, r = sqrt((float(i) + .5) / float(FIND)) * WIDEST; float d = unpackRGBAToDepth(textureLod(map, c.xy + vec2(cos(a), sin(a)) * r, 0.)); if (d < c.z - r * .5) { sum += d; hits += 1.; } }
  if (hits < .5) return 1.; if (hits > float(FIND) - .5 && c.z - sum / hits > .06) return 0.;
  float wide = clamp((c.z - sum / hits) * 1.05, .0014, WIDEST), lit = 0.; // 80 cm of depth over 48 cm of width, a lamp of about 35 degrees
  for (int i = 0; i < TAPS; i++) { float a = float(i) * 2.39996 + turn, r = sqrt((float(i) + .5) / float(TAPS)) * wide; lit += clamp((unpackRGBAToDepth(textureLod(map, c.xy + vec2(cos(a), sin(a)) * r, 0.)) - c.z + r * .5) * 160. + 1., 0., 1.); }
  return lit / float(TAPS);
}
`,eo=`
varying vec2 vUv; uniform vec3 uDark, uLight, uMilk; uniform float uArtOn, uStripes;
vec3 rnd(vec2 p){ return fract(sin(vec3(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)), dot(p, vec2(419.2, 371.9)))) * 43758.5453); }
/* A poured leaf: ribbons of milk that rise to both sides of a thin stem, with a small heart at the far end. 0 crema, 1 milk. */
float rosetta(vec2 p){
  p += (vec2(fbm(vec3(p * 2.2, 31.)), fbm(vec3(p * 2.2, 37.))) - .5) * .09; float x = abs(p.x), y = p.y;
  float run = y - .50 * x - .95 * x * x + .10 * exp(-x / .04), beat = run * 6.2 + .35 + (n3(vec3(p * 2.4, 40.)) - .5) * .35, f = fract(beat), id = floor(beat);
  float wide = (.70 - .055 * (id + 4.) * step(-3.5, id)) * (.94 + .10 * n3(vec3(id * 3.1, sign(p.x) * 4., 1.))), tip = smoothstep(wide, wide - .09, x);
  float ribbon = smoothstep(.0, .10, f) * (1. - smoothstep(.34, .98, f) * .92) * tip * step(-5.5, id) * step(id, 1.5) * smoothstep(.93, .84, length(p));
  float stem = smoothstep(.020, .004, x) * smoothstep(-.84, -.70, y) * smoothstep(.40, .2, y);
  vec2 h = vec2(x, y - .53); float heart = smoothstep(.02, -.012, length(vec2(h.x - .085, h.y - .05)) - .125), cone = smoothstep(.012, -.012, h.x - (h.y + .235) * .70) * step(h.y, .05) * step(-.24, h.y);
  return max(max(ribbon * smoothstep(-.02, .05, x - (y - .27) * .62), stem), max(heart, cone));
}
vec2 bubbles(vec2 p, float cells, float share){ // height, dark rim
  p *= cells; vec2 id = floor(p), o = vec2(0.);
  for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) {
    vec2 g = id + vec2(x, y); vec3 h = rnd(g + cells); if (h.z > share) continue;
    float r = .16 + .36 * h.z / share, k = length(p - g - h.xy) / r; if (k < 1.) o = vec2(sqrt(1. - k * k) * r / cells, smoothstep(.55, .95, k));
  }
  return o;
}
void main(){
  vec2 p = (vUv - .5) * 2.01; float r = length(p);
  vec2 w = vec2(fbm(vec3(p * 1.5, 1.)), fbm(vec3(p * 1.5, 6.))) - .5, q = p + w * 1.1;
  // Crema: hazel with fine dark flecks drawn out along the flow, lighter where it meets the wall.
  float broad = fbm(vec3(q * 1.6, 2.)), a = atan(p.y, p.x), swirl = a + r * 1.6 + w.x * 2.2; vec2 s = vec2(cos(swirl), sin(swirl)) * r; // drawn round the cup by the pour
  float streak = fbm(vec3(s * vec2(3.4, 3.4) + vec2(n3(vec3(s * 9., 1.)), n3(vec3(s * 9., 5.))) * .55, 4.)), hair = n3(vec3(swirl * 9., r * 30. + w.y * 9., 2.)) * .55 + n3(vec3(swirl * 21., r * 64. + w.x * 18., 6.)) * .45;
  vec2 t1 = mat2(.8, .6, -.6, .8) * p; float fleck = n3(vec3(t1 * 74., 3.)) * .35 + n3(vec3(p * 137., 8.)) * .35 + n3(vec3(t1.yx * 230., 5.)) * .3;
  float dark = smoothstep(.40, .74, streak * .72 + hair * .34 + (broad - .5) * .35) * uStripes;
  vec3 crema = uLight * (.82 + .40 * broad); crema = mix(crema, mix(uLight, uDark, .66), dark * (.55 + .55 * fleck));
  crema *= 1. - smoothstep(.48, .74, fleck) * .30 * (.25 + uStripes); crema = mix(crema, crema * 1.28 + .015, smoothstep(.86, .985, r + w.x * .1) * .7);
  vec2 tiny = bubbles(p, 96., .22), small = bubbles(p + w * .1, 44., .10); float edge = smoothstep(.80, .97, r + w.y * .22);
  float bub = max(tiny.x * (.25 + edge), small.x * edge), rim = max(tiny.y * (.25 + .75 * edge), small.y * edge);
  if (uArtOn > 1.5 && uArtOn < 2.5) crema *= mix(vec3(1.12), vec3(.62, .52, .46), smoothstep(.45, .97, r + w.x * .2)); // darker towards the wall, as in the cup
  // Milk foam: a cap that nearly reaches the wall, or a leaf poured through the crema.
  float fine = step(uArtOn, 1.5), cap = 1. - smoothstep(.80, .93, r + (fbm(vec3(p * 1.5, 9.)) - .5) * .26 + (fbm(vec3(p * 7., 19.)) - .5) * .05), leaf = rosetta(p);
  float milk = uArtOn > 2.5 ? 1. : uArtOn > 1.5 ? leaf : uArtOn > .5 ? cap : 0.;
  float cloud = fbm(vec3(p * 4., 12.)); vec3 foam = uMilk * .94 * mix(vec3(.90, .84, .76), vec3(1.), smoothstep(.25, .62, cloud)); foam = mix(foam, mix(uMilk, uLight, .42), smoothstep(.56, .74, fbm(vec3(q * 3.4, 15.))) * (uArtOn > 2.5 ? .8 : .08 + .22 * fine));
  vec2 froth = bubbles(p, 120., .55), pin = bubbles(p + 3., 46., .13); foam *= 1. - max(froth.y * .10, pin.y * .22);
  float pile = smoothstep(.78, .10, length(p - vec2(-.08, .06)) + (cloud - .5) * .5), cocoa = max(bubbles(p, 105., .10 + .55 * pile).x * 170. * step(.2, pile), bubbles(p + 5., 180., .85 * pile).x * 300.); if (fine > .5) foam = mix(foam, vec3(.17, .062, .022), clamp(cocoa, 0., 1.) * .85 * smoothstep(.02, .5, pile)); foam *= 1. - rim * .10;
  crema *= 1. - rim * .30; crema *= 1. + bub * 45.;
  vec3 col = mix(crema, foam, milk);
  if (uArtOn > .5) col = mix(col, mix(uLight, uDark, .35), smoothstep(.0, .5, milk) * smoothstep(1., .5, milk) * .10);
  gl_FragColor = vec4(col, bub * .55 + (froth.x * .7 + pin.x * .8) * milk + milk * .016 + (fbm(vec3(p * 7., 20.)) - .5) * .012 * milk + (n3(vec3(p * 70., 2.)) - .5) * .0016);
}
`,to=`
varying vec3 vP, vN; flat varying vec3 vEye;
void main(){ vP = position; vN = normal; vEye = (inverse(modelMatrix) * vec4(cameraPosition, 1.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }
`,oo=`
varying vec3 vP, vN; flat varying vec3 vEye;
uniform vec3 uBg, uKey, uUnder; uniform vec2 uSpin, uOut, uIn; uniform float uPour, uPourLo, uPourHi, uDone; uniform vec3 uPourC; uniform float uTime, uBase, uFull, uLevel, uCap, uWall, uClouds, uFoam, uIceS;
uniform vec3 uC[5]; uniform vec2 uH[5]; uniform sampler2D uTop; uniform int uIce; uniform vec3 uIceP[8]; uniform mat3 uIceM[8];
vec3 toRoom(vec3 d){ return vec3(d.x * uSpin.x + d.z * uSpin.y, d.y, d.z * uSpin.x - d.x * uSpin.y); }
vec3 toGlass(vec3 d){ return vec3(d.x * uSpin.x - d.z * uSpin.y, d.y, d.z * uSpin.x + d.x * uSpin.y); }
float box(float v, float c, float w, float s){ return smoothstep(c - w - s, c - w + s, v) * (1. - smoothstep(c + w - s, c + w + s, v)); }
float fres(float c){ return .04 + .96 * pow(1. - clamp(c, 0., 1.), 5.); }
/* The studio: walls in the colour of the page, a tall window on the left, a slim lamp on the right, a big soft one above. */
vec3 room(vec3 d){
  d = toRoom(d); float a = atan(d.x, d.z);
  vec3 c = mix(uBg * .50, mix(uBg, vec3(1.), .5) * 1.06, smoothstep(-.7, .6, d.y));
  c *= 1. - .55 * box(abs(a), 1.95, .16, .12) * (1. - smoothstep(.5, .9, d.y)); // black flags give the glass its dark outline
  c += vec3(1., .985, .95) * (box(a, -1.30, .17, .02) * box(d.y, .10, .72, .05) * mix(1.5, 3.4, smoothstep(-.5, .6, d.y)) + box(a, 1.62, .055, .015) * box(d.y, .10, .72, .05) * 2.2 + smoothstep(.72, .9, d.y) * 1.3);
  return c;
}
vec2 cone(vec3 o, vec3 d, vec2 s){
  float r = s.x + s.y * o.y, a = d.x * d.x + d.z * d.z - s.y * s.y * d.y * d.y, b = o.x * d.x + o.z * d.z - s.y * d.y * r, c = o.x * o.x + o.z * o.z - r * r, D = b * b - a * c;
  if (D < 0.) return vec2(1e4, -1.); D = sqrt(D); return vec2(-b - D, -b + D) / a;
}
vec3 coneN(vec3 p, vec2 s){ return normalize(vec3(p.x, -s.y * (s.x + s.y * p.y), p.z)); }

vec3 layer(vec3 p){
  float w = n3(p * vec3(.30, .20, .30) + vec3(0., uTime * .016, 3.)) - .5, v = n3(p * vec3(.95, .42, .95) + w * 2.4 + vec3(0., uTime * .03, 0.)) - .5, u = n3(p * vec3(2.4, 1., 2.4) + v * 3.) - .5;
  float f = (p.y - uBase) / (uFull - uBase), g = f + (w * .55 + v * .40 + u * .20) * uClouds * uDone;
  vec3 c = mix(uC[0], uC[1], smoothstep(uH[0].x - uH[0].y, uH[0].x + uH[0].y, f + (w * .1 + v * .05)));
  c = mix(c, uC[2], smoothstep(uH[1].x - uH[1].y, uH[1].x + uH[1].y, g)); c = mix(c, uC[3], smoothstep(uH[2].x - uH[2].y, uH[2].x + uH[2].y, g));
  float line = smoothstep(uH[3].x - uH[3].y, uH[3].x + uH[3].y, f + u * .012);
  if (uFoam > .5 && line > 0.) { float b = n3(p * 9.) * .5 + n3(p * 19.) * .5; c = mix(c, uC[4] * (1. - .16 * smoothstep(.5, .75, b)) * mix(vec3(.93, .86, .78), vec3(1.), smoothstep(0., .07, f - uH[3].x)), line); }
  return c;
}
/* Light inside a milky drink: soft, brighter towards the window, a little darker where the glass turns away. */
vec3 body(vec3 c, vec3 n, float up){ n = toRoom(n); float k = .80 + .26 * dot(n.xz, normalize(vec2(-.75, .55))) + .16 * n.z; k *= mix(.80, 1.06, up); return c * k * mix(vec3(1.), pow(c + .02, vec3(-.12)), .5); }

#ifdef ICE
/* Ray against a box with rounded edges, after Inigo Quilez (MIT). */
float rbox(vec3 ro, vec3 rd, vec3 s, float r){
  vec3 m = 1. / rd, n = m * ro, k = abs(m) * (s + r), a = -n - k, b = -n + k; float tN = max(max(a.x, a.y), a.z), tF = min(min(b.x, b.y), b.z); if (tN > tF || tF < 0.) return -1.;
  vec3 pos = ro + tN * rd, sg = sign(pos); ro *= sg; rd *= sg; pos = abs(pos) - s; pos = max(pos.xyz, pos.yzx); if (min(min(pos.x, pos.y), pos.z) < 0.) return tN;
  vec3 oc = ro - s, dd = rd * rd, oo = oc * oc, od = oc * rd; float q = r * r, t = 1e20;
  { float e = od.x + od.y + od.z, h = e * e - (oo.x + oo.y + oo.z - q); if (h > 0.) t = -e - sqrt(h); }
  { float g = dd.y + dd.z, e = od.y + od.z, h = e * e - g * (oo.y + oo.z - q); if (h > 0.) { h = (-e - sqrt(h)) / g; if (h > 0. && h < t && abs(ro.x + rd.x * h) < s.x) t = h; } }
  { float g = dd.z + dd.x, e = od.z + od.x, h = e * e - g * (oo.z + oo.x - q); if (h > 0.) { h = (-e - sqrt(h)) / g; if (h > 0. && h < t && abs(ro.y + rd.y * h) < s.y) t = h; } }
  { float g = dd.x + dd.y, e = od.x + od.y, h = e * e - g * (oo.x + oo.y - q); if (h > 0.) { h = (-e - sqrt(h)) / g; if (h > 0. && h < t && abs(ro.z + rd.z * h) < s.z) t = h; } }
  return t > 1e19 ? -1. : t;
}
float ice(vec3 ro, vec3 rd, float far, out int id){
  id = -1; float R = uIceS * .38;
  for (int i = 0; i < uIce; i++) { vec3 c = ro - uIceP[i]; float b = dot(c, rd); if (dot(c, c) - b * b > uIceS * uIceS * 2.6) continue; vec3 o = uIceM[i] * c, d = uIceM[i] * rd; float t = rbox(o, d, vec3(uIceS - R), R); o = abs(o + d * t); if (t > 1e-3 && t < far && max(o.x, max(o.y, o.z)) < uIceS + .01) { far = t; id = i; } }
  return id < 0 ? 1e4 : far;
}
vec3 iceN(vec3 p, int i){ // melting has left the faces a little uneven
  vec3 q = uIceM[i] * (p - uIceP[i]), s = q * .9 + float(i) * 5.; return normalize(normalize(sign(q) * max(abs(q) - uIceS * .62, 0.)) + (vec3(n3(s), n3(s + 11.), n3(s + 23.)) - .5) * .42) * uIceM[i]; }
/* Colour of a cube: clear at the skin with a cloudy heart, showing the drink that lies behind it. */
vec3 iceColor(vec3 p, vec3 rd, vec3 n, int id, vec3 drink, float wet){
  vec3 r = refract(rd, n, 1. / 1.31), q = uIceM[id] * (p - uIceP[id]) / uIceS, e = uIceM[id] * r, k = (sign(e) - q) / e;
  float len = clamp(min(k.x, min(k.y, k.z)), 0., 2.4), under = max(wet, smoothstep(uLevel + .5, uLevel - .3, p.y + r.y * len * uIceS)); vec3 mid = q + e * len * .5, m = abs(q + e * len);
  float face = k.y < min(k.x, k.z) ? 1.10 : k.x < k.z ? .66 : .86; vec3 back = mix((room(r) * .95 + vec3(.10, .115, .13)) * face, drink * (.6 + .6 * face), under), a = smoothstep(.72, .9, m); // the far edges show through
  back = mix(back, back * .74 + .05, clamp(a.x * a.y + a.y * a.z + a.z * a.x, 0., 1.) * .5);
  float heart = exp(-dot(mid, mid) * 2.6) * (.35 + .9 * smoothstep(.35, .7, n3(mid * 2.6 + float(id) * 3.7)));
  return mix(back, mix(vec3(.97, .98, 1.) * mix(.92, 1.05, n.y * .5 + .5), sqrt(drink) * .95, wet), clamp(heart * .46 + .04, 0., .8));
}
#endif
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
/* Cold drops on the outside: small domes, the large ones have begun to run. Returns slope and cover. */
vec3 drops(vec2 uv, float cell, float share, float tall){
  vec2 g = floor(uv / cell), f = fract(uv / cell), c = vec2(.32 + .36 * hash(g + 7.1), .32 + .36 * hash(g + 3.7)), d = f - c;
  float r = (.10 + .22 * hash(g + 1.9)) * tall, l = length(d * vec2(1., d.y > 0. ? tall : 1.)) / r;
  return hash(g + cell * 91.) < share && l < 1. ? vec3(d / r * vec2(1., tall), 1.) * smoothstep(1., .82, l) : vec3(0.);
}
void main(){
  // 1. Where does the ray go after the outside of the glass? Into the drink, into the air above it, or only through solid glass.
  vec3 rd = normalize(vP - vEye), P = vP, N = normalize(vN), flatN, ro = P + rd * 1e-3, dir = rd; if (dot(N, rd) > 0.) N = -N; flatN = N;
  bool top = P.y > uCap - .001 && length(P.xz) < uIn.x + uIn.y * uCap - .004, liquid = false, solid = false; float f = 0., g = 0., thick = 0., fog = 0., wet = 0.; vec3 inner = vec3(0., 1., 0.);
  if (!top) {
#ifdef ICE
    float cold = smoothstep(uBase - .2, uBase + .8, P.y) * smoothstep(uLevel + .9, uLevel - .3, P.y), some; vec2 uv = vec2(atan(P.x, P.z) * 3.7, P.y); some = n3(vec3(uv * 1.3, 7.));
    vec3 d = drops(uv, .98, .34, .55), d2 = drops(uv + 3.3, .36, .50 * some, .8), d3 = drops(uv + 1.7, .16, .62 * some, 1.); d = (d.z > .1 ? d : d2.z > .1 ? d2 : d3) * cold;
    wet = d.z; fog = cold * (1. - wet) * (.03 + .08 * smoothstep(.4, .75, n3(vec3(uv * .8, 4.)))); N = normalize(N + (normalize(vec3(P.z, 0., -P.x)) * d.x + vec3(0., d.y, 0.)) * .75);
#endif
    f = min(fres(-dot(N, rd)), .72); dir = refract(rd, N, 1. / 1.5);
    if (P.y < uLevel) { ro = P + dir * min(uWall / max(-dot(dir, flatN), .2), uWall * 3.); liquid = ro.y > uBase && P.y > uBase; solid = !liquid; dir = liquid ? refract(dir, flatN, 1.5 / 1.33) : dir; }
    else {
      float h = cone(P, dir, uIn).x; vec3 q = P + dir * h, r2; inner = coneN(q, uIn); solid = h > 1e3 || h < -1e-3 || q.y > uCap;
      if (!solid) { r2 = refract(dir, inner, 1.5); thick = .05 + .22 * pow(1. + dot(flatN, rd), 2.5); g = dot(r2, r2) < .1 ? 1. : fres(-dot(dir, inner)); inner = reflect(dir, inner); dir = g < 1. ? r2 : dir; ro = q + dir * .002; }
    }
  }
  // 2. What does it meet there?
  float R = uIn.x + uIn.y * uLevel, ts = 1e4, tw = 1e4, ti = 1e4; bool lid = false, out1 = false; int id = -1;
  if (!liquid && !solid) { ts = dir.y < 0. ? (uLevel - ro.y) / dir.y : 1e4; tw = max(cone(ro, dir, uIn).y, 0.); out1 = !top && dir.y > 0. && (uCap - ro.y) / dir.y < min(tw, ts); lid = ts < tw; }
#ifdef ICE
  if (!solid) ti = ice(ro, dir, liquid ? 2.2 : min(ts, tw), id);
#endif
  // The thin stream that is being poured stands in the middle of the glass.
  float tp = !liquid && !solid && uPour > 0. ? cone(ro, dir, vec2(uPour, 0.)).x : 1e4; { float y = ro.y + dir.y * tp; if (tp < 0. || y < uPourLo || y > uPourHi || tp > min(ti, min(ts, tw))) tp = 1e4; }
  bool cube = id >= 0 && tp > 1e3; vec3 hit = ro + dir * (liquid ? 0. : min(ti, min(ts, tw)));
  vec3 at = solid ? vec3(P.x, uBase + .3, P.z) : cube && !liquid ? vec3(hit.x, uLevel - .5, hit.z) : lid ? hit - vec3(0., .1, 0.) : hit;
  vec3 c = layer(at), c2 = layer(liquid ? ro + dir * .5 + vec3(0., (N.y - flatN.y) * 1.4, 0.) : at + dir * .4), col = vec3(0.); float a = 1., up = clamp((hit.y - uBase) / (uFull - uBase), 0., 1.);
  // 3. Its colour.
  if (solid) {
    float tb = dir.y < 0. ? (.02 - P.y) / dir.y : 1e4, t = max(cone(P, dir, uOut).y, 0.); vec3 E = P + dir * min(tb, t), away = -coneN(E, uOut), o = refract(dir, away, 1.5); bool shut = dot(o, o) < .1; vec3 side = room(shut ? reflect(dir, away) : o);
    if (P.y > uBase + .5) { col = side * (shut ? .62 : .76); a = .82; }
    else {
      float rr = length(E.xz) / (uOut.x + .01); vec3 e2 = E - vec3(dir.x, 0., dir.z) / min(dir.y, -.05) * uBase;
      vec3 floorC = mix(uUnder * mix(.55, .95, smoothstep(.2, 1., rr)), length(e2.xz) < uIn.x ? c * .72 : uBg * .9, .45) + (uUnder * .5 + .12) * box(rr, .80, .05, .05) - uUnder * .30 * box(rr, .93, .03, .03);
      col = tb < t ? floorC : mix(side, shut ? c : uUnder, shut ? .25 : .5) * .88;
      col = mix(col, c * mix(vec3(.74), c, .5), smoothstep(uBase - .34, uBase - .02, P.y) * .8); col = mix(col, col * 1.25 + .08, box(P.y, uBase - .42, .03, .05)); col *= exp(-min(t, tb) * vec3(.03, .018, .024));
    }
  } else if (liquid) {
    col = body(mix(c, c2, .4 + .2 * wet), flatN, up);
  } else if (tp < 1e3) {
    vec3 q = ro + dir * tp; col = uPourC * (.62 + .5 * max(dot(normalize(vec3(q.x, 0., q.z)), toGlass(normalize(vec3(-.8, 0., .5)))), 0.));
  } else if (!cube && lid) { // the drink from above
    vec2 uv = vec2(hit.x, -hit.z) / R * .4975 + .5; float e = 2.4 / 1024., wall = smoothstep(R * .97, R, length(hit.xz)), shade = mix(1., .72, smoothstep(.55, 1., length(hit.xz) / R)); vec4 s = textureLod(uTop, uv, 0.);
    vec2 sl = vec2(textureLod(uTop, uv + vec2(e, 0.), 0.).a - textureLod(uTop, uv - vec2(e, 0.), 0.).a, textureLod(uTop, uv + vec2(0., e), 0.).a - textureLod(uTop, uv - vec2(0., e), 0.).a); vec3 n = normalize(vec3(-sl.x * 45. - hit.x / R * wall * .6, 1., sl.y * 45. - hit.z / R * wall * .6)); float shine = .14;
#ifdef ICE
    n = normalize(n + (vec3(n3(vec3(hit.xz * .7, uTime * .2)), .5, n3(vec3(hit.zx * .7, uTime * .2 + 5.))) - .5) * .22); if (uFoam < .5) { s.rgb = mix(s.rgb, c, .7); shine = .38; }
    for (int i = 0; i < uIce; i++) shade *= mix(.62, 1., smoothstep(uIceS * .7, uIceS * 1.75, length(hit - uIceP[i]))); // cubes darken the drink around them
#endif
    s.rgb = mix(c, s.rgb, uDone);
    col = s.rgb * (.72 + .5 * max(dot(n, toGlass(uKey)), 0.)) * shade + room(reflect(dir, n)) * fres(-dot(dir, n)) * shine;
  } else if (out1) a = 0.;
  else if (!cube) { // the far wall: thin tint and two faint reflections
    vec3 n = -coneN(hit, uIn); float w = fres(-dot(n, dir)), t2 = .10 + .10 * pow(1. + dot(n, dir), 2.); col = room(reflect(dir, n)) * (w + .02) + uBg * .3 * t2; a = w + .03 + t2;
  }
#ifdef ICE
  if (cube) {
    vec3 p = ro + dir * ti, n = iceN(p, id), i = iceColor(p, dir, n, id, body(liquid ? c2 : c, n, .9), liquid ? 1. : 0.), l = reflect(dir, n);
    if (liquid) { i = mix(i, i * .72, pow(1. - abs(dot(n, dir)), 2.)) + .10 * pow(max(dot(n, toGlass(vec3(-.6, .6, .5))), 0.), 3.); col = mix(col, i, exp(-ti * 2.1) * .8); }
    else { col = mix(i, room(l), fres(-dot(n, dir))) + room(l) * .07 + pow(max(dot(l, toGlass(normalize(vec3(-.55, .8, .25)))), 0.), 40.) * 1.2; a = 1.; }
  }
#endif
  // 4. Back out through the wall.
  if (liquid) {
    float line = uLevel - P.y; col *= 1. - .30 * smoothstep(.16, .02, line) + .22 * smoothstep(.30, .16, line) * smoothstep(.10, .16, line); // the edge of the drink climbs the glass
    col *= mix(1., .80, pow(1. + dot(flatN, rd), 3.)); col = mix(col, mix(col, vec3(1.), .55), fog); col *= mix(1., .82 + .55 * clamp(.35 - dot(N, toGlass(normalize(vec3(.2, .9, .3)))), 0., 1.), wet);
  }
  if (g > 0.) { col = mix(col, room(inner), g); a = mix(a, 1., g); }
  col = col * (1. - thick) + uBg * .55 * thick; a = mix(a, 1., thick);
  if (!top) { col = mix(col, vec3(.8), liquid ? 0. : fog * .5); col = col * (1. - f) + room(reflect(rd, N)) * f + wet * pow(max(dot(reflect(rd, N), toGlass(normalize(vec3(-.5, .75, .45)))), 0.), 60.) * 1.4; a = max(a, max(f, fog * .4)); }
  a = clamp(max(a, max(col.r, max(col.g, col.b)) * .9), .001, 1.); gl_FragColor = vec4(col / a, 1.); // the page is mixed in after encoding, so the share comes last
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor *= a;
}
`,ao=`
varying vec2 vUv; uniform float uTime, uAmount;
void main(){
  float y = vUv.y, sway = (n3(vec3(vUv.y * 1.8 - uTime * .22, 2., uTime * .08)) - .5) * .42 * y, x = (vUv.x - .5 - sway) * 2.;
  float a = n3(vec3(x * 2.2 + sway * 4., y * 2.4 - uTime * .30, uTime * .10)), b = n3(vec3(x * 5. - a * 2.5, y * 4.2 - uTime * .46, 5. + uTime * .12));
  float wisp = smoothstep(.42, .95, a * .65 + b * .55) * smoothstep(1., .15, abs(x) / (.35 + .6 * y)) * smoothstep(0., .12, y) * smoothstep(1., .25, y);
  gl_FragColor = vec4(vec3(1.), wisp * .50 * uAmount);
}
`,Q=(l,r,n=0)=>new Wt(l,r,n),ce=Gt.lerp,et=20,st=l=>new Qt(l.map(([r,n])=>Q(r,n)),!1,"centripetal"),re=(l,r)=>st(l).getPoints(r).map(n=>new le(Math.max(n.x,0),n.y)),tt=Q(-.62,.86,-.3).normalize(),Be={demitasse:{cup:[[0,.55],[1.35,.5],[1.5,.12],[1.66,0],[1.86,.05],[1.98,.3],[2.2,.66],[2.66,1.5],[2.98,2.9],[3.14,4.5],[3.2,5.4],[3.15,5.62],[3.02,5.7],[2.88,5.62],[2.8,5.35],[2.72,4.3],[2.52,2.8],[2.16,1.6],[1.4,1],[0,.86]],saucer:[[0,.32],[2.1,.3],[2.3,0],[2.65,0],[2.85,.25],[4,.62],[5.3,1.18],[5.95,1.6],[6.04,1.74],[5.97,1.84],[5.8,1.82],[5.1,1.42],[3.8,.92],[2.75,.62],[2.3,.5],[2.1,.46],[0,.46]],handle:[[2.95,4.75],[3.7,5.02],[4.55,4.85],[4.95,4.1],[4.6,3.1],[3.75,2.35],[2.85,1.95]],grip:[.26,.4],sit:.44,level:4.55,dome:.05,outside:"#b8471b",spoon:.8,fit:[14.2,9.6],aim:2.7,tilt:34,turn:-.55},bowl:{cup:[[0,.6],[2.2,.55],[2.42,.14],[2.62,0],[2.9,.05],[3.02,.34],[3.24,.7],[3.95,1.2],[4.62,2.15],[5.02,3.45],[5.24,4.9],[5.33,6.05],[5.28,6.28],[5.15,6.36],[5.01,6.28],[4.94,6],[4.84,4.8],[4.62,3.45],[4.2,2.35],[3.4,1.5],[2,1.08],[0,1]],saucer:[[0,.36],[2.9,.34],[3.15,0],[3.6,0],[3.85,.3],[5.4,.78],[7.1,1.42],[7.92,1.9],[8.04,2.06],[7.96,2.17],[7.76,2.14],[6.9,1.7],[5.2,1.08],[3.8,.72],[3.3,.56],[3.05,.5],[0,.5]],handle:[[5,5.1],[5.95,5.45],[7,5.25],[7.42,4.35],[6.95,3.2],[5.9,2.4],[4.5,1.95]],grip:[.32,.55],sit:.48,level:5.75,dome:.3,outside:"#fdfaf4",spoon:1.06,fit:[18.8,11.6],aim:3.1,tilt:37,turn:-.5},tulip:{cup:[[0,.6],[2,.55],[2.2,.14],[2.38,0],[2.64,.05],[2.78,.34],[3.05,.72],[3.78,1.3],[4.24,2.35],[4.43,3.6],[4.5,4.9],[4.53,6],[4.49,6.24],[4.36,6.33],[4.22,6.25],[4.17,5.95],[4.12,4.8],[4.02,3.6],[3.78,2.45],[3.2,1.6],[1.9,1.12],[0,1.02]],saucer:[[0,.36],[2.5,.34],[2.75,0],[3.2,0],[3.4,.3],[4.8,.62],[6.3,1.1],[7.02,1.46],[7.14,1.6],[7.06,1.72],[6.86,1.7],[6.1,1.36],[4.7,.9],[3.45,.66],[2.95,.54],[2.7,.48],[0,.48]],handle:[[4.3,5.2],[5.2,5.5],[6.15,5.25],[6.5,4.4],[6.15,3.3],[5.2,2.5],[3.9,2.05]],grip:[.3,.52],sit:.46,level:5.65,dome:.12,outside:"#5f7f8c",spoon:0,fit:[16.8,11.4],aim:3.1,tilt:42,turn:-.42}},ro={latte:{out:[[2.55,0],[2.78,.12],[2.9,.42],[2.96,1.2],[3.18,4],[3.5,8],[3.86,12.4],[3.98,14]],wall:.24,base:1.15,lip:14.2,level:13,dome:.2,fit:[11,16.4],aim:7,tilt:15},istikan:{out:[[1.95,0],[2.2,.1],[2.38,.42],[2.5,1.3],[2.36,2.7],[2.06,4.1],[2.02,5.1],[2.26,6.6],[2.66,8.2],[2.78,8.7]],wall:.17,base:.85,lip:8.86,level:7.75,dome:.05,sit:.5,saucer:!0,fit:[11.6,11.8],aim:4.7,tilt:21},tumbler:{out:[[3.1,0],[3.38,.12],[3.52,.5],[3.58,1.4],[3.84,5],[4.14,9],[4.26,10.6]],wall:.26,base:1.35,lip:10.8,level:9.35,dome:0,ice:[2.55,4,1.72],fit:[11,13],aim:5.3,tilt:19},tall:{out:[[2.6,0],[2.88,.12],[3.02,.5],[3.06,1.4],[3.2,6],[3.4,11],[3.5,13.4]],wall:.24,base:1.25,lip:13.6,level:12.1,dome:0,ice:[2.3,3,1.42],fit:[11,15.8],aim:6.7,tilt:16}},ot=[[0,.34],[1.9,.32],[2.1,0],[2.45,0],[2.65,.26],[3.7,.55],[4.7,.98],[5.2,1.34],[5.28,1.46],[5.2,1.56],[5.05,1.53],[4.6,1.22],[3.6,.8],[2.8,.6],[2.5,.54],[2.3,.5],[0,.5]],Le=Array.from({length:150},(l,r)=>{const n=Math.sqrt((r+.5)/150),p=r*2.39996;return[n*Math.cos(p),n*Math.sin(p),Math.sqrt(1-n*n)]}),ve=(l,r=0)=>l.slice(1).flatMap((n,p)=>[l[p].x,l[p].y+r,n.x,n.y+r]);function io(l,r,n,p,i,u,g){for(let m=0;m<g.length;m+=4){const d=g[m],f=g[m+1],N=g[m+2],E=g[m+3];if(Math.abs(E-f)<.002){const H=(f-r)/i;if(H>.03){const Y=Math.hypot(l+p*H,n+u*H);if(Y>Math.min(d,N)&&Y<Math.max(d,N))return!0}continue}const L=(N-d)/(E-f),b=d+L*(r-f),k=p*p+u*u-L*L*i*i,F=l*p+n*u-b*L*i,P=l*l+n*n-b*b,T=F*F-k*P;if(T<0||Math.abs(k)<1e-9)continue;const R=Math.sqrt(T);for(let H=-1;H<2;H+=2){const Y=(-F+H*R)/k,ee=(r+i*Y-f)/(E-f);if(Y>.03&&ee>=0&&ee<=1&&b+L*i*Y>0)return!0}}return!1}function Pe(l,r,n=l.attributes.position.count,p=1){const i=l.attributes.position,u=l.attributes.normal,g=new Float32Array(i.count);r=Float32Array.from(r);for(let m=0;m<n;m++){const d=Q(u.getX(m),u.getY(m),u.getZ(m)),f=Q(0,0,0).crossVectors(Math.abs(d.y)>.9?Q(1,0):Q(0,1),d).normalize(),N=Q(0,0).crossVectors(d,f);let E=0;const L=i.getX(m)+d.x*.02,b=i.getY(m)+d.y*.02,k=i.getZ(m)+d.z*.02;for(let F=0;F<Le.length;F+=p){const[P,T,R]=Le[F],H=f.x*P+N.x*T+d.x*R,Y=f.y*P+N.y*T+d.y*R,ee=f.z*P+N.z*T+d.z*R;E+=io(L,b,k,H,Y,ee,r)?.46:Y<0?.8:1}g[m]=E/Math.ceil(Le.length/p)}for(let m=n;m<i.count;m++)g[m]=g[m%n];return l.setAttribute("ao",new at(g,1)),l}const he=(l,r,n=112)=>Pe(new nt(l,n),r,l.length);function xe(l,r){const n=l.attributes.position,p=new j,i=new Float32Array(n.count*3);for(let u=0;u<n.count;u++)p.set(r(Math.hypot(n.getX(u),n.getZ(u)),n.getY(u),u)).toArray(i,u*3);return l.setAttribute("color",new at(i,3)),l}function no(l,[r,n],p=48,i=16){const u=st(l),g=[],m=[],d=Q(0,0),f=Q(0,0);for(let b=0;b<=p;b++){const k=b/p,F=1+.75*Math.exp(-k*16)+1.1*Math.exp(-(1-k)*14);u.getPointAt(k,d),u.getTangentAt(k,f);for(let P=0;P<i;P++){const T=P/i*Math.PI*2,R=Math.cos(T)*r*F,H=Math.sin(T)*n*F;if(g.push(d.x-f.y*R,d.y+f.x*R,H),b<p){const Y=b*i+P,ee=b*i+(P+1)%i;m.push(Y,Y+i,ee,ee,Y+i,ee+i)}}}const N=new rt;N.setAttribute("position",new it(g,3)),N.setIndex(m),N.computeVertexNormals();const E=N.attributes.normal,L=Q(0,0);for(let b=0;b<=p;b++){const k=b/p,F=Math.max(Z(k,.1,0),Z(k,.88,1));if(F)for(let P=0;P<i;P++){const T=b*i+P;L.set(E.getX(T),E.getY(T),E.getZ(T)).lerp(d.set(g[T*3],0,g[T*3+2]).normalize(),F*.85).normalize(),E.setXYZ(T,L.x,L.y,L.z)}}return N}function so(l=90,r=24){const n=[],p=[];for(let u=0;u<=l;u++){const g=.5-.5*Math.cos(Math.PI*u/l),m=g/.29,d=Math.sqrt(Math.max(0,1-((m-.45)/(m<.45?.45:.66))**2)),f=(.15+.25*Z(g,.5,.95))*Z(m,.45,1)*Math.sqrt(Math.max(0,1-Math.max(0,(g-.965)/.035)**2)),N=((1.05*d)**4+f**4)**.25,E=.55*d**1.6,L=.75*Z(g,.2,.52)-.35*Z(g,.5,1),b=ce(.11,.06,d)*Math.min(1,N/.15);for(let k=0;k<r;k++){const F=k/r*Math.PI*2,P=Math.cos(F);if(n.push(11*g,L+(.06*(1-d)-E)*(1-P*P)+Math.sin(F)*b,P*N),u<l){const T=u*r+k,R=u*r+(k+1)%r;p.push(T,R,T+r,R,R+r,T+r)}}}const i=new rt;return i.setAttribute("position",new it(n,3)),i.setIndex(p),i.computeVertexNormals(),i}function mo(l){Ye.shadowmap_pars_fragment=$t+Ye.shadowmap_pars_fragment.replace("shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );","shadow = areaShadow( shadowMap, shadowCoord.xyz );");const r=It(l,{fov:et,near:5,far:260,shadows:!0,minDpr:1,maxDpr:1.75});if(!r)return null;const{scene:n,camera:p,renderer:i}=r;i.shadowMap.type=At,i.toneMapping=qt,n.environment=Ct(i,{base:10196622,panels:[{pos:[-10,-3,4],size:[2.6,21],power:14},{pos:[10,-3,1.5],size:[.9,20],power:14},{pos:[-2,7,-9],size:[10,4.5],power:5},{pos:[3,3,12],size:[9,9],power:1.6},{pos:[2,12,1],size:[9,6],power:4}]}),n.environmentIntensity=.62;const u=new Nt(16774114,2.5);u.position.copy(tt).multiplyScalar(60),u.castShadow=!0,u.shadow.mapSize.set(1024,1024),u.shadow.normalBias=.09,Object.assign(u.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:20,far:100});const g=new Dt(16777215,16777215,.45);n.add(u,g);const m=new Uint8Array(32**3);for(let t=0,e=7;t<m.length;t++)e=e*16807%2147483647,m[t]=e>>8;const d=new Ft(m,32,32,32);d.format=Rt,d.minFilter=d.magFilter=Bt,d.wrapS=d.wrapT=d.wrapR=Lt,d.unpackAlignment=1,d.needsUpdate=!0;const f={uNoise:{value:d},uTime:{value:0},uBg:{value:new j("#d99355")},uTable:{value:new j},uKey:{value:tt}},N=new Ut,E=new Xe(-1,1,1,-1,0,1),L=new de({vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }",fragmentShader:ke+eo,depthTest:!1,blending:Ke,uniforms:{...f,uDark:{value:new j},uLight:{value:new j},uMilk:{value:new j},uArtOn:{value:0},uStripes:{value:0}}});N.add(new $(new Me(2,2),L));function b(t,e){const o=L.uniforms;o.uDark.value.set(e.dark),o.uLight.value.set(e.light),o.uMilk.value.set(e.white),o.uArtOn.value=e.art,o.uStripes.value=e.stripes,i.setRenderTarget(t),i.render(N,E),i.setRenderTarget(null)}const k=new Re(256,256,{type:Ze,depthBuffer:!1}),F={value:k.texture},P=matchMedia("(max-width: 700px)").matches?512:1024,T=()=>new Re(P,P,{type:Ze,depthBuffer:!1,generateMipmaps:!0,minFilter:Jt,anisotropy:4}),R=(t,e="")=>{const o=new(t.specularIntensity?Et:Qe)(t);return o.onBeforeCompile=c=>{c.uniforms.uNoise=f.uNoise,c.vertexShader=c.vertexShader.replace("#include <common>",`#include <common>
attribute float ao; varying float vAo; varying vec3 vSpot;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vAo = ao; vSpot = position;`),c.fragmentShader=c.fragmentShader.replace("#include <common>",`#include <common>
varying float vAo; varying vec3 vSpot;
${ke}`).replace("#include <normal_fragment_maps>",e).replace("#include <map_fragment>",t.map?"vec2 on = (vMapUv - .5) * 2.; float done = uWay > .5 ? smoothstep(0., .2, uDone * 2.4 - on.y - 1.15) : smoothstep(0., .16, uDone * 1.25 - length(on)); diffuseColor.rgb *= mix(texture2D(uPlain, vMapUv).rgb, texture2D(map, vMapUv).rgb, done);":"").replace("#include <aomap_fragment>","reflectedLight.indirectDiffuse *= pow(vec3(vAo), vec3(1.05, 1.2, 1.35)); float seen = smoothstep(.25, .85, vAo); reflectedLight.indirectSpecular *= seen;")},o.customProgramCacheKey=()=>e,o},H=R({vertexColors:!0,roughness:.19},`
    vec3 mineral = vSpot * 8.;
    float flake = smoothstep(.76, .94, n3(mineral * 1.75));
    float glaze = n3(vSpot * 1.6) - .5;
    diffuseColor.rgb *= (1. + glaze * .16) * mix(vec3(1.), vec3(.63,.49,.4), flake);
    vec3 ripple = vec3(glaze, n3(mineral + 5.) - .5, n3(vSpot * 2. + 9.) - .5);
    normal = normalize(normal + ripple * .022);
  `),Y=new Qe({color:14276304,metalness:1,roughness:.17,envMapIntensity:1.5}),ee=R({color:16777215,roughness:.75,vertexColors:!0},"vec3 grain = vec3(n3(vSpot * 16.), n3(vSpot * 16. + 9.), n3(vSpot * 16. + 21.)) - .5; normal = normalize(normal + grain * .75);"),lt="float e = 1.6 / 1024.; vec2 slope = vec2(texture2D(map, vMapUv + vec2(e, 0.)).a - texture2D(map, vMapUv - vec2(e, 0.)).a, texture2D(map, vMapUv + vec2(0., e)).a - texture2D(map, vMapUv - vec2(0., e)).a); vec3 tilt = (viewMatrix * vec4(TURN(slope), 0.)).xyz; normal = normalize(normal - tilt * 45. * done);",Te=88,Ie=48,Ue=new Me(Te,Ie).rotateX(-Math.PI/2),Ce=new Re(660,360,{depthBuffer:!1}),me=new Xe(-Te/2,Te/2,Ie/2,-Ie/2,1,50);me.position.y=40,me.lookAt(0,0,0),me.layers.set(1);const ge=new $(Ue,new Ot({opacity:1,blending:Ke}));ge.material.defines={FLOOR:1},ge.receiveShadow=!0,ge.layers.set(1),u.layers.enable(1);const Oe=new $(Ue,new de({uniforms:{uTable:f.uTable,uShade:{value:Ce.texture}},transparent:!0,depthWrite:!1,vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }",fragmentShader:"varying vec2 vUv; uniform sampler2D uShade; uniform vec3 uTable; float at(float x, float y){ return texture2D(uShade, vUv + vec2(x / 660., y / 360.)).a; } void main(){ gl_FragColor = vec4(uTable * .2, (at(0., 0.) + at(1.6, .7) + at(-.7, 1.6) + at(-1.6, -.7) + at(.7, -1.6) + at(2.6, -2.2) + at(-2.6, 2.2) + at(2.2, 2.6) + at(-2.2, -2.6)) * .038); }"}));Oe.renderOrder=-2,n.add(ge,Oe),i.shadowMap.autoUpdate=!1,r.render=()=>{!D||Ne||!ne&&performance.now()<De||(De=performance.now()+(r.reduced?180:30),i.shadowMap.needsUpdate=ne>0,i.render(n,p),ne>0&&(i.setRenderTarget(Ce),i.render(n,me),i.setRenderTarget(null),ne--),l.classList.contains("live")||l.classList.add("live"))};const Ae={uColor:{value:new j},uTime:f.uTime},ct=new j,fe=new $(new _t(1,1,1,20,40,!0).translate(0,.5,0),new de({uniforms:Ae,vertexShader:"varying vec3 vN; uniform float uTime; void main(){ vN = normal; vec4 w = modelMatrix * vec4(position, 1.); w.xz = modelMatrix[3].xz + position.xz * (.125 + .02 * sin(w.y * 1.7 + uTime * 9.) + .012 * sin(w.y * 4.1 + uTime * 14.)); gl_Position = projectionMatrix * viewMatrix * w; }",fragmentShader:`varying vec3 vN; uniform vec3 uColor; void main(){ vec3 n = normalize(vN); gl_FragColor = vec4(uColor * (.62 + .5 * max(dot(n, normalize(vec3(-.8, 0., .5))), 0.)) + pow(max(dot(n, normalize(vec3(-.45, 0., .9))), 0.), 30.) * .35, 1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));fe.visible=!1,fe.frustumCulled=!1,n.add(fe);const _e=Pe(xe(new Tt(1.35,1.1,1.35,4,.16),()=>"#fffdf8"),[],void 0,10),ut=so(),dt=new Me(1,1).translate(0,.5,0);function Ee(t,e,o){const c=new Je,z=re([[0,0],[o*.6,0],[o,0],[o*1.3,0],[o*2,0],[o*3.4,0]],60).reverse(),x=new $(he(z,e,64),new de({uniforms:{uTable:f.uTable,uFar:{value:o*3.4}},transparent:!0,depthWrite:!1,vertexShader:"attribute float ao; varying float vAo; varying float vR; void main(){ vAo = ao; vR = length(position.xz); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",fragmentShader:"varying float vAo; varying float vR; uniform vec3 uTable; uniform float uFar; void main(){ float grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) - .5; gl_FragColor = vec4(uTable * .22, clamp((1. - vAo) * .82, 0., .8) * smoothstep(uFar, uFar * .4, vR) + grain * .012); }"}));x.renderOrder=-1,x.position.y=.01,c.add(x),n.add(c),c.visible=!1;const h=new $(dt,new de({uniforms:{...f,uAmount:{value:0}},vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",fragmentShader:ke+ao,transparent:!0,depthWrite:!1}));return h.renderOrder=5,n.add(h),{...t,group:c,steam:h,x:0,v:0,to:0,fill:0,fillTo:1,spin:t.turn??0,heat:0,key:"",top:T()}}function ft(t){const e=Be[t],o=re(e.cup,132),c=re(e.saucer,84),z=o.reduce((s,w,q)=>w.y>o[s].y?q:s,0),x=o.slice(z).reverse(),h=s=>{const w=Math.max(1,x.findIndex(ze=>ze.y>=s)),q=x[w-1],ae=x[w];return ce(q.x,ae.x,(s-q.y)/(ae.y-q.y||1))},a=h(e.level),I=[{x:a,y:e.level},{x:0,y:e.level}],X=ve(re(e.cup,44)),G=ve(re(e.saucer,34),-e.sit),U=[...X,...G,...ve(I)],B=U.map((s,w)=>s+w%2*e.sit),y=Ee(e,B,e.saucer[3][0]),oe=new Je;oe.position.y=e.sit,y.group.add(oe);const C=(s,w,q=oe)=>{const ae=new $(s,w);return ae.castShadow=ae.receiveShadow=!0,q.add(ae),ae},ue="#fbf7ef",Se=e.outside!=="#fdfaf4";C(xe(he(o,U),(s,w,q)=>q%o.length<z-7&&w>.12?e.outside:ue),H),C(xe(Pe(no(e.handle,e.grip),U,void 0,5),()=>e.outside),H);const J=he(c,B,128);C(xe(J,()=>Se&&t==="tulip"?e.outside:ue),H,y.group);const A=re([[1.004,.09],[.992,.03],[.975,0],[.93,e.dome*.62],[.82,e.dome*.92],[.5,e.dome],[0,e.dome]],50),M=he(A.map(s=>new le(s.x*a,s.y+e.level)),U,96),v=M.attributes.position;for(let s=0;s<v.count;s++){const w=v.getX(s)/a,q=v.getZ(s)/a;v.setXYZ(s,w,v.getY(s)-e.level,q),M.attributes.uv.setXY(s,w*.4975+.5,.5-q*.4975)}y.liquid=C(M,R({map:y.top.texture,roughness:.32,specularIntensity:.55},lt.replace("TURN(slope)","(mat3(uSpin) * vec3(slope.x, 0., -slope.y))"))),y.liquid.castShadow=!1;const V={value:new $e},O={value:1},_={value:0},K=y.liquid.material.onBeforeCompile;if(y.liquid.material.onBeforeCompile=s=>{K(s),Object.assign(s.uniforms,{uSpin:V,uDone:O,uWay:_,uPlain:F}),s.fragmentShader=`uniform mat4 uSpin; uniform float uDone, uWay; uniform sampler2D uPlain;
${s.fragmentShader}`},e.spoon){const s=C(ut,Y,y.group),w=e.saucer[8][0];s.scale.setScalar(e.spoon),s.position.set(-w*.54,e.saucer[8][1]*.72+.6*e.spoon,w*.65),s.rotation.set(-.05,-.1,-.01)}return y.cubes=[0,1].map(s=>{const w=C(_e,ee,y.group),q=e.saucer[8][0];return w.position.set(-q*(s?.71:.69),q*(s?.2:.215)+.5,q*(s?-.02:.29)),w.rotation.set(-.12,s?.5:1.1,-.18),w}),y.apply=s=>{b(y.top,s.top),y.soft=s.top.art?1:.25,_.value=s.top.art===2?1:0},y.frame=(s,w,q)=>{const ae=ce(1.2,e.level,q.level),ze=h(ae);y.liquid.visible=q.level>.012,y.liquid.position.y=ae,y.liquid.scale.set(ze,ce(.1,y.soft,q.art),ze),O.value=q.art,V.value.copy(y.group.matrixWorld)},y}function mt(t){const e=ro[t],o=e.sit??0,c=e.out.at(-1),z=(c[0]-e.out.at(-2)[0])/(c[1]-e.out.at(-2)[1]),x=re([[0,.16],[e.out[0][0]-.5,.12],[e.out[0][0]-.22,.01],...e.out],96),h=[],a=c[0],I=e.wall;for(let A=1;A<=10;A++){const M=A/10*Math.PI;h.push(new le(a-I/2+Math.cos(M)*(I/2),c[1]+Math.sin(M)*(e.lip-c[1])))}const X=[...x,...h,new le(a-I,c[1]-.08),new le(0,c[1]-.08)],G=e.saucer&&re(ot,84),U=ve(re(e.out,26),o).concat(G?ve(re(ot,34)):[]),B=Ee(e,U,G?2.4:e.out[1][0]),y=Q(a-z*c[1],z),oe=e.ice?8:0,C={...f,uTop:{value:B.top.texture},uDone:{value:1},uPour:{value:0},uPourLo:{value:0},uPourHi:{value:0},uPourC:Ae.uColor,uSpin:{value:new le(1,0)},uOut:{value:new le(y.x,y.y)},uIn:{value:new le(y.x-I,y.y)},uBase:{value:e.base},uFull:{value:e.level},uLevel:{value:e.level},uCap:{value:c[1]-.08},uWall:{value:I},uC:{value:Array.from({length:5},()=>new j)},uH:{value:Array.from({length:5},()=>new le)},uClouds:{value:0},uFoam:{value:0},uUnder:{value:G?new j("#fbf7ef"):f.uTable.value},uIceP:{value:Array.from({length:8},()=>Q(0,0))},uIceM:{value:Array.from({length:8},()=>new Vt)},uIce:{value:oe},uIceS:{value:(e.ice?.[0]??1)/2}},ue=new $(new nt(X,120),new de({uniforms:C,vertexShader:to,fragmentShader:ke+oo,defines:oe?{ICE:1}:{},transparent:!0,premultipliedAlpha:!0,blending:Xt,blendSrc:Yt,blendDst:jt}));if(ue.position.y=o,ue.castShadow=!0,ue.renderOrder=2,B.group.add(ue),G){const A=new $(xe(he(G,U,128),M=>M>4.62&&M<4.8?"#c08a3a":"#fbf7ef"),H);A.castShadow=A.receiveShadow=!0,B.group.add(A),B.cubes=[0,1].map(M=>{const v=new $(_e,ee);return v.castShadow=v.receiveShadow=!0,v.position.set(M?3.3:3.55,1.38,M?1.75:-.85),v.rotation.set(.1,M?.4:1.2,.3),B.group.add(v),v})}const Se=[];if(oe){const[A,M,v]=e.ice,V=new Kt,O=new $e,_=K=>Math.sin(K*78.233+4)*43758.5453%1;for(let K=0;K<oe;K++){const s=Math.floor(K/M),w=K%M/M*Math.PI*2+s*.8+_(K)*.18+.35;Se.push(Q(Math.sin(w)*v,e.level-.35-s*A*1.06+_(K+9)*.5,Math.cos(w)*v)),V.setFromEuler(new Zt(_(K+3)*.42,w+_(K+5)*.3,_(K+7)*.42)),C.uIceM.value[K].setFromMatrix4(O.makeRotationFromQuaternion(V)).transpose()}}B.sit=o;const J={raw:new j,c:Array.from({length:5},()=>new j),h:Array.from({length:5},()=>[0,0]),clouds:0};return B.apply=(A,M)=>{b(B.top,A.top),J.raw.set(A.pours[1]),A.layers.forEach(([v,V,O],_)=>{J.c[_].set(v),J.h[_][0]=V,J.h[_][1]=O}),J.clouds=A.clouds,C.uFoam.value=A.layers[3][1]<.999?1:0,M&&B.blend(1e3,1)},B.blend=(A,M)=>{const v=1-Math.exp(-4*A),V=M<1?1:v;for(let O=0;O<5;O++){C.uC.value[O].lerp(ct.copy(J.raw).lerp(J.c[O],M),V);const _=C.uH.value[O];_.x+=(J.h[O][0]-_.x)*v,_.y+=(J.h[O][1]-_.y)*v}C.uClouds.value+=(J.clouds-C.uClouds.value)*v},B.frame=(A,M,v)=>{B.blend(M,v.milk),C.uLevel.value=ce(e.base+.02,e.level,v.level),C.uDone.value=v.art,C.uPour.value=v.stream?.13:0,C.uPourLo.value=v.low-o,C.uPourHi.value=v.high-o,C.uSpin.value.set(Math.cos(B.group.rotation.y),Math.sin(B.group.rotation.y));for(let V=0;V<oe;V++){const O=C.uIceP.value[V].copy(Se[V]);O.y=Math.max(O.y+Math.sin(A*.7+V*2.1)*.035-(1-v.level)*(e.level-e.base),e.base+e.ice[0]*(.58+(Math.floor((oe-1)/e.ice[1])-Math.floor(V/e.ice[1]))*1.04))}},B}const He=(t,e,o)=>{const c=new Ht(1,t,e),z=c.attributes.position,x=Q(0,0);for(let h=0;h<z.count;h++)o(x.fromBufferAttribute(z,h)),z.setXYZ(h,x.x,x.y,x.z);return c.computeVertexNormals(),Pe(c,[],void 0,10)},pt=He(40,28,t=>{const e=t.y>0?Math.exp(-(((t.z-.1*Math.sin(t.x*2.6))/.13)**2))*.34*(1-t.x*t.x):0;t.set(t.x*.62,(t.y>0?t.y*.62-e:t.y)*.33,t.z*.43)}),vt=He(36,40,t=>{const e=Math.atan2(t.y,t.z),o=(1-Math.abs(t.x)**2.6*.5)*(1+.07*Math.cos(3*e)+.03*Math.cos(15*e));t.set(t.x*.85,t.y*.34*o,t.z*.36*o)}),We="vec3 grain = vec3(n3(vSpot * 9.), n3(vSpot * 9. + 9.), n3(vSpot * 9. + 21.)) - .5; normal = normalize(normal + grain * .22);",ht=R({color:4858898,roughness:.42},We),xt=R({color:10135648,roughness:.62},We),gt=new de({uniforms:{uTable:f.uTable},transparent:!0,depthWrite:!1,vertexShader:"varying vec2 vUv; void main(){ vUv = uv * 2. - 1.; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",fragmentShader:"varying vec2 vUv; uniform vec3 uTable; void main(){ gl_FragColor = vec4(uTable * .2, .8 * pow(max(1. - length(vUv), 0.), 1.4)); }"}),yt=new Me(1.9,1.4).rotateX(-Math.PI/2);function wt(t,e){const o=(c,z,x)=>x.map(([h,a,I,X])=>{const G=new $(c,z);G.position.set(h*e,.25,a*e),G.rotation.set(X,I,.06),G.castShadow=G.receiveShadow=!0;const U=new $(yt,gt);return U.position.set(h*e+.1,.012,a*e+.05),U.rotation.y=I,U.renderOrder=-1,t.group.add(G,U),[G,U]}).flat();t.near={beans:o(pt,ht,[[-.87,.75,.5,.25],[-.72,.95,2.1,.1],[-1,.47,1.2,Math.PI+.1]]),pods:o(vt,xt,[[-.87,.75,.4,.2],[-.7,.95,1.5,1.9],[-1,.47,2.5,.9]])}}const ie={},bt=t=>{if(ie[t])return ie[t];const e=Be[t],o=ie[t]=e?ft(t):mt(t);return wt(o,e?e.saucer[8][0]:o.saucer?5.28:o.out.at(-1)[0]),o},St=new j("#8a6a55"),Ge=new j("#d99355"),S={zoom:0,tilt:0,aim:0,x:0,y:0};let D=null,qe=null,ye=0,we=60,ne=3,Ne=!1,De=0,Ve=0;const te={w:1,h:1,x:0,y:0},zt=async t=>{const e=[i.compileAsync(n,p)];i.setRenderTarget(Ce),e.push(i.compileAsync(n,me)),i.setRenderTarget(k),e.push(i.compileAsync(N,E)),i.setRenderTarget(null),await Promise.all(e),t.ready=!0};function Fe(t){if(!qe)return;const e=l.getBoundingClientRect(),o=qe.getBoundingClientRect();!e.width||!o.width||(te.w=o.width,te.h=o.height,te.x=e.width/2-(o.left-e.left+o.width/2),te.y=e.height/2-(o.top-e.top+o.height/2),t!==!0&&(S.zoom=0))}r.onResize=Fe;const Mt=t=>Math.min(te.w/t.fit[0],te.h/t.fit[1]),W={level:1,milk:1,art:1,stream:!1,low:0,high:0},kt={...W},je=[new j,new j];let be=-1,pe=-1;function Pt(t,e){const o=e>.95,c=o?1:0,z=(t.sit??0)+(t.lip??t.level);W.level=e<0?1-Z(e,-.9,-.2):ce(Z(e,.05,.82)*t.first,1,Z(e,1.05,1.82)),W.milk=e<0?1:Z(e,1.05,1.7),W.art=e<0?1-Z(e,-1,-.75):Z(e,2.05,2.85);const x=(t.sit??0)+ce(t.base??1.2,t.level,W.level),h=z+26,a=Z(e,c,c+.08),I=Z(e,c+.76,c+.86);W.stream=a>0&&I<1,W.low=ce(h,x,a),W.high=ce(h,x,I),Ae.uColor.value.copy(je[c]);const X=t.lip?Math.max(W.low,z-1.5):W.low;fe.visible=W.stream&&W.high>X,fe.position.set(t.x,X,0),fe.scale.y=Math.max(W.high-X,.001)}return r.onFrame=(t,e)=>{if(!D)return;pe=se(pe,be,10,e),Math.abs(pe-be)<.001&&(pe=be),Pt(D,pe),f.uTime.value=r.reduced?3:t,f.uBg.value.lerp(Ge,1-Math.exp(-(r.reduced?1e3:5)*e)),f.uTable.value.copy(f.uBg.value).lerp(St,.45),g.groundColor.copy(f.uBg.value);const o=Mt(D);!S.zoom&&(S.zoom=o,S.tilt=D.tilt,S.aim=D.aim,S.x=te.x,S.y=te.y),S.zoom=se(S.zoom,o,5,e),S.tilt=se(S.tilt,D.tilt,5,e),S.aim=se(S.aim,D.aim,5,e),S.x=se(S.x,te.x,5,e),S.y=se(S.y,te.y,5,e);const z=r.height/(2*Math.tan(et*Math.PI/360)*S.zoom),x=S.tilt*Math.PI/180;p.position.set(0,S.aim+Math.sin(x)*z,Math.cos(x)*z),p.lookAt(0,S.aim,0),p.setViewOffset(r.width,r.height,S.x,S.y,r.width,r.height),we=r.width/S.zoom*.72+9,ye*=Math.exp(-3.2*e);for(const h in ie){const a=ie[h];if(!a.group.visible)continue;if(r.reduced?(a.x=a.to,a.fill=a.fillTo):(a.v+=((a.to-a.x)*6.2*6.2-2*6.2*a.v)*e,a.x+=a.v*e,a===D&&(a.fill=se(a.fill,a.fillTo,Math.abs(a.x)<we*.6?3.4:.6,e))),a!==D&&Math.abs(a.x-a.to)<1){a.group.visible=a.steam.visible=!1;continue}a===D&&(a.spin+=ye*e),(Math.abs(a.v)+Math.abs(ye)>.002||a.fill<.99)&&(ne=2),a.group.position.x=a.x,a.group.rotation.y=a.spin+a.x*.045,a.group.updateMatrixWorld(),a.heat=se(a.heat,a===D&&a.hot&&a.fill>.9&&W.art>.9?1:0,1.6,e),a.steam.visible=a.heat>.01,a.steam.material.uniforms.uAmount.value=a.heat,a.steam.position.set(a.x,(a.sit??0)+a.level,0),a.steam.scale.set(a.fit[0]*.62,a.fit[1]*.95,1),a.cubes?.forEach((X,G)=>{const U=se(X.scale.x,G<a.sugar?1:.001,9,e);Math.abs(U-X.scale.x)>1e-4&&(ne=2),X.scale.setScalar(U),X.visible=U>.02});const I=a===D?W:kt;I.level=(a===D?W.level:1)*a.fill,a.frame(t,e,I)}},{async show(t,e=1){const o=bt(t.vessel),c=++Ve;Ge.set(t.bg);const z=!o.ready;if(Ne=z,z){if(l.classList.remove("live"),await zt(o),c!==Ve)return;Ne=!1}const x=o!==D,h=JSON.stringify([t.top,t.layers,t.clouds]);h!==o.key&&(o.key=h,o.first=t.pours[0],o.apply(t,x&&!o.group.visible)),Be[t.vessel]&&(x||o.plainKey!==h)&&(b(k,{...t.top,art:0,light:t.top.art?t.top.light:t.top.dark}),o.plainKey=h),je.forEach((a,I)=>a.set(t.pours[I+1]));for(const a in o.near)for(const I of o.near[a])I.visible=a===t.near;if(o.hot=!t.iced,o.sugar=t.sugar,z)for(const a in ie)ie[a]!==o&&(ie[a].group.visible=ie[a].steam.visible=!1);ne=3,x&&(z?(o.x=o.v=0,o.fill=1,f.uBg.value.set(t.bg)):(D.to=-e*we,o.group.visible||(o.x=e*we,o.v=o.fill=0,o.spin=o.turn??0)),o.group.visible||o.cubes?.forEach((a,I)=>a.scale.setScalar(I<t.sugar?1:.001)),o.to=0,o.group.visible=!0,D=o,ne=3)},move(t){const e=t.querySelector(".scene");qe=e.querySelector(".spot"),e.prepend(l),Fe()},tell(t){be=t,De=0},glide(){Fe(!0)},turn(t){D&&(D.spin+=t*.009,ye=r.reduced?0:t*.16,ne=2)}}}export{mo as createDrinks};
