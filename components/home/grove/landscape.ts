import { road } from './quest';
// Each triangle carries its own light level for the faceted, low-poly look.
type Point = [number, number, number];
export type Region = 'grove' | 'bay' | 'ruins';
const { cos, sin, PI } = Math;

export function landscape(region: Region, voyage = false) {
  let seed = 3721;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const range = (a: number, b: number) => a + (b - a) * random();
  const pick = (colors: number[]) => colors[Math.floor(random() * colors.length)];
  const vertices: number[] = [];
  const surfaces: number[] = [];
  const night = region === 'ruins';
  const bay = region === 'bay';
  const stone = night ? [0x415078, 0x324260, 0x59678d] : [0x697769, 0x899782, 0x526153];
  const leaf = night ? [0x204667, 0x3b5684, 0x386578] : bay
    ? [0x994934, 0xe18935, 0xdd603b] : [0x387034, 0x8dbd33, 0x588d26, 0x275736];
  const magic = night ? 0xc5aaff : bay ? 0xffdd63 : 0x55ffcf;

  function triangle(a: Point, b: Point, c: Point, color: number, light = 1) {
    // Atlas order: stone, bark, moss and foliage. Zero keeps the original pigment.
    const surface = stone.includes(color) ? 1 :
      color === 0x443227 || color === 0x20233d || color === 0x344537 ? 2 :
      leaf.includes(color) ? (Math.max(a[1], b[1], c[1]) < 1 ? 3 : 4) : 0;
    // Project along the dominant normal so steep slopes retain their texel density.
    const dx = b[0]-a[0], dy = b[1]-a[1], dz = b[2]-a[2];
    const ex = c[0]-a[0], ey = c[1]-a[1], ez = c[2]-a[2];
    const nx = Math.abs(dy*ez-dz*ey), ny = Math.abs(dz*ex-dx*ez), nz = Math.abs(dx*ey-dy*ex);
    const plane = ny >= Math.max(nx,nz) ? 0 : nx > nz ? 1 : 2;
    const tag = surface ? surface + 4*plane : 0;
    surfaces.push(tag, tag, tag);
    const red = (color >> 16) / 255 * light;
    const green = ((color >> 8) & 255) / 255 * light;
    const blue = (color & 255) / 255 * light;
    for (const v of [a, b, c]) vertices.push(...v, red, green, blue);
  }

  // Two horizontal rings also form cones, flared roots and leaning trunks.
  function column(x: number, y: number, z: number, height: number, bottom: number,
    top: number, color: number, sides = 8, lean = 0, depth = 1) {
    const point = (angle: number, upper: boolean): Point => {
      const radius = upper ? top : bottom;
      return [x + cos(angle) * radius + (upper ? lean : 0), y + (upper ? height : 0),
        z + sin(angle) * radius * depth];
    };
    for (let i = 0; i < sides; i++) {
      const a = i * 2 * PI / sides, b = (i + 1) * 2 * PI / sides;
      const light = .73 + .33 * cos(a - .25);
      const l = point(a, false), r = point(b, false);
      const u = point(a, true), v = point(b, true);
      if (bottom) triangle(l, r, u, color, light);
      if (top) {
        triangle(u, v, r, color, light);
        triangle(u, v, [x + lean, y + height, z], color, 1.18);
      }
    }
  }

  function cluster(x: number, y: number, z: number, radius: number, color: number) {
    column(x, y - radius * .65, z, radius * .65, .35 * radius, radius, color, 6);
    column(x, y, z, radius * .55, radius, radius * .45, color, 6);
  }

  function tree(x: number, z: number, w: number) {
    const bark = night ? 0x20233d : 0x443227;
    column(x, -.6, z, 18, w, .55 * w, bark, 10, w * .45);
    for (const side of [-1, 1]) {
      column(x + side * 1.95 * w, -.4, z, 3.7, w * .57, w * .29, bark, 7, -side * w * 1.34);
      column(x, 4.6, z, 3, w * .68, .17, bark, 7, side * w * 3.3);
      for (let i = 0; i < 9; i++) {
        cluster(x + side * range(.5, 4) * w, range(6.9, 10), z + range(-2, 2), range(1.4, 3.4), pick(leaf));
      }
    }
  }

  if (region === 'grove') {
    for (let i = 0; i < 97; i++) {
      const x = range(-29, 29), z = range(-39, -7);
      column(Math.abs(x) < 2.4 ? x + 5 : x, -1, z, 24, range(.35, 1.4), .4, 0x344537, 7, range(-3, 3));
      cluster(x, range(9, 14), z, range(3, 5), pick(leaf));
      cluster(x, 0, z, range(1, 3), pick(leaf));
    }
    tree(-7, 1, 1.9);
    tree(5.55, 1.2, 1.42);
    tree(-4.6, -5, 1);
    tree(8, -7, 1.6);
  } else {
    for (let i = 0; i < 38; i++) {
      column(range(-52, 52), -1, range(-45, -18), range(5, 13), range(4, 10), .2,
        night ? 0x182749 : 0x71566c, 6, range(-3, 3));
    }
    if (bay) {
      if (!voyage) tree(-9, 1, 1.4);
      for (const x of voyage ? [-.6, 6.5] : [-6, 6, 11]) {
        const z = voyage ? (x < 0 ? -7.5 : -2.5) : -5;
        const size = x < 0 ? .64 : 1;
        const deck = -.46 + .36*size;
        column(x, -.48, z, .36*size, .87*size, 1.26*size, 0x5a342b, 12, 0, .34);
        column(x, deck-.05, z, .047, 1.26*size, 1.29*size, 0xe1a758, 12, 0, .34);
        column(x, deck, z, 3*size, .042, .023, 0x492621);
        const local = (u:number,v:number,w=0): Point => [x+size*u,deck+size*v,z+size*w];
        triangle(local(0,3),local(0,2.76),local(-.7,2.83),0xcb3720);
        for (const side of [-1,1]) {
          const sail = (t:number,h:number) => local(
            side*(.056 + t*(1-h)*(side===1 ? 1.33 : 1)),
            .16+h*(side===1 ? 2.55 : 2.28)+t*.1,
            .38*sin(PI*t)*(1-h)
          );
          for (let i=0;i<12;i++) {
            const a=i/12, b=(i+1)/12;
            const color = side===1 ? 0xffedc3 : 0xc46b41;
            const light = .75+.33*cos(a*PI);
            triangle(sail(a,0),sail(b,0),sail(a,1),color,light);
            triangle(sail(b,0),sail(b,1),sail(a,1),color,light);
          }
        }
      }
    } else {
      for (const side of [-1, 1]) {
        for (let i = 0; i < 9; i++) {
          const x = side * (5 + i * .25), z = 2 - i * 3;
          const h = range(4, 9);
          column(x, -1, z, h, .75, .6, pick(stone));
          column(x, h - 1, z, .32, .85, .9, 0x777da1);
          column(x, h - 1.3, z, .05, .69, .69, magic);
        }
      }
    }
  }

  // Water and the broken causeway.
  const water = night ? 0x15365a : bay ? 0xb76255 : 0x1b746a;
  column(0, -1, 0, .45, 70, 70, water);
  for (let i = 0; i < 850; i++) {
    const x = range(-16, 16), z = range(-16, 13);
    triangle([x, -.53, z], [x + range(.25, 2), -.53, z], [x, -.53, z + .12],
      bay ? 0xffbd6b : night ? 0x4688b1 : 0x77d9b3);
  }
  if (voyage) {
    // Basalt stacks and a lighthouse across the harbour.
    for (const x of [-17, -14, 8, 10, 12, 14, 16]) {
      column(x, -.65, -12, range(1.7, 3), 2.4, 1.65, 0x694255, 7);
    }
    column(12, 1.4, -12, 5, 1.15, .78, 0xffeac1);
    column(12, 4, -12, 1, 1.02, .96, 0xac422b);
    column(12, 6.4, -12, .3, 1.22, 1.22, 0x472e40);
    column(12, 6.7, -12, 1.1, .65, .65, 0xffe480);
    column(12, 7.8, -12, .95, 1.1, 0, 0x9b3020);
    return { surfaces: new Uint8Array(surfaces), data: new Float32Array(vertices), crystalStart: vertices.length / 6 };
  }

  const pathStart = vertices.length / 6;
  for (let i = 0; i < 15; i++) {
    const z = 2.1 + i * .65;
    column(road(z), -.55, z, range(.44, .55), 1.5, 1.38, pick(stone), 7, 0, .33);
  }
  // Curved fern fronds and little bell flowers lining the water.
  for (let i = 0; i < 620; i++) {
    const z = range(1.6,14), side = i%2 ? 1 : -1;
    const x = road(z)+side*range(1.36,4.7);
    if (Math.hypot(x,z)<3.35 || (bay && z<4)) continue;
    const height = range(.18,.65);
    for (let j=0;j<5;j++) {
      const a = j*1.26+i, reach=range(.14,.64), h=height*range(.65,1.5);
      const point = (t:number,w:number):Point => [
        x+cos(a)*reach*t-sin(a)*w,
        -.39+h*(2.8*t-1.54*t*t)-Math.abs(w)*.45,
        z+sin(a)*reach*t+cos(a)*w
      ];
      const color = pick(leaf);
      for (const sign of [-1,1]) {
        const mid=point(.56,.068*sign);
        triangle(point(0,0),mid,point(.56,0),color,.7);
        triangle(point(.56,0),mid,point(1,0),color,1.1+sign*.23);
      }
    }
    if (i%5===0) {
      column(x,-.4,z,height+.48,.013,.009,0x638845,4);
      column(x,height-.035,z,.16,.076,.035,i%3 ? 0x728bff : 0xffefae,7);
      column(x,height-.04,z,.023,.076,.07,0xfffbd0,7);
    }
  }
  for (let j = 0; j < 4; j++) column(0, -.33 + j * .25, 0, .26, 3.15 - j * .33, 3.12 - j * .33, pick(stone), 24);

  // Radial masonry, inlaid gems and two suspended rings of light.
  function radial(a: number, radius: number, z: number): Point {
    return [cos(a) * radius, 3.07 + sin(a) * radius, z];
  }
  for (let i = 0; i < 28; i++) {
    const a = i * PI / 14, end = a + PI / 14 - .009, mid = (end + a) / 2;
    const color = pick(stone);
    const outside = i % 7 ? 2.65 : 2.86;
    const inner = radial(a, 1.95, .37), outer = radial(a, outside, .37);
    const next = radial(end, 1.95, .37), far = radial(end, outside, .37);
    triangle(inner, outer, next, color);
    triangle(next, far, outer, color, 1.07);
    for (const radius of [1.95, outside]) {
      const front = radial(a, radius, .37), back = radial(end, radius, -.37);
      triangle(front, back, radial(end, radius, .37), color, .55);
      triangle(front, back, radial(a, radius, -.37), color, .62);
    }
    for (const size of [.22, .12]) {
      const z = .42 - size * .1;
      const top = radial(mid, 2.29 + size, z), bottom = radial(mid, 2.29 - size, z);
      for (const side of [-1, 1]) {
        triangle(top, bottom, radial(mid + side * size / 2.6, 2.29, z), size > .15 ? 0x293c34 : magic);
      }
    }
    if (i < 14 && !night) {
      for (let j = 0; j < 5; j++) cluster(...radial(a + j * .046, outside, .15), range(.15, .4), pick(leaf));
      if (i % 3 === 0) {
        const [x, y] = radial(a, outside, .5);
        for (let j = 0; j < 9; j++) cluster(x + .05 * sin(j), y - .125 * j, .5, .12, pick(leaf));
      }
    }
  }
  for (const radius of [1.54, 1.61, 1.93]) {
    for (let i = 0; i < 96; i++) {
      const a = i * PI / 48, b = (i + 1) * PI / 48;
      const p = radial(a, radius, .43), q = radial(b, radius + .023, .43);
      triangle(p, q, radial(b, radius, .43), magic, 1.3);
      triangle(p, q, radial(a, radius + .023, .43), magic, 1.3);
    }
  }
  for (const x of [-2.18, 2.18]) {
    for (let i = 0; i < 5; i++) column(x, .39 + .37 * i, .73, .36, .78 - i * .066, .69 - i * .066, pick(stone));
    column(x, 2.24, .73, .19, .42, .59, 0x423526);
    column(x, 2.41, .73, .055, .435, .44, 0xd5a24b, 16);
    column(x, 2.45, .73, .045, .33, .31, 0x683417, 16);
  }

  const crystalStart = vertices.length / 6;
  column(0, -1, 0, 1, 0, .49, magic, 5);
  column(0, 0, 0, .94, .49, 0, magic, 5);
  // Separate draw ranges let the legs, arms and scarf move around their joints.
  const actorStart = vertices.length / 6;
  const jacket = 0x165d59, hair = 0x522e29, skin = 0xffc89b;
  const brass = 0xe7b968;
  column(0,.47,0,.5,.22,.19,jacket,16);
  column(0,.91,0,.19,.23,.19,0xb53022,16);
  column(0,1.04,-.036,.38,.17,.225,skin,16);
  column(0,1.12,.056,.29,.203,.19,hair,16);
  for (const side of [-1,1]) {
    column(side*.084,1.18,-.228,.055,.016,.016,0x301c26);
    column(side*.194,.9,-.085,.36,.022,.052,hair,9,side*.025);
  }

  // A pleated travelling mantle with a woven double border.
  const hem = (a:number,t:number):Point => {
    const r=.215+t*.19+.022*cos(12*a)*t;
    return [cos(a)*r,1.02-.59*t+.028*cos(6*a)*t,
      sin(a)*r*(.8+.15*t)+.14*t*t];
  };
  const folds=[0,.16,.76,.79,.9,.96,1];
  for(let i=0;i<72;i++) {
    const a=i*PI/36,b=(i+1)*PI/36;
    const light=.84+.18*cos(12*a)+.17*cos(a);
    for(let j=1;j<folds.length;j++) {
      const lo=folds[j-1],hi=folds[j];
      const c=[0,0x154349,jacket,brass,0x13434c,brass,0x15333b][j];
      triangle(hem(a,lo),hem(b,lo),hem(a,hi),c,light);
      triangle(hem(b,lo),hem(a,hi),hem(b,hi),c,light);
    }
    if (i%4===0) triangle(hem(a,.9),hem(a+.09,.82),hem(a+.18,.9),brass,light);
  }
  // Rounded hood, copper welting and a long, tapering braid.
  const hood = (a:number,t:number):Point => {
    const r=.295*cos(t*PI*.5);
    return [r*cos(a),1.13+.46*sin(t*PI*.5),.07+r*sin(a)+.09*t];
  };
  for(let i=0;i<40;i++) {
    const a=-.63+i*.11,b=a+.11;
    for(let j=0;j<14;j++) {
      const t=j/14,u=(j+1)/14;
      const color=i===0||i===39||j===1 ? brass : 0x22786c;
      const light=.7+.32*cos(a)+.33*t+.04*cos(a*9);
      triangle(hood(a,t),hood(b,t),hood(a,u),color,light);
      triangle(hood(b,t),hood(a,u),hood(b,u),color,light);
    }
  }
  column(0,1.35,-.058,.077,.266,.23,0x1b554e,24);
  column(0,1.07,.055,.112,.293,.31,0xb73725,24);
  column(0,1.07,.055,.021,.296,.296,brass,24);
  for (let i=0;i<10;i++) {
    const w=.073-i*.003;
    column((i%2 ? .022 : -.022),1.074-i*.061,.327+i*.013,.085,w,w*.91,
      i===9 ? brass : i%2 ? 0x663326 : 0x884331,9,i%2 ? -.04 : .04);
  }
  for (const side of [-1,1]) {
    column(side*.215,1.09,.271,.11,.023,.028,brass,8);
    column(side*.215,1.045,.271,.05,0,.03,0x58efdf,8);
  }
  const limbs = [vertices.length / 6];
  for (const side of [-1, 1]) {
    column(side*.13, .14, 0, .38, .083, .106, 0x30344e);
    column(side*.13, .015, -.04, .15, .11, .103, 0x633525, 8, 0, 1.36);
    column(side*.13, .165, 0, .06, .11, .115, 0xc4753a);
    limbs.push(vertices.length / 6);
    column(side*.31, .61, 0, .31, .075, .103, jacket);
    column(side*.31, .51, 0, .115, .065, .081, skin);
    limbs.push(vertices.length / 6);
  }
  for (const side of [-1,1]) {
    const ribbon = (t:number,w:number):Point => [
      -.13 - t*(side===1 ? .53 : .38), 1.124+w+.066*sin(6*t)-.33*t, .32+t*.53+.1*w
    ];
    for(let i=0;i<12;i++) {
      const a=i/12,b=(i+1)/12, color=i===10 ? brass : side===1 ? 0xd44b28 : 0x88221c;
      triangle(ribbon(a,0),ribbon(a,.086*side),ribbon(b,0),color);
      triangle(ribbon(b,0),ribbon(b,.086*side),ribbon(a,.086*side),color);
    }
  }
  limbs.push(vertices.length / 6);
  column(0, 0, 0, .006, .39, .39, 0x202025, 14, 0, .65);
  return { surfaces: new Uint8Array(surfaces), data: new Float32Array(vertices), pathStart, crystalStart, actorStart, limbs };
}
