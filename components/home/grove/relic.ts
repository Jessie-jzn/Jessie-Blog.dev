import type { OPEN_SOURCE_PROJECTS } from '@/lib/home/openSourceProjects';

export type Exhibit = typeof OPEN_SOURCE_PROJECTS[number]['id'];
type Vec = [number, number, number];
const { sin, cos, PI } = Math;
const gold = 0xe5ad4e, brass = 0xa87638, leather = 0x144342, jade = 0x58fbdc;

function model(id: Exhibit) {
  const vertices: number[] = [];
  function face(a: Vec, b: Vec, c: Vec, color: number) {
    const [x,y,z] = b.map((v,i) => v-a[i]);
    const [u,v,w] = c.map((n,i) => n-a[i]);
    const normal = [y*w-z*v,z*u-x*w,x*v-y*u];
    for (const point of [a,b,c]) vertices.push(...point,...normal,
      (color >> 16)/255, ((color >> 8)&255)/255, (color&255)/255);
  }
  function surface(m: number, n: number, point: (a: number,b: number)=>Vec,
    paint: number | ((a: number,b: number)=>number)) {
    for (let i=0;i<m;i++) for (let j=0;j<n;j++) {
      const a=i/m, b=j/n, s=(i+1)/m, t=(j+1)/n;
      const p=point(a,b), q=point(s,b), r=point(a,t), f=point(s,t);
      const color=typeof paint==='number' ? paint : paint(a,b);
      face(p,q,r,color);
      face(q,r,f,color);
    }
  }
  function box(x:number,y:number,z:number,w:number,h:number,d:number,color:number,angle=0) {
    const point = (a:number,b:number,c:number): Vec =>
      [x+a*w*cos(angle)-b*h*sin(angle), y+a*w*sin(angle)+b*h*cos(angle),z+c*d];
    for (const side of [-.5,.5]) {
      surface(1,1,(a,b)=>point(side,a-.5,b-.5),color);
      surface(1,1,(a,b)=>point(a-.5,side,b-.5),color);
      surface(1,1,(a,b)=>point(a-.5,b-.5,side),color);
    }
  }
  function hoop(radius:number, tube:number, color:number, z=0, y=0, tilt=0, spin=0) {
    surface(80,10,(a,b)=>{
      const r=radius+tube*cos(2*PI*b);
      const x=r*cos(2*PI*a), v=r*sin(2*PI*a), h=tube*sin(2*PI*b);
      const sy=v*cos(tilt)-h*sin(tilt);
      return [x*cos(spin)-sy*sin(spin), y+x*sin(spin)+sy*cos(spin),z+v*sin(tilt)+h*cos(tilt)];
    },color);
  }
  function jewel(x:number,y:number,z:number,r:number) {
    surface(8,2,(a,b)=>[x+r*sin(PI*b)*cos(2*PI*a),y+r*sin(PI*b)*sin(2*PI*a),z+r*(b-.5)],jade);
  }
  if (id==='exam') {
    box(0,0,0,1.12,1.49,.22,0xeed5a0);
    box(-.56,0,0,.13,1.62,.33,leather);
    for (const y of [-.69,-.55,.55,.69]) box(-.56,y,0,.16,.047,.37,gold);
    for (const side of [-1,1]) {
      box(0,0,.14*side,1.18,1.6,.08,leather);
      for (const edge of [-1,1]) {
        box(edge*.493,0,side*.183,.018,1.46,.014,gold);
        box(0,edge*.71,side*.183,1,.018,.014,gold);
        for (const x of [-.495,.495]) box(x,edge*.71,side*.183,.15,.15,.018,brass,PI/4);
      }
      hoop(.32,.023,gold,side*.2);
      hoop(.36,.009,brass,side*.2);
      for(let i=0;i<8;i++) box(0,0,.206*side,.024,i%2?.79:1.01,.019,gold,i*PI/8);
      jewel(0,0,side*.23,.17);
    }
    box(.27,-.82,0,.12,.32,.025,0xa91e2d);
  } else if (id==='tickets') {
    hoop(.74,.099,brass);
    hoop(.15,.04,gold,0,.96);
    box(0,.81,0,.18,.17,.16,gold);
    for(const side of [1,-1]) {
      surface(72,1,(a,b)=>[b*.74*cos(a*2*PI),b*.74*sin(a*2*PI),side*.075],0x102d39);
      hoop(.66,.032,gold,.093*side);
      hoop(.5,.009,brass,.093*side);
      for(let i=0;i<60;i++) {
        const a=i*PI/30;
        box(.57*cos(a),.57*sin(a),.097*side,i%5?.044:.127,i%5?.012:.04,.025,gold,a);
      }
      box(.19,.19,.13*side,.61,.033,.018,gold,PI/4);
      box(-.16,.09,.13*side,.44,.061,.018,gold,-.52);
      jewel(0,0,.14*side,.076);
    }
  } else {
    const globe=id==='whv-map', radius=globe?.7:.54;
    surface(80,44,(a,b)=>[radius*sin(b*PI)*cos(a*2*PI),radius*cos(b*PI),radius*sin(b*PI)*sin(a*2*PI)],
      (a,b)=>{
        if (!globe) return 0x2683aa;
        const land=sin(17*a+3*sin(11*b))+cos(19*b+2*sin(31*a))+.54*sin(62*a-48*b);
        return land>.37 ? 0xc5a663 : 0x15516a;
      });
    if (globe) {
      hoop(.8,.036,gold);
      for(let i=-2;i<=2;i++) hoop(Math.sqrt(.705**2-(i*.21)**2),.006,brass,0,i*.21,PI/2);
      for(let i=0;i<6;i++) hoop(.705,.006,brass,0,0,PI/2,i*PI/6);
      box(0,-.87,0,.095,.23,.095,gold);
      hoop(.34,.04,gold,0,-.96,PI/2);
    } else {
      for (const i of [-1,1]) {
        hoop(.87,.023,gold,0,0,1.14,i*.67);
        jewel(i*.68,.54,0,.087);
      }
      hoop(.68,.015,brass);
      for(let j=0;j<12;j++) jewel(.68*cos(j*PI/6),.68*sin(j*PI/6),0,.037);
    }
  }
  return new Float32Array(vertices);
}

