// Nocturne MP 250. The CAD exporter bakes world coordinates in metres,
// with Y up and +Z towards the controls. Keep assemblies rigid as they lift.
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
function ease(x) {
  const u = clamp(x, 0, 1);
  return u * u * (3 - 2 * u);
}

function family(group, name) {
  if (group === "03 Transport") {
    if (/^(Reference_MP|MP_Label)$/.test(name)) return "record";
    if (/^Platter/.test(name)) return "platter";
    if (name === "Mat") return "mat";
    if (/^(Subplatter|Flat_belt|Motor_pulley)/.test(name)) return "drive";
    if (/^(Motor|Journal|Spindle|Thrust|Encoder|AS5600)/.test(name)) return "deck";
    if (/^(Yaw_fork|Pitch|Balance|Weight|Counterweight|Wand|Tapered|Headshell|Cartridge|Stylus)/.test(name))
      return "wand";
    return "arm";
  }
  if (/^(Clear acrylic deck|Champagne reveal|Inner |Signature )/.test(name)) return "deck";
  if (group === "05 Nocturne" || /^(Front acrylic|Clear control|GC9A01|Volume_|B[123]_|Speaker_)/.test(name))
    return "front";
  if (/^(Rear acrylic|DC_)/.test(name)) return "rear";
  if (group === "01 Casework" && /^(Left|Right)/.test(name)) return name.split(" ")[0];
  if (/^(Isolator|Foot pad|Floor screw)/.test(name)) return "feet";
  if (group === "02 Light channels" || /^(Removable floor|Recessed foot)/.test(name)) return "floor";
  if (group === "06 Service routes") return "loom";
  return "electronics";
}

// Inspection groups follow the physical function, independently of the
// rigid motion groups. The belt moves with its pulleys, for example.
function identify(group, name) {
  if (group === "06 Service routes") return "wiring";
  if (group === "02 Light channels") return "lights";
  if (/^(Reference_MP|MP_Label)/.test(name)) return "record";
  if (name === "Mat") return "mat";
  if (name.startsWith("Platter")) return "platter";
  if (/^(Flat_belt|Subplatter|Motor_pulley)/.test(name)) return "belt";
  if (name.startsWith("Motor")) return "motor";
  if (/^(Journal|Thrust|Spindle)/.test(name)) return "bearing";
  if (/^(AS5600|Encoder)/.test(name)) return "encoder";
  if (/^(Cue_|Rest_)/.test(name)) return "cue";
  if (/^(Cartridge|Stylus|Headshell)/.test(name)) return "pickup";
  if (group === "03 Transport") return "tonearm";
  if (/^(Clear acrylic deck|Champagne reveal|Signature )/.test(name)) return "deck";
  if (/^(Removable floor|Recessed foot|Isolator|Foot pad)/.test(name)) return "base";
  if (/^(M3_|Bonded insert|Floor screw)/.test(name)) return "mounts";
  if (/^(Clear control|Lens line|B[123]_)/.test(name)) return "controls";
  if (group === "01 Casework") return "walls";
  if (/^(Grille |Speaker_)/.test(name)) return "speaker";
  if (/^(GC9A01|Display )/.test(name)) return "screen";
  if (/^(Volume_|Dial )/.test(name)) return "volume";
  if (name.startsWith("TB6600")) return "driver";
  if (name.startsWith("TDA2030A")) return "amp";
  if (name.startsWith("DC_")) return "power";
  return "controller";
}

// A full set of fasteners spans 430 mm. Preserve all installed positions
// in the assembly and put one example of each stack side by side for detail.
function fixingSample(name, centre) {
  const index = [/^(Floor screw|Bonded insert) 1$/, /^M3_(Spacer|Flathead|Nut)_0$/,
                 /^M3_Flathead_4$/, /^M3_(Flathead|Nut)_6$/].findIndex(re => re.test(name));
  if (index >= 0) return [(index-1.5)*.011-centre[0], 0, -centre[2]];
}

