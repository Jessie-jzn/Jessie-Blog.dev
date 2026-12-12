import { advance, road, ground, gems, type Quest } from './quest';
import { landscape, type Region } from './landscape';

// The camera orbits the portal. World-space lighting stays fixed as it turns.
const vertex = `
attribute vec3 position, color;
attribute float surface;
uniform vec2 resolution;
uniform float size;
uniform float angle, time, mode, facing, swing;
uniform vec3 actor, follow;
uniform vec2 scale, offset;
uniform float distanceZ, voyage, progress;
uniform vec3 mist;
varying vec3 tint, world;
varying float material;

void main() {
  material = surface;
  vec3 p = position;
  if (mode == 0.) {
    vec2 screen = p.xy;
    gl_Position = vec4(screen, 1., 1.);
    tint = color;
    return;
  }
  if (mode == 2.) {
    float a = .83*time + 5.*progress;
    p.xz = mat2(cos(a),sin(a),-sin(a),cos(a))*p.xz;
    p += vec3(0.,3.07+.13*sin(time*1.8),.57);
  }
  if (mode >= 3.) {
    if (mode == 4. || mode == 5.) {
      float pivot = mode == 4. ? .50 : .9;
      p.y -= pivot;
      p.yz = mat2(cos(swing),sin(swing),-sin(swing),cos(swing))*p.yz;
      p.y += pivot;
    }
    if (mode == 6.) p.y += .17*sin(time*5.+p.z*8.)*(p.z-.2);
    if (mode == 7.) {
      p *= .31;
      p.y += .12*sin(3.*time);
    } else if (mode != 8.) {
      p.y += .013*sin(time*3.);
    }
    p.xz = mat2(cos(facing),sin(facing),-sin(facing),cos(facing))*p.xz;
    p += actor;
  }
  if (voyage > .5) {
    if (p.y < -.51 && p.y > -.54) {
      p.y += .018*sin(time*2.+p.z*1.5);
      p.x += .28*sin(p.z*2.+time);
    }
    if (abs(p.z+5.) < 4.5 && p.y > -.51) {
      p.y += .055*sin(time*1.6+step(3.,p.x)*2.);
    }
  }
  if (mode == 1. && voyage < .5 && color.g > color.r*1.24 && p.y > 0.) {
    p.x += .035*sin(p.x*2.+p.z+time*1.8)*min(1.,p.y);
  }
  if (mode >= 9.) p = actor;
  world = p;
  vec3 v = p - follow;
  v.xz = mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*v.xz;
  float depth = distanceZ-v.z;
  if (mode >= 9.) gl_PointSize = size * resolution.y / max(depth,.1);
  v.y -= v.z*.086;
  gl_Position = vec4(v.xy*scale + offset*depth, depth*1.003-.21, depth);

  float d = max(0.,depth-distanceZ+4.);
  float fog = 1.-exp(-.0028*d*d);
  float ao = smoothstep(-.6,1.8,p.y);
  tint = color * (.74+.26*ao);
  if (mode == 2.) tint *= 1.36;
  tint = mix(tint,mist,fog);
  if (mode >= 3.) tint = color*1.14;
  if (mode == 7.) tint = vec3(1.,.8,.17)*color.g*1.8;
}`;

