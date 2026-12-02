import { ConditionArtKind } from '../../components/sell/ConditionArt';

/**
 * The evaluation pages, in order (like turncash). Functional issues and accessories are separate
 * pages under one tab, "Functional & Accessories".
 */
export const EVAL_TABS = [
  { id: 'overall', label: 'Overall condition' },
  { id: 'physical', label: 'Physical condition' },
  { id: 'functional', label: 'Functional & Accessories' },
  { id: 'accessories', label: 'Functional & Accessories' },
  { id: 'warranty', label: 'Warranty condition' },
] as const;

export type EvalTabId = (typeof EVAL_TABS)[number]['id'];

/** Tab-bar entry a page belongs to (the accessories page sits under the functional tab). */
export const tabOf = (page: EvalTabId): EvalTabId => (page === 'accessories' ? 'functional' : page);

export type HardwareFaultKey =
  | 'batteryHealthBelow83'
  | 'frontCameraNotWorking'
  | 'backCameraNotWorking'
  | 'cameraGlassBroken'
  | 'networkProblem'
  | 'chargingPortNotWorking'
  | 'wifiOrBluetoothNotWorking'
  | 'earSpeakerNotWorking'
  | 'microphoneNotWorking'
  | 'biometricsNotWorking'
  | 'powerButtonNotWorking'
  | 'volumeButtonNotWorking'
  | 'vibratorNotWorking'
  | 'proximitySensorNotWorking';

export interface EvaluationAnswers {
  // Overall (screening) questions
  isPhoneWorking: boolean | null;
  isTouchscreenWorking: boolean | null;
  isDisplayOriginal: boolean | null;
  hasValidWarranty: boolean | null;
  // Physical
  screenDisplayCondition: string | null;
  touchGlassCondition: string | null;
  backPanelCondition: string | null;
  sidePanelCondition: string | null;
  // Functional
  hardwareFaults: Partial<Record<HardwareFaultKey, boolean>>;
  // Accessories (bill only for a phone under warranty) & phone age
  hasValidBill: boolean;
  deviceAge: string | null;
  hasOriginalCharger: boolean;
  hasOriginalBox: boolean;
}

export const emptyAnswers = (): EvaluationAnswers => ({
  isPhoneWorking: null,
  isTouchscreenWorking: null,
  isDisplayOriginal: null,
  hasValidWarranty: null,
  screenDisplayCondition: null,
  touchGlassCondition: null,
  backPanelCondition: null,
  sidePanelCondition: null,
  hardwareFaults: {},
  hasOriginalCharger: false,
  hasOriginalBox: false,
  hasValidBill: false,
  deviceAge: null,
});

export interface ScreeningQuestion {
  key: 'isPhoneWorking' | 'isTouchscreenWorking' | 'isDisplayOriginal' | 'hasValidWarranty';
  question: string;
  helper: string;
}

export const SCREENING_QUESTIONS: ScreeningQuestion[] = [
  {
    key: 'isPhoneWorking',
    question: 'Is the phone in proper working condition?',
    helper: 'It powers on, boots normally and you can make calls.',
  },
  {
    key: 'isTouchscreenWorking',
    question: 'Is the touchscreen on your phone working properly?',
    helper: 'Touch responds everywhere on the screen, with no dead zones or ghost touches.',
  },
  {
    key: 'isDisplayOriginal',
    question: "Is the phone's display original?",
    helper: 'Choose "Yes" if it was never replaced, or replaced only at an authorised service centre.',
  },
  {
    key: 'hasValidWarranty',
    question: 'Is there a valid warranty for your phone?',
    helper: 'The brand warranty is still active (you get a better price).',
  },
];

export interface ConditionOption {
  id: string;
  label: string;
  hint?: string;
  art: ConditionArtKind;
}

export interface PhysicalSection {
  key: 'screenDisplayCondition' | 'touchGlassCondition' | 'backPanelCondition' | 'sidePanelCondition';
  title: string;
  subtitle: string;
  summaryGroup: 'Screen' | 'Body';
  options: ConditionOption[];
}

