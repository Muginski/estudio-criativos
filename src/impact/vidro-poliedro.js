// Objeto de vidro WebGL cru (sem biblioteca): poliedro convexo traçado por raio em um fragment shader.
// Refração com dispersão (índice diferente por canal), reflexões totais internas, luz de estúdio que segue o mouse.
// É TÉCNICA, não a peça final: troque a geometria (normais/offsets) e a paleta pelo que conta a história do produto.
// Fundo e objeto saem no mesmo canvas, então use este canvas OU o fundo-fluido.js, não os dois no mesmo plano.
//
// Uso:
//   const v = iniciarVidro(canvas, { paleta });                 // null se não houver WebGL
//   v.desenhar({ mx, my, t, cx, cy, r, ry, rx, rough, planos }); // a cada quadro; cx/cy em 0..1, r em px CSS
// Geometria: planos = montarPlanos(normais, (i) => offset). Até 32 planos; os que sobram não cortam nada.

const PHI = (1 + Math.sqrt(5)) / 2;
const norm = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };

// ---- geometrias de partida (normais unitárias dos planos do sólido convexo) ----
export function normaisIcosaedro() { // 12 faces + 20 cortes de quina: pedra lapidável
  const f = [], c = [];
  for (const a of [-1, 1]) for (const b of [-PHI, PHI]) f.push(norm([0, a, b]), norm([a, b, 0]), norm([b, 0, a]));
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) c.push(norm([x, y, z]));
  for (const a of [-1, 1]) for (const b of [-1, 1]) c.push(norm([0, a / PHI, b * PHI]), norm([a / PHI, b * PHI, 0]), norm([a * PHI, 0, b / PHI]));
  return [...f, ...c];
}
export function normaisPrisma(lados = 6) { // n lados + tampa e base
  const n = [];
  for (let i = 0; i < lados; i++) n.push([Math.cos((i / lados) * 2 * Math.PI), 0, Math.sin((i / lados) * 2 * Math.PI)]);
  return [...n, [0, 1, 0], [0, -1, 0]];
}
export function normaisCubo() { return [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]; }

// Monta o Float32Array(128) de planos [nx,ny,nz,offset]; offset = distância do centro à face
export function montarPlanos(normais, offset = () => 0.85) {
  const p = new Float32Array(32 * 4);
  for (let i = 0; i < 32; i++) {
    const n = normais[i] || [0, 1, 0];
    p.set([n[0], n[1], n[2], normais[i] ? offset(i) : 1e3], i * 4); // 1e3: plano longe demais para cortar
  }
  return p;
}

// Paleta: 11 cores vec3 (0..1). Troque pelas cores do assunto.
export const PALETA_EXEMPLO = [
  [0.04, 0.0, 0.45],  // 0 noite (base do fundo e da cúpula)
  [0.17, 0.0, 0.78],  // 1 corpo (meio do fundo e da cúpula)
  [0.95, 0.08, 0.5],  // 2 mancha A (topo da cúpula)
  [1.0, 0.35, 0.0],   // 3 mancha B (brilho atrás do objeto)
  [0.05, 0.6, 1.0],   // 4 mancha C
  [1.0, 0.35, 0.06],  // 5 luz do cursor (halo no fundo)
  [1.0, 0.42, 0.04],  // 6 softbox que segue o mouse (reflexo principal)
  [0.1, 0.9, 1.0],    // 7 faixa fria (reflexo lateral e tiras)
  [1.0, 1.0, 1.0],    // 8 reservado
  [1.0, 0.3, 0.7],    // 9 luz de borda inferior
  [0.3, 0.85, 0.18],  // 10 absorção por canal no vidro (maior = canal some mais)
];

const VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
const FRAG = `precision highp float;
uniform vec2 uRes,uMouse,uL;uniform float uTime,uRough,uSg;uniform vec3 uGem,uPal[11];uniform mat3 uRot;uniform vec4 uPl[32];
float hash(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vnoise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
// estúdio de luz: cúpula, softbox que segue o mouse, faixa fria, topo branco e tiras verticais que fazem as facetas piscar
vec3 env(vec3 d){
 float y=d.y*.5+.5;
 vec3 c=mix(uPal[0]*.35,uPal[1],smoothstep(0.,.7,y));
 c=mix(c,uPal[2],smoothstep(.68,1.,y)*.85);
 vec3 l1=normalize(vec3(uL.x*1.6,.2+uL.y*.7,.8));
 c+=uPal[6]*3.2*smoothstep(.42,.9,dot(d,l1));
 c+=uPal[7]*2.4*smoothstep(.62,.96,dot(d,normalize(vec3(-.9,-.15,.45))));
 c+=vec3(1.)*3.6*smoothstep(.9,.985,d.y);
 c+=vec3(1.,.92,.8)*2.6*smoothstep(.985,.9995,dot(d,normalize(vec3(.3,.7,.65))));
 c+=uPal[9]*1.8*smoothstep(.93,.99,dot(d,normalize(vec3(.1,-.9,.3))));
 float az=atan(d.x,d.z);
 c+=vec3(1.,.75,.95)*2.4*smoothstep(.955,.995,sin(az*3.+d.y*2.5))*smoothstep(-.4,.4,d.y);
 c+=uPal[7]*1.8*smoothstep(.965,.997,sin(az*5.-d.y*3.+1.7));
 return c;}
bool hitGem(vec3 ro,vec3 rd,out float t0,out float t1,out vec3 n0,out vec3 n1){
 t0=-1e5;t1=1e5;n0=vec3(0.);n1=vec3(0.);
 for(int i=0;i<32;i++){
  vec3 n=uPl[i].xyz;float dn=dot(n,rd);float on=uPl[i].w-dot(n,ro);
  if(abs(dn)<1e-5){if(on<0.)return false;continue;}
  float t=on/dn;
  if(dn<0.){if(t>t0){t0=t;n0=n;}}else{if(t<t1){t1=t;n1=n;}}
 }
 return t1>max(t0,0.);}
// segue o raio dentro do vidro com reflexões totais até sair; devolve a cor do ambiente
vec3 inside(vec3 p,vec3 d,float ior){
 float path=0.;
 for(int b=0;b<5;b++){
  float t0,t1;vec3 n0,n1;
  if(!hitGem(p,d,t0,t1,n0,n1))break;
  p+=d*t1;path+=t1;
  vec3 r=refract(d,-n1,ior);
  if(dot(r,r)>.0001){d=r;return env(uRot*d)*exp(-uPal[10]*path*.30);}
  d=reflect(d,-n1);
 }
 return env(uRot*d)*.35;}
vec3 bg(vec2 frag){
 vec2 uv=frag/uRes;float asp=uRes.x/uRes.y;vec2 p=(uv-.5)*vec2(asp,1.);vec2 m=(uMouse/uRes-.5)*vec2(asp,1.);
 vec3 c=mix(uPal[0]*.5,uPal[1]*.8,smoothstep(-.2,1.2,uv.y*.5+uv.x*.7));
 float t=uTime;
 vec2 b1=vec2(sin(t*.23)*.7,cos(t*.17)*.35),b2=vec2(cos(t*.19+2.)*.8,sin(t*.27)*.4),b3=vec2(sin(t*.15+4.)*.5,cos(t*.21+1.)*.45);
 c+=uPal[2]*.30*exp(-7.*dot(p-b1,p-b1));
 c+=uPal[3]*.24*exp(-8.*dot(p-b2,p-b2));
 c+=uPal[4]*.26*exp(-9.*dot(p-b3,p-b3));
 float dm=dot(p-m,p-m);
 c+=uPal[5]*.38*exp(-12.*dm)+vec3(1.,.9,.8)*.28*exp(-140.*dm); // halo largo + núcleo seguindo o cursor
 vec2 g=(frag-uGem.xy)/uGem.z;
 c+=uPal[3]*.30*exp(-1.3*dot(g,g));                              // brasa atrás do objeto
 return c;}
void main(){
 vec2 frag=gl_FragCoord.xy;
 vec3 col=bg(frag);
 float m=0.;
 vec2 q=(frag-uGem.xy)/uGem.z;
 if(dot(q,q)<2.6){
  vec3 ro=vec3(0.,0.,4.),rd=normalize(vec3(q*.30,-1.));
  vec3 roO=ro*uRot,rdO=rd*uRot;
  float t0,t1;vec3 n0,n1;
  if(hitGem(roO,rdO,t0,t1,n0,n1)&&t0>0.){
   vec3 hp=roO+rdO*t0;
   vec3 n=normalize(n0+uRough*.45*(vec3(vnoise(hp*3.1),vnoise(hp*3.1+7.),vnoise(hp*3.1+13.))-.5));
   float cs=clamp(dot(-rdO,n),0.,1.);
   float F=.17+.83*pow(1.-cs,5.);                                // Fresnel
   vec3 refl=env(uRot*reflect(rdO,n));
   vec3 rIn=refract(rdO,n,1./2.28),gIn=refract(rdO,n,1./2.40),bIn=refract(rdO,n,1./2.56); // dispersão
   vec3 tr=vec3(inside(hp,rIn,2.28).r,inside(hp,gIn,2.40).g,inside(hp,bIn,2.56).b);
   vec3 glass=refl*F*1.9+tr*(1.-F)*1.1;
   vec3 wn=uRot*n;
   vec3 matte=env(normalize(wn+vec3(0.,.35,0.)))*vec3(.55,.42,.75)*.5+vec3(.05,.0,.12); // superfície bruta: fosca
   col=mix(glass,matte,clamp(uRough*.85,0.,1.));
   col+=uPal[6]*pow(1.-cs,3.)*.35;                                // luz de borda
  }
  m=1.;
 }
 col=1.-exp(-col*1.05);
 col=pow(col,vec3(1.12));
 col+=(hash(vec3(frag,uTime))-.5)/180.;
 gl_FragColor = uSg < .5 ? vec4(col,1.) : vec4(col,m);}`;