const fragment = `
precision highp float;
varying vec3 tint, world;
varying float material;
uniform vec2 resolution;
uniform float mode, time, aspect, flash;
uniform vec3 follow, actor;
uniform vec3 mist, sky, aura;
uniform vec2 offset;
uniform float distanceZ, voyage, progress;
uniform sampler2D backdrop, atlas, sanctuary;
uniform float woodland;
uniform vec2 crop, anchor;
uniform float scenic, coast, playing;
float noise(vec2 xy) {
  return fract(52.982*fract(dot(xy,vec2(.06711,.005837))));
}
float grain(vec2 p) {
  vec2 i = floor(p), f = smoothstep(0.,1.,fract(p));
  return mix(mix(noise(i),noise(i+vec2(1,0)),f.x),
             mix(noise(i+vec2(0,1)),noise(i+1.),f.x),f.y);
}
vec3 vista(vec2 screen) {
  vec2 uv = (screen*vec2(.5,-.5)+.5)*crop + anchor;
  vec3 c = texture2D(backdrop,uv).rgb;
  if (coast > .5) {
    // Wave highlights follow the foreshortening of the harbour surface.
    float depth = max(.015,uv.y-.5);
    vec2 p = vec2(uv.x,1.)/depth;
    float crest = grain(p*vec2(17.,57.)+vec2(time*.4,time*2.));
    float wave = smoothstep(.1,.18,depth)*smoothstep(.2,.43,uv.x);
    c += wave*(smoothstep(.77,1.,crest)*vec3(.46,.29,.18) + (crest-.5)*.1);
  } else {
    float radius = length((screen-offset)*vec2(aspect,1.));
    c += aura*exp(-14.*radius)*(.34+.15*sin(time*2.));
    float shafts = grain(vec2((uv.x+.69*uv.y)*35.,time*.22));
    c += vec3(.12,.1,.059)*shafts*smoothstep(.3,.88,uv.x)*(1.-uv.y);
  }
  return c;
}
void main() {
  vec2 screen = gl_FragCoord.xy/resolution*2.-1.;
  if (mode >= 9.) {
    vec2 q = gl_PointCoord - .5;
    float r = length(q);
    if (mode == 11.) {
      float flicker = grain(vec2(q.x*9.,q.y*6.+time*3.));
      vec2 flame = vec2(q.x+.09*(flicker-.5),q.y-.04);
      flame.x *= 1.9-2.*q.y;
      float heat = 1.-smoothstep(.04,.21+.12*flicker,length(flame));
      gl_FragColor = vec4(1.,.39+heat*.53,.09+heat*.39,heat+.5*exp(-7.*r));
      return;
    }
    if (mode == 10.) {
      // A gilt eighth note, with a soft halo and a bright bevel.
      vec2 n = mat2(.98,.2,-.2,.98)*q;
      float head = length((n-vec2(-.08,.14))*vec2(.82,1.1))-.094;
      float stem = max(abs(n.x)-.024,abs(n.y+.05)-.206);
      float flag = max(abs(n.x-.089)-.095,abs(n.y+.217-.58*n.x)-.04);
      float d = min(head,min(stem,flag));
      vec3 ink = mix(vec3(1.,.94,.57),vec3(.69,.33,.04),smoothstep(-.02,.01,d));
      gl_FragColor = vec4(mix(ink,vec3(1.,.82,.21),smoothstep(.008,.02,d)),
        max(1.-smoothstep(.006,.016,d),.68*exp(-9.*abs(d))*(1.-smoothstep(.29,.48,r))));
      return;
    }
    float flare = exp(-55.*min(abs(q.x),abs(q.y)) - 8.*r);
    float glow = exp(-8.*r) + 1.-smoothstep(.035,.09,r) + .55*flare;
    gl_FragColor = vec4(mix(vec3(.21,1.,.91),vec3(1.),1.-smoothstep(.04,.13,r)),
                         glow*(1.-smoothstep(.32,.49,r)));
    return;
  }
  vec3 rgb = tint;
  if (mode == 0.) {
    rgb = mix(mist,sky,smoothstep(-.16,.85,screen.y-offset.y));
    vec2 sun = (screen-offset-vec2(.32,.4))*vec2(aspect,1.);
    rgb += (.32*exp(-4.*length(sun)) + 1.-smoothstep(.108,.114,length(sun))) * vec3(1.,.87,.64);
    if (sky.b>sky.r) {
      vec2 cell = screen*60.;
      float star = fract(sin(dot(floor(cell),vec2(16.24,72.82)))*4375.8);
      if(star>.978) rgb += .7 * (1.-smoothstep(.0,.11,length(fract(cell)-.5)));
    }
  }
  if (mode == 0. && woodland > .5) {
    vec2 uv = (screen*vec2(.5,-.5)+.5)*crop + anchor;
    float wave = grain(vec2(uv.x*22.,uv.y*260.+time*1.7));
    uv.y += (wave-.5)*.009*smoothstep(.74,.82,uv.y);
    rgb = texture2D(sanctuary,uv).rgb;
    rgb += vec3(.11,.095,.052)*grain(vec2((uv.x+.74*uv.y)*48.,time*.23))*(1.-uv.y);
  }
  if (scenic > 0. && mode < 2.) {
    if (mode == 0.) rgb = mix(rgb,vista(screen),scenic);
    else if (voyage > .5) {
      if (world.z < -9. || world.y < -.51) discard;
      rgb *= vec3(1.,.84,.78)*(.86+.14*grain(world.xy*48.));
    } else if (scenic >= 1.) discard;
    else rgb = mix(rgb,vista(screen),scenic);
    gl_FragColor = vec4(rgb,1.);
    return;
  }
  if (voyage > .5) {
    float glitter = sin(screen.y*185.+time*2.+sin(screen.x*50.));
    if (screen.y < -.42) rgb += vec3(.35,.24,.09)*smoothstep(.72,1.,glitter)*exp(-abs(screen.x-.32)*6.);
    gl_FragColor = vec4(rgb,1.);
    return;
  }
  if (mode == 1.) {
    vec2 st = world.xz + world.y*vec2(.48,.84);
    if (material > .5) {
      // Mirror tile within each quadrant, leaving a gutter around its edges.
      float tag = floor(material+.5)-1.;
      float id = mod(tag,4.);
      vec2 tile = vec2(mod(id,2.),floor(id*.5));
      vec2 coords = tag < 4. ? world.xz : vec2(tag < 8. ? world.z : world.x,-world.y);
      coords *= id == 1. ? .29 : .43;
      vec2 uv = 1.-abs(mod(coords,2.)-1.);
      vec3 detail = texture2D(atlas,.5*tile+.012+.476*uv).rgb;
      float value = dot(detail,vec3(.3,.6,.1));
      float weight = 1.-smoothstep(5.,19.,length(world.xz-follow.xz));
      rgb *= mix(vec3(1.),clamp(.36+1.25*value+.52*detail,.45,1.55),weight);
    }
    float relief = grain(st*11.)*.12;
    float shade = grain(st*.72 + .065*sin(time*.6))+.28*grain(st*2.5);
    float sunlit = smoothstep(.46,.82,shade);
    rgb *= (.82+relief)*mix(vec3(.55,.68,.78), vec3(1.18,1.12,.97),sunlit);
    float shaft = grain(vec2((screen.x*aspect-.52*screen.y)*13.,time*.12));
    rgb += vec3(.13,.115,.072)*shaft*smoothstep(-.45,.85,screen.y);
    rgb *= 1.-.47*exp(-6.*dot(world.xz-actor.xz,world.xz-actor.xz))*playing;
  }
  if (mode >= 3.) {
    rgb *= .9+.14*grain(world.xy*85.);
    gl_FragColor = vec4(rgb,1.);
    return;
  }
  if (mode == 2. && scenic > 0.) {
    gl_FragColor = vec4(tint*.76 + vec3(.09,.08,.06),1.);
    return;
  }
  vec2 uv = (screen-offset)*vec2(aspect,1.)*(distanceZ+follow.z)/2.25;
  uv += vec2(follow.x,follow.y-2.95-.086*follow.z);
  rgb += flash*vec3(.66,.52,.13)*dot(screen,screen);
  float radius = length(uv-vec2(0.,.12));
  if (playing > .5) uv.x -= follow.x*.82;
  vec2 torch = vec2(abs(uv.x)-2.32,uv.y+.28);
  rgb += vec3(1.,.52,.09)*exp(-3.6*length(torch))*(1.1+.14*sin(time*8.));
  rgb += aura * (.52*exp(-.87*radius*radius)+.21*exp(-8.*abs(radius-1.62)));
  float beam = sin(atan(uv.y, uv.x)*17.+time*1.8 + radius*2.);
  rgb += aura*smoothstep(.18,.85,progress)*(.42+.2*beam)*exp(-.15*radius);
  gl_FragColor = vec4(rgb,1.);
}`;