// On a tap only, project the indexed triangles under the pointer. Reject
// entire bounding boxes first. A solid visible through clear acrylic takes
// precedence over the panel, which is selectable against empty space.
function pick({bounds, points, order}, {matrix:m, offsets}, x, y) {
  let nearest = Infinity, glass = Infinity, opaqueId = "", clearId = "";
  for (const box of bounds) {
    const [dx,dy,dz,angle=0] = offsets[box.key];
    const c = Math.cos(angle), s = Math.sin(angle);
    const [u,v,w] = box.mid, [hx,hy,hz] = box.half;
    const ax = c*m[0]-s*m[8], ay = m[4], az = s*m[0]+c*m[8];
    const bx = c*m[1]-s*m[9], by = m[5], bz = s*m[1]+c*m[9];
    const a = m[0]*dx+m[4]*dy+m[8]*dz+m[12]-x;
    const b = m[1]*dx+m[5]*dy+m[9]*dz+m[13]-y;
    if (Math.abs(ax*u+ay*v+az*w+a) > Math.abs(ax)*hx+Math.abs(ay)*hy+Math.abs(az)*hz ||
        Math.abs(bx*u+by*v+bz*w+b) > Math.abs(bx)*hx+Math.abs(by)*hy+Math.abs(bz)*hz) continue;
    const cx = c*m[2]-s*m[10], cy = m[6], cz = s*m[2]+c*m[10];
    const d = m[2]*dx+m[6]*dy+m[10]*dz+m[14];
    for (let t=box.first; t<box.end; t+=3) {
      const i = order[t]*8, j = order[t+1]*8, k = order[t+2]*8;
      const x0 = ax*points[i]+ay*points[i+1]+az*points[i+2]+a;
      const y0 = bx*points[i]+by*points[i+1]+bz*points[i+2]+b;
      const x1 = ax*points[j]+ay*points[j+1]+az*points[j+2]+a;
      const y1 = bx*points[j]+by*points[j+1]+bz*points[j+2]+b;
      const x2 = ax*points[k]+ay*points[k+1]+az*points[k+2]+a;
      const y2 = bx*points[k]+by*points[k+1]+bz*points[k+2]+b;
      const q0 = x1*y2-x2*y1, q1 = x2*y0-x0*y2, q2 = x0*y1-x1*y0;
      if (Math.min(q0,q1,q2) < 0 && Math.max(q0,q1,q2) > 0) continue;
      const area = q0+q1+q2;
      if (Math.abs(area) < 1e-14) continue;
      const z0 = cx*points[i]+cy*points[i+1]+cz*points[i+2];
      const z1 = cx*points[j]+cy*points[j+1]+cz*points[j+2];
      const z2 = cx*points[k]+cy*points[k+1]+cz*points[k+2];
      const z = (z0*q0+z1*q1+z2*q2)/area+d;
      if (box.transparent) {
        if (z < glass) { glass = z; clearId = box.part; }
      } else if (z < nearest) {
        nearest = z; opaqueId = box.part;
      }
    }
  }
  return opaqueId || clearId;
}

function separation(progress) {
  const t = progress * 4;
  const disc = ease((t - .30) / .70), drive = ease(t - 1);
  const deck = ease(t - 2), shell = ease(t - 3);
  const base = .104 * deck + .056 * shell;
  const arm = base + .076 * deck + .024 * shell;
  const swing = ease((t - .06) / .24);
  // Lift the stylus first and swing the headshell to the right about the
  // true bearing axis (141, 77 mm) before the disc clears the spindle.
  const angle = swing * .620356;
  const c = Math.cos(angle), s = Math.sin(angle);
  const x = .089 * deck;
  return {
    record: [0, base + .124 * disc + .132 * drive, 0],
    mat: [0, base + .158 * drive, 0],
    platter: [0, base + .104 * drive, 0],
    drive: [0, base + .034 * drive, 0],
    deck: [0, base, 0],
    arm: [x, arm, 0],
    wand: [x + .141 * (1 - c) + .077 * s, arm + .014 * ease(t / .06),
      -.077 * (1 - c) + .141 * s, angle],
    front: [0, 0, .108 * shell], rear: [0, 0, -.085 * shell],
    Left: [-.082 * shell, 0, 0], Right: [.082 * shell, 0, 0],
    electronics: [0, 0, 0], loom: [0, .04 * shell, 0],
    floor: [0, -.094 * shell, 0], feet: [0, -.144 * shell, 0],
  };
}

function check(condition, message = "Invalid Nocturne GLB") {
  if (!condition) throw new Error(message);
}

