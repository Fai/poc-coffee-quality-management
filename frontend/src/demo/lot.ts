/**
 * The demo lot DOI-CHANG-2026-07, told end to end.
 *
 * One story, and every number supports it: a dense, high-grown washed lot that cupped
 * 84.25 at the farm was roasted with too little development (85 s after first crack) and
 * brewed too cool (88 °C), with slightly high quakers from under-ripe cherry. The brewer
 * tastes "sour, thin, a bit grassy" and scores the cup 79.5.
 *
 * Only raw values are stored. Anything a screen shows as a percentage, total or gap is
 * computed by the helpers at the bottom, so two screens can never disagree.
 */

export const DEMO_LOT_ID = 'DOI-CHANG-2026-07';

export interface Bilingual {
  th: string;
  en: string;
}

export type ChainStage = 'cherry' | 'processing' | 'green' | 'roast' | 'brew' | 'cup';

export interface FarmRecord {
  farmName: Bilingual;
  farmer: Bilingual;
  location: Bilingual;
  plotName: Bilingual;
  altitudeM: number;
  areaRai: number;
  shadePct: number;
  varieties: string[];
}

export interface HarvestRecord {
  startDate: string;
  endDate: string;
  method: Bilingual;
  cherryKg: number;
  /** Share of cherry by ripeness; sums to 100. */
  ripePct: number;
  underripePct: number;
  overripePct: number;
  brix: number;
}

export interface ProcessingRecord {
  method: Bilingual;
  fermentationHours: number;
  dryingMethod: Bilingual;
  dryingDays: number;
  parchmentKg: number;
  greenKg: number;
  finishedDate: string;
}

export interface GradingRecord {
  date: string;
  moisturePct: number;
  waterActivity: number;
  densityGPerMl: number;
  /** Screen size label, e.g. "16+". */
  screenSize: string;
  screenRetainedPct: number;
  category1Defects: number;
  category2Defects: number;
  /** Quakers (pale, under-ripe beans) by count in a roasted sample. Specialty target: below 1 %. */
  quakerPct: number;
  grade: Bilingual;
}

export interface CuppingAttributes {
  fragrance: number;
  flavor: number;
  aftertaste: number;
  acidity: number;
  body: number;
  balance: number;
  uniformity: number;
  cleanCup: number;
  sweetness: number;
  overall: number;
}

export interface CuppingRecord {
  date: string;
  cupper: Bilingual;
  protocol: string;
  attributes: CuppingAttributes;
  notes: Bilingual[];
}

export type RoastEventKind = 'charge' | 'turningPoint' | 'yellowing' | 'firstCrack' | 'drop';

export interface RoastEvent {
  kind: RoastEventKind;
  /** Seconds from charge. */
  timeSec: number;
  /** Bean temperature in °C. */
  beanTempC: number;
}

export interface RoastPoint {
  timeSec: number;
  beanTempC: number;
  /** Rate of rise in °C per minute over the previous 30 s; null until 30 s in. */
  rorCPerMin: number | null;
}

export interface RoastRecord {
  batchId: string;
  date: string;
  roastery: Bilingual;
  roaster: Bilingual;
  machine: string;
  greenInKg: number;
  roastedOutKg: number;
  agtron: number;
  roastLevel: Bilingual;
  /** The event table. The curve is generated from it, so markers and curve always agree. */
  events: RoastEvent[];
  curve: RoastPoint[];
}

export interface BrewRecord {
  date: string;
  cafe: Bilingual;
  brewer: Bilingual;
  method: string;
  doseG: number;
  waterG: number;
  waterTempC: number;
  grind: Bilingual;
  totalTimeSec: number;
  beverageG: number;
  tdsPct: number;
  daysOffRoast: number;
}

export interface FeedbackRecord {
  date: string;
  /** The brewer's own 100-point score for the cup. */
  perceivedScore: number;
  comment: Bilingual;
  descriptors: Bilingual[];
  /** Taste compass: x from −1 (sour) to 1 (bitter), y from −1 (weak) to 1 (strong). */
  compass: { x: number; y: number };
}

export interface DemoLot {
  id: string;
  name: Bilingual;
  farm: FarmRecord;
  harvest: HarvestRecord;
  processing: ProcessingRecord;
  grading: GradingRecord;
  cupping: CuppingRecord;
  roast: RoastRecord;
  brew: BrewRecord;
  feedback: FeedbackRecord;
}

// ---------------------------------------------------------------------------
// Roast curve generation
// ---------------------------------------------------------------------------

/** Batch R-0412: turning point 1:15, yellowing 4:45, first crack 8:40, drop 10:05. */
const ROAST_EVENTS: RoastEvent[] = [
  { kind: 'charge', timeSec: 0, beanTempC: 205 },
  { kind: 'turningPoint', timeSec: 75, beanTempC: 92 },
  { kind: 'yellowing', timeSec: 285, beanTempC: 150 },
  { kind: 'firstCrack', timeSec: 520, beanTempC: 196 },
  { kind: 'drop', timeSec: 605, beanTempC: 207 },
];

