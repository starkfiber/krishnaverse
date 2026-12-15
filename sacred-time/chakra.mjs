// One chased, openwork wheel. Distances are in scene units, polar angles in radians.
// The playhead owns every change. No local clock, environment map or texture loads.
const TAU = 2 * Math.PI
const TOP = Math.PI / 2
const { sin, cos, pow } = Math
const clamp = x => Math.max(0, Math.min(x, 1))
const bell = t => Math.max(0, sin(Math.PI * t))
const polar = (a, r, z) => [cos(a) * r, sin(a) * r, z]

// Finish channels are gold lightness, enamel (2 = cut stone), and reflected age tint.
// The fourth channel is assigned at each profile vertex for contact shadow.
const GOLD = [.49, 0, 0]
const CHAMPAGNE = [.84, 0, 0]
const BRONZE = [.14, 0, 0]
const LAPIS = [0, 1, .025]
const GLAZE = [0, 1, .23]
const SAPPHIRE = [0, 2, .25]
const CROWN = [0, 2, 1]

// Cross sections run from the left edge across the convex face, then under the
// piece. Closely spaced steps form crisp lips around the softer repoussé folds.
const CHASED = [
  [-1,-.15,.36], [-.99,.14,.48], [-.91,.42,.94], [-.83,.48,1],
  [-.74,.27,.56], [-.67,.27,.60], [-.41,.49,.82], [-.13,.89,.96],
  [-.04,1,1], [.04,.99,1], [.30,.61,.84], [.58,.38,.75],
  [.79,.32,.96], [.94,.17,.85], [1,-.05,.55], [.90,-.45,.37],
  [0,-.58,.42], [-.85,-.45,.37]
]
const PETAL = [
  [-1,-.14,.46], [-.96,.20,.91], [-.86,.32,1], [-.72,.23,.62],
  [-.39,.54,.85], [-.08,.96,1], [0,1,1], [.08,.96,1],
  [.39,.54,.85], [.72,.23,.62], [.86,.32,1], [.96,.20,.91],
  [1,-.14,.46], [0,-.50,.34]
]
const RIDGE = [
  [-1,-.20,.4], [-.92,.35,.78], [-.30,.91,.96], [0,1,1],
  [.30,.91,.96], [.92,.35,.78], [1,-.20,.40], [0,-.85,.35]
]
const GLASS = [
  [-1,-.28,.40], [-.90,.35,.61], [-.55,.81,.93], [0,1,1],
  [.55,.81,.93], [.90,.35,.61], [1,-.28,.40], [0,-.64,.45]
]

