/**
 * Astronomical Ephemeris & Quantum Harmonic Aspect Engine
 * Computes real ecliptic longitudes for Sun, Moon, Mercury, Venus, Mars, Jupiter, Saturn,
 * plus approximate Ascendant, Sidereal Ayanamsa, Zodiac placement, and Aspect resonance.
 */

export const ZODIAC_SIGNS = [
  { name: 'Aries', glyph: '♈\uFE0E', element: 'Fire', polarity: 'Cardinal', code: 'ARI' },
  { name: 'Taurus', glyph: '♉\uFE0E', element: 'Earth', polarity: 'Fixed', code: 'TAU' },
  { name: 'Gemini', glyph: '♊\uFE0E', element: 'Air', polarity: 'Mutable', code: 'GEM' },
  { name: 'Cancer', glyph: '♋\uFE0E', element: 'Water', polarity: 'Cardinal', code: 'CAN' },
  { name: 'Leo', glyph: '♌\uFE0E', element: 'Fire', polarity: 'Fixed', code: 'LEO' },
  { name: 'Virgo', glyph: '♍\uFE0E', element: 'Earth', polarity: 'Mutable', code: 'VIR' },
  { name: 'Libra', glyph: '♎\uFE0E', element: 'Air', polarity: 'Cardinal', code: 'LIB' },
  { name: 'Scorpio', glyph: '♏\uFE0E', element: 'Water', polarity: 'Fixed', code: 'SCO' },
  { name: 'Sagittarius', glyph: '♐\uFE0E', element: 'Fire', polarity: 'Mutable', code: 'SAG' },
  { name: 'Capricorn', glyph: '♑\uFE0E', element: 'Earth', polarity: 'Cardinal', code: 'CAP' },
  { name: 'Aquarius', glyph: '♒\uFE0E', element: 'Air', polarity: 'Fixed', code: 'AQU' },
  { name: 'Pisces', glyph: '♓\uFE0E', element: 'Water', polarity: 'Mutable', code: 'PIS' },
];

export const PLANET_META = [
  { id: 'sun', name: 'Sun', glyph: '☉\uFE0E', color: '#F0C96D', ringRadius: 0.92 },
  { id: 'moon', name: 'Moon', glyph: '☽\uFE0E', color: '#E8EEF8', ringRadius: 0.80 },
  { id: 'mercury', name: 'Mercury', glyph: '☿\uFE0E', color: '#C5D0E0', ringRadius: 0.70 },
  { id: 'venus', name: 'Venus', glyph: '♀\uFE0E', color: '#E8C57B', ringRadius: 0.62 },
  { id: 'mars', name: 'Mars', glyph: '♂\uFE0E', color: '#D6A254', ringRadius: 0.54 },
  { id: 'jupiter', name: 'Jupiter', glyph: '♃\uFE0E', color: '#DCE3F0', ringRadius: 0.46 },
  { id: 'saturn', name: 'Saturn', glyph: '♄\uFE0E', color: '#BFA163', ringRadius: 0.38 },
];

export const ASPECT_DEFS = [
  { name: 'Conjunction', angle: 0, maxOrb: 8, symbol: '☌\uFE0E', tone: 'gold', weight: 1.0 },
  { name: 'Sextile', angle: 60, maxOrb: 5, symbol: '⚹\uFE0E', tone: 'silver', weight: 0.72 },
  { name: 'Square', angle: 90, maxOrb: 6, symbol: '□\uFE0E', tone: 'amber', weight: 0.85 },
  { name: 'Trine', angle: 120, maxOrb: 7, symbol: '△\uFE0E', tone: 'gold', weight: 0.95 },
  { name: 'Opposition', angle: 180, maxOrb: 8, symbol: '☍\uFE0E', tone: 'silver', weight: 0.90 },
];

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

export function normalizeDeg(deg) {
  let d = deg % 360;
  if (d < 0) d += 360;
  return d;
}

export function dateToJulianDay(date) {
  return date.getTime() / 86400000 + 2440587.5;
}

/**
 * Lahiri-like Ayanamsa offset in degrees (~24.21 deg around 2026)
 */
export function getAyanamsa(jd) {
  const T = (jd - 2451545.0) / 36525.0;
  return 23.853056 + 1.396971 * T;
}

/**
 * Solve Kepler's equation E - e*sin(E) = M (angles in degrees)
 */