// This reader targets cad/preview.py: one embedded buffer, tightly packed
// attributes, indexed triangles, identity nodes and four local JPEG maps.
async function modelData(url) {
  const response = await fetch(url);
  check(response.ok, "Cannot load turntable model");
  const data = await response.arrayBuffer();
  const view = new DataView(data);
  const uint = offset => view.getUint32(offset, true);
  check(uint(0) === 0x46546c67 && uint(4) === 2 && uint(8) === data.byteLength);
  const bin = uint(12) + 28;
  check(uint(16) === 0x4e4f534a && uint(bin - 4) === 0x004e4942 && bin + uint(bin - 8) === data.byteLength);
  const doc = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 20, uint(12))));
  check(doc.buffers.length === 1 && !doc.buffers[0].uri && doc.meshes.length === 405);
  function block(index, Type = Uint8Array) {
    const v = doc.bufferViews[index];
    const start = v.byteOffset || 0;
    check(v.buffer === 0 && !v.byteStride && start >= 0 && v.byteLength > 0 &&
      bin + start + v.byteLength <= data.byteLength);
    return new Type(data, bin + start, v.byteLength / Type.BYTES_PER_ELEMENT);
  }
  function attribute(index, kind, size) {
    const a = doc.accessors[index];
    const Type = kind === "SCALAR" ? {5123: Uint16Array, 5125: Uint32Array}[a.componentType]
      : a.componentType === 5126 && Float32Array;
    check(Type && a.type === kind && !a.byteOffset && !a.sparse);
    const values = block(a.bufferView, Type);
    check(values.length === a.count * size);
    return values;
  }
  const batches = new Map(), names = new Set(), bounds = [];
  let vertices = 0, elements = 0;
  for (const root of doc.scenes[doc.scene].nodes) {
    const group = doc.nodes[root];
    for (const id of group.children) {
      const node = doc.nodes[id], mesh = doc.meshes[node.mesh];
      check(!names.has(mesh.name) && mesh.primitives.length === 1 && !node.matrix && !node.translation &&
        !node.rotation && !node.scale);
      names.add(mesh.name);
      const p = mesh.primitives[0], attr = p.attributes;
      const pos = attribute(attr.POSITION, "VEC3", 3);
      const norm = attribute(attr.NORMAL, "VEC3", 3);
      const uv = attr.TEXCOORD_0 == null ? null : attribute(attr.TEXCOORD_0, "VEC2", 2);
      const indices = attribute(p.indices, "SCALAR", 1);
      const material = doc.materials[p.material];
      check(pos.length === norm.length && (!uv || uv.length * 3 === pos.length * 2) &&
        indices.length % 3 === 0 && (p.mode ?? 4) === 4);
      const key = family(group.name, mesh.name);
      const part = identify(group.name, mesh.name);
      const transparent = material.alphaMode === "BLEND";
      const {min, max} = doc.accessors[attr.POSITION];
      check([...min, ...max].every(Number.isFinite));
      const box = {name:mesh.name, key, part, transparent, mid: min.map((v, i) => (v + max[i]) / 2),
                   half: min.map((v, i) => (max[i] - v) / 2)};
      if (part === "mounts") box.sample = fixingSample(mesh.name, box.mid);
      const batchId = transparent || box.sample ? mesh.name : key + "/" + p.material + "/" + part;
      bounds.push(box);
      if (!batches.has(batchId)) batches.set(batchId, {key, part, material, transparent, box, meshes: []});
      batches.get(batchId).meshes.push({pos, norm, uv, indices, box});
      vertices += pos.length / 3;
      elements += indices.length;
    }
  }
  check(names.size === doc.meshes.length && ["MP_Label", "Reference_MP", "Clear acrylic deck",
    "Tapered_wand", "Platter_band", "A1_Controller"].every(name => names.has(name)));
  const points = new Float32Array(vertices * 8), order = new Uint32Array(elements);
  let v = 0, e = 0;
  for (const batch of batches.values()) {
    batch.offset = e * 4;
    for (const {pos, norm, uv, indices, box} of batch.meshes) {
      box.first = e;
      box.end = e + indices.length;
      for (let i = 0; i < indices.length; i++) {
        check(indices[i] < pos.length / 3);
        order[e++] = indices[i] + v;
      }
      for (let i = 0; i < pos.length; i += 3, v++) {
        const j = v * 8;
        points[j] = pos[i]; points[j+1] = pos[i+1]; points[j+2] = pos[i+2];
        points[j+3] = norm[i]; points[j+4] = norm[i+1]; points[j+5] = norm[i+2];
        if (uv) { points[j+6] = uv[i/3*2]; points[j+7] = uv[i/3*2+1]; }
      }
    }
    batch.count = e - batch.offset / 4;
    delete batch.meshes;
  }
  check(doc.images.length === 4);
  const images = [];
  try {
    for (const {source} of doc.textures) {
      const img = doc.images[source];
      check(img.mimeType === "image/jpeg" && !img.uri);
      images.push(await createImageBitmap(new Blob([block(img.bufferView)], {type: img.mimeType})));
    }
    return {points, order, bounds, batches: [...batches.values()], images};
  } catch (error) {
    images.forEach(image => image.close());
    throw error;
  }
}

// Orthographic projection fitted to the 405 moving bounds. Use the same
// transform for the directional shadow camera and orbit camera.
function camera(bounds, offsets, azimuth, elevation, aspect, fill) {
  const ca = Math.cos(azimuth), sa = Math.sin(azimuth);
  const ce = Math.cos(elevation), se = Math.sin(elevation);
  const right = [ca, 0, -sa], up = [-sa*se, ce, -ca*se], eye = [sa*ce, se, ca*ce];
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const box of bounds) {
    const [dx, dy, dz, angle = 0] = offsets[box.key];
    const c = Math.cos(angle), s = Math.sin(angle);
    const [px, py, pz] = box.mid, [hx, hy, hz] = box.half;
    const x = c*px + s*pz + dx, y = py + dy, z = -s*px + c*pz + dz;
    const a = ca*x - sa*z, b = ce*y - se*(sa*x + ca*z);
    box.depth = se*y + ce*(sa*x + ca*z);
    const w = Math.abs(ca*c + sa*s)*hx + Math.abs(ca*s - sa*c)*hz;
    const h = Math.abs(se)*(Math.abs(sa*c - ca*s)*hx + Math.abs(sa*s + ca*c)*hz) + ce*hy;
    x0 = Math.min(x0, a-w); x1 = Math.max(x1, a+w);
    y0 = Math.min(y0, b-h); y1 = Math.max(y1, b+h);
  }
  const sy = 2 * fill / Math.max(y1-y0, (x1-x0)/aspect), sx = sy / aspect;
  return {eye, matrix: new Float32Array([
    right[0]*sx, up[0]*sy, -eye[0], 0,
    0, up[1]*sy, -eye[1], 0,
    right[2]*sx, up[2]*sy, -eye[2], 0,
    -(x0+x1)*sx/2, -(y0+y1)*sy/2, 0, 1,
  ])};
}

