import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { townGeometry } from './town-art.js?v=2';

export const TRAVELER_COAT = 0x107f81;

// Keep the cast recognizable across different towns and their changing jobs.
const portraits = {
  sol:  ['beret', 0x382942, 0xf2b583],
  jun:  ['beret', 0x55322a, 0xdc9669],
  nari: ['straw', 0x844229, 0xfabc8f],
  tae:  ['bun',   0x312039, 0xf6bc93],
  rin:  ['bun',   0x6d3226, 0xe8a57a],
  mira: ['straw', 0x563c43, 0xffc7a1],
  kai:  ['beret', 0x693424, 0xeaa06e],
  noa:  ['bun',   0x37293a, 0xffc9a0],
  auri: ['straw', 0x372331, 0xd18962],
};

// Everything rigid on a joint shares one draw. Paint a soft contact gradient
// into each part before joining it, so cuffs, seams and hems stay legible.
function parts(segments) {
  const pieces = [];
  function add(geometry, tint, x, y, z, tilt = 0, yaw = 0) {
    geometry.deleteAttribute('uv');
    const p = geometry.attributes.position, rgb = new THREE.Color(tint);
    const colors = new Float32Array(3 * p.count);
    geometry.computeBoundingBox();
    const { min, max } = geometry.boundingBox;
    const height = Math.max(max.y - min.y, .001);
    for (let i = 0; i < p.count; ++i) {
      const f = .61 + .43 * (p.getY(i) - min.y) / height;
      colors[3*i] = rgb.r * f;
      colors[3*i+1] = rgb.g * f;
      colors[3*i+2] = rgb.b * f;
    }
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    if (tilt) geometry.rotateZ(tilt);
    if (yaw) geometry.rotateY(yaw);
    geometry.translate(x, y, z);
    pieces.push(geometry);
  }
  return {
    oval(tint, x, y, z, rx, ry, rz, tilt = 0, yaw = 0, n = segments) {
      const geometry = new THREE.SphereGeometry(1, n, Math.max(5, Math.round(n * .625)));
      add(geometry.scale(rx, ry, rz), tint, x, y, z, tilt, yaw);
    },
    turned(tint, x, y, z, depth, profile, tilt = 0) {
      const path = profile.map(([r, h]) => new THREE.Vector2(r, h));
      const geometry = new THREE.LatheGeometry(path, segments).scale(1, 1, depth);
      add(geometry, tint, x, y, z, tilt);
    },
    box(tint, x, y, z, w, h, d, r, tilt = 0) {
      add(new RoundedBoxGeometry(w, h, d, 1, r), tint, x, y, z, tilt);
    },
    cord(tint, radius, path) {
      const curve = new THREE.CatmullRomCurve3(path.map(p => new THREE.Vector3(...p)));
      add(new THREE.TubeGeometry(curve, path.length * 2, radius, 5), tint, 0, 0, 0);
    },
    star(x, y, z, r, yaw) {
      const star = new THREE.Shape();
      star.moveTo(0, r);
      for (let i = 1; i < 8; i++) {
        const radius = i % 2 ? r * .37 : r, a = i * Math.PI / 4;
        star.lineTo(-Math.sin(a) * radius, Math.cos(a) * radius);
      }
      add(new THREE.ShapeGeometry(star), 0xffdf75, x, y, z, 0, yaw);
    },
    mesh(name, material) {
      // RoundedBoxGeometry is non-indexed. Expand only the batches that use it.
      const flat = pieces.some(p => !p.index);
      const geometry = mergeGeometries(flat ? pieces.map(p => p.index ? p.toNonIndexed() : p) : pieces);
      const mesh = new THREE.Mesh(geometry, material);
      mesh.name = name;
      mesh.receiveShadow = true;
      return mesh;
    },
  };
}