function solveKepler(Mdeg, e) {
  const Mrad = normalizeDeg(Mdeg) * DEG2RAD;
  let E = Mrad + e * Math.sin(Mrad);
  for (let i = 0; i < 5; i++) {
    const dE = (E - e * Math.sin(E) - Mrad) / (1 - e * Math.cos(E));
    E -= dE;
  }
  return E;
}

/**
 * Heliocentric coordinates (x, y, z) in ecliptic plane from orbital elements
 */
function heliocentricEcliptic(el, d) {
  const N = (el.N0 + el.Nd * d) * DEG2RAD;
  const i = (el.i0 + el.id * d) * DEG2RAD;
  const w = (el.w0 + el.wd * d) * DEG2RAD;
  const a = el.a;
  const e = el.e0 + el.ed * d;
  const M = el.M0 + el.Md * d;

  const E = solveKepler(M, e);
  const xv = a * (Math.cos(E) - e);
  const yv = a * (Math.sqrt(1 - e * e) * Math.sin(E));
  const v = Math.atan2(yv, xv);
  const r = Math.hypot(xv, yv);

  const cosN = Math.cos(N);
  const sinN = Math.sin(N);
  const cosVW = Math.cos(v + w);
  const sinVW = Math.sin(v + w);
  const cosI = Math.cos(i);
  const sinI = Math.sin(i);

  const xh = r * (cosN * cosVW - sinN * sinVW * cosI);
  const yh = r * (sinN * cosVW + cosN * sinVW * cosI);
  const zh = r * (sinVW * sinI);

  return { x: xh, y: yh, z: zh, r };
}

// Standard J2000-anchored orbital elements (Schlyter / Meeus approximation)
const ORBITAL_ELEMENTS = {
  mercury: { N0: 48.3313, Nd: 3.24587e-5, i0: 7.0047, id: 5.00e-8, w0: 29.1241, wd: 1.01444e-5, a: 0.387098, e0: 0.205635, ed: 5.59e-10, M0: 168.6562, Md: 4.0923344368 },
  venus: { N0: 76.6799, Nd: 2.46590e-5, i0: 3.3946, id: 2.75e-8, w0: 54.8910, wd: 1.38374e-5, a: 0.723330, e0: 0.006773, ed: -1.302e-9, M0: 48.0052, Md: 1.6021302244 },
  mars: { N0: 49.5574, Nd: 2.11081e-5, i0: 1.8497, id: -1.78e-8, w0: 286.5016, wd: 2.92961e-5, a: 1.523688, e0: 0.093405, ed: 2.516e-9, M0: 18.6021, Md: 0.5240207766 },
  jupiter: { N0: 100.4542, Nd: 2.76854e-5, i0: 1.3030, id: -1.557e-7, w0: 273.8777, wd: 1.64505e-5, a: 5.20256, e0: 0.048498, ed: 4.469e-9, M0: 19.8950, Md: 0.0830853001 },
  saturn: { N0: 113.6634, Nd: 2.38980e-5, i0: 2.4886, id: -1.081e-7, w0: 339.3939, wd: 2.97661e-5, a: 9.55475, e0: 0.055546, ed: -9.499e-9, M0: 316.9670, Md: 0.0334442282 },
};

export function formatDegreeInSign(longitude) {
  const norm = normalizeDeg(longitude);
  const signIndex = Math.floor(norm / 30);
  const degInSign = norm - signIndex * 30;
  const deg = Math.floor(degInSign);
  const min = Math.floor((degInSign - deg) * 60);
  const sign = ZODIAC_SIGNS[signIndex];
  return {
    longitude: norm,
    signIndex,
    sign,
    deg,
    min,
    formatted: `${String(deg).padStart(2, '0')}°${String(min).padStart(2, '0')}' ${sign.glyph}`,
    shortFormatted: `${String(deg).padStart(2, '0')}° ${sign.code}`,
  };
}

/**
 * Computes full planetary positions, houses/ascendant, and quantum aspects
 * @param {Date} date
 * @param {{ mode?: 'tropical'|'sidereal'|'draconic', lat?: number, lon?: number, orbScale?: number }} options
 */