export const PHYSICAL_SECTIONS: PhysicalSection[] = [
  {
    key: 'screenDisplayCondition',
    title: 'Screen condition',
    subtitle: 'Look at the display on a white screen. Any spots, patches or lines?',
    summaryGroup: 'Screen',
    options: [
      { id: 'NO_SPOT', label: 'No spot', hint: 'Clear, uniform display', art: 'display-clean' },
      { id: 'MINOR_SPOTS', label: '1–2 minor spots', hint: 'Small spots, hardly noticeable', art: 'display-minor-spots' },
      { id: 'MAJOR_SPOTS_OR_LINES', label: 'Major spots or lines', hint: 'Big patches, dead pixels or lines', art: 'display-major-spots' },
    ],
  },
  {
    key: 'touchGlassCondition',
    title: 'Touch glass condition',
    subtitle: 'Check the front glass with the screen switched off.',
    summaryGroup: 'Screen',
    options: [
      { id: 'NO_SCRATCH', label: 'No scratch or crack', hint: 'Looks like new', art: 'glass-clean' },
      { id: 'MINOR_SCRATCHES', label: 'Minor scratches', hint: '1–2 light scratches', art: 'glass-minor-scratches' },
      { id: 'HEAVY_SCRATCHES', label: 'Heavy scratches', hint: 'Many or deep scratches', art: 'glass-heavy-scratches' },
      { id: 'CRACKED_GLASS', label: 'Cracked or broken glass', hint: 'Cracks, chips or shattered', art: 'glass-cracked' },
    ],
  },
  {
    key: 'backPanelCondition',
    title: 'Back panel condition',
    subtitle: 'Check the back glass or cover.',
    summaryGroup: 'Body',
    options: [
      { id: 'NO_DEFECTS', label: 'No defects on back panel', hint: 'Flawless', art: 'back-clean' },
      { id: 'MINOR_SCRATCHES', label: 'Minor scratches', hint: 'Fewer than 2 light scratches', art: 'back-minor-scratches' },
      { id: 'HEAVY_SCRATCHES', label: 'Heavy scratches', hint: 'Deep or many scratches', art: 'back-heavy-scratches' },
      { id: 'BACK_PANEL_BROKEN', label: 'Back panel broken', hint: 'Cracked or shattered', art: 'back-broken' },
    ],
  },
  {
    key: 'sidePanelCondition',
    title: 'Center / side panel condition',
    subtitle: 'Check the metal or plastic frame around the phone.',
    summaryGroup: 'Body',
    options: [
      { id: 'NO_DEFECTS', label: 'No defects on center panel', hint: 'Clean edges', art: 'frame-clean' },
      { id: 'MINOR_DENT_OR_SCRATCHES', label: 'Minor dent or scratches', hint: 'Light scuffs, small nick', art: 'frame-minor' },
      { id: 'HEAVY_DENT', label: 'Heavy dents or scratches', hint: 'Deep dents, paint peeled', art: 'frame-heavy-dent' },
      { id: 'BENT_OR_BROKEN', label: 'Bent or broken frame', hint: 'Frame bent or separated', art: 'frame-bent' },
    ],
  },
];

export interface FunctionalIssue {
  key: HardwareFaultKey;
  label: string;
  art: ConditionArtKind;
}

export const FUNCTIONAL_ISSUES: FunctionalIssue[] = [
  { key: 'batteryHealthBelow83', label: 'Battery health is 83% & below 83%', art: 'battery' },
  { key: 'frontCameraNotWorking', label: 'Front camera not working', art: 'front-camera' },
  { key: 'backCameraNotWorking', label: 'Back camera not working', art: 'back-camera' },
  { key: 'cameraGlassBroken', label: 'Camera glass broken', art: 'camera-glass' },
  { key: 'networkProblem', label: 'Network / SIM issue', art: 'network' },
  { key: 'chargingPortNotWorking', label: 'Charging port not working', art: 'charging-port' },
  { key: 'wifiOrBluetoothNotWorking', label: 'Wi-Fi or Bluetooth not working', art: 'wifi' },
  { key: 'earSpeakerNotWorking', label: 'Speaker not working', art: 'speaker' },
  { key: 'microphoneNotWorking', label: 'Microphone not working', art: 'microphone' },
  { key: 'biometricsNotWorking', label: 'Face ID / Fingerprint not working', art: 'biometrics' },
  { key: 'powerButtonNotWorking', label: 'Power button not working', art: 'power-button' },
  { key: 'volumeButtonNotWorking', label: 'Volume button not working', art: 'volume-button' },
  { key: 'vibratorNotWorking', label: 'Vibration not working', art: 'vibration' },
  { key: 'proximitySensorNotWorking', label: 'Proximity sensor not working', art: 'proximity' },
];