function satchel(body, pack) {
  const leather = 0x874329, honey = 0xd1803d, brass = 0xffbf4d;
  for (const side of [-1, 1]) {
    body.cord(leather, .056, [[.33*side, 1.08, .21], [.32*side, 1.4, .275],
      [.34*side, 1.68, .18], [.32*side, 1.73, -.21], [.33*side, 1.4, -.53]]);
    body.box(brass, .318*side, 1.35, .32, .115, .062, .036, .012);
    pack.box(leather, .409*side, 1.18, -.48, .16, .37, .28, .06);
    pack.box(honey, .409*side, 1.31, -.48, .18, .13, .30, .04);
  }
  pack.box(0x5a3328, 0, 1.28, -.46, .83, .79, .39, .118);
  pack.box(honey, 0, 1.255, -.50, .80, .70, .39, .11);
  pack.box(leather, 0, 1.38, -.51, .85, .44, .44, .11);
  pack.box(0xe59247, 0, 1.41, -.52, .846, .42, .44, .106);
  pack.box(0x8f492c, 0, 1.15, -.69, .14, .32, .062, .03);
  pack.oval(brass, 0, 1.3, -.747, .163, .163, .033);
  pack.oval(0x143c49, 0, 1.3, -.768, .134, .134, .025);
  pack.star(0, 1.3, -.797, .115, Math.PI);
  // A rolled map sits above the flap, secured by two straps.
  pack.turned(0xffe4a7, 0, 1.655, -.52, 1, [[0,-.50],[.092,-.50],[.105,-.48],[.105,.48],[.092,.50],[0,.50]], Math.PI/2);
  for (const side of [-1, 1]) {
    pack.turned(leather, .27*side, 1.655, -.52, 1, [[.11,-.039],[.115,0],[.11,.039]], Math.PI/2);
    pack.oval(0x9c603a, .499*side, 1.655, -.52, .012, .06, .06);
    pack.oval(0xf2cf95, .508*side, 1.655, -.52, .01, .036, .036);
  }
}