function compila(gl, tipo, src) {
  const s = gl.createShader(tipo);
  gl.shaderSource(s, src); gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
  return s;
}

export function iniciarVidro(canvas, { paleta = PALETA_EXEMPLO } = {}) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const pr = gl.createProgram();
  gl.attachShader(pr, compila(gl, gl.VERTEX_SHADER, VERT));
  gl.attachShader(pr, compila(gl, gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'a');
  gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const u = (n) => gl.getUniformLocation(pr, n);
  const U = { res: u('uRes'), mouse: u('uMouse'), time: u('uTime'), rough: u('uRough'), gem: u('uGem'), rot: u('uRot'), pl: u('uPl[0]'), l: u('uL'), pal: u('uPal[0]'), sg: u('uSg') };
  gl.uniform3fv(U.pal, new Float32Array(paleta.flat()));

  let escala = innerWidth < 760 ? 0.85 : 1, w = 0, h = 0, dpr = 1, acc = 0, quadros = 0, ultimaChave = '';
  const tamanho = () => {
    dpr = Math.min(devicePixelRatio || 1, 1.5) * escala;
    w = Math.max(2, Math.round(canvas.clientWidth * dpr)); h = Math.max(2, Math.round(canvas.clientHeight * dpr));
    canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h);
  };
  tamanho(); addEventListener('resize', tamanho);
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); document.documentElement.classList.remove('gl-ok'); document.documentElement.classList.add('sem-gl'); });

  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  return {
    get escala() { return escala; },
    // s: { mx, my (0..1), t, cx, cy (0..1 do canvas), r (px CSS), ry, rx (rad), rough (0 liso..1 bruto), planos }
    desenhar(s, dt = 0.016) {
      // parado não redesenha (economia quando parado)
      const chave = [s.mx, s.my, s.cx, s.cy, s.r, s.ry, s.rx, s.rough, s.t].map((v) => v.toFixed(3)).join();
      if (chave === ultimaChave) return;
      ultimaChave = chave;
      const cy = Math.cos(s.ry), sy = Math.sin(s.ry), cx = Math.cos(s.rx), sx = Math.sin(s.rx);
      gl.uniform2f(U.res, w, h);
      gl.uniform2f(U.mouse, s.mx * w, (1 - s.my) * h);
      gl.uniform2f(U.l, (s.mx - 0.5) * 2, (0.5 - s.my) * 2);
      gl.uniform1f(U.time, s.t); gl.uniform1f(U.rough, s.rough); gl.uniform1f(U.sg, s.semFundo ? 1 : 0);
      gl.uniform3f(U.gem, s.cx * w, (1 - s.cy) * h, s.r * dpr);
      gl.uniformMatrix3fv(U.rot, false, [cy, 0, -sy, sy * sx, cx, cy * sx, sy * cx, -sx, cy * cx]); // Ry * Rx
      gl.uniform4fv(U.pl, s.planos);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      acc += dt; quadros++;
      if (acc >= 1) { // pesou? baixa a resolução interna (mínimo 0.5)
        if (quadros / acc < 28 && escala > 0.5) { escala = Math.max(0.5, escala - 0.12); tamanho(); ultimaChave = ''; }
        acc = 0; quadros = 0;
      }
    },
  };
}
