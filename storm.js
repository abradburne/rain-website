// Rain: liquid glass in a small virtual light studio. No engine or network dependencies.
(() => {
  const canvas = document.querySelector('#art canvas')
  const button = document.querySelector('#motion')
  const splash = document.querySelector('#splash')
  const search = document.querySelector('dialog')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const preferStill = () => reduced.matches || navigator.connection?.saveData === true
  const gl = canvas.getContext('webgl2', {alpha:false, powerPreference:'low-power', antialias:false, depth:false})
  if (!gl) return

  const vertex = `#version 300 es
  void main(){
    vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
    gl_Position = vec4(p * 2. - 1., 0., 1.);
  }`
  const fragment = `#version 300 es
  precision highp float;
  out vec4 pixel;
  uniform float time;
  uniform vec2 size;
  uniform vec2 cursor;
  uniform float strike;
  uniform vec2 point;

  const vec3 scarlet = vec3(1.,.016,.006);
  const vec3 crimson = vec3(.8,.0004,.0045);
  const vec3 amber = vec3(1.,.128,.027);
  const vec3 white = vec3(1.,.92,.82);
  const vec3 black = vec3(.00052,.00052,.00056);
  float sat(float x){ return clamp(x,0.,1.); }
  float sq(float x){ return x*x; }
  float glow(float d, float k){ return 1./(1.+sq(d*k)); }
  float lobe(float x,float k){ return exp(-sq(x*k)); }
  float hash(vec2 p){
    vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  float noise(vec2 p){
    vec2 i=floor(p), f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
  }
  float grain(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))))-.5;}

  // Light strips surround the glass. Their curved reflections also light the surface.
  float panel(float x,float width,float blur){
    return 1.-smoothstep(width,width+blur,abs(x));
  }
  vec3 studio(vec3 d){
    vec2 uv=vec2(atan(d.x,d.z),d.y);
    float az=uv.x+.16*cursor.x+.04*sin(time*.53);
    float h=uv.y+.03*cursor.y;
    vec3 L=vec3(.001,.0004,.0004);
    L+=white*118.*panel(az+1.48,.06,.035)*panel(h-.5,.19,.095);
    L+=white*4.*lobe(az+1.40,4.5)*lobe(h-.45,2.);
    L+=vec3(1.,.34,.21)*14.*panel(az+1.72,.018,.018)*panel(h-.32,.33,.05);
    L+=scarlet*3.*panel(az-.98,.125,.18)*panel(h-.47,.48,.14);
    L+=amber*8.*panel(az-1.19,.015,.056)*panel(h-.45,.39,.09);
    L+=white*20.*panel(az-2.04,.03,.021)*panel(h-.16,.23,.05);
    L+=scarlet*11.*lobe(abs(az)-2.72,6.)*lobe(h-.12,1.);
    L+=amber*3.*panel(h+.7+.1*sin(6.*az),.012,.028)*lobe(az-1.4,2.);
    L+=scarlet*24.*panel(az+2.39,.14,.06)*panel(h+.18,.43,.04);
    L+=white*13.*panel(az+2.59,.022,.013)*panel(h+.15,.26,.1);
    L+=white*26.*panel(az-2.22,.014,.016)*panel(h+.08,.16,.035);
    L+=scarlet*5.*lobe(az-1.89,5.)*lobe(h+.46,4.);
    L+=crimson*7.*lobe(h+.86,4.)*lobe(az+.2,1.5);
    L+=scarlet*8.*panel(h-.94,.025,.02)*panel(az+.1,.82,.24);
    return L;
  }

  // Radius of the horizontal section at height y, from the round base to the meniscus.
  float radius(float y){
    float u=clamp(y,0.,1.);
    return 1.33*sqrt(u)*pow(1.-u,1.51)*(.74+.20*u);
  }
  float bend(float y){
    return .054*y*y*y+.009*sin(5.*y+time*.53)*y+.02*cursor.x*y*y;
  }
  vec3 normalAt(vec3 p){
    float s=(radius(p.y+.0007)-radius(p.y-.0007))/.0014;
    float b=(bend(p.y+.0007)-bend(p.y-.0007))/.0014;
    vec2 side=normalize(vec2(p.x-bend(p.y),p.z)+.000001);
    vec3 n=normalize(vec3(side.x,-s-b*side.x,side.y));
    vec3 shiver=sin(p.yzx*26.+time*.9+sin(p.zxy*15.+time*.3));
    return normalize(n+(.016+.018*lobe(p.y-.14,11.))*shiver+.005*sin(p.zxy*77.-time));
  }
  float surface(vec3 p){return length(vec2(p.x-bend(p.y),p.z))-radius(p.y);}

  // Intersect the transmitted ray with the far wall, then evaluate absorption and exit light.
  vec3 glass(vec3 p,vec3 n){
    vec3 eye=vec3(0,0,-1);
    vec3 ray=refract(eye,n,.72);
    float near=0.,far=1.18;
    for(int i=0;i<8;i++){
      float d=(near+far)*.5;
      if(surface(p+ray*d)<0.)near=d;else far=d;
    }
    vec3 exitP=p+ray*(near+far)*.5;
    vec3 exitN=-normalAt(exitP);
    vec3 transmit=refract(ray,exitN,1.39);
    vec3 scatter=reflect(ray,exitN);
    float f=.027+.973*pow(1.-sat(n.z),5.);
    vec3 reflected=studio(reflect(eye,n));
    float angle=dot(-ray,exitN);
    float total=1.-smoothstep(.67,.73,angle);
    vec3 inside=mix(studio(transmit+vec3(.00001)),studio(scatter),total);
    vec3 beer=exp(-vec3(5.3,17.,25.)*near);
    vec3 c=(1.-f)*inside*beer+f*reflected;
    vec2 flow=p.xy+vec2(.07,.04)*sin(p.yx*12.+time*.38+sin(p.xy*8.-time*.31));
    float ink=noise(flow*14.+time*.11)+.36*noise(flow*32.+time*.13);
    float caustic=p.y-.081-.19*sq(p.x*2.5)+.032*sin(p.x*12.+time*.7)+.01*sin(p.x*52.-time*.7)+.022*(ink-.7);
    float fog=lobe(p.y-.2,6.)*lobe(p.x-.13,5.);
    c+=crimson*fog*(.065+.63*ink);
    c+=scarlet*(.27+.53*ink)*lobe(caustic-.06-.12*ink,27.);
    c+=crimson*(.09+.19*ink)*lobe(p.y-.55,5.)*lobe(p.x+.09,10.);
    c+=amber*.34*lobe(caustic-.06-.12*ink,125.)*lobe(p.x-.05,9.);
    c+=scarlet*.42*lobe(caustic-.1-.14*ink,64.)*lobe(p.x-.07,12.);
    c+=scarlet*(.14+.67*lobe(p.x-.13,8.))*lobe(caustic,18.);
    c+=amber*.55*lobe(caustic+.008,125.)*lobe(p.x+.06,8.);
    c+=crimson*(.001+.15*pow(1.-sat(n.z),1.8));
    c+=scarlet*.9*lobe(n.z-.14,39.);
    return c;
  }
  vec3 drop(vec2 q,vec3 base){
    if(q.y<0.||q.y>1.||abs(q.x)>.42)return base;
    float local=q.x-bend(q.y),r=radius(q.y);
    float sd=abs(local)-r;
    float aa=1.05/size.y;
    if(sd>aa)return base;
    vec3 p=vec3(q,sqrt(max(0.,r*r-local*local)));
    vec3 n=normalAt(p);
    vec3 c=mix(scarlet*2.1,glass(p,n),smoothstep(0.,aa*1.7,-sd));
    return mix(base,c,(1.-smoothstep(-aa,aa,sd))*smoothstep(0.,aa,r));
  }
  vec3 water(vec2 uv){
    // Perspective projection of the film. Radial waves are sampled in world space.
    float fall=max(.001,-uv.y-.04);
    vec2 p=vec2(uv.x*.82,.29-fall)*(.25/fall);
    p.y*=2.7;
    float r=length(p);
    float a=atan(p.y,p.x);
    float w=noise(p*9.+time*.28)-.5;
    float fine=noise(p*54.-time*.32)-.5;
    float bends=.002*sin(9.*a+5.*r-time)*min(r*4.,1.)+.008*w+.002*fine;
    float x=(r+bends+.026*w*smoothstep(.13,.6,r))*62.-time*2.5;
    float waves=sin(x+.75*cos(x*.46))+.19*sin(x*2.14+1.7)+.08*sin(x*6.1);
    float strength=.53+.44*sin(x*.173+time*.17);
    float slope=(waves+.19*fine)*(.09+.91*strength)*exp(-r*1.9);
    float shift=abs(uv.x+.06*slope*sin(a)+fine*.01);
    float path=exp(-sq(shift*6.7))+.1;
    float light=glow(slope-.145,29.)+.16*glow(slope-.09,15.);
    float reflection=lobe(shift-.122-.055*slope,31.)+.45*glow(shift-.051,34.);
    vec3 c=black+crimson*(reflection*.18+path*.09)*(.65+.50*waves);
    c+=scarlet*(light*(.72+path*1.8)+.027*strength)*exp(-1.7*r);
    c+=amber*glow(slope-.148,90.)*(1.2+path)*exp(-1.1*r);
    c+=white*1.7*glow(slope-.151,108.)*lobe(sin(a*4.+.66),9.)*exp(-r*1.2);
    c+=scarlet*.45*lobe(r-.09,26.)+.68*amber*lobe(r-.09,105.);
    c+=scarlet*(.8+waves*.5)*lobe(r,13.);
    c+=white*.8*lobe(r-.087,215.)*lobe(sin(a*3.+1.),3.);
    c+=scarlet*path*glow(slope+.24,13.)*exp(-r*1.9);
    c+=amber*.75*glow(slope+.23,40.)*lobe(shift-.09,27.)*exp(-r*1.4);
    float u=length(p-point);
    float impact=u-max(0.,.84-strike)*.89;
    c+=scarlet*strike*(3.1*glow(impact,63.)+glow(impact+.052,77.));
    c+=amber*strike*glow(impact,134.);
    return max(black,c);
  }
  // Small beads in the spray pick up the same red and white studio strip lights.
  vec3 bead(vec2 p, float rad, vec3 bg){
    vec2 q=p/rad;
    float d=length(q);
    if(d>1.23)return bg;
    float z=sqrt(max(0.,1.-d*d));
    vec3 c=bg*.13+crimson*(.018+1.3*lobe(d-.93,10.));
    c+=scarlet*1.5*lobe(length(q-vec2(.25,-.52)),2.9);
    c+=white*3.3*lobe(length(q-vec2(-.38,.52)),6.6);
    c+=amber*1.4*lobe(length(q-vec2(.62,-.42)),6.);
    c+=amber*.78*lobe(z-.29,12.)*lobe(q.x-.45,2.);
    float aa=min(.45,1./(rad*size.y));
    return mix(c,bg,smoothstep(1.-aa,1.+aa,d));
  }
  vec3 spray(vec2 p,vec3 bg,float s){
    vec2 cell=vec2(8.,6.)*s;
    vec2 idx=floor(p*cell);
    float h=hash(idx+3.2);
    float size=.002+.013*pow(hash(idx+32.9),5.);
    vec2 pos=(fract(p*cell)-.5)+.52*vec2(hash(idx-.7)-.5,hash(idx+1.)-.5);
    pos.y+=.088*sin(time*1.65+h*15.);
    pos.x+=.043*sin(time*.67+h*10.);
    float fade=smoothstep(-.32,-.24,p.y)*(1.-smoothstep(.38,.455,p.y));
    return h<.26?mix(bg,bead(pos/cell,size/s,bg),fade):bg;
  }
  // Each half of the crown sits on a projected ellipse on the same water plane.
  vec3 crown(vec2 uv, vec3 bg, float age, float side){
    float lift=smoothstep(0.,.135,age)*(1.-smoothstep(.135,.39,age));
    if(lift<=0.) return bg;
    float r=.107+.46*age;
    float x=uv.x/(r+.18*(uv.y+.328));
    if(abs(x)>=1.)return bg;
    float arc=sqrt(1.-x*x);
    float a=atan(side*arc,x);
    float origin=-.328+side*.29*r*arc;
    float thorns=pow(.5+.5*cos(a*13.+1.7*sin(a*7.)),4.);
    float ridge=.04+.018*sin(a*6.)+.006*cos(a*16.)+.055*thorns;
    float h=lift*ridge*(1.08+.31*side);
    float y=uv.y-origin;
    if(y<-.007||y>h+.008)return bg;
    float wall=sat(y/max(h,.00001));
    vec3 body=crimson*.12+scarlet*.69*glow(wall-.8,7.);
    body+=scarlet*.51*lobe(sin(a*12.+wall*1.1),2.);
    body+=amber*.93*glow(y-h,373.)+scarlet*.91*glow(y,445.);
    body+=white*2.2*lobe(cos(a*9.),5.)*lobe(y-h,532.);
    body+=amber*.94*lobe(x-.97,35.);
    float cover=smoothstep(-.006,.002,y)*(1.-smoothstep(h,h+.003,y));
    return mix(bg,body,cover*lift*smoothstep(0.,.22,arc)*(.56+.39*wall));
  }
  // A short ballistic spray starts at the impact point on the pool.
  vec3 splash(vec2 uv, vec3 c, float t){
    float side=sign(uv.x), x=abs(uv.x);
    for(int i=0;i<11;i++){
      vec2 seed=vec2(float(i),side);
      float speed=.22+.6*hash(seed);
      float lift=.61+1.11*hash(seed+13.);
      float height=t*(lift-1.96*t);
      if(height<0.) continue;
      float distance=.09+speed*t;
      float rad=.003+.013*pow(hash(seed+45.),3.);
      vec2 pos=vec2(x-distance,uv.y+.32-height);
      c=bead(pos,rad*smoothstep(0.,.045,height)+.00001,c);
    }
    return c;
  }
  float rain(vec2 p, float detail,float speed){
    p.x-=p.y*.19;
    p*=vec2(108.,6.)*detail;
    p.y+=time*speed;
    vec2 cell=floor(p), f=fract(p)-.5;
    float chance=hash(cell);
    return smoothstep(.76,1.,chance)*lobe(f.x-.6*(hash(cell+3.)-.5),14.)*lobe(f.y,4.);
  }
  void main(){
    vec2 uv=(gl_FragCoord.xy-.5*size)/size.y;
    float phase=1.-strike;
    float burst=smoothstep(0.,.14,phase)*(1.-smoothstep(.38,1.,phase));
    float r=length(uv*vec2(.79,.75)-vec2(0,-.05));
    float cloud=noise(uv*5.+time*.08)*.55+noise(uv*14.-time*.05)*.25+.2;
    vec3 base=black+crimson*(.16*cloud*lobe(r,4.4)+.021*lobe(r,2.2));
    base+=scarlet*.19*lobe(uv.y+.14,13.)*lobe(uv.x,3.5);
    float streaks=rain(uv,1.,6.)+.55*rain(uv,.65,7.);
    base+=scarlet*streaks*(.063+base.r*3.4);
    if(burst>0.){
      float shower=rain(uv-.15,1.48,13.)+rain(uv+.09,.54,8.);
      base+=amber*burst*(.38*shower+.21*streaks+.035*lobe(r,3.5));
    }
    if(uv.y<-.04)base=mix(base,water(uv),smoothstep(.04,.19,-uv.y));
    vec2 center=vec2(-.01+cursor.x*.013,-.212+.009*sin(time*1.32)+cursor.y*.005);
    base=spray(uv+vec2(.024,-.031),base,1.);
    base=spray(uv,base,1.9);
    float contact=smoothstep(.015,.16,phase)*(1.-smoothstep(.19,.37,phase));
    float age=max(0.,phase-.16);
    float bounce=sin(14.*age)*exp(-4.2*age)*strike;
    center.y+=-.126*contact+.067*bounce;
    float squash=.165*smoothstep(.11,.185,phase)*(1.-smoothstep(.2,.34,phase))-.09*bounce;
    vec2 shape=.607*vec2(1.+.72*squash,1.-squash);
    if(age<.39)base=crown(uv,base,age,1.);
    vec3 c=drop((uv-center)/shape,base);
    if(age<.39)c=crown(uv,c,age,-1.);
    if(age>0.&&strike>0.)c=splash(uv,c,age*1.25);
    c=bead(uv-vec2(-.21,.167+.007*sin(time)),.018,c);
    c=bead(uv-vec2(-.251,.106+.005*sin(time+.8)),.007,c);
    c=bead(uv-vec2(.223,.091+.012*sin(time+.3)),.027,c);
    c=bead(uv-vec2(.264,.153+.012*sin(time+.8)),.006,c);
    c=bead(uv-vec2(-.265,-.164+.012*sin(time+2.)),.011,c);
    c=bead(uv-vec2(-.315,-.105+.009*sin(time+1.)),.025,c);
    c=bead(uv-vec2(-.338,-.052+.012*sin(time+1.)),.006,c);
    c=bead(uv-vec2(.294,-.114+.008*sin(time+1.)),.01,c);
    c=bead(uv-vec2(.302,-.157+.007*sin(time+1.)),.005,c);
    c+=amber*rain(uv+.31,.43,13.)*.015;
    float fade=1.-smoothstep(.39,.96,abs(uv.x));
    c=mix(black,c,fade);
    c=max(c,vec3(.00005));
    c=pow(1.-exp(-c),vec3(.47));
    c+=.014*grain(gl_FragCoord.xy);
    pixel=vec4(c,1.);
  }`
  function compile(type, source) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader))
    return shader
  }
  const program = gl.createProgram()
  try {
    gl.attachShader(program, compile(gl.VERTEX_SHADER, vertex))
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragment))
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program))
  } catch (error) {
    console.warn('Rain will show the still illustration.', error)
    return
  }
  gl.useProgram(program)
  const at = name => gl.getUniformLocation(program, name)
  const time = at('time'), size = at('size'), cursor = at('cursor')
  const strike = at('strike'), point = at('point')
  let paused = preferStill()
  let visible = false, frame, last = 0, clock = 0
  let x = 0, y = 0, targetX = 0, targetY = 0, intensity = 0

  function render() {
    gl.uniform1f(time, clock)
    gl.uniform2f(size, canvas.width, canvas.height)
    gl.uniform2f(cursor, x, y)
    gl.uniform1f(strike, intensity)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    if (!canvas.classList.contains('ready')) canvas.classList.add('ready')
  }
  function resize() {
    // Limit the cost on high-density and wide displays.
    const width = canvas.offsetWidth, height = canvas.offsetHeight
    if (!width || !height) return
    const scale = Math.min(1.6, devicePixelRatio, Math.sqrt(950000 / (width * height)))
    const w = Math.round(width * scale), h = Math.round(height * scale)
    if (w === canvas.width && h === canvas.height) return
    canvas.width = w
    canvas.height = h
    gl.viewport(0, 0, w, h)
    if (canvas.classList.contains('ready')) render()
  }
  function step(t) {
    // Keep the ambient animation near 30fps and stop rendering outside the hero.
    if (t - last >= 32) {
      const dt = Math.min(t - last, 85) / 1000
      clock += dt
      last = t
      x += (targetX - x) * dt * 5
      y += (targetY - y) * dt * 5
      intensity = Math.max(0, intensity - dt * .57)
      render()
    }
    frame = requestAnimationFrame(step)
  }
  function update() {
    cancelAnimationFrame(frame)
    if (gl.isContextLost()) return
    if (!paused && visible && !document.hidden && !search?.open) {
      last = performance.now() - 32
      frame = requestAnimationFrame(step)
    }
    button.dataset.state = paused ? 'paused' : 'playing'
    button.title = paused ? 'Play animation' : 'Pause animation'
    button.setAttribute('aria-label', button.title)
    splash.hidden = paused
    button.hidden = false
  }
  canvas.addEventListener('webglcontextlost', () => {
    cancelAnimationFrame(frame)
    canvas.classList.remove('ready')
    splash.hidden = true
    button.hidden = true
  })
  splash.onpointermove = event => {
    targetX = 2 * event.offsetX / canvas.offsetWidth - 1
    targetY = 1 - 2 * event.offsetY / canvas.offsetHeight
  }
  splash.onpointerleave = () => { targetX = targetY = 0 }
  splash.onclick = event => {
    if (paused || intensity > .7) return
    // Project the touch onto the same plane as water(). Tapping the drop strikes the centre.
    const height = canvas.offsetHeight
    const offset = (event.offsetX - .5 * canvas.offsetWidth) / height
    const depth = event.detail ? event.offsetY / height - .54 : 0
    if (depth > .14) gl.uniform2f(point, offset * .82 * .25 / depth, (.29 - depth) * .675 / depth)
    else gl.uniform2f(point, 0, 0)
    intensity = 1
  }
  button.onclick = () => { paused = !paused; update() }
  reduced.onchange = () => { paused = preferStill(); update() }
  // Avoid redrawing a full-screen blur behind the search dialog.
  if (search) new MutationObserver(update).observe(search, {attributeFilter: ['open']})
  document.addEventListener('visibilitychange', update)
  new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting
    update()
  }).observe(canvas)
  new ResizeObserver(resize).observe(canvas)
  resize()
})()