/** iPhones report battery health as a percentage; Android phones and other devices don't. */
export const isIphoneModel = (modelName?: string) => /\biphone\b/i.test(modelName || '');

const BATTERY_LABEL_NON_IPHONE = 'Battery changed or battery problem';

/**
 * Functional issues worded for the selected device. Same keys (and therefore the same price
 * deduction) for every device; only the battery label differs.
 */
export const functionalIssuesFor = (modelName?: string): FunctionalIssue[] =>
  isIphoneModel(modelName)
    ? FUNCTIONAL_ISSUES
    : FUNCTIONAL_ISSUES.map((issue) =>
        issue.key === 'batteryHealthBelow83' ? { ...issue, label: BATTERY_LABEL_NON_IPHONE } : issue
      );

type AccessoryKey = 'hasOriginalCharger' | 'hasOriginalBox' | 'hasValidBill';

export const ACCESSORIES: Array<{ key: AccessoryKey; label: string; hint: string; art: ConditionArtKind }> = [
  { key: 'hasOriginalCharger', label: 'Original charger', hint: 'Brand charger / cable', art: 'charger' },
  { key: 'hasOriginalBox', label: 'Box with same IMEI', hint: 'Original retail box', art: 'box' },
];
const BILL_ACCESSORY = { key: 'hasValidBill' as const, label: 'Bill with same IMEI', hint: 'Purchase invoice', art: 'bill' as ConditionArtKind };

export const DEVICE_AGE_OPTIONS: Array<{ id: string; label: string; hint?: string }> = [
  { id: 'BELOW_3_MONTHS', label: 'Below 3 months', hint: 'Valid bill mandatory' },
  { id: '3_TO_6_MONTHS', label: '3 to 6 months', hint: 'Valid bill mandatory' },
  { id: '6_TO_11_MONTHS', label: '6 to 11 months', hint: 'Valid bill mandatory' },
  { id: 'ABOVE_11_MONTHS', label: 'Above 11 months' },
];

/**
 * Turncash-style flow:
 * - the warranty question (4) is asked only for a working phone with a working touchscreen and an
 *   original display;
 * - the bill (an accessory) and the phone's age (the Warranty step) only for a phone under warranty.
 */
export const asksWarranty = (a: EvaluationAnswers) =>
  a.isPhoneWorking === true && a.isTouchscreenWorking === true && a.isDisplayOriginal === true;
export const underWarranty = (a: EvaluationAnswers) => asksWarranty(a) && a.hasValidWarranty === true;
/** Phone age ("How old is your phone?") applies only when warranty AND valid bill are both present. */
export const asksDeviceAge = (a: EvaluationAnswers) => underWarranty(a) && a.hasValidBill === true;

/** Accessories offered: charger and box for everyone, plus the bill for a phone under warranty. */
export const accessoriesFor = (a: EvaluationAnswers) => (underWarranty(a) ? [...ACCESSORIES, BILL_ACCESSORY] : ACCESSORIES);

/**
 * Physical questions shown to the customer. When the touchscreen doesn't work or the display isn't
 * original, the screen and touch-glass questions are skipped (that answer already prices the
 * display); only the back and side panels are asked.
 */
export const visiblePhysicalSections = (a: EvaluationAnswers): PhysicalSection[] =>
  a.isTouchscreenWorking === false || a.isDisplayOriginal === false
    ? PHYSICAL_SECTIONS.filter((s) => s.summaryGroup === 'Body')
    : PHYSICAL_SECTIONS;

export const isTabComplete = (tab: EvalTabId, a: EvaluationAnswers): boolean => {
  switch (tab) {
    case 'overall':
      if (a.isPhoneWorking === false) return true;
      if (a.isPhoneWorking !== true) return false;
      if (a.isTouchscreenWorking === false) return true;
      if (a.isTouchscreenWorking !== true) return false;
      if (a.isDisplayOriginal === false) return true; // warranty question not asked
      return a.isDisplayOriginal === true && a.hasValidWarranty !== null;
    case 'physical':
      return visiblePhysicalSections(a).every((s) => a[s.key] !== null);
    case 'functional':
    case 'accessories':
      return true; // no issues and no accessories are valid answers
    case 'warranty':
      // Shown only for a phone under warranty with a valid bill; the phone's age is then required
      return !asksDeviceAge(a) || a.deviceAge !== null;
  }
};