const vertex = `#version 300 es
layout(location=0) in vec3 position;
layout(location=1) in vec3 normal;
layout(location=2) in vec2 uv;
uniform mat4 projection;
uniform vec3 offset;
uniform float angle;
out vec3 P, N;
out vec2 tex;
void main(){
  float c=cos(angle), s=sin(angle);
  mat3 turn=mat3(c,0.,-s, 0.,1.,0., s,0.,c);
  P=turn*position+offset;
  N=turn*normal;
  tex=uv;
  gl_Position=projection*vec4(P,1.);
}`;

const fragment = `#version 300 es
precision highp float;
precision highp sampler2DShadow;
in vec3 P, N;
in vec2 tex;
uniform vec3 eye, light, emission;
uniform mat4 shadow;
uniform sampler2DShadow depthMap;
uniform sampler2D artwork;
uniform vec4 base;
uniform float metal, rough, emphasis, reflector;
uniform int mapKind;
out vec4 color;

float visibility(vec3 n){
  vec3 q=(shadow*vec4(P+n*.0006,1.)).xyz*.5+.5;
  q.z-=.00044;
  vec2 stepSize=1./vec2(textureSize(depthMap,0));
  // Four bilinear depth comparisons cover a 4x4 neighbourhood.
  float sum=0.;
  for(int x=-1;x<=1;x+=2)for(int y=-1;y<=1;y+=2)
    sum+=texture(depthMap,q+vec3(vec2(x,y)*stepSize*.92,0.));
  return sum*.25;
}

void main(){
  vec3 n=normalize(N);
  if(!gl_FrontFacing)n=-n;
  vec3 albedo=base.rgb;
  vec3 glow=emission;
  float r=rough;
  if(mapKind!=0){
    vec3 t=texture(artwork,tex).rgb;
    if(mapKind==1)albedo=pow(t,vec3(2.2));
    if(mapKind==2)glow=pow(t,vec3(2.2));
    if(mapKind==3)r=clamp(t.g,.13,.62);
  }
  float facing=max(0.,dot(n,eye));
  float edge=pow(1.-min(facing,1.),3.);
  vec3 refl=reflect(-eye,n);
  // Long overhead strip boxes, a warm bounce and a cool edge light.
  float strip=pow(max(0.,1.-abs(refl.x+.42*refl.z+P.x*1.54)),mix(32.,6.,r));
  float soft=pow(max(0.,dot(refl,normalize(vec3(-.6,.72,.35)))),mix(70.,6.,r));
  float rim=pow(max(0.,dot(refl,normalize(vec3(.48,.52,-.65)))),12.);
  float panel=smoothstep(.72,.98,cos(8.*refl.x+3.*refl.z+P.x*14.+P.z*6.));
  vec3 studio=vec3(.17+.37*max(0.,refl.y))+
    vec3(.99,.88,.68)*(soft*2.7+strip*1.45)+vec3(.72,.9,1.)*rim*2.+panel*.85;
  if(base.a<1.){
    // Narrow surface reflections pick out the otherwise clear cut edges.
    float streak=pow(max(0.,cos(15.*P.x+9.*P.z+refl.x*6.)),18.);
    float sheen=clamp(.70*edge+.07*strip+.13*rim+.075*streak,0.,.75);
    float alpha=base.a*.45+sheen;
    if(!gl_FrontFacing)alpha*=.32;
    vec3 surface=clamp(vec3(.36,.51,.55)+studio*.21+edge*.3,0.,1.);
    if(emphasis>0.){surface=mix(surface,vec3(.96,.72,.36),.68);alpha+=.16;}
    if(emphasis<0.)alpha*=.6;
    color=vec4(surface,alpha);
    return;
  }
  // A low reflector gives thin dark details a visible edge in isolation.
  if(reflector>0. && metal<.5 && mapKind<2){
    float side=1.-abs(n.y);
    float panelEdge=1.-smoothstep(.14,.92,abs(refl.y-.04));
    studio+=reflector*vec3(.88,.94,1.)*(.44+side*.85+panelEdge*1.35);
  }
  float key=max(0.,dot(n,light));
  float vis=key>0. ? visibility(n) : 0.;
  vec3 fill=vec3(.30,.34,.40)*(.85+.45*n.y)+vec3(.26,.17,.09)*max(0.,-n.y);
  vec3 diffuse=albedo*(fill+vec3(1.02,.96,.85)*key*vis);
  float spec=pow(max(0.,dot(n,normalize(eye+light))),mix(160.,12.,r));
  vec3 polished=mix(vec3(.034),albedo,metal);
  if(metal>.5){
    // Two narrow softboxes and a dark flag make the polished rims readable.
    // Keep the brushing on the part and fade it below a screen pixel.
    float u=dot(P,vec3(650.,10700.,410.));
    float grain=sin(u)*.6+sin(u*1.72)*.4;
    float brushed=grain*(1.-smoothstep(.75,2.4,fwidth(u)));
    float card=dot(refl,normalize(vec3(.87,.15,.4)))+P.x*.72+P.z*.23;
    float feather=.035+.17*r;
    float rail=1.-smoothstep(.045,.045+feather,abs(card-.38));
    float flag=1.-smoothstep(.08,.08+feather,abs(card-.13));
    studio=studio*(1.-.6*flag)+vec3(1.,.95,.89)*(1.26*rail);
    polished=mix(polished,vec3(1.),.38*edge)*(1.+.075*brushed);
  }
  vec3 lit=diffuse*(1.-metal*.65)+studio*polished*(1.12-r)*(.65+.45*vis+.25*metal)
      +polished*spec*vis*(1.6-r)+edge*studio*(.21-.11*r)+glow;
  if(mapKind==3){
    vec2 d=tex-.5;
    float radiance=pow(abs(dot(normalize(d),normalize(eye.xz+vec2(.13,-.04)))),18.);
    lit+=vec3(.12,.145,.18)*radiance*(1.-r);
  }
  vec3 surface=pow(lit/(1.+.42*lit),vec3(1./2.2));
  if(emphasis>0.)surface=mix(surface,vec3(1.,.75,.39),.34+.42*edge);
  if(emphasis<0.)surface*=.59;
  color=vec4(surface,1.);
}`;