// The skin remains independently lit at night. All features move with the
// face when residents breathe, look up, or settle on a bench.
function portrait({ hero, style, hair, skin, hat, segments, lit, face, ink, feathers, closeUp }) {
  const cheeks = parts(segments), features = parts(closeUp ? 12 : 8), locks = parts(segments);
  cheeks.oval(skin, 0, 0, 0, .665, .64, .625, 0, 0, closeUp ? 26 : 16);
  cheeks.oval(0xf19e77, 0, -.103, .608, .046, .036, .029);
  for (const s of [-1, 1]) {
    cheeks.oval(skin, .65*s, -.068, .05, .10, .129, .095);
    cheeks.oval(0xe88268, .68*s, -.074, .122, .054, .067, .022);
    features.oval(0x261a27, .245*s, -.021, .574, .083, .115, .039, 0, .35*s);
    features.oval(0xffffff, .254*s-.018, .018, .61+.006*s, .032, .036, .014, 0, .35*s, 8);
    features.oval(0x602f2b, .248*s, .134, .564, .078, .018, .022, -.11*s, .35*s);
    features.oval(0xff9883, .367*s, -.156, .50, .095, .051, .019, 0, .65*s);
    locks.oval(hair, .572*s, .128, .192, .117, .286, .174, -.14*s);
    locks.oval(hair, .506*s, -.073, -.331, .184, .27, .185, -.35*s);
  }
  features.cord(0x853e36, .017, [[-.105,-.176,.594],[-.057,-.219,.588],[0,-.232,.585],[.057,-.219,.588],[.105,-.176,.594]]);
  locks.oval(hair, 0, .106, -.165, .715, .62, .617);
  for (let i = -1; i < 2; i++) locks.oval(hair, .283*i, -.099, -.574+.071*Math.abs(i), .218, .312, .206, .37-.235*i);
  const sweep = style === 'bun' ? -1 : 1;
  locks.oval(hair, -.225*sweep, .328, .471, .356, .161, .146, .39*sweep);
  locks.oval(hair, .326*sweep, .314, .435, .277, .148, .14, -.49*sweep);
  locks.oval(hair, .045*sweep, .328, .508, .18, .13, .146, .91*sweep);
  if (style === 'driver') {
    // POLARIS wears a peaked cabbie cap with a braided band and compass.
    locks.turned(0x163a32, 0, .335, -.05, 1, [[.68,-.074],[.743,-.037],[.748,.12],[.66,.145]]);
    locks.turned(hat, 0, .437, -.05, .996, [[.665,-.054],[.783,-.016],[.833,.065],
      [.812,.162],[.705,.245],[.46,.301],[0,.316]]);
    locks.oval(0x163a32, 0, .312, .564, .638, .062, .39);
    locks.oval(hat, 0, .339, .57, .628, .056, .382);
    locks.turned(0xffe5a0, 0, .385, -.05, 1, [[.752,-.017],[.753,.023]]);
    locks.oval(0xffee9a, 0, .539, .787, .15, .15, .034);
    locks.oval(0x123a38, 0, .539, .811, .118, .118, .031);
    locks.star(0, .539, .846, .107, 0);
  } else if (style === 'beret') {
    // Slouch the wool crown away from its brass pin.
    locks.turned(0x533128, 0, .361, -.05, .955, [[.655,-.105],[.71,-.075],[.731,.046],[.688,.08]], -.079);
    locks.turned(hat, -.048, .466, -.045, .966, [[.62,-.14],[.787,-.088],[.832,-.012],[.817,.074],
      [.738,.168],[.548,.264],[.303,.307],[0,.319]], -.116);
    locks.oval(0x58322c, -.112, .793, -.045, .074, .056, .074);
    locks.oval(0xffb135, .47, .375, .586, .112, .112, .033, 0, .729);
    locks.oval(0x113e4c, .488, .375, .608, .087, .087, .026, 0, .729);
    locks.star(.507, .375, .629, .074, .729);
    if (hero) {
      const plume = feathers || locks;
      plume.oval(0xf5aa2e, .762, .558, .30, .079, .286, .046, -.531, .25);
      plume.oval(0xffdf79, .717, .655, .315, .068, .302, .042, -.222, .31);
      locks.oval(0xffca58, .647, .383, .343, .076, .087, .064);
    }
  } else if (style === 'straw') {
    locks.turned(0xf3c479, 0, .44, -.065, 1.08, [[.58,-.104],[.913,-.10],[.97,-.078],
      [.91,-.05],[.743,-.024],[.615,.28],[.48,.324],[0,.33]], .02);
    locks.turned(hat, 0, .44, -.065, 1.08, [[.762,-.03],[.701,.124]], .02);
  } else {
    locks.oval(hair, 0, .294, -.062, .717, .366, .699);
    locks.oval(hat, -.366, .544, -.162, .276, .109, .258, .31);
    locks.oval(hair, -.41, .691, -.175, .258, .229, .25);
  }
  const head = cheeks.mesh('Face', face);
  head.add(features.mesh('Expression', ink), locks.mesh('HairAndHat', lit));
  return head;
}

// The glTF stores linear paint in normalized bytes. Only replace swatches
// belonging to clothes or skin. Embroidery, trim and eyes retain their paint.
function swatch(hex, brightness = 1) {
  const c = new THREE.Color(hex).multiplyScalar(brightness);
  return Math.round(c.r*255)<<16 | Math.round(c.g*255)<<8 | Math.round(c.b*255);
}

function wardrobe(skin, coat, hat, scarf, tail) {
  const palette = new Map();
  function dye(from, to, brightness) {
    if (to !== undefined && from !== to) palette.set(swatch(from), swatch(to, brightness));
  }
  dye(0xffc294, skin);
  dye(TRAVELER_COAT, coat);
  dye(0xf04b2d, hat);
  dye(0xd53f2c, hat, .74);
  dye(0xf94725, scarf);
  dye(0xc62e26, tail);
  return palette;
}