export function displayRelic(canvas: HTMLCanvasElement, id: Exhibit) {
  const gl = canvas.getContext('webgl',{alpha:true,antialias:true});
  if (!gl) return;
  const program=gl.createProgram()!;
  const vertex = `
    attribute vec3 position, normal, color;
    uniform vec2 tilt;
    varying vec3 n, c, p;
    vec3 turn(vec3 v) {
      v.xz = mat2(cos(tilt.x),sin(tilt.x),-sin(tilt.x),cos(tilt.x))*v.xz;
      v.yz = mat2(cos(tilt.y),sin(tilt.y),-sin(tilt.y),cos(tilt.y))*v.yz;
      return v;
    }
    void main(){
      n=turn(normalize(normal)); c=color; p=position;
      vec3 v=turn(position);
      gl_Position=vec4(v.xy*.84,-v.z*.35,1.-v.z*.18);
    }`;
  const fragment = `
    precision highp float;
    varying vec3 n, c, p;
    uniform float time;
    void main(){
      vec3 N=normalize(n);
      if(N.z<0.) N=-N;
      float lit=max(dot(N,normalize(vec3(-.45,.8,.62))),0.);
      float edge=pow(1.-max(N.z,0.),3.);
      float shine=pow(max(0.,dot(N,normalize(vec3(-.28,.42,.92)))),24.);
      vec3 base=c*(.52+lit*.82) + edge*vec3(.49,.76,.78) + shine*vec3(1.,.94,.71);
      if (c.g>.95) base+=vec3(.08,.42,.41);
      if (c.b>.64 && c.r<.2) {
        float streak=sin(16.*p.y+3.*sin(p.x*10.+time)+3.*p.z);
        base+=vec3(.08,.48,.51)*pow(abs(streak),8.) + vec3(.1,.16,.36)*edge;
      }
      gl_FragColor=vec4(base,1.);
    }`;
  for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]] as const) {
    const shader=gl.createShader(type)!;
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) { gl.deleteProgram(program); return; }
  gl.useProgram(program);
  const data=model(id), buffer=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
  ['position','normal','color'].forEach((key,i)=>{
    const loc=gl.getAttribLocation(program,key);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc,3,gl.FLOAT,false,36,i*12);
  });
  gl.enable(gl.DEPTH_TEST);
  const tilt=gl.getUniformLocation(program,'tilt'), time=gl.getUniformLocation(program,'time');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let yaw=.35, pitch=.14, last:PointerEvent|undefined, frame=0, visible=false, previous=-100;
  function draw(ms:number) {
    frame=0;
    if (!visible || !gl) return;
    if (!reduced.matches) frame=requestAnimationFrame(draw);
    if (!reduced.matches && ms-previous<32) return;
    previous=ms;
    const t=reduced.matches ? 0 : ms*.001;
    const orbit=id==='whv-map'||id==='chainlens' ? t*.23 : .32*sin(t*.82);
    // Turn toward the reader as the exhibit passes through the viewport.
    const bounds = canvas.getBoundingClientRect();
    const phase = reduced.matches ? 0 : (innerHeight/2 - bounds.top - bounds.height/2) / innerHeight;
    gl.uniform2f(tilt,yaw+orbit+phase*2.4,pitch+.06*sin(t)-phase*.45);
    gl.uniform1f(time,t);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES,0,data.length/9);
  }
  function wake(){ if(!frame) frame=requestAnimationFrame(draw); }
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;wake();});
  observer.observe(canvas);
  canvas.onpointerdown=e=>{ last=e; canvas.setPointerCapture(e.pointerId); };
  canvas.onpointermove=e=>{
    if(!last) return;
    yaw-=(e.clientX-last.clientX)*.016;
    pitch=Math.max(-1,Math.min(1,pitch-(e.clientY-last.clientY)*.01));
    last=e;
    wake();
  };
  canvas.onlostpointercapture=()=>{ last=undefined; };
  reduced.addEventListener('change',wake);
  return ()=>{
    observer.disconnect();
    cancelAnimationFrame(frame);
    reduced.removeEventListener('change',wake);
    canvas.onpointerdown=canvas.onpointermove=canvas.onlostpointercapture=null;
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
  };
}