function metalwork(THREE) {
  const vertices = [], indices = [], finishes = []

  // Join successive closed sections without duplicating seam normals. A lathe
  // wraps the long axis. A swept form has small capped ends at the two tips.
  function sweep(rows, section, sample, loop = false) {
    const start = vertices.length / 3
    const stride = section.length
    for (let i = 0; i < rows + (loop ? 0 : 1); ++i) {
      for (const point of section) {
        const [xyz, material, shade] = sample(i / rows, point)
        vertices.push(...xyz)
        finishes.push(...material, shade)
      }
    }
    for (let i = 0; i < rows; ++i) {
      const a = start + i * stride
      const b = loop && i + 1 === rows ? start : a + stride
      for (let j = 0; j < stride; ++j) {
        const k = (j + 1) % stride
        indices.push(a+j, b+j, b+k, a+j, b+k, a+k)
      }
    }
    if (!loop) {
      const last = start + rows * stride
      for (let j = 1; j < stride - 1; ++j) {
        indices.push(start, start+j, start+j+1, last, last+j+1, last+j)
      }
    }
  }

  function lathe(section, steps, x = 0, y = 0, phase = 0) {
    // A lathe section runs inward across the face, then outward along its back.
    sweep(steps, section, (t, [r, z, ao = 1, finish = GOLD]) => {
      const a = t * TAU + phase
      return [[x + r*cos(a), y + r*sin(a), z], finish, ao]
    }, true)
  }

  function bead(angle, r, z, radius, finish = CHAMPAGNE, steps = 7) {
    const [x, y] = polar(angle, r)
    const profile = [
      [1,-.24,.48], [1,.19,.8], [.72,.73,.97], [.22,1,1],
      [.001,1,1], [.001,-.55,.3]
    ].map(([u,v,ao]) => [radius*u, z+radius*v, ao, finish])
    lathe(profile, steps, x, y, angle)
  }

  // Each sample gives the centre angle, half width, seat height and relief
  // height. Width is an arc length, so the fluting stays even along each bend.
  function leaf(from, to, steps, section, finish, path) {
    let current = -1, frame
    sweep(steps, section, (t, [u, v, shade]) => {
      if (current !== t) {
        current = t
        frame = path(t)
      }
      const [angle, width, seat, lift, ao = 1] = frame
      const r = from + (to-from)*t
      return [polar(angle + u*width/r, r, seat + lift*v), finish, ao*shade]
    })
  }

  // Gold flames rise out of the rim. The lapis tongue follows one folded
  // surface, tapering away before the long polished point turns back.
  const pitch = TAU / 16
  for (let i = 0; i < 16; ++i) {
    const a = TOP + pitch * i
    function flame(t) {
      const width = .003 + .105*(1-t) + .146*pow(bell(t), .87)
      const turn = .40*t*t - .065*bell(t)
      return [a + turn, width, -.042 + .047*bell(t) + .042*t,
        .011 + .095*pow(bell(t), .66), .52 + .48*clamp(t*4)]
    }
    leaf(1.35, 2, 24, CHASED, GOLD, flame)
    leaf(1.45, 1.89, 16, GLASS, LAPIS, t => {
      const [angle,w,z,h] = flame((.10+.44*t)/.65)
      const offset = .45 - .115*t
      return [angle + offset*w/(1.45+.44*t), w*(.006+.206*pow(bell(t),.77)),
        z+h*(.43+.15*t), .005+.026*bell(t)]
    })
    // Short second fold in each valley, with an open notch between the tips.
    leaf(1.375, 1.723, 13, PETAL, CHAMPAGNE, t => [
      a + pitch*.49 + .071*t*t - .025*bell(t), .003+.059*pow(bell(t),.78),
      -.067+.046*t, .013+.044*bell(t), .44+.56*t
    ])
  }

  // Pierced interior. Pairs of bowed ribs meet at the keystones, leaving
  // sixteen apertures all the way through to the sky.
  for (let i = 0; i < 8; ++i) {
    const a = TOP + 2*pitch*i
    const b = a + pitch
    leaf(.46, 1.246, 16, CHASED, GOLD, t => [
      a, .066+.090*pow(cos(Math.PI*t),2), -.023+.013*bell(t),
      .063+.045*bell(t), .53+.47*bell(t)
    ])
    leaf(.658, 1.152, 14, GLASS, GLAZE, t => [
      a, .002+.035*pow(bell(t),.69), .065+.030*bell(t),
      .008+.019*bell(t)
    ])
    for (const sign of [-1,1]) {
      leaf(.53, 1.248, 21, RIDGE, CHAMPAGNE, t => [
        b + sign*(.022+.178*pow(bell(t),1.47)),
        .035+.015*pow(cos(Math.PI*t),2), -.035+.021*bell(t),
        .044, .56+.44*bell(t)
      ])
    }
    leaf(1.005, 1.256, 10, PETAL, GOLD, t => [
      b, .003+.078*pow(bell(t),.78), -.017+.025*t, .013+.048*bell(t)
    ])
    bead(b, 1.142, .059, .025)
  }

  // Turned outer bezel, alternating satin and mirror steps, with blue enamel
  // in a recessed channel. The undersides are closed, including on inspection.
  lathe([
    [1.469,-.074,.35,BRONZE], [1.469,.023,.57], [1.46,.051,.99],
    [1.448,.059,1,CHAMPAGNE], [1.437,.053,.95], [1.425,.031,.52],
    [1.417,.031,.40,BRONZE], [1.408,.047,.99], [1.40,.047,1],
    [1.392,.033,.40,BRONZE], [1.388,.028,.45,LAPIS],
    [1.363,.034,.93,LAPIS], [1.335,.036,1,LAPIS], [1.305,.034,.93,LAPIS],
    [1.282,.028,.45,LAPIS], [1.278,.033,.41,BRONZE], [1.27,.047,.98],
    [1.259,.047,1,CHAMPAGNE], [1.251,.032,.41,BRONZE], [1.232,.032,.42,BRONZE],
    [1.221,.059,.95], [1.207,.065,1,CHAMPAGNE], [1.19,.052,.88],
    [1.179,.027,.53], [1.179,-.074,.35], [1.202,-.10,.49],
    [1.44,-.10,.47]
  ], 192)
  for (let i = 0; i < 96; i++) {
    bead(TOP+TAU*i/96, 1.241, .038, .014, CHAMPAGNE, 6)
  }

  // Opposed filigree scrolls meet in pairs around each lapis lozenge.
  for (let i = 0; i < 16; ++i) {
    const a = TOP + pitch*i
    for (const sign of [-1,1]) {
      sweep(16, RIDGE, (t, [u,v,ao]) => {
        const r = 1.335 + sign*.045*sin(TAU*t) - u*.009
        return [polar(a + t*pitch, r, .042+.009*v), CHAMPAGNE, ao]
      })
    }
    const mid = a + pitch*.5
    bead(mid, 1.335, .046, .031, GOLD, 8)
    if (i) {
      leaf(1.247, 1.423, 10, PETAL, CHAMPAGNE, t => [
        a, .002 + .073*pow(bell(t),1.1), .047, .012+.047*bell(t)
      ])
      bead(a, 1.335, .102, .037, SAPPHIRE, 8)
    }
  }

  // Two staggered tiers form the central lotus. The outer tier bridges the
  // roots of the ribs, the inner tier has split lapis and a raised gold vein.
  lathe([
    [.531,-.04,.41], [.531,.025,.48], [.505,.049,.93],
    [.478,.049,.46,LAPIS], [.377,.056,.77,LAPIS], [.23,.056,.71,LAPIS],
    [.015,.056,.58,LAPIS], [.015,-.102,.41], [.47,-.102,.54]
  ],112)
  for (let i = 0; i < 8; ++i) {
    const a = TOP + 2*pitch*i
    leaf(.233, .771, 16, CHASED, GOLD, t => [
      a+pitch, .003 + .133*pow(bell(t),.79), .037+.041*bell(t),
      .016+.086*bell(t), .61+.39*bell(t)
    ])
    leaf(.194, .664, 18, PETAL, CHAMPAGNE, t => [
      a, .003+.144*pow(bell(t),.81), .092+.045*bell(t),
      .010+.074*bell(t)
    ])
    for (const sign of [-1,1]) {
      leaf(.279, .590, 13, GLASS, LAPIS, t => {
        const s = (.085+.311*t)/.47
        const width = .003+.144*pow(bell(s),.81)
        return [a + sign*.43*width/(.279+.311*t),
          width*(.004+.25*pow(bell(t),.74)),
          .102+.083*bell(s), .004+.027*bell(t)]
      })
    }
  }
  lathe([
    [.277,.066,.35], [.277,.161,.49], [.264,.183,.94],
    [.253,.186,1,CHAMPAGNE], [.237,.167,.57], [.206,.167,.46,BRONZE],
    [.20,.192,.98,CHAMPAGNE], [.188,.200,1], [.178,.196,.74],
    [.171,.18,.42,BRONZE], [.171,.074,.37]
  ],96)
  for (let i=0; i<32; ++i) bead(TOP+TAU*i/32, .223, .179, .018, CHAMPAGNE, 7)

  // Low, faceted rose cuts. Offset the upper tier by half a facet so that
  // the bevels catch a succession of small highlights as the wheel turns.
  function stone(y, r, z, h, n, finish) {
    const section = [
      [1,-.18,0,.42], [1,.05,0,.73], [.76,.57,.5,1],
      [.44,.96,0,.94], [.005,1,0,1], [.005,-.55,0,.55]
    ]
    sweep(n, section, (t, [radius, height, shift, shade]) => {
      const a = TOP + TAU*(t+shift/n)
      return [[r*radius*cos(a), y + r*radius*sin(a), z+h*height], finish, shade]
    }, true)
  }
  stone(0, .18, .174, .079, 16, SAPPHIRE)

  // A single crown at twelve is an unambiguous fiducial in either direction.
  leaf(1.12, 1.55, 15, PETAL, CHAMPAGNE, t => [
    TOP, .003+.129*pow(bell(t),1.68), .066, .012+.028*bell(t)
  ])
  lathe([
    [.126,.045,.50], [.126,.091,.71], [.118,.116,1,CHAMPAGNE],
    [.108,.121,1], [.097,.108,.58], [.089,.079,.41], [.089,.045,.41]
  ],48,0,1.335)
  stone(1.335, .10, .101, .056, 10, CROWN)

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3))
  geometry.setAttribute('finish',new THREE.Float32BufferAttribute(finishes,4))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  geometry.computeBoundingSphere()
  return geometry
}

