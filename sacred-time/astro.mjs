// @ts-check
/** @typedef {[string, string]} TextPair English, Tamil */
/** @typedef {{ source: string, url: string }} Reference */

/** Planet measurements, with separate sources for the model and obliquity. */
export const planetSources = {
  physical: { source: 'NASA/JPL · Planetary Physical Parameters', url: 'https://ssd.jpl.nasa.gov/planets/phys_par.html' },
  elements: { source: 'NASA/JPL · Keplerian elements, Table 1', url: 'https://ssd.jpl.nasa.gov/planets/approx_pos.html' },
  tilt: { source: 'NASA Goddard · Planetary Fact Sheet', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/' },
}

const TAU = 2 * Math.PI
const DEG = Math.PI / 180
const JULIAN_YEAR = 365.25

/**
 * JPL physical parameters use mean radius (km), Julian years and signed
 * sidereal days. Keep their units here and convert once for the interface.
 * The Earth orbit uses the Earth–Moon barycentre, as in JPL Table 1.
 * @typedef {{name: TextPair, radius: number, years: number, days: number,
 * tilt: number, au: number, e: number, longitude: number, perihelion: number,
 * color: number, note: TextPair}} PlanetInput
 * @param {PlanetInput} p
 */
function planet({ name, radius, years, days, tilt, au, e, longitude, perihelion, color, note }) {
  return {
    id: name[0].toLowerCase(), name, diameter: Math.round(2 * radius),
    orbit: years * JULIAN_YEAR, spin: days * 24, tilt, au, e,
    meanAnomaly: (longitude - perihelion) * DEG, perihelion: perihelion * DEG,
    color, note, ...planetSources.physical,
  }
}

export const planets = [
  planet({
    name: ['Mercury', 'புதன்'], radius: 2439.4, years: 0.2408467, days: 58.6462, tilt: 0.034,
    au: 0.38709927, e: 0.20563593, longitude: 252.25032350, perihelion: 77.45779628, color: 0xab9d92,
    note: ['Mercury spins three times for every two trips around the Sun.',
      'புதன் சூரியனை இருமுறை சுற்றி வருவதற்குள் தன் அச்சில் மூன்று முறை சுழல்கிறது.'],
  }),
  planet({
    name: ['Venus', 'வெள்ளி'], radius: 6051.8, years: 0.61519726, days: -243.018, tilt: 177.4,
    au: 0.72333566, e: 0.00677672, longitude: 181.97909950, perihelion: 131.60246718, color: 0xe4b572,
    note: ['One backward turn against the stars takes longer than a year on Venus.',
      'விண்மீன்களைப் பொறுத்து வெள்ளி எதிர்த் திசையில் ஒருமுறை சுழல, அதன் ஓராண்டை விட அதிக நேரம் ஆகிறது.'],
  }),
  planet({
    name: ['Earth', 'பூமி'], radius: 6371.0084, years: 1.0000174, days: 0.99726968, tilt: 23.4,
    au: 1.00000261, e: 0.01671123, longitude: 100.46457166, perihelion: 102.93768193, color: 0x559ac8,
    note: ['Earth turns once against the stars in about 23 h 56 min. A mean solar day lasts 24 h.',
      'விண்மீன்களைப் பொறுத்து பூமி ஒருமுறை சுழலச் சுமார் 23 மணி 56 நிமிடம் ஆகிறது. சராசரி சூரிய நாள் 24 மணி நேரம்.'],
  }),
  planet({
    name: ['Mars', 'செவ்வாய்'], radius: 3389.50, years: 1.8808476, days: 1.02595676, tilt: 25.2,
    au: 1.52371034, e: 0.09339410, longitude: -4.55343205, perihelion: -23.94362959, color: 0xc46945,
    note: ['Mars spins only a little more slowly than Earth, yet its year lasts almost twice as long.',
      'செவ்வாய் பூமியை விடச் சற்றே மெதுவாகச் சுழல்கிறது. அதன் ஓராண்டு கிட்டத்தட்ட இரண்டு பூமி ஆண்டுகளுக்குச் சமம்.'],
  }),
  planet({
    name: ['Jupiter', 'வியாழன்'], radius: 69911, years: 11.862615, days: 0.41354, tilt: 3.1,
    au: 5.20288700, e: 0.04838624, longitude: 34.39644051, perihelion: 14.72847983, color: 0xd4aa87,
    note: ['The largest planet spins fastest. One turn takes under ten hours.',
      'எல்லாக் கோள்களிலும் மிகப் பெரிய வியாழனே மிக வேகமாகச் சுழல்கிறது. ஒரு சுழற்சிக்குப் பத்து மணி நேரம் கூட ஆவதில்லை.'],
  }),
  planet({
    name: ['Saturn', 'சனி'], radius: 58232, years: 29.447498, days: 0.44401, tilt: 26.7,
    au: 9.53667594, e: 0.05386179, longitude: 49.95424423, perihelion: 92.59887831, color: 0xdcbf8a,
    note: ['A year on Saturn spans nearly three decades on Earth. Its diameter here excludes the rings.',
      'சனியின் ஓராண்டு சுமார் முப்பது பூமி ஆண்டுகள். இங்கு காட்டும் விட்டத்தில் அதன் வளையங்கள் அடங்காது.'],
  }),
  planet({
    name: ['Uranus', 'யுரேனஸ்'], radius: 25362, years: 84.016846, days: -0.71833, tilt: 97.8,
    au: 19.18916464, e: 0.04725744, longitude: 313.23810451, perihelion: 170.95427630, color: 0x86d0d5,
    note: ['Tilted past 90°, Uranus spins almost on its side. Its rotation is retrograde.',
      'யுரேனஸின் அச்சு 90°க்கும் மேல் சாய்ந்துள்ளது. கிட்டத்தட்டப் பக்கவாட்டில் கிடந்தபடி எதிர்த் திசையில் சுழல்கிறது.'],
  }),
  planet({
    name: ['Neptune', 'நெப்டியூன்'], radius: 24622, years: 164.79132, days: 0.67125, tilt: 28.3,
    au: 30.06992276, e: 0.00859048, longitude: -55.12002969, perihelion: 44.96476227, color: 0x5681ca,
    note: ['Neptune takes about 165 Earth years to circle the Sun at roughly 30 times Earth’s distance.',
      'பூமியை விடச் சுமார் 30 மடங்கு தொலைவில் உள்ள நெப்டியூன் சூரியனை ஒருமுறை சுற்றி வரச் சுமார் 165 பூமி ஆண்டுகள் ஆகின்றன.'],
  }),
]

/**
 * Fixed, planar teaching model using J2000 elements and constant periods.
 * The Sun sits at the focus. Each planet's +x points to its own perihelion.
 * Angles are radians. Spin starts with a reference meridian at zero.
 * Deep-time playback repeats cycles and cannot reconstruct historical skies.
 * @param {number} index Planet index, Mercury first
 * @param {number} days Elapsed Earth days from the J2000 model epoch
 * @returns {{x:number, y:number, angle:number, spin:number}} AU, AU, true anomaly, signed spin phase
 */
export function orbitAt(index, days) {
  const p = planets[index]
  if (!Number.isInteger(index) || !p) throw new RangeError('Unknown planet index')
  if (!Number.isFinite(days)) throw new RangeError('Expected finite elapsed days')
  // Reduce before multiplying to retain phase at long elapsed times.
  const M = p.meanAnomaly + TAU * ((days % p.orbit) / p.orbit)
  let E = M
  for (let step = 0; step < 8; step++) {
    const change = (E - p.e * Math.sin(E) - M) / (1 - p.e * Math.cos(E))
    E -= change
    if (Math.abs(change) < 1e-13) break
  }
  const x = p.au * (Math.cos(E) - p.e)
  const y = p.au * Math.sqrt(1 - p.e * p.e) * Math.sin(E)
  const period = p.spin / 24
  const spin = TAU * ((days % period) / period) || 0
  return { x, y, angle: Math.atan2(y, x), spin }
}

/** @typedef {'universe'|'galaxy'|'sun'|'earth'|'life'|'future'} Track */
/** @typedef {'nasa-observation'|'scientific-consensus'|'scientific-model'} SourceKind */
/** @typedef {'rounded'|'range'|'estimated'|'exact-by-definition'} Precision */
/**
 * @typedef {Reference & {
 * id: string, t: number, track: Track, title: TextPair, detail: TextPair,
 * date: TextPair, certainty: TextPair, sourceKind: SourceKind, precision: Precision,
 * range?: [number,number], related?: Reference[]
 * }} Milestone
 */

const cosmos = { source: 'NASA · Universe', url: 'https://science.nasa.gov/universe/overview/' }
const hubble = { source: 'NASA · Hubble', url: 'https://science.nasa.gov/missions/hubble/hubble-solves-merger-mystery-from-milky-ways-early-years/' }
const sun = { source: 'NASA · Sun', url: 'https://science.nasa.gov/sun/facts/' }
const stellar = { source: 'NASA · Star Types', url: 'https://science.nasa.gov/universe/stars/types/' }
const formation = { source: 'NASA · Early Earth', url: 'https://science.nasa.gov/astrobiology/learning-resources/alp/earth-right-after-it-formed/' }
const smithsonian = { source: 'Smithsonian · Natural History', url: 'https://naturalhistory.si.edu/education/teaching-resources/life-science/early-life-earth-animal-origins' }

export const galacticOrbit = {
  years: 230_000_000, kmPerHour: 828_000, source: 'NASA · Solar System',
  url: 'https://science.nasa.gov/solar-system/solar-system-facts/',
}

/**
 * t and range endpoints are signed millions of years relative to today.
 * t places each card on the dial. Dates on the cards convey the precision
 * of the evidence. A relative date uses a rounded parent age as its origin.
 * @type {Milestone[]}
 */
const chronology = [
  {
    id: 'big-bang', t: -13_800, track: 'universe',
    title: ['An expanding universe', 'விரியும் பிரபஞ்சம்'],
    date: ['About 13.8 billion years ago', 'சுமார் 1,380 கோடி ஆண்டுகளுக்கு முன்'],
    detail: [
      'The early universe was hot and dense. Space expanded, matter cooled and the first atomic nuclei formed. What preceded the earliest expansion remains an open question.',
      'தொடக்கத்தில் பிரபஞ்சம் மிகுந்த வெப்பமும் அடர்த்தியும் கொண்டிருந்தது. வெளி விரிய விரியப் பொருள் குளிர்ந்து முதல் அணுக்கருக்கள் உருவாயின. இந்த விரிவுக்கு முன் என்ன இருந்தது என்பது இன்னும் திறந்த கேள்வி.',
    ],
    certainty: ['Cosmological estimate', 'அண்டவியல் மதிப்பீடு'],
    precision: 'estimated', sourceKind: 'scientific-model', ...cosmos,
  },
  {
    id: 'afterglow', t: -13_800 + 0.38, track: 'universe',
    title: ['Light travels freely', 'தடையின்றிப் பயணித்த ஒளி'],
    date: ['About 380,000 years after the Big Bang', 'பெருவெடிப்புக்குச் சுமார் 3.8 லட்சம் ஆண்டுகளுக்குப் பின்'],
    detail: [
      'As electrons joined nuclei to form neutral atoms, light could cross great distances. We still detect that faint glow as the cosmic microwave background.',
      'எலக்ட்ரான்கள் அணுக்கருக்களுடன் சேர்ந்து மின்னூட்டமற்ற அணுக்கள் உருவாயின. ஒளி நெடுந்தொலைவு பயணிக்க முடிந்தது. அந்த மெல்லிய ஒளியை இன்றும் அண்ட நுண்ணலைப் பின்னணிக் கதிர்வீச்சாகக் காண்கிறோம்.',
    ],
    certainty: ['Observed glow · estimated age', 'அளந்த கதிர்வீச்சு · மதிப்பிட்ட வயது'],
    precision: 'rounded', sourceKind: 'nasa-observation', ...cosmos,
  },
  {
    id: 'first-stars', t: -13_600, track: 'universe',
    title: ['The first starlight', 'முதல் விண்மீன்களின் ஒளி'],
    date: ['About 200 million years after the Big Bang', 'பெருவெடிப்புக்குச் சுமார் 20 கோடி ஆண்டுகளுக்குப் பின்'],
    detail: [
      'Gravity drew gas into dense clouds. Where the centres grew hot enough, fusion lit the first stars. The first galaxies took shape over hundreds of millions of years.',
      'ஈர்ப்பு விசையால் வாயு அடர்ந்த மேகங்களாகத் திரண்டது. அவற்றின் மையங்களில் வெப்பம் உயர்ந்து அணுக்கரு இணைவு தொடங்கியதும் முதல் விண்மீன்கள் ஒளிர்ந்தன. பல கோடி ஆண்டுகளில் முதல் விண்மீன் மண்டலங்கள் உருவாயின.',
    ],
    certainty: ['Modelled era', 'மாதிரியின் கால மதிப்பீடு'],
    precision: 'estimated', sourceKind: 'scientific-model', ...cosmos,
  },
  {
    id: 'early-merger', t: -11_800, track: 'galaxy',
    title: ['A dwarf galaxy joins the Milky Way', 'பால்வீதியுடன் இணைந்த ஒரு சிறு மண்டலம்'],
    date: ['About 11.8 billion years ago', 'சுமார் 1,180 கோடி ஆண்டுகளுக்கு முன்'],
    detail: [
      'Hubble found traces of a merger in the young Milky Way. Our galaxy was already growing, making stars from gas and gathering stars from smaller galaxies.',
      'இளம் பால்வீதியில் நிகழ்ந்த ஓர் இணைப்பின் தடயங்களை ஹபுள் கண்டறிந்தது. அப்போதே பால்வீதி வாயுவிலிருந்து புதிய விண்மீன்களை உருவாக்கியும் சிறு மண்டலங்களிலிருந்து விண்மீன்களைச் சேர்த்தும் வளர்ந்து வந்தது.',
    ],
    certainty: ['One merger · estimated age', 'ஓர் இணைப்பின் கால மதிப்பீடு'],
    precision: 'estimated', sourceKind: 'nasa-observation', ...hubble,
  },
  {
    id: 'galactic-disc', t: -10_000, track: 'galaxy',
    title: ['A collision reshapes the disc', 'பால்வீதியின் தட்டை மாற்றிய மோதல்'],
    date: ['About 10 billion years ago', 'சுமார் 1,000 கோடி ஆண்டுகளுக்கு முன்'],
    detail: [
      'Another dwarf galaxy, Gaia–Sausage–Enceladus, merged with the Milky Way. The encounter changed the structure of the disc where many of our galaxy’s stars orbit.',
      'கையா–சாசேஜ்–என்செலடஸ் என்ற மற்றொரு சிறு விண்மீன் மண்டலம் பால்வீதியுடன் இணைந்தது. பல விண்மீன்கள் சுற்றிவரும் பால்வீதித் தட்டின் அமைப்பை இந்த மோதல் மாற்றியது.',
    ],
    certainty: ['Reconstructed history', 'தடயங்களிலிருந்து அறிந்த வரலாறு'],
    precision: 'rounded', sourceKind: 'scientific-consensus', ...hubble,
  },
  {
    id: 'solar-nebula', t: -4_600, track: 'sun',
    title: ['A star takes shape', 'உருவெடுக்கும் சூரியன்'],
    date: ['About 4.6 billion years ago', 'சுமார் 460 கோடி ஆண்டுகளுக்கு முன்'],
    detail: [
      'A spinning cloud of gas and dust collapsed into a disc. Most of the material gathered in a hot young protostar at the centre. Planets grew from the material left in orbit.',
      'சுழன்ற வாயு, தூசி மேகம் ஈர்ப்பு விசையால் சுருங்கித் தட்டாக மாறியது. பெரும்பகுதி மையத்தில் திரண்டு சூடான இளம் சூரியன் உருவானது. சுற்றியிருந்த எஞ்சிய பொருளிலிருந்து கோள்கள் வளர்ந்தன.',
    ],
    certainty: ['Rounded age', 'தோராயமான வயது'],
    precision: 'rounded', sourceKind: 'scientific-consensus', ...sun,
  },
  {
    id: 'fusion', t: -4_600 + 50, track: 'sun',
    title: ['Hydrogen fuels the Sun', 'சூரியனின் ஆற்றலாகும் ஹைட்ரஜன்'],
    date: ['About 50 million years into formation', 'உருவாகத் தொடங்கிச் சுமார் 5 கோடி ஆண்டுகளில்'],
    detail: [
      'Hydrogen nuclei began fusing steadily into helium. That energy still powers the Sun today, in the long phase astronomers call the main sequence.',
      'ஹைட்ரஜன் அணுக்கருக்கள் தொடர்ந்து இணைந்து ஹீலியமாக மாறத் தொடங்கின. வானியலாளர்கள் முதன்மைத் தொடர் என அழைக்கும் இந்த நீண்ட பருவத்தில் இன்றும் அதே அணுக்கரு இணைவே சூரியனுக்கு ஆற்றல் தருகிறது.',
    ],
    certainty: ['Stellar model · approximate', 'விண்மீன் மாதிரி · தோராயம்'],
    precision: 'estimated', sourceKind: 'scientific-model',
    source: 'NASA/JPL · A Star Is Born', url: 'https://www.jpl.nasa.gov/news/a-star-is-born/', related: [sun],
  },
  {
    id: 'earth-forms', t: -4_540, range: [-4_590, -4_490], track: 'earth',
    title: ['How old is Earth?', 'பூமியின் வயது என்ன?'],
    date: ['About 4.54 billion years ago', 'சுமார் 454 கோடி ஆண்டுகளுக்கு முன்'],
    detail: [
      'Earth grew as rocky bodies collided and joined. Its oldest rocks preserve only part of the story. Scientists used lead isotopes in meteorites to estimate the planet’s age.',
      'பாறைப் பொருள்கள் மோதி இணைந்தபோது பூமி வளர்ந்தது. அதன் மிகப் பழைய பாறைகளில்கூட வரலாற்றின் ஒரு பகுதியே எஞ்சியுள்ளது. விண்கற்களில் உள்ள ஈய ஐசோடோப்புகளைக் கொண்டு அறிவியலாளர்கள் பூமியின் வயதைக் கணித்தனர்.',
    ],
    certainty: ['Radiometric age · ±50 million years', 'கதிரியக்க வயது · ±5 கோடி ஆண்டுகள்'],
    precision: 'estimated', sourceKind: 'scientific-consensus',
    source: 'Virginia Tech · Geologic Time', url: 'https://pressbooks.lib.vt.edu/introearthscience/chapter/7-geologic-time/',
  },
  {
    id: 'young-earth', t: -4_500, track: 'earth',
    title: ['A core and an atmosphere', 'பூமியின் கருவும் வளிமண்டலமும்'],
    date: ['Around 4.5 billion years ago', 'சுமார் 450 கோடி ஆண்டுகளுக்கு முன்'],
    detail: [
      'Impacts heated the young Earth. Dense iron sank to form the core. Volcanoes released gases and steam, helping build an early atmosphere as the planet cooled.',
      'விண்கற்களின் மோதல்கள் இளம் பூமியைச் சூடாக்கின. அடர்ந்த இரும்பு மையத்தில் இறங்கித் திரண்டு பூமியின் கருவானது. பூமி குளிர்ந்தபோது எரிமலைகள் வெளியிட்ட வாயுக்களும் நீராவியும் தொடக்ககால வளிமண்டலம் உருவாக உதவின.',
    ],
    certainty: ['Gradual change', 'படிப்படியான மாற்றம்'],
    precision: 'rounded', sourceKind: 'scientific-consensus', ...formation,
    related: [{ source: 'NASA NTRS · Core formation', url: 'https://ntrs.nasa.gov/citations/19840013392' }],
  },
  {
    id: 'water', t: -4_400, track: 'earth',
    title: ['Water written in crystals', 'படிகங்களில் நீரின் தடம்'],
    date: ['Up to about 4.4 billion years ago', 'சுமார் 440 கோடி ஆண்டுகளுக்கு முன்பே'],
    detail: [
      'Tiny zircon crystals in Western Australia suggest that water interacted with early crust. They leave open when a lasting ocean first covered the surface.',
      'மேற்கு ஆஸ்திரேலியாவின் சிறு சிர்கான் படிகங்கள் பழங்காலப் புவியோட்டில் நீரின் தாக்கம் இருந்திருக்கலாம் எனக் காட்டுகின்றன. நிலையான கடல் எப்போது உருவானது என்பது இன்னும் தெளிவாகவில்லை.',
    ],
    certainty: ['Mineral evidence · interpreted', 'கனிமத் தடயங்களின் விளக்கம்'],
    precision: 'estimated', sourceKind: 'scientific-model',
    source: 'NASA · Earth Observatory', url: 'https://science.nasa.gov/earth/earth-observatory/ancient-crystals-suggest-earlier-ocean/',
  },
  {
    id: 'early-life', t: -3_650, range: [-3_800, -3_500], track: 'life',
    title: ['Traces of microbial life', 'நுண்ணுயிர்களின் தடயங்கள்'],
    date: ['About 3.5–3.8 billion years ago', 'சுமார் 350–380 கோடி ஆண்டுகளுக்கு முன்'],
    detail: [
      'Layered fossils in Australia suggest microbes lived there 3.5 billion years ago. Carbon in older Greenland rocks is harder to interpret. Exactly when life began remains unknown.',
      'ஆஸ்திரேலியாவில் அடுக்குகளாகப் படிந்த தொல்லுயிர் எச்சங்கள் சுமார் 350 கோடி ஆண்டுகளுக்கு முன்பே நுண்ணுயிர்கள் வாழ்ந்ததைக் காட்டுகின்றன. கிரீன்லாந்தின் இன்னும் பழைய பாறைகளில் உள்ள கார்பன் உயிர்களின் தடயமா என்பது தெளிவில்லை. உயிர் முதலில் எப்போது தோன்றியது என்பது தெரியவில்லை.',
    ],
    certainty: ['Evidence spans a range', 'பல காலங்களைச் சேர்ந்த சான்றுகள்'],
    precision: 'range', sourceKind: 'scientific-consensus',
    source: 'NASA Astrobiology · UCLA', url: 'https://astrobiology.nasa.gov/nai/annual-reports/2002/ucla/executive-summary/index.html',
    related: [{ source: 'The ISME Journal · Carbon biosignatures', url: 'https://www.nature.com/articles/s41396-021-00971-5' }],
  },
  {
    id: 'oxygen', t: -2_400, track: 'life',
    title: ['Oxygen gathers in the air', 'காற்றில் அதிகரித்த ஆக்சிஜன்'],
    date: ['About 2.4 billion years ago', 'சுமார் 240 கோடி ஆண்டுகளுக்கு முன்'],
    detail: [
      'Photosynthetic microbes released oxygen in the oceans long before much accumulated in the air. As it built up, it changed which organisms could thrive.',
      'காற்றில் ஆக்சிஜன் பெருமளவு சேர்வதற்கு நெடுங்காலம் முன்பே கடலில் நுண்ணுயிர்கள் ஒளிச்சேர்க்கை மூலம் ஆக்சிஜனை வெளியிட்டன. அதன் அளவு உயர்ந்தபோது எந்தெந்த உயிரினங்கள் செழித்து வாழ முடியும் என்பதும் மாறியது.',
    ],
    certainty: ['Geological estimate', 'புவியியல் மதிப்பீடு'],
    precision: 'rounded', sourceKind: 'scientific-consensus',
    source: 'NASA · Astrobiology', url: 'https://astrobiology.nasa.gov/news/oxygen-production-in-earths-early-oceans-predates-the-great-oxidation-event/', related: [smithsonian],
  },
  {
    id: 'cambrian', t: -520, range: [-540, -485], track: 'life',
    title: ['New shapes in the sea', 'கடலில் புதிய உயிர் வடிவங்கள்'],
    date: ['About 540–485 million years ago', 'சுமார் 54–48.5 கோடி ஆண்டுகளுக்கு முன்'],
    detail: [
      'Cambrian seas filled with animals that dug burrows, grew shells or chased prey. Fossils record this burst of diversity across millions of years.',
      'கேம்பிரியன் காலக் கடல்களில் வளை தோண்டும் விலங்குகளும் ஓடுகளைக் கொண்டவையும் இரையைத் துரத்துபவையும் பெருகின. பல லட்சம் ஆண்டுகளாகப் பெருகிய இந்தப் பன்முகத்தன்மையைத் தொல்லுயிர் எச்சங்கள் காட்டுகின்றன.',
    ],
    certainty: ['Fossil record · broad interval', 'தொல்லுயிர்ச் சான்றுகள் · நீண்ட காலம்'],
    precision: 'range', sourceKind: 'scientific-consensus', ...smithsonian,
  },
  {
    id: 'galactic-year', t: -galacticOrbit.years / 1e6, track: 'galaxy',
    title: ['One galactic year back', 'ஒரு பால்வீதி ஆண்டுக்கு முன்'],
    date: ['About 230 million years ago', 'சுமார் 23 கோடி ஆண்டுகளுக்கு முன்'],
    detail: [
      'The Sun travels around the Milky Way’s centre at roughly 828,000 km/h. At today’s estimated pace, one circuit spans this interval. The spiral arms also move.',
      'சூரியன் பால்வீதியின் மையத்தை மணிக்குச் சுமார் 8,28,000 கி.மீ. வேகத்தில் சுற்றுகிறது. இன்றைய மதிப்பீட்டின்படி ஒரு சுற்றுக்காகும் காலம் இது. பால்வீதியின் சுருள் கரங்களும் நகர்கின்றன.',
    ],
    certainty: ['Orbital estimate', 'சுற்றுக்கால மதிப்பீடு'],
    precision: 'estimated', sourceKind: 'scientific-model', source: galacticOrbit.source, url: galacticOrbit.url,
  },
  {
    id: 'chicxulub', t: -66, track: 'earth',
    title: ['A crater and an extinction', 'ஒரு மோதலும் பேரழிவும்'],
    date: ['About 66 million years ago', 'சுமார் 6.6 கோடி ஆண்டுகளுக்கு முன்'],
    detail: [
      'An impact near today’s Yucatán Peninsula hurled dust around Earth. As sunlight faded and the climate cooled, many species vanished, including the non-avian dinosaurs.',
      'இன்றைய யுகத்தான் தீபகற்பம் அருகே நிகழ்ந்த மோதலால் தூசி பூமியெங்கும் பரவியது. சூரிய ஒளி மங்கி வெப்பம் குறைந்தபோது பறவைகள் அல்லாத டைனோசர்கள் உட்படப் பல உயிரினங்கள் அழிந்தன.',
    ],
    certainty: ['Crater and rock evidence', 'பள்ளமும் பாறைகளும் தரும் சான்று'],
    precision: 'rounded', sourceKind: 'scientific-consensus',
    source: 'NASA · Earth Observatory', url: 'https://science.nasa.gov/earth/earth-observatory/sediment-swirls-off-the-yucatan-149114/',
  },
  {
    id: 'humans', t: -0.3, track: 'life',
    title: ['Our species appears', 'நம் இனத்தின் தோற்றம்'],
    date: ['About 300,000 years ago', 'சுமார் 3 லட்சம் ஆண்டுகளுக்கு முன்'],
    detail: [
      'Early Homo sapiens lived in Africa. Fossils give us glimpses of populations changing across generations. They cannot identify a single first human.',
      'தொடக்ககால ஹோமோ சேப்பியன்ஸ் ஆப்பிரிக்காவில் வாழ்ந்தனர். பல தலைமுறைகளில் நிகழ்ந்த மாற்றங்களைத் தொல்லுயிர் எச்சங்கள் காட்டுகின்றன. ஒருவரை மட்டும் முதல் மனிதர் என்று அடையாளம் காண முடியாது.',
    ],
    certainty: ['Fossil age · approximate', 'தொல்லுயிர் எச்சங்களின் தோராய வயது'],
    precision: 'estimated', sourceKind: 'scientific-consensus',
    source: 'Smithsonian · Human Origins', url: 'https://humanorigins.si.edu/evidence/human-fossils/species/homo-sapiens',
  },
  {
    id: 'today', t: 0, track: 'earth',
    title: ['Our place today', 'இன்று நாம் இருக்கும் இடம்'],
    date: ['Present day', 'இன்று'],
    detail: [
      'Oceans cover about 71% of our planet. From Earth, we see a Sun whose equator turns in about 25 days while its poles take about 36. Together we travel in the Milky Way’s Orion Spur.',
      'நம் பூமியின் மேற்பரப்பில் சுமார் 71% கடல். நாம் காணும் சூரியனின் நடுக்கோட்டுப் பகுதி ஒருமுறை சுழலச் சுமார் 25 நாட்களும் துருவப் பகுதிகளுக்கு 36 நாட்களும் ஆகின்றன. பால்வீதியின் ஓரையன் கிளையில் சூரியனுடன் நாமும் பயணிக்கிறோம்.',
    ],
    certainty: ['Present reference · rounded values', 'இன்றைய நிலை · தோராய அளவுகள்'],
    precision: 'exact-by-definition', sourceKind: 'nasa-observation',
    source: 'NASA · Earth', url: 'https://science.nasa.gov/earth/facts/', related: [sun, galacticOrbit],
  },
  {
    id: 'red-giant', t: 5_000, track: 'future',
    title: ['The Sun grows into a red giant', 'செம்பெரு விண்மீனாக விரியும் சூரியன்'],
    date: ['In roughly 5 billion years', 'இன்னும் சுமார் 500 கோடி ஆண்டுகளில்'],
    detail: [
      'As the Sun runs low on hydrogen in its core, its outer layers will expand and cool. Models disagree on whether the enlarged Sun will engulf Earth.',
      'சூரியனின் மையத்தில் ஹைட்ரஜன் குறையும்போது அதன் வெளி அடுக்குகள் விரிந்து குளிரும். இவ்வாறு பெரிதாகும் சூரியன் பூமியை விழுங்குமா என்பதில் மாதிரிக் கணிப்புகள் வேறுபடுகின்றன.',
    ],
    certainty: ['Projection · Earth’s fate uncertain', 'கணிப்பு · பூமியின் நிலை உறுதியில்லை'],
    precision: 'estimated', sourceKind: 'scientific-model', ...stellar, related: [sun],
  },
  {
    id: 'white-dwarf', t: 10_000, track: 'future',
    title: ['A white dwarf cools', 'குளிரும் வெண்குறு விண்மீன்'],
    date: ['By roughly 10 billion years from now', 'இன்றிலிருந்து சுமார் 1,000 கோடி ஆண்டுகளுக்குள்'],
    detail: [
      'The ageing Sun will shed its outer layers into space. The exposed core, about Earth’s size, will slowly cool for billions of years. The timing depends on the stellar model.',
      'முதிர்ந்த சூரியனின் வெளி அடுக்குகள் விண்வெளியில் சிதறும். எஞ்சிய கரு ஏறத்தாழப் பூமியின் அளவில் இருக்கும். அது பல நூறு கோடி ஆண்டுகளில் மெதுவாகக் குளிரும். காலக் கணிப்பு விண்மீன் மாதிரியைப் பொறுத்து மாறும்.',
    ],
    certainty: ['Distant projection', 'தொலைதூர எதிர்காலக் கணிப்பு'],
    precision: 'estimated', sourceKind: 'scientific-model', ...stellar,
  },
]

/** @type {Record<Track,string>} */
const vistas={universe:'expansion',galaxy:'galaxy',sun:'sun',earth:'earth',life:'earth',future:'sun'}
export const events = chronology.map(event => ({ ...event, unit: 'Myr', cue:vistas[event.track] }))