// Lagoons, visiting peers and temporary walking companions own their own
// VAOs. Detach borrowed buffers before Three handles the disposal event.
// The only per-palette GPU data is a color attribute, allocated on first hit.
function dressed(source, palette) {
  const g = new THREE.BufferGeometry();
  g.setIndex(source.index);
  const {position, normal, color} = source.attributes;
  g.setAttribute('position', position);
  g.setAttribute('normal', normal);
  let painted = color;
  if (palette.size) {
    const a = color.array;
    for (let i=0; i<a.length; i+=3) {
      const tint = palette.get(a[i]<<16 | a[i+1]<<8 | a[i+2]);
      if (tint === undefined) continue;
      if (painted === color) painted = color.clone();
      painted.array[i] = tint>>16;
      painted.array[i+1] = tint>>8;
      painted.array[i+2] = tint;
    }
  }
  g.setAttribute('color', painted);
  g.dispose = function () {
    const {attributes, index} = this;
    this.attributes = painted === color ? {} : {color:painted};
    this.index = null;
    try {
      THREE.BufferGeometry.prototype.dispose.call(this);
    } finally {
      // A room clone can still share this very wrapper with the live actor.
      this.index = index;
      this.attributes = attributes;
    }
  };
  return g;
}

export function createTraveler(options) {
  const {toon, resident, driver, breeze, outfit} = options;
  const hero = !resident && !driver, flowing = hero && breeze;
  const small = !!resident || !!outfit;
  const id = Object.hasOwn(portraits, resident?.id) ? resident.id : 'sol';
  const parts = {
    Face: small ? 'SmallFace' : 'Face',
    Expression: !small ? 'Eyes' : !resident || resident.scholar ? 'SmallEyes'
      : ['nari','kai','mira'].includes(id) ? 'Gentle' : ['sol','noa'].includes(id) ? 'Curious' : 'SmallEyes',
    HairAndHat: driver ? 'Polaris' : resident ? (resident.scholar ? 'BareHair' : id)
      : flowing ? 'Hat' : 'StillHat',
    Coat: driver ? 'DriverCoat' : resident ? 'TownCoat' : flowing ? 'Coat' : 'StillCoat',
    Sleeve: small || driver ? 'TownSleeve' : 'Sleeve',
    Boot: small || driver ? 'TownBoot' : 'Boot',
  };
  if (hero) parts.Satchel = 'Pack';
  if (flowing) { parts.Feathers = 'Plume'; parts.ScarfEnds = 'Tails'; }
  for (const name of Object.keys(parts)) {
    const geometry = townGeometry('P_'+parts[name]);
    if (!geometry) return proceduralTraveler(options);
    parts[name] = geometry;
  }
  const skin = driver ? 0xf6bb87 : portraits[resident?.id]?.[2] ?? 0xffc294;
  const palette = wardrobe(skin, driver ? 0x21654d : resident?.color ?? outfit?.coat,
    resident?.color ?? outfit?.hat, resident?.accent ?? outfit?.scarf, outfit?.hat);
  const model = new THREE.Group(), scale = driver ? .87 : hero ? 1 : .82;
  const lit = toon(0xffffff), face = toon(0xffffff);
  const ink = new THREE.MeshBasicMaterial({vertexColors:true});
  lit.vertexColors = face.vertexColors = true;
  function attach(name, x, y, z=0, parent=model, material=lit) {
    const mesh = new THREE.Mesh(dressed(parts[name], palette), material);
    mesh.name = name;
    mesh.receiveShadow = true;
    if (parent === model) mesh.scale.setScalar(scale);
    mesh.position.set(x, y, z).multiplyScalar(mesh.scale.x);
    parent.add(mesh);
    return mesh;
  }
  const head = attach('Face', 0, 2.34, 0, model, face);
  if (resident) head.position.y = 2;
  attach('Expression', 0, 0, 0, head, ink);
  attach('HairAndHat', 0, 0, 0, head);
  if (hero) attach('Satchel', 0, 0);
  attach('Coat', 0, 0);
  const armL = attach('Sleeve', -.521, 1.63), armR = armL.clone();
  armR.position.x *= -1;
  model.add(armR);
  const legL = attach('Boot', -.22, .925), legR = legL.clone();
  legR.position.x *= -1;
  model.add(legR);
  const plume = flowing ? attach('Feathers', .647, .383, .343, head) : null;
  const scarfEnds = flowing ? attach('ScarfEnds', -.46, 1.72, -.13) : null;
  return { model, head, armL, armR, legL, legR, plume, scarfEnds };
}