// Analytic studio reflections keep the lighting stable with no fetched HDR
// image. The turned edges and flutes reflect the same long, soft light panels.
const vertexShader = /* glsl */`
  attribute vec4 finish;
  varying vec4 vFinish;
  varying vec3 vNormalEye;
  varying vec3 vEye;
  varying vec3 vLocal;

  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vEye = mv.xyz;
    vNormalEye = normalMatrix * normal;
    vLocal = position;
    vFinish = finish;
    gl_Position = projectionMatrix * mv;
  }
`

const fragmentShader = /* glsl */`
  varying vec4 vFinish;
  varying vec3 vNormalEye;
  varying vec3 vEye;
  varying vec3 vLocal;
  uniform vec3 jewel;
  uniform float blueLight;
  uniform vec2 glint;

  float sq(float x) { return x*x; }
  float panel(vec3 r, vec3 axis, float softness) {
    return pow(max(dot(r, normalize(axis)), 0.0), softness);
  }

  void main() {
    vec3 v = normalize(-vEye);
    vec3 facet = normalize(cross(dFdx(vEye), dFdy(vEye)));
    vec3 n = normalize(vNormalEye) * (gl_FrontFacing ? 1.0 : -1.0);
    float cut = smoothstep(1.0, 2.0, vFinish.y);
    n = normalize(mix(n, facet, .90 * cut));
    vec3 r = reflect(-v, n);
    float rim = pow(1.0-clamp(dot(n,v), 0.0, 1.0), 3.0);
    float side = max(dot(n, normalize(vec3(-.62,.79,.74))), 0.0);
    float key = panel(r, vec3(-.66,.57,.66), 7.0);
    float sky = panel(r, vec3(.78,.20,.42), 10.0);
    float base = panel(r, vec3(.26,-.81,.53), 16.0);
    float spot = panel(r, vec3(-.38,.41,.80), 62.0);
    float strip = exp(-80.0*sq(r.y-.39*r.x+.31) - 2.2*sq(r.x-.35)) * smoothstep(-.48,.32,r.z);
    float glancing = dot(glint, vLocal.xy) / max(.01,length(vLocal.xy));
    float fire = smoothstep(.86,1.0,glancing);
    float patina = vFinish.w;
    vec3 gold = mix(vec3(.53,.158,.038), vec3(.98,.692,.30), vFinish.x);
    float reflected = smoothstep(-.22,.40,r.y+.36*r.x);
    vec3 warm = gold * (.115+.345*side+.34*reflected+1.28*key+.74*base);
    warm += vec3(.66,.59,.38)*sky + vec3(1.,.84,.60)*(.70*strip + 1.75*spot);
    warm += rim*vec3(.63,.42,.21) + jewel*fire*(.045+.18*strip);

    // A dark edge, azure under-light and narrow white surface reflections
    // distinguish polished enamel from the faceted sapphire and the crown.
    vec3 blue = mix(vec3(.004,.022,.104), vec3(.010,.19,.42),
                    clamp(.12+.28*side+.39*base+.60*cut, 0.0, 1.0));
    vec3 glass = mix(blue, jewel, vFinish.z);
    float pavilion = sq(dot(r.xy,vec2(.83,.56))) + .55 * (1.0-r.z);
    glass *= .36 + .28*side + .55*base + cut*(.30+1.48*pavilion) + .15*fire;
    glass += vec3(.39,.72,1.) * (.065*key+.08*sky+.065*strip+.32*rim);
    glass += vec3(.88,.94,1.) * (1.38*spot+.42*cut*strip);
    // Cool filaments illuminate the engraved return edges from below.
    vec3 reflectedBlue=vec3(.012,.25,1.)*blueLight;
    warm+=reflectedBlue*(.12*rim+.17*max(0.,-n.z)+.12*sky);
    glass+=reflectedBlue*(.18+.44*rim);
    vec3 color = mix(warm, glass, clamp(vFinish.y,0.,1.));
    gl_FragColor = vec4(color * patina * (.62+.38*patina), 1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`

export function makeChakra(THREE) {
  const root = new THREE.Group()
  root.name = 'Sudarshana Chakra'
  const palette = [0xffda8f,0xffa67d,0x8eeaff,0xd1afff]
  const jewel = { value: new THREE.Color(palette[0]) }
  const blueLight = {value:1}
  const glint = { value: new THREE.Vector2(0,1) }
  const finish = new THREE.ShaderMaterial({
    name: 'Chased gold, lapis enamel and rose-cut stones',
    uniforms: { jewel, glint, blueLight },
    vertexShader, fragmentShader, side: THREE.DoubleSide
  })
  const wheel = new THREE.Mesh(metalwork(THREE), finish)
  wheel.name = 'Lotus, pierced spokes and flame crown'
  root.add(wheel)

  function update({rotation = 0, age = 0, accent = palette[age], warm = false}) {
    root.rotation.z = rotation
    jewel.value.set(accent ?? palette[0])
    blueLight.value=warm?.34:1
  }

  return {root, update}
}