// Only re-render the shadow map when a part moves. Orbit and resize reuse it.
function renderer(gl, model, dispose) {
  const resource = kind => {
    const object = gl["create" + kind]();
    check(object, "WebGL allocation failed");
    dispose.push(() => gl["delete" + kind](object));
    return object;
  };
  function program(pixel, positions = vertex) {
    const p = resource("Program");
    for (const [type, source] of [[gl.VERTEX_SHADER, positions], [gl.FRAGMENT_SHADER, pixel]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(p, shader);
      gl.deleteShader(shader);
      check(gl.getShaderParameter(shader, gl.COMPILE_STATUS), gl.getShaderInfoLog(shader));
    }
    gl.linkProgram(p);
    check(gl.getProgramParameter(p, gl.LINK_STATUS), gl.getProgramInfoLog(p));
    const u = {p};
    for (let i=0; i<gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
      const {name} = gl.getActiveUniform(p, i);
      u[name] = gl.getUniformLocation(p, name);
    }
    return u;
  }
  const main = program(fragment), depth = program("#version 300 es\nvoid main(){}");
  // Soft studio contact shadow. No floor mesh or colour is imposed on the page.
  const ground = program(`#version 300 es
    precision highp float;
    in vec2 point;
    out vec4 color;
    void main(){
      vec2 foot=(abs(point)-vec2(.145,.099))/.024;
      vec2 body=max(abs(point)-vec2(.125,.080),0.)/vec2(.105,.092);
      float shade=.68*exp(-dot(foot,foot))+.52*exp(-dot(body,body));
      color=vec4(0.,0.,0.,min(.91,shade));
    }`, `#version 300 es
    uniform mat4 projection;
    uniform float floorY;
    out vec2 point;
    void main(){
      point=vec2((gl_VertexID & 1)*2-1,(gl_VertexID >> 1)*2-1)*.44;
      gl_Position=projection*vec4(point.x,floorY,point.y,1.);
    }`);
  gl.bindVertexArray(resource("VertexArray"));
  gl.bindBuffer(gl.ARRAY_BUFFER, resource("Buffer"));
  gl.bufferData(gl.ARRAY_BUFFER, model.points, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, resource("Buffer"));
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, model.order, gl.STATIC_DRAW);
  for (const [index, size, offset] of [[0,3,0], [1,3,12], [2,2,24]]) {
    gl.enableVertexAttribArray(index);
    gl.vertexAttribPointer(index, size, gl.FLOAT, false, 32, offset);
  }

  function texture(unit, min) {
    const tex = resource("Texture");
    gl.activeTexture(unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, min);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return tex;
  }
  const images = model.images.map(image => {
    const tex = texture(gl.TEXTURE0, gl.LINEAR_MIPMAP_LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.generateMipmap(gl.TEXTURE_2D);
    return tex;
  });
  const resolution = 1024;
  const target = resource("Framebuffer");
  gl.bindFramebuffer(gl.FRAMEBUFFER, target);
  const map = texture(gl.TEXTURE1, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, resolution, resolution, 0,
    gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, map, 0);
  gl.drawBuffers([gl.NONE]);
  gl.readBuffer(gl.NONE);
  check(gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE, "Shadow buffer unavailable");
  gl.activeTexture(gl.TEXTURE0);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  let bounds, opaque, glass, visiblePart;
  let previous, sun, selected, firstDraw = true;
  function paint(batch, u, offsets) {
    const [x,y,z,turn=0] = visiblePart === "mounts" ? batch.box.sample : offsets[batch.key];
    gl.uniform3f(u.offset, x,y,z);
    gl.uniform1f(u.angle, turn);
    if (u === main) {
      const {pbrMetallicRoughness: pbr, emissiveTexture, emissiveFactor} = batch.material;
      const slot = pbr.baseColorTexture || emissiveTexture || pbr.metallicRoughnessTexture;
      if (slot) gl.bindTexture(gl.TEXTURE_2D, images[slot.index]);
      gl.uniform1i(u.mapKind, pbr.baseColorTexture ? 1 : emissiveTexture ? 2 : slot ? 3 : 0);
      gl.uniform4fv(u.base, pbr.baseColorFactor || [1,1,1,1]);
      gl.uniform3fv(u.emission, emissiveFactor || [0,0,0]);
      gl.uniform1f(u.metal, pbr.metallicFactor);
      gl.uniform1f(u.rough, pbr.roughnessFactor);
      gl.uniform1f(u.emphasis, selected ? (batch.part === selected ? 1 : -1) : 0);
    }
    gl.drawElements(gl.TRIANGLES, batch.count, gl.UNSIGNED_INT, batch.offset);
  }
  return (progress, yaw, pitch, zoom, horizontal, vertical, part, isolated) => {
    // Both shadow and colour passes must use exactly the same geometry.
    // Shared GPU buffers stay resident when switching between parts.
    const filter = isolated ? part : "";
    if (filter !== visiblePart) {
      visiblePart = filter;
      // Include the fitted headshell and the two panel instruments in context.
      const visible = item => filter === "mounts" ? (item.box || item).sample :
        !filter || item.part === filter || (filter === "tonearm" && item.part === "pickup") ||
        (filter === "controls" && (item.part === "screen" || item.part === "volume"));
      bounds = model.bounds.filter(visible);
      if (filter === "mounts") {
        bounds = bounds.map(box => ({...box, mid:box.mid.map((x, i) => x+box.sample[i])}));
      }
      opaque = model.batches.filter(b => !b.transparent && visible(b));
      glass = model.batches.filter(b => b.transparent && visible(b));
      previous = undefined;
    }
    selected = isolated ? "" : part;
    const offsets = separation(progress);
    if (progress !== previous) {
      sun = camera(bounds, offsets, -.82, 1.03, 1, .95);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target);
      gl.viewport(0,0,resolution,resolution);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.useProgram(depth.p);
      gl.uniformMatrix4fv(depth.projection, false, sun.matrix);
      for (const batch of opaque) paint(batch, depth, offsets);
      previous = progress;
    }
    const {drawingBufferWidth: w, drawingBufferHeight: h} = gl;
    const lens = camera(bounds, offsets, yaw, pitch, w/h, .94*zoom);
    // Pan in fractions of the viewport, independent of pixel density.
    lens.matrix[12] += 2*horizontal;
    lens.matrix[13] -= 2*vertical;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0,0,w,h);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (!isolated) {
      gl.disable(gl.CULL_FACE);
      gl.enable(gl.BLEND);
      gl.depthMask(false);
      gl.useProgram(ground.p);
      gl.uniformMatrix4fv(ground.projection, false, lens.matrix);
      gl.uniform1f(ground.floorY, offsets.feet[1]);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.enable(gl.CULL_FACE);
      gl.disable(gl.BLEND);
      gl.depthMask(true);
    }
    gl.useProgram(main.p);
    gl.uniformMatrix4fv(main.projection, false, lens.matrix);
    gl.uniformMatrix4fv(main.shadow, false, sun.matrix);
    gl.uniform1i(main.depthMap, 1);
    gl.uniform3fv(main.eye, lens.eye);
    gl.uniform3fv(main.light, sun.eye);
    const thin = part === "belt" || part === "wiring";
    gl.uniform1f(main.reflector, isolated ? (thin ? 1 : .16) : 0);
    for (const batch of opaque) paint(batch, main, offsets);
    gl.enable(gl.BLEND);
    gl.depthMask(false);
    glass.sort((a,b) => a.box.depth - b.box.depth);
    for (const batch of glass) {
      gl.cullFace(gl.FRONT);
      paint(batch, main, offsets);
      gl.cullFace(gl.BACK);
      paint(batch, main, offsets);
    }
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    // Avoid a synchronous WebGL error query on every scroll frame. The
    // context-loss listener handles runtime failures after initialization.
    if (firstDraw) {
      check(gl.getError() === gl.NO_ERROR, "WebGL draw failed");
      firstDraw = false;
    }
    return {matrix: lens.matrix, offsets};
  };
}