/** Shapes the fall from charge to the turning point; not an event a roaster marks. */
const CURVE_SHAPE_ANCHORS: Array<[number, number]> = [[30, 124]];

const ROR_WINDOW_SEC = 30;
const CURVE_STEP_SEC = 10;

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

/**
 * Monotone cubic interpolation (Fritsch–Carlson). It passes exactly through every anchor
 * and never overshoots between them, so the turning point stays the lowest point and the
 * rise after it never dips.
 */
function monotoneInterpolator(anchors: Array<[number, number]>): (x: number) => number {
  const xs = anchors.map(([x]) => x);
  const ys = anchors.map(([, y]) => y);
  const n = xs.length;
  const h: number[] = [];
  const slope: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    h.push(xs[i + 1] - xs[i]);
    slope.push((ys[i + 1] - ys[i]) / h[i]);
  }
  const tangent: number[] = [slope[0]];
  for (let i = 1; i < n - 1; i++) {
    if (slope[i - 1] * slope[i] <= 0) {
      tangent.push(0);
    } else {
      const w1 = 2 * h[i] + h[i - 1];
      const w2 = h[i] + 2 * h[i - 1];
      tangent.push((w1 + w2) / (w1 / slope[i - 1] + w2 / slope[i]));
    }
  }
  tangent.push(slope[n - 2]);

  return (x: number) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (x > xs[i + 1]) i++;
    const t = (x - xs[i]) / h[i];
    const t2 = t * t;
    const t3 = t2 * t;
    return (
      (2 * t3 - 3 * t2 + 1) * ys[i] +
      (t3 - 2 * t2 + t) * h[i] * tangent[i] +
      (-2 * t3 + 3 * t2) * ys[i + 1] +
      (t3 - t2) * h[i] * tangent[i + 1]
    );
  };
}

/** Bean temperature every 10 s plus every event time, with rate of rise over the previous 30 s. */
export function generateRoastCurve(events: RoastEvent[]): RoastPoint[] {
  const anchors: Array<[number, number]> = [
    ...events.map((e): [number, number] => [e.timeSec, e.beanTempC]),
    ...CURVE_SHAPE_ANCHORS,
  ].sort((a, b) => a[0] - b[0]);
  const beanTempAt = monotoneInterpolator(anchors);
  const endSec = events[events.length - 1].timeSec;

  const times = new Set<number>(events.map((e) => e.timeSec));
  for (let t = 0; t <= endSec; t += CURVE_STEP_SEC) times.add(t);

  return [...times]
    .sort((a, b) => a - b)
    .map((timeSec) => ({
      timeSec,
      beanTempC: round1(beanTempAt(timeSec)),
      rorCPerMin:
        timeSec >= ROR_WINDOW_SEC
          ? round1((beanTempAt(timeSec) - beanTempAt(timeSec - ROR_WINDOW_SEC)) * (60 / ROR_WINDOW_SEC))
          : null,
    }));
}

// ---------------------------------------------------------------------------
// The lot
// ---------------------------------------------------------------------------