/**
 * Pages that apply, like turncash:
 * - a phone that doesn't power on: only the first question, then the price;
 * - otherwise overall, physical, functional issues, then accessories (always the 4th page);
 * - the Warranty page (phone age) last, only when the phone is under warranty AND the customer
 *   has a valid bill (otherwise "No valid warranty" already applies and phone age isn't asked).
 */
export const applicableTabs = (a: EvaluationAnswers): EvalTabId[] => {
  if (a.isPhoneWorking === false) return ['overall'];
  const pages: EvalTabId[] = ['overall', 'physical', 'functional', 'accessories'];
  return asksDeviceAge(a) ? [...pages, 'warranty'] : pages;
};

export interface SummaryGroup {
  title: string;
  items: string[];
}

const yesNo = (v: boolean | null, q: string) => (v === null ? null : `${v ? 'Yes' : 'No'}, ${q}`);

/** Human-readable answers for the "Device evaluation · Summary" panel. */
export const buildSummary = (a: EvaluationAnswers, modelName?: string): SummaryGroup[] => {
  const groups: SummaryGroup[] = [];

  const screening = SCREENING_QUESTIONS.map((q) => yesNo(a[q.key], q.question)).filter(Boolean) as string[];
  if (screening.length) groups.push({ title: 'Screening questions', items: screening });

  for (const group of ['Screen', 'Body'] as const) {
    const items = PHYSICAL_SECTIONS.filter((s) => s.summaryGroup === group)
      .map((s) => s.options.find((o) => o.id === a[s.key])?.label)
      .filter(Boolean) as string[];
    if (items.length) groups.push({ title: group, items });
  }

  const faults = functionalIssuesFor(modelName).filter((f) => a.hardwareFaults[f.key]).map((f) => f.label);
  if (faults.length) groups.push({ title: 'Functional issues', items: faults });

  // Same order as the steps: accessories (bill included for a phone under warranty), then phone age.
  // A phone that doesn't power on isn't asked about accessories.
  const accessories = a.isPhoneWorking === false ? [] : accessoriesFor(a).filter((x) => a[x.key]).map((x) => x.label);
  if (accessories.length) groups.push({ title: 'Accessories', items: accessories });

  const age = asksDeviceAge(a) ? DEVICE_AGE_OPTIONS.find((o) => o.id === a.deviceAge)?.label : undefined;
  if (age) groups.push({ title: 'Warranty', items: [`Device age: ${age}`] });

  return groups;
};

/** Payload for POST /catalogue/estimate and the stored request conditions. */
export const buildConditionPayload = (a: EvaluationAnswers) => {
  const working = a.isPhoneWorking !== false;
  const touch = working ? a.isTouchscreenWorking !== false : false;
  const showScreen = working && touch;
  const hardwareFaults = working ? { ...a.hardwareFaults } : {};
  // The bill is only asked for a phone under warranty
  const hasValidBill = underWarranty(a) && a.hasValidBill === true;

  const basicQuestions = {
    isPhoneWorking: working,
    isTouchscreenWorking: touch,
    isDisplayOriginal: showScreen ? a.isDisplayOriginal !== false : false,
    // false when the question wasn't asked (display not original, touchscreen or phone not working)
    hasValidWarranty: underWarranty(a),
  };

  return {
    basicQuestions,
    ...(working
      ? {
          // Only answers to questions that were shown (screen + glass are skipped when the display
          // isn't original or the touchscreen doesn't work)
          screenDisplayCondition: (showScreen && a.isDisplayOriginal !== false && a.screenDisplayCondition) || 'NO_SPOT',
          touchGlassCondition: (showScreen && a.isDisplayOriginal !== false && a.touchGlassCondition) || 'NO_SCRATCH',
        }
      : {}),
    backPanelCondition: working ? a.backPanelCondition || 'NO_DEFECTS' : undefined,
    sidePanelCondition: working ? a.sidePanelCondition || 'NO_DEFECTS' : undefined,
    hardwareFaults,
    // Accessories aren't asked for a phone that doesn't power on
    hasOriginalCharger: working && a.hasOriginalCharger,
    hasOriginalBox: working && a.hasOriginalBox,
    hasValidBill,
    bill_same_imei: hasValidBill,
    box_same_imei: working && a.hasOriginalBox,
    original_charger: working && a.hasOriginalCharger,
    // Only sent when the age question applies (valid warranty + valid bill), so a stale answer never changes the price
    deviceAge: asksDeviceAge(a) ? a.deviceAge || undefined : undefined,
  };
};