export function computeEphemeris(date, options = {}) {
  const mode = options.mode || 'tropical';
  const lat = options.lat ?? 40.7128; // Default NYC
  const lon = options.lon ?? -74.006;
  const orbScale = options.orbScale ?? 1.0;

  const jd = dateToJulianDay(date);
  const d = jd - 2451543.5; // Days since 1999 Dec 31 00:00 UT (Schlyter epoch)
  const T = (jd - 2451545.0) / 36525.0;

  // Sun geocentric coordinates
  const sunW = (282.9404 + 4.70935e-5 * d) * DEG2RAD;
  const sunE = 0.016709 - 1.151e-9 * d;
  const sunM = 356.0470 + 0.9856002585 * d;
  const sunEAnom = solveKepler(sunM, sunE);
  const xv = Math.cos(sunEAnom) - sunE;
  const yv = Math.sqrt(1 - sunE * sunE) * Math.sin(sunEAnom);
  const sunV = Math.atan2(yv, xv);
  const sunR = Math.hypot(xv, yv);
  const sunLonTrop = normalizeDeg((sunV + sunW) * RAD2DEG);
  const xs = sunR * Math.cos(sunLonTrop * DEG2RAD);
  const ys = sunR * Math.sin(sunLonTrop * DEG2RAD);

  // Moon geocentric longitude (with main evection & variation terms)
  const moonN = 125.1228 - 0.0529538083 * d;
  const moonI = 5.1454 * DEG2RAD;
  const moonW = (318.0634 + 0.1643573223 * d) * DEG2RAD;
  const moonA = 60.2666;
  const moonE = 0.054900;
  const moonM = 115.3654 + 13.0649929509 * d;
  const moonEAnom = solveKepler(moonM, moonE);
  const mxv = moonA * (Math.cos(moonEAnom) - moonE);
  const myv = moonA * Math.sqrt(1 - moonE * moonE) * Math.sin(moonEAnom);
  const mv = Math.atan2(myv, mxv);
  const mr = Math.hypot(mxv, myv);
  const moonNR = moonN * DEG2RAD;
  const xh = mr * (Math.cos(moonNR) * Math.cos(mv + moonW) - Math.sin(moonNR) * Math.sin(mv + moonW) * Math.cos(moonI));
  const yh = mr * (Math.sin(moonNR) * Math.cos(mv + moonW) + Math.cos(moonNR) * Math.sin(mv + moonW) * Math.cos(moonI));
  let moonLonTrop = Math.atan2(yh, xh) * RAD2DEG;
  const Ls = sunLonTrop;
  const Lm = moonN + moonW * RAD2DEG + moonM;
  const D = Lm - Ls;
  const F = Lm - moonN;
  // Main lunar perturbations
  moonLonTrop +=
    -1.274 * Math.sin((moonM - 2 * D) * DEG2RAD) +
    0.658 * Math.sin(2 * D * DEG2RAD) -
    0.186 * Math.sin(sunM * DEG2RAD) -
    0.059 * Math.sin((2 * moonM - 2 * D) * DEG2RAD) -
    0.057 * Math.sin((moonM - 2 * D + sunM) * DEG2RAD) +
    0.053 * Math.sin((moonM + 2 * D) * DEG2RAD) +
    0.046 * Math.sin((2 * D - sunM) * DEG2RAD) +
    0.041 * Math.sin((moonM - sunM) * DEG2RAD) -
    0.035 * Math.sin(D * DEG2RAD) -
    0.031 * Math.sin((moonM + sunM) * DEG2RAD) -
    0.015 * Math.sin((2 * F - 2 * D) * DEG2RAD);
  moonLonTrop = normalizeDeg(moonLonTrop);

  // Planets via heliocentric -> geocentric transform
  const rawLongitudes = {
    sun: sunLonTrop,
    moon: moonLonTrop,
  };

  for (const key of Object.keys(ORBITAL_ELEMENTS)) {
    const h = heliocentricEcliptic(ORBITAL_ELEMENTS[key], d);
    const xg = h.x + xs;
    const yg = h.y + ys;
    rawLongitudes[key] = normalizeDeg(Math.atan2(yg, xg) * RAD2DEG);
  }

  // True North Node (mean ascending node) for Draconic calibration
  const northNodeTrop = normalizeDeg(moonN);
  const ayanamsa = getAyanamsa(jd);

  let modeOffset = 0;
  if (mode === 'sidereal') modeOffset = -ayanamsa;
  else if (mode === 'draconic') modeOffset = -northNodeTrop;

  // Approximate Ascendant
  const gmstDeg = normalizeDeg(280.46061837 + 360.98564736629 * (jd - 2451545.0) + 0.000387933 * T * T);
  const lstRad = normalizeDeg(gmstDeg + lon) * DEG2RAD;
  const epsRad = (23.439291 - 0.0130042 * T) * DEG2RAD;
  const latRad = lat * DEG2RAD;
  const ascRad = Math.atan2(
    Math.cos(lstRad),
    -(Math.sin(lstRad) * Math.cos(epsRad) + Math.tan(latRad) * Math.sin(epsRad))
  );
  const ascTrop = normalizeDeg(ascRad * RAD2DEG);
  const ascAdjusted = normalizeDeg(ascTrop + modeOffset);

  const bodies = PLANET_META.map((meta) => {
    const lonVal = normalizeDeg(rawLongitudes[meta.id] + modeOffset);
    return {
      ...meta,
      ...formatDegreeInSign(lonVal),
    };
  });

  // Compute harmonic aspects between bodies
  const aspects = [];
  let harmonicEnergy = 0;
  for (let i = 0; i < bodies.length; i++) {
    for (let j = i + 1; j < bodies.length; j++) {
      const a = bodies[i];
      const b = bodies[j];
      let diff = Math.abs(a.longitude - b.longitude);
      if (diff > 180) diff = 360 - diff;

      for (const asp of ASPECT_DEFS) {
        const orb = Math.abs(diff - asp.angle);
        const scaledLimit = asp.maxOrb * orbScale;
        if (orb <= scaledLimit) {
          const tightness = 1 - orb / Math.max(0.001, scaledLimit);
          harmonicEnergy += tightness * asp.weight;
          aspects.push({
            from: a,
            to: b,
            aspect: asp,
            orb: Number(orb.toFixed(2)),
            strength: tightness,
          });
          break;
        }
      }
    }
  }

  aspects.sort((x, y) => y.strength - x.strength);
  const coherence = Math.min(99.99, Math.max(84.2, 88.5 + harmonicEnergy * 2.15));

  return {
    date,
    jd,
    mode,
    modeOffset,
    ayanamsa,
    gmstDeg,
    ascendant: formatDegreeInSign(ascAdjusted),
    bodies,
    aspects,
    coherence: Number(coherence.toFixed(2)),
  };
}