// Five resting angles. Changing the stage never discards a visitor's orbit.
const tour = [[.57,.56], [.27,.43], [-.38,.54], [-.19,.36], [.27,.30]];
function angleAt(progress, axis) {
  const u = progress*(tour.length-1);
  const i = Math.min(Math.floor(u), tour.length-2);
  const t = u-i;
  return tour[i][axis] + (tour[i+1][axis]-tour[i][axis])*t*t*(3-2*t);
}

// Anchor each measurement on the named CAD solid. Coordinates are fractions
// of the half extents, relative to its centre, before the layer transform.
const callouts = [
  ["Right acrylic wall", [1,.42,-.9]],
  ["Reference_MP", [-.65,1,0]],
  ["Subplatter", [-.96,.97,.2]],
  ["Tapered_wand", [0,0,0]],
  ["A1_Controller", [.81,1,.33]]
];

function projectMeasurement(model, {matrix:m, offsets}, progress, width, height) {
  const index = Math.round(progress*(tour.length-1));
  const away = Math.abs(progress-index/(tour.length-1));
  if (away >= .04 || width < 510 || height < 320 || width/height < 1.12) return;
  const [name, point] = callouts[index];
  const box = model.bounds.find(b => b.name === name);
  if (!box) return;
  const [dx,dy,dz,angle=0] = offsets[box.key];
  const c = Math.cos(angle), s = Math.sin(angle);
  const [u,v,w] = box.mid.map((q,j) => q+box.half[j]*point[j]);
  const x = c*u + s*w + dx, y = v + dy, z = -s*u + c*w + dz;
  const px = m[0]*x + m[4]*y + m[8]*z + m[12];
  const py = m[1]*x + m[5]*y + m[9]*z + m[13];
  if (Math.abs(px) >= 1 || Math.abs(py) >= 1) return;
  return {index, width, height, x:(1+px)*width/2, y:(1-py)*height/2,
          opacity:1-ease((away-.024)/.016), mm:box.half.map(t => Math.round(t*2000))};
}