export const demoLot: DemoLot = {
  id: DEMO_LOT_ID,
  name: { th: 'ดอยช้าง วอชด์ ล็อต 07', en: 'Doi Chang Washed, Lot 07' },

  farm: {
    farmName: { th: 'สวนกาแฟลุงสมชาย', en: "Uncle Somchai's Coffee Garden" },
    farmer: { th: 'ลุงสมชาย', en: 'Uncle Somchai' },
    location: { th: 'ดอยช้าง อ.แม่สรวย จ.เชียงราย', en: 'Doi Chang, Mae Suai, Chiang Rai' },
    plotName: { th: 'แปลงสันเขาบน', en: 'Upper Ridge plot' },
    altitudeM: 1350,
    areaRai: 6,
    shadePct: 40,
    varieties: ['Catuai', 'Caturra'],
  },

  harvest: {
    startDate: '2026-01-12',
    endDate: '2026-01-20',
    method: { th: 'เก็บมือ', en: 'Hand-picked' },
    cherryKg: 1250,
    // A little too much under-ripe cherry: the source of the quakers found after roasting.
    ripePct: 88,
    underripePct: 9,
    overripePct: 3,
    brix: 19,
  },

  processing: {
    method: { th: 'วอชด์ (เปียก)', en: 'Washed' },
    fermentationHours: 36,
    dryingMethod: { th: 'แคร่ยกพื้น', en: 'Raised beds' },
    dryingDays: 12,
    parchmentKg: 250,
    greenKg: 200,
    finishedDate: '2026-02-08',
  },

  grading: {
    date: '2026-03-02',
    moisturePct: 10.8,
    waterActivity: 0.56,
    // Dense, high-grown beans: they need more development time than this roast gave them.
    densityGPerMl: 0.71,
    screenSize: '16+',
    screenRetainedPct: 92,
    category1Defects: 0,
    category2Defects: 4,
    quakerPct: 1.4,
    grade: { th: 'สเปเชียลตี้', en: 'Specialty' },
  },

  cupping: {
    date: '2026-03-05',
    cupper: { th: 'ห้องแล็บสหกรณ์ดอยช้าง', en: 'Doi Chang cooperative lab' },
    protocol: 'SCA',
    attributes: {
      fragrance: 7.75,
      flavor: 7.75,
      aftertaste: 7.5,
      acidity: 8,
      body: 7.5,
      balance: 7.75,
      uniformity: 10,
      cleanCup: 10,
      sweetness: 10,
      overall: 8,
    },
    notes: [
      { th: 'ส้มแมนดาริน', en: 'Tangerine' },
      { th: 'ลำไย', en: 'Longan' },
      { th: 'น้ำผึ้ง', en: 'Honey' },
      { th: 'ชาดำ', en: 'Black tea' },
    ],
  },

  roast: {
    batchId: 'R-0412',
    date: '2026-11-24',
    roastery: { th: 'โรงคั่วเอมเบอร์ กรุงเทพฯ', en: 'Ember Roastery, Bangkok' },
    roaster: { th: 'คุณพลอย', en: 'Ploy' },
    machine: '5 kg drum roaster',
    greenInKg: 5,
    roastedOutKg: 4.365,
    agtron: 68,
    roastLevel: { th: 'คั่วอ่อน', en: 'Light' },
    events: ROAST_EVENTS,
    curve: generateRoastCurve(ROAST_EVENTS),
  },

  brew: {
    date: '2026-11-30',
    cafe: { th: 'ร้านกาแฟสโลว์บาร์ อารีย์', en: 'Ari Slow Bar' },
    brewer: { th: 'คุณนก', en: 'Nok' },
    method: 'V60',
    doseG: 15,
    waterG: 250,
    // Cool for a light roast of dense beans.
    waterTempC: 88,
    grind: { th: 'กลาง-หยาบ', en: 'Medium-coarse' },
    totalTimeSec: 150,
    beverageG: 218,
    tdsPct: 1.18,
    daysOffRoast: 6,
  },

  feedback: {
    date: '2026-11-30',
    perceivedScore: 79.5,
    comment: { th: 'เปรี้ยวแหลม บอดี้บาง มีกลิ่นเขียวคล้ายหญ้านิด ๆ', en: 'Sour, thin, a bit grassy' },
    descriptors: [
      { th: 'เปรี้ยวแหลม', en: 'Sour' },
      { th: 'บาง', en: 'Thin' },
      { th: 'กลิ่นหญ้า', en: 'Grassy' },
    ],
    compass: { x: -0.7, y: -0.5 },
  },
};

const lots: Record<string, DemoLot> = { [demoLot.id]: demoLot };

/** The bundled lot with this id, or undefined for an unknown lot. */
export function getDemoLot(id: string | undefined): DemoLot | undefined {
  return id ? lots[id] : undefined;
}

// ---------------------------------------------------------------------------
// Derived values: always compute, never retype
// ---------------------------------------------------------------------------

export function pick(text: Bilingual, language: string): string {
  return language.startsWith('th') ? text.th : text.en;
}

/** 520 -> "8:40" */
export function formatClock(totalSec: number): string {
  const sec = Math.round(totalSec);
  return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
}

export function roastEvent(roast: RoastRecord, kind: RoastEventKind): RoastEvent {
  const event = roast.events.find((e) => e.kind === kind);
  if (!event) throw new Error(`roast ${roast.batchId} has no ${kind} event`);
  return event;
}

/** Seconds between first crack and drop. */
export function developmentTimeSec(roast: RoastRecord): number {
  return roastEvent(roast, 'drop').timeSec - roastEvent(roast, 'firstCrack').timeSec;
}

/** (drop − first crack) ÷ drop time, as a percentage rounded to one decimal. */
export function developmentPct(roast: RoastRecord): number {
  return round1((developmentTimeSec(roast) / roastEvent(roast, 'drop').timeSec) * 100);
}

/** Weight lost in the roaster, as a percentage rounded to one decimal. */
export function weightLossPct(roast: RoastRecord): number {
  return round1(((roast.greenInKg - roast.roastedOutKg) / roast.greenInKg) * 100);
}

/** Water per gram of coffee, rounded to one decimal: 16.7 means 1:16.7. */
export function brewRatio(brew: BrewRecord): number {
  return round1(brew.waterG / brew.doseG);
}

/** Extraction yield = beverage weight × TDS ÷ dose, as a percentage rounded to one decimal. */
export function extractionYieldPct(brew: BrewRecord): number {
  return round1((brew.beverageG * brew.tdsPct) / brew.doseG);
}

/** SCA total: the sum of the ten attributes. */
export function cuppingTotal(cupping: CuppingRecord): number {
  return Object.values(cupping.attributes).reduce((sum, score) => sum + score, 0);
}

/** Brewer's score minus the farm's cupping score; negative when the cup under-delivers. */
export function scoreGap(lot: DemoLot): number {
  return lot.feedback.perceivedScore - cuppingTotal(lot.cupping);
}

/** Green coffee obtained from cherry, as a percentage rounded to one decimal. */
export function cherryToGreenPct(lot: DemoLot): number {
  return round1((lot.processing.greenKg / lot.harvest.cherryKg) * 100);
}