function proceduralTraveler({ toon, compact, resident, driver = false, breeze = false, outfit }) {
  const hero = !resident && !driver;
  const closeUp = hero && !outfit;
  const [style, hair, skin] = driver ? ['driver', 0x42282c, 0xf6bb87]
    : portraits[resident?.id] || ['beret', 0x4a2c31, 0xffc294];
  const coat = driver ? 0x21654d : hero ? outfit?.coat ?? TRAVELER_COAT : resident.color;
  const hat = driver ? 0xffbc32 : hero ? outfit?.hat ?? 0xf04b2d : resident.color;
  const scarf = driver ? 0xffcf66 : hero ? outfit?.scarf ?? 0xf94725 : resident.accent;
  const segments = driver ? (compact ? 10 : 12) : closeUp ? (compact ? 12 : 16) : (compact ? 8 : 10);
  const model = new THREE.Group();
  const lit = toon(0xffffff), face = toon(0xffffff), ink = new THREE.MeshBasicMaterial({vertexColors:true});
  lit.vertexColors = face.vertexColors = true;
  const scale = driver ? .87 : hero ? 1 : .82;
  function mount(mesh, x, y) {
    mesh.scale.setScalar(scale);
    mesh.position.set(x*scale, y*scale, 0);
    model.add(mesh);
    return mesh;
  }
  const feathers = hero && breeze ? parts(segments) : null;
  const tails = hero && breeze ? parts(segments) : null;
  const head = portrait({ hero, style, hair, skin, hat, segments, lit, face, ink, feathers, closeUp });
  mount(head, 0, 2.34);
  if (resident) head.position.y = 2;
  const body = parts(segments);
  if (!hero) body.turned(skin, 0, 1.894, 0, 1, [[.217,-.114],[.192,.205]]);
  body.turned(coat, 0, 0, 0, .805, [[0,.813],[.431,.813],[.484,.863],[.497,.953],
    [.438,1.407],[.451,1.574],[.338,1.733],[.202,1.852],[0,1.86]]);
  body.turned(0x15374a, 0, 0, 0, .805, [[.497,.874],[.503,.911],[.501,.935]]);
  for (const y of [1.03,1.23,1.43]) body.oval(0xffbd44, 0, y, .463-y*.073, .043, .043, .03, 0, 0, 8);
  if (driver) {
    body.oval(0xffc24b, .21, 1.38, .336, .135, .135, .036, 0, .42);
    body.oval(0x0d3936, .222, 1.38, .362, .108, .108, .031, 0, .42);
    body.star(.236, 1.38, .396, .097, .42);
  }
  if (hero) {
    const pack = parts(segments);
    satchel(body, pack);
    mount(pack.mesh('Satchel', lit), 0, 0);
  }
  body.oval(scarf, 0, 1.758, .066, .541, .176, .497, .14);
  body.oval(scarf, 0, 1.73, .078, .547, .141, .509, -.111);
  body.oval(scarf, -.448, 1.682, .216, .18, .158, .18);
  if (hero) {
    const ends = tails || body;
    ends.oval(scarf, -.658, 1.542, -.253, .131, .396, .084, -.893, .17);
    ends.oval(outfit?.hat ?? 0xc62e26, -.58, 1.465, -.237, .122, .295, .075, -.549, .231);
  }
  mount(body.mesh('Coat', lit), 0, 0);
  const arm = parts(closeUp ? 12 : 8), leg = parts(closeUp ? 12 : 8);
  arm.turned(coat, 0, 0, 0, 1, [[.141,-.618],[.184,-.519],[.181,-.129],[.14,.019],[.077,.06],[0,.076]]);
  arm.turned(0xffdda1, 0, 0, 0, 1, [[.138,-.619],[.176,-.604],[.185,-.537],[.172,-.51]]);
  arm.oval(skin, 0, -.683, .026, .143, .168, .147);
  if (hero) arm.oval(skin, 0, -.641, .145, .08, .095, .075);
  const armL = mount(arm.mesh('Sleeve', lit), -.521, 1.63), armR = mount(armL.clone(), .521, 1.63);
  leg.turned(0x1c3046, 0, 0, 0, 1, [[.148,-.533],[.195,-.343],[.212,-.168],[.211,.094],[0,.123]]);
  leg.turned(0x774129, 0, 0, 0, 1, [[.185,-.758],[.174,-.587],[.212,-.53],[.205,-.457],[.166,-.437]]);
  leg.turned(0xfce4b5, 0, 0, 0, 1, [[.196,-.47],[.21,-.435],[.185,-.39]]);
  leg.oval(0x9a4c28, 0, -.714, .098, .218, .164, .317);
  leg.oval(0x432832, 0, -.827, .098, .224, .071, .333);
  if (hero) leg.oval(0xe09b55, 0, -.775, .1, .223, .044, .336);
  const legL = mount(leg.mesh('Boot', lit), -.22, .925), legR = mount(legL.clone(), .22, .925);
  // Pin the tips at their actual attachment points. All other characters
  // (and reduced-motion travelers) keep the original rigid batches.
  function pin(part, name, parent, x, y, z) {
    if(!part) return null;
    const joint = part.mesh(name, lit);
    joint.geometry.translate(-x, -y, -z);
    joint.position.set(x, y, z);
    parent.add(joint);
    return joint;
  }
  const plume = pin(feathers, 'Feathers', head, .647, .383, .343);
  const scarfEnds = pin(tails, 'ScarfEnds', model, -.46, 1.72, -.13);
  return { model, head, armL, armR, legL, legR, plume, scarfEnds };
}