export async function createViewer(canvas, url) {
  const gl = canvas.getContext("webgl2", {alpha:true, antialias:true, premultipliedAlpha:true});
  check(gl, "WebGL2 unavailable");
  const model = await modelData(url);
  const dispose = [], events = new AbortController();
  const originalTouch = canvas.style.touchAction;
  let draw, frame = 0, progress = 0, yaw = 0, pitch = 0, disposed = false, previous;
  let saved, moving = false, zoom = 1, horizontal = 0, vertical = 0;
  let projection, selected = "", tap, assemblyView;
  const parts = new Set(model.bounds.map(box => box.part));
  const pointers = new Map();

  function releasePointers() {
    for (const id of pointers.keys()) if (canvas.hasPointerCapture(id)) canvas.releasePointerCapture(id);
    pointers.clear();
    tap = null;
  }

  function destroy() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frame);
    events.abort();
    observer.disconnect();
    canvas.style.touchAction = originalTouch;
    releasePointers();
    gl.useProgram(null);
    gl.bindVertexArray(null);
    for (const release of dispose.reverse()) release();
    dispose.length = 0;
    draw = null;
  }
  function fail(error) {
    destroy();
    canvas.dispatchEvent(new CustomEvent("viewererror", {detail:error}));
  }
  function render() {
    frame = 0;
    const width = canvas.clientWidth, height = canvas.clientHeight;
    if (!width || !height) return;
    const scale = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(1800000 / (width*height)));
    const w = Math.max(1, Math.round(width*scale)), h = Math.max(1, Math.round(height*scale));
    const isolated = Boolean(assemblyView);
    const state = [w, h, progress, yaw, pitch, zoom, horizontal, vertical, selected, isolated];
    if (previous && state.every((x, i) => previous[i] === x)) return;
    previous = state;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    const portrait = clamp(1 - width/height, 0, .6);
    const azimuth = isolated ? yaw : angleAt(progress, 0) + yaw;
    const elevation = isolated ? pitch :
      clamp(angleAt(progress, 1) + pitch + portrait*.5*(1-progress), .06, 1.46);
    projection = draw(isolated ? 0 : progress, azimuth, elevation,
      zoom, horizontal, vertical, selected, isolated);
    // The points have clear sight lines only in the authored camera path.
    // Hide them on manual orbit, in the enlarged view and between stops.
    const detail = !saved && !yaw && !pitch ?
      projectMeasurement(model, projection, progress, width, height) : null;
    canvas.dispatchEvent(new CustomEvent("measurement", {detail}));
  }
  function resize() {
    if (!disposed && !frame) frame = requestAnimationFrame(() => {
      try { render(); } catch (error) { fail(error); }
    });
  }
  function notify() {
    canvas.classList.toggle("move", moving);
    canvas.dispatchEvent(new CustomEvent("viewchange", {
      detail:{zoom, moving, selected, isolated:Boolean(assemblyView)}
    }));
  }
  function highlight(part) {
    if (!saved) return;
    selected = parts.has(part) ? part : "";
    if (assemblyView) {
      if (!selected) isolate(false);
      else reset();
      return;
    }
    notify();
    resize();
  }
  function isolate(active) {
    if (!saved || active === Boolean(assemblyView) || (active && !selected)) return;
    releasePointers();
    if (active) {
      assemblyView = {yaw, pitch, zoom, horizontal, vertical, moving};
      reset();
    } else {
      ({yaw, pitch, zoom, horizontal, vertical, moving} = assemblyView);
      assemblyView = null;
      notify();
      resize();
    }
  }
  function pan(x, y) {
    const limit = (zoom - 1)/2;
    horizontal = clamp(x, -limit, limit);
    vertical = clamp(y, -limit, limit);
    resize();
  }
  function zoomBy(factor, x=0, y=0, dx=0, dy=0) {
    if (!saved || !Number.isFinite(factor) || factor <= 0) return;
    const last = zoom;
    zoom = clamp(zoom*factor, 1, 4);
    if (zoom < 1.001) { zoom = 1; moving = false; }
    // Keep the content beneath the pointer or pinch midpoint in place.
    pan(x + dx + (horizontal-x)*zoom/last, y + dy + (vertical-y)*zoom/last);
    notify();
  }
  function togglePan() {
    if (!saved || zoom === 1) return;
    moving = !moving;
    notify();
  }
  function inspect(active) {
    if (active === Boolean(saved) || disposed) return;
    releasePointers();
    if (active) {
      saved = {yaw, pitch, progress};
    } else {
      ({yaw, pitch, progress} = saved);
      saved = null;
    }
    canvas.style.touchAction = active ? "none" : "pan-y pinch-zoom";
    assemblyView = null;
    selected = "";
    moving = false;
    zoom = 1;
    pan(0, 0);
    notify();
  }
  function reset() {
    if (assemblyView) {
      // Look towards each working face, including the rear power jack and stylus.
      [yaw, pitch] = ({
        controller:[.2, 1.04], belt:[.22, .98], power:[2.64, .3],
        pickup:[.64, -.4], speaker:[.34, .18], controls:[.35, .21],
        screen:[.43, .14], volume:[.61, .29], tonearm:[-.08, .71],
        lights:[-.26, -.94], base:[.43, -.57], mounts:[.26, -.32]
      })[selected] || [.5, .52];
    } else {
      yaw = pitch = 0;
      selected = "";
    }
    moving = false;
    zoom = 1;
    pan(0, 0);
    notify();
  }
  function setProgress(value) {
    if (!Number.isFinite(value)) return;
    const next = clamp(value, 0, 1);
    if (progress !== next) { progress = next; resize(); }
  }
  function tilt(delta) {
    pitch = assemblyView ? clamp(pitch+delta, -1.5, 1.5) : clamp(pitch+delta, -.49, 1.16);
  }
  const observer = new ResizeObserver(resize);
  try {
    draw = renderer(gl, model, dispose);
    render();
  } catch (error) {
    destroy();
    throw error;
  } finally {
    model.images.forEach(image => image.close());
  }
  const on = (name, fn) => canvas.addEventListener(name, fn, {signal:events.signal});
  on("webglcontextlost", () => fail(new Error("WebGL context lost")));
  canvas.style.touchAction = "pan-y pinch-zoom";
  canvas.addEventListener("wheel", e => {
    if (!saved || e.ctrlKey || e.metaKey || !e.deltaY) return;
    const box = canvas.getBoundingClientRect();
    const pixels = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? box.height : 1);
    e.preventDefault();
    zoomBy(Math.exp(clamp(-pixels*.0025, -.6, .6)),
      (e.clientX-box.left)/box.width-.5, (e.clientY-box.top)/box.height-.5);
  }, {passive:false, signal:events.signal});
  on("pointerdown", e => {
    if ((!saved && !e.isPrimary) || e.button !== 0 || pointers.size >= 2) return;
    pointers.set(e.pointerId, {x:e.clientX, y:e.clientY});
    tap = pointers.size === 1 && !moving && !assemblyView ?
      {x:e.clientX, y:e.clientY, start:e.timeStamp} : null;
    canvas.setPointerCapture(e.pointerId);
  });
  on("pointermove", e => {
    const drag = pointers.get(e.pointerId);
    if (!drag) return;
    if (tap && Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<=5) return;
    tap = null;
    const dx = e.clientX-drag.x, dy = e.clientY-drag.y;
    const box = canvas.getBoundingClientRect();
    if (pointers.size === 2) {
      const other = [...pointers.values()].find(p => p !== drag);
      const old = Math.hypot(drag.x-other.x, drag.y-other.y);
      const next = Math.hypot(e.clientX-other.x, e.clientY-other.y);
      if (old > 4 && next > 4) {
        zoomBy(next/old, ((drag.x+other.x)/2-box.left)/box.width-.5,
          ((drag.y+other.y)/2-box.top)/box.height-.5, dx/(2*box.width), dy/(2*box.height));
      }
    } else if (moving || (saved && e.shiftKey && zoom > 1)) {
      pan(horizontal + dx/box.width, vertical + dy/box.height);
    } else {
      yaw -= dx * 4 / Math.max(box.width, 240);
      if (saved || e.pointerType !== "touch") tilt(dy*.006);
    }
    drag.x = e.clientX;
    drag.y = e.clientY;
    resize();
  });
  on("pointerup", e => {
    if (tap && projection && !assemblyView && pointers.has(e.pointerId) && e.timeStamp-tap.start<600 &&
        Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<=5) {
      const rect = canvas.getBoundingClientRect();
      const part = pick(model, projection,
        (e.clientX-rect.left)*2/rect.width-1, 1-(e.clientY-rect.top)*2/rect.height);
      if (saved) highlight(part === selected ? "" : part);
      else if (part) canvas.dispatchEvent(new CustomEvent("partpick", {detail:part}));
    }
    tap = null;
  });
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"])
    on(type, e => pointers.delete(e.pointerId));
  on("keydown", e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented) return;
    if (saved && (moving || e.shiftKey) && zoom > 1 && e.key.startsWith("Arrow")) {
      const dx = e.key === "ArrowLeft" ? -.06 : e.key === "ArrowRight" ? .06 : 0;
      const dy = e.key === "ArrowUp" ? -.06 : e.key === "ArrowDown" ? .06 : 0;
      pan(horizontal + dx, vertical + dy);
      e.preventDefault();
      return;
    }
    switch (e.key) {
      case "+":
      case "=": if (!saved) return; zoomBy(1.25); break;
      case "-": if (!saved) return; zoomBy(.8); break;
      case "0": if (!saved) return; reset(); break;
      case "ArrowLeft": yaw -= .15; break;
      case "ArrowRight": yaw += .15; break;
      case "ArrowUp": tilt(.1); break;
      case "ArrowDown": tilt(-.1); break;
      case "Home": reset(); break;
      default: return;
    }
    e.preventDefault();
    e.stopPropagation();
    resize();
  });
  observer.observe(canvas);
  return {setProgress, reset, resize, destroy, inspect, zoomBy, togglePan, highlight, isolate, parts};
}