const ELEMENT_ARCHETYPES = {
  Fire: {
    title: 'Radiant Kinetic Vector',
    brief: 'High-amplitude catalytic drive, decisive vision, and bold creative projection.',
  },
  Earth: {
    title: 'Crystalline Structural Matrix',
    brief: 'Precision material mastery, enduring discipline, and grounded strategic execution.',
  },
  Air: {
    title: 'Quantum Information Lattice',
    brief: 'Rapid conceptual synthesis, pattern recognition, and multi-channel communication.',
  },
  Water: {
    title: 'Deep Harmonic Resonance Field',
    brief: 'Heightened intuitive perception, emotional depth, and subtle energetic attunement.',
  },
};

export function synthesizeChartProfile(ephemeris) {
  const counts = { Fire: 0, Earth: 0, Air: 0, Water: 0 };
  for (const b of ephemeris.bodies) {
    counts[b.sign.element] = (counts[b.sign.element] || 0) + 1;
  }
  const total = Math.max(1, ephemeris.bodies.length);
  const elements = Object.entries(counts).map(([name, count]) => ({
    name,
    count,
    pct: Math.round((count / total) * 100),
  }));
  const sorted = [...elements].sort((a, b) => b.count - a.count);
  const dominant = sorted[0].name;
  const archetype = ELEMENT_ARCHETYPES[dominant] || ELEMENT_ARCHETYPES.Fire;

  const sun = ephemeris.bodies.find((b) => b.id === 'sun');
  const moon = ephemeris.bodies.find((b) => b.id === 'moon');
  const asc = ephemeris.ascendant;
  const topAspect = ephemeris.aspects[0];

  const narrative =
    `Solar core anchored in ${sun.sign.name} (${sun.sign.polarity} ${sun.sign.element}) ` +
    `harmonizes with a ${moon.sign.name} lunar field and ${asc.sign.name} horizon vector. ` +
    (topAspect
      ? `Primary phase-lock: ${topAspect.from.name} ${topAspect.aspect.name.toLowerCase()} ${topAspect.to.name} (${topAspect.orb}° orb), amplifying ${dominant.toLowerCase()} coherence.`
      : `Low-orb open orbital spectrum favoring independent ${dominant.toLowerCase()} momentum.`);

  return {
    dominant,
    archetypeTitle: archetype.title,
    archetypeBrief: archetype.brief,
    elements,
    narrative,
    sun,
    moon,
    asc,
    topAspect,
  };
}