// A room can be entered mid-gesture. Keep the shared geometry but not a
// bent neck or a raised shoulder from the instant the avatar was cloned.
export function resetTravelerPose(model) {
  model.getObjectByName('Face').rotation.set(0, 0, 0);
  model.getObjectByName('Feathers')?.rotation.set(0, 0, 0);
  model.getObjectByName('ScarfEnds')?.rotation.set(0, 0, 0);
  for (const limb of model.children) if (limb.name === 'Sleeve') {
    limb.position.z = 0;
    limb.position.y = 1.63;
    limb.rotation.set(0, 0, 0);
  }
}

export function scholarBoot(toon) {
  const boot = parts(10), leather = toon(0xffffff);
  leather.vertexColors = true;
  boot.turned(0x593425, 0, 0, 0, 1, [[.16,-.38],[.16,-.25],[.177,-.197],[.155,-.156]]);
  boot.turned(0xe0b66e, 0, 0, 0, 1, [[.181,-.217],[.176,-.187]]);
  boot.oval(0x7f4126, 0, -.359, .076, .189, .121, .276);
  boot.oval(0x342633, 0, -.43, .078, .194, .058, .28);
  return boot.mesh('ScholarBoot', leather);
}

// When sitting, put the bag on the lap instead of through the backrest.
// Room clones can be created while the visitor is seated in the town.
export function placeTravelerBag(model, seated) {
  const bag = model.getObjectByName('Satchel');
  // A half-turn may round-trip through clone() as X and Z rotations.
  bag.rotation.set(0, seated ? Math.PI : 0, 0);
  bag.position.set(0, seated ? .257 : 0, seated ? .25 : 0);
}

export function poseTraveler(model, armL, armR, legL, legR, stride, reduced) {
  const swing = stride * (reduced ? .29 : .64);
  legL.rotation.x = swing;
  legR.rotation.x = -swing;
  armL.rotation.x = -swing * .84;
  armR.rotation.x = swing * .84;
  armL.rotation.z = -.09 - .06 * Math.abs(stride);
  armR.rotation.z = -armL.rotation.z;
  model.position.y = reduced ? 0 : Math.abs(stride) * .062 * model.scale.y;
  model.rotation.z = reduced ? 0 : stride * .032;
}