const lighting = {
  grove: [[.61,.79,.68], [.31,.72,.66], [.03,1.,.81]],
  bay: [[1.,.7,.42], [.48,.21,.42], [1.,.64,.02]],
  ruins: [[.33,.41,.69], [.025,.035,.17], [.45,.3,1.]],
};

export function renderLandscape(canvas: HTMLCanvasElement, region: Region, voyage = false, quest?: Quest) {
  const gl = canvas.getContext('webgl', { alpha: false, antialias: true });
  if (!gl) return;
  const program = gl.createProgram()!;
  for (const [source, type] of [[vertex, gl.VERTEX_SHADER], [fragment, gl.FRAGMENT_SHADER]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.warn("Landscape shaders failed to link", gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  canvas.style.opacity = '1';
  const uniform = (key: string) => gl.getUniformLocation(program, key);
  const angle = uniform('angle'), time = uniform('time'), mode = uniform('mode');
  const [mist, sky, aura] = lighting[region];
  gl.uniform3fv(uniform('mist'), mist);
  gl.uniform3fv(uniform('sky'), sky);
  gl.uniform3fv(uniform('aura'), aura);

  const { data, surfaces, pathStart, crystalStart, actorStart, limbs } = landscape(region, voyage);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  const mesh = new Float32Array(data.length + 18);
  mesh.set([-1,-1,0,0,0,0, 3,-1,0,0,0,0, -1,3,0,0,0,0]);
  mesh.set(data, 18);
  gl.bufferData(gl.ARRAY_BUFFER, mesh, gl.STATIC_DRAW);
  ['position', 'color'].forEach((name, index) => {
    const location = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, 3, gl.FLOAT, false, 24, index * 12);
  });
  const surfaceBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, surfaceBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, surfaces.length + 3, gl.STATIC_DRAW);
  gl.bufferSubData(gl.ARRAY_BUFFER, 3, surfaces);
  const surface = gl.getAttribLocation(program, 'surface');
  gl.enableVertexAttribArray(surface);
  gl.vertexAttribPointer(surface, 1, gl.UNSIGNED_BYTE, false, 0, 0);
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);

  const sceneMix = uniform('scenic'), crop = uniform('crop'), anchor = uniform('anchor');
  const active = uniform('playing');
  gl.uniform1f(uniform('coast'), region === 'bay' ? 1 : 0);
  const woodland = uniform('woodland');
  let ready = false, forestReady = false;
  let releaseForest: (() => void) | undefined;
  const loadTexture = (unit: number, name: string, file: string) => {
    const texture = gl.createTexture();
    gl.uniform1i(uniform(name), unit);
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([92,92,92,255]));
    const art = new Image();
    art.onload = () => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,art);
      if (name === 'sanctuary') forestReady = true;
      if (name === 'backdrop') ready = true;
      wake();
    };
    art.src = '/images/home/' + file + '.webp';
    return () => {
      art.onload = null;
      gl.deleteTexture(texture);
    };
  };
  const releaseBackdrop = loadTexture(0, 'backdrop', {grove:'forest',bay:'coast',ruins:'observatory'}[region]);
  const releaseAtlas = voyage ? undefined : loadTexture(1, 'atlas', 'materials');
  const size = uniform('size');
  let guideX = 0, guideZ = 0, following = false;
  const actor = uniform('actor'), facing = uniform('facing'), swing = uniform('swing');
  const follow = uniform('follow'), flash = uniform('flash');
  const crystalEnd = actorStart ?? data.length / 6;
  const portal = canvas.parentElement?.querySelector<HTMLElement>('[data-portal]');
  const distance = uniform('distanceZ'), offset = uniform('offset'), progress = uniform('progress');
  gl.uniform1f(uniform('voyage'), voyage ? 1 : 0);
  let startDistance = 13, mobile = false;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let entrance = 0, cameraX = 0;
  let frame = 0, previous = -100, visible = false, yaw = 0, target = 0;
  function draw(ms: number) {
    if (!gl) return;
    frame = 0;
    if (!visible) return;
    const playing = quest?.active;
    if (!reduced.matches || playing) frame = requestAnimationFrame(draw);
    if (!reduced.matches && ms - previous < 24) return;
    const dt = Math.min(.05, (ms - previous)/1000);
    previous = ms;
    if (playing) advance(quest, dt);
    if (playing && region === 'grove' && !releaseForest) {
      releaseForest = loadTexture(2, 'sanctuary', 'sanctuary');
    }
    const forest = playing && forestReady;
    gl.uniform1f(woodland, forest ? 1 : 0);
    yaw += (target - yaw) * (reduced.matches ? 1 : .24);
    const rect = canvas.getBoundingClientRect();
    const phase = voyage ? (innerHeight - rect.top) / (innerHeight + rect.height)
      : (mobile ? 56 : 64) / rect.height - rect.top / rect.height;
    const t = reduced.matches ? 0 : Math.max(0, Math.min(1, phase));
    const zoom = Math.max(0, Math.min(1, (t-.15)*1.46));
    const blend = !ready || playing ? 0 : voyage ? 1 : Math.max(0, Math.min(1, (0.53-t)/.34));
    gl.uniform1f(sceneMix, blend);
    gl.uniform1f(active, playing ? 1 : 0);
    gl.uniform3f(actor, quest ? road(quest.z)+quest.lane : 0,0,quest?.z ?? 0);
    const ratio = rect.width / rect.height / (1672/941);
    const overscan = 1 + Math.abs(yaw)*.24;
    const u = Math.min(1,ratio)/overscan, v = Math.min(1,1/ratio)/overscan;
    const focus = region === 'ruins' ? .823 : region === 'grove' ? .718 : .74;
    const framing = mobile && region === 'grove' ? Math.max(.615,(focus-.84*u)/(1-u || 1)) : focus;
    const pan = Math.min(1, Math.max(0, (voyage ? .54 : framing) + yaw*.21));
    const left = (1-u)*pan, top = (1-v)*.47;
    gl.uniform2f(crop,u,v);
    gl.uniform2f(anchor,left,top);
    gl.uniform1f(progress, playing ? quest.phrase / 3 : t);
    gl.uniform1f(flash, playing && !reduced.matches ? quest.flash : 0);
    gl.uniform3f(follow, 0, 2.95, 0);
    if (playing) {
      entrance = reduced.matches ? 1 : Math.min(1, entrance+dt*.69);
      const sweep = (1-entrance)**3;
      const targetX = road(quest.z)+quest.lane*.76;
      cameraX += (targetX-cameraX)*(following && !reduced.matches ? 1-Math.exp(-10*dt) : 1);
      const turn = Math.atan2(cameraX,quest.z+7)*.78 + yaw*.45 + sweep*.18;
      const bob = reduced.matches ? 0 : Math.abs(quest.swing)*.07;
      gl.uniform3f(follow,cameraX,2.22+ground(quest.z)+bob+sweep*.88,quest.z);
      gl.uniform1f(angle,turn);
      gl.uniform1f(distance,(mobile ? 7.45 : 6.45)+sweep*2.1);
      gl.uniform2f(offset,0,.18);
      if (forest) {
        const w = Math.min(1,ratio)*.88, h = Math.min(1,1/ratio)*.88;
        gl.uniform2f(crop,w,h);
        gl.uniform2f(anchor,(1-w)*(.5+turn*.72),(1-h)*.62);
      }
    } else if (voyage) {
      gl.uniform1f(angle, yaw + (reduced.matches ? 0 : (t - .5) * .7));
      gl.uniform1f(distance, (mobile ? 17 : 12) - 5*t);
      gl.uniform2f(offset, 0, .04);
    } else {
      gl.uniform1f(angle, yaw * (1 - zoom) + .16*Math.sin(zoom*Math.PI));
      gl.uniform1f(distance, (startDistance*(1-blend)+25*v*blend) * (1 - zoom) + 2.35*zoom);
      const x = ((focus-left)/u*2-1) * (1 - zoom);
      const center = region === 'ruins' ? .335 : region === 'bay' ? .63 : .376;
      const y = (1-2*(center-top)/v)*blend - t*(1-blend);
      gl.uniform2f(offset, x, y);
      if (portal) {
        portal.style.left = (1 + x) * 50 + '%';
        portal.style.top = (1 - y) * 50 + '%';
      }
    }
    gl.uniform1f(time, reduced.matches ? 0 : ms / 1000);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(mode, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.uniform1f(mode, 1);
    const first = forest ? pathStart ?? 0 : 0;
    if (blend < 1 || voyage) gl.drawArrays(gl.TRIANGLES, 3+first, crystalStart-first);
    gl.uniform1f(mode, 2);
    if (playing ? quest.opened : region !== 'bay' || blend < 1) gl.drawArrays(gl.TRIANGLES, 3 + crystalStart, crystalEnd - crystalStart);
    if (!quest || !limbs || !playing) {
      following = false;
      entrance = 0;
      return;
    }

    const z = quest.z;
    const x = road(z) + quest.lane;
    const y = ground(z);
    const drawPart = (kind: number, start: number, end: number, rotation = 0) => {
      gl.uniform1f(mode, kind);
      gl.uniform1f(swing, rotation);
      gl.drawArrays(gl.TRIANGLES, 3 + start, end - start);
    };
    gl.uniform1f(facing, quest.facing);
    gl.uniform3f(actor, x, y, z);
    drawPart(8, limbs[5], data.length/6);
    gl.uniform3f(actor, x, y+quest.lift, z);
    drawPart(3, crystalEnd, limbs[0]);
    for (let i = 0; i < 4; i++) {
      drawPart(4+i%2, limbs[i], limbs[i+1], quest.swing * ([1,-1,-1,1][i]));
    }
    drawPart(6, limbs[4], limbs[5]);

    // Keep the guide near the walker, even when a missed gem is behind them.
    const [lane, depth] = gems.find((_, i) => !quest.collected.has(i)) ?? [0, .86];
    const lead = Math.max(-2.3, Math.min(1.25, depth-z));
    const ease = following && !reduced.matches ? 1-Math.exp(-6*dt) : 1;
    guideZ += (z+lead-guideZ)*ease;
    guideX += (road(z+lead)+lane-guideX)*ease;
    following = true;
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    gl.uniform1f(mode,10);
    gl.uniform1f(size,1.05);
    gems.forEach(([lane, depth], i) => {
      if (quest.collected.has(i)) return;
      const drift = reduced.matches ? 0 : .1*Math.cos(ms*.002+i);
      gl.uniform3f(actor,road(depth)+lane,.85+drift,depth);
      gl.drawArrays(gl.POINTS,0,1);
    });
    gl.blendFunc(gl.SRC_ALPHA,gl.ONE);
    gl.uniform1f(mode,11);
    gl.uniform1f(size,1.62);
    for (const side of [-1,1]) {
      gl.uniform3f(actor,side*2.18,2.77,.73);
      gl.drawArrays(gl.POINTS,0,1);
    }
    gl.uniform1f(mode, 9);
    for (let i = 0; i < (reduced.matches ? 1 : 7); i++) {
      const t = reduced.matches ? 0 : ms*.002-i*.16;
      gl.uniform1f(size, i ? .22/i : .83);
      gl.uniform3f(actor, guideX+.33*Math.cos(t), ground(guideZ)+1.52+.16*Math.sin(1.6*t), guideZ+.18*Math.sin(t));
      gl.drawArrays(gl.POINTS,0,1);
    }
    gl.depthMask(true);
    gl.disable(gl.BLEND);
  }
  function wake() {
    if (!frame) frame = requestAnimationFrame(draw);
  }
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    wake();
  });
  visibility.observe(canvas);
  const resize = new ResizeObserver(() => {
    const width = canvas.clientWidth, height = canvas.clientHeight;
    if (!height || !width) return;
    mobile = width < 760;
    const aspect = width / height;
    const ratio = Math.min(devicePixelRatio, 1.3, 1440 / width);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uniform('resolution'), canvas.width, canvas.height);
    gl.uniform1f(uniform('aspect'), aspect);
    startDistance = mobile ? Math.max(18, 7.4 / aspect) : Math.max(12.6, 12.6 / aspect);
    gl.uniform2f(uniform('scale'), 2.25 / aspect, 2.25);

    wake();
  });
  resize.observe(canvas);
  let start: number | undefined;
  canvas.onpointerdown = e => {
    start = e.clientX;
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onpointermove = e => {
    if (start === undefined) return;
    target = Math.max(-.47, Math.min(.47, target - (e.clientX - start) * .004));
    start = e.clientX;
    wake();
  };
  canvas.onlostpointercapture = () => { start = undefined; };
  canvas.addEventListener('quest', wake);
  reduced.addEventListener('change', wake);
  return () => {
    canvas.style.opacity = '0';
    portal?.style.removeProperty('left');
    portal?.style.removeProperty('top');
    canvas.removeEventListener('quest', wake);
    cancelAnimationFrame(frame);
    reduced.removeEventListener('change', wake);
    canvas.onpointerdown = canvas.onpointermove = canvas.onlostpointercapture = null;
    resize.disconnect();
    visibility.disconnect();
    releaseBackdrop();
    releaseAtlas?.();
    releaseForest?.();
    gl.deleteBuffer(surfaceBuffer);
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
  };
}
