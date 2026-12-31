import { ConditionArtKind } from '../../components/sell/ConditionArt';

export type EmojiTone = 'good' | 'warn' | 'bad' | 'neutral';

export type DeviceCategoryId = 'phone' | 'laptop' | 'tablet' | 'tv';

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
  emoji?: string;
  badge?: string;
  tone?: EmojiTone;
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
  emoji?: string;
  badge?: string;
  tone?: EmojiTone;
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

/** iPhones/iPads report battery health as a percentage; other devices don't. */
export const isIphoneModel = (modelName?: string) => /\biphone\b/i.test(modelName || '');

const BATTERY_LABEL_NON_IPHONE = 'Battery changed or battery problem';

export interface AccessoryItem {
  key: 'hasOriginalCharger' | 'hasOriginalBox' | 'hasValidBill';
  label: string;
  hint: string;
  art: ConditionArtKind;
  emoji?: string;
  badge?: string;
  tone?: EmojiTone;
}

export interface CategoryEvalCopy {
  noun: string;
  overallTitle: string;
  overallSubtitle: string;
  deadTitle: string;
  deadBody: string;
  touchBadTitle: string;
  touchBadBody: string;
  functionalTitle: string;
  functionalSubtitle: string;
  accessoriesTitle: string;
  accessoriesSubtitle: string;
  ageQuestion: string;
  ageSubtitle: string;
}

const PHONE_COPY: CategoryEvalCopy = {
  noun: 'phone',
  overallTitle: 'Tell us about your phone',
  overallSubtitle: 'Answer a few quick questions about its overall condition.',
  deadTitle: "Phone doesn't switch on",
  deadBody: 'No problem, we still buy it for its parts. Nothing else to answer: tap Get exact value to see your price.',
  touchBadTitle: 'Touchscreen not working',
  touchBadBody: "We'll price it for a display replacement. Next, tell us about the back and side panels.",
  functionalTitle: 'Select all issues identified in your phone',
  functionalSubtitle: 'Skip this if everything works fine.',
  accessoriesTitle: 'Select all accessories you have',
  accessoriesSubtitle: "Our price already includes the original charger and box. A small amount is taken off for each one that's missing.",
  ageQuestion: 'How old is your phone?',
  ageSubtitle: 'Count from the purchase date on your bill.',
};

const TABLET_COPY: CategoryEvalCopy = {
  noun: 'tablet',
  overallTitle: 'Tell us about your tablet',
  overallSubtitle: 'Answer a few quick questions about its overall condition.',
  deadTitle: "Tablet doesn't switch on",
  deadBody: 'No problem, we still buy it for its parts. Nothing else to answer: tap Get exact value to see your price.',
  touchBadTitle: 'Touchscreen not working',
  touchBadBody: "We'll price it for a display replacement. Next, tell us about the back and frame.",
  functionalTitle: 'Select all issues identified in your tablet',
  functionalSubtitle: 'Skip this if everything works fine.',
  accessoriesTitle: 'Select all tablet accessories you have',
  accessoriesSubtitle: "Our price already includes the original charger and box. A small amount is taken off for each one that's missing.",
  ageQuestion: 'How old is your tablet?',
  ageSubtitle: 'Count from the purchase date on your bill.',
};

const LAPTOP_COPY: CategoryEvalCopy = {
  noun: 'laptop',
  overallTitle: 'Tell us about your laptop',
  overallSubtitle: 'Start with power, display originality, and warranty status.',
  deadTitle: "Laptop doesn't power on",
  deadBody: 'No problem, we still buy it for parts/salvage. Tap Get exact value to see your price.',
  touchBadTitle: 'Display not working',
  touchBadBody: "We'll price it for a display panel replacement. Next, tell us about the lid, hinges, and chassis.",
  functionalTitle: 'Select all battery, keyboard, port & hardware issues',
  functionalSubtitle: 'Skip this if battery backup, keyboard, trackpad, and ports all work fine.',
  accessoriesTitle: 'Select all laptop accessories you have',
  accessoriesSubtitle: "Our price includes the original power adapter and box. Missing charger or bill reduces the quote slightly.",
  ageQuestion: 'How old is your laptop?',
  ageSubtitle: 'Count from the purchase date on your invoice.',
};

const TV_COPY: CategoryEvalCopy = {
  noun: 'TV',
  overallTitle: 'Tell us about your Smart TV',
  overallSubtitle: 'Answer a few quick questions about power, panel, and warranty.',
  deadTitle: "TV doesn't power on",
  deadBody: 'No problem, we still buy it for parts. Tap Get exact value to see your price.',
  touchBadTitle: 'TV display / backlight not working',
  touchBadBody: "We'll price it for a panel replacement. Next, tell us about the body, bezel, and stand.",
  functionalTitle: 'Select all Smart TV, remote, audio & port issues',
  functionalSubtitle: 'Skip this if Wi-Fi, speakers, HDMI ports, and remote work fine.',
  accessoriesTitle: 'Select all TV accessories you have',
  accessoriesSubtitle: 'Having the original remote, stand/mount, and box helps keep your highest quote.',
  ageQuestion: 'How old is your Smart TV?',
  ageSubtitle: 'Count from the purchase date on your invoice.',
};

export const evalCopyFor = (category?: string): CategoryEvalCopy => {
  switch (category) {
    case 'tablet':
      return TABLET_COPY;
    case 'laptop':
      return LAPTOP_COPY;
    case 'tv':
      return TV_COPY;
    default:
      return PHONE_COPY;
  }
};

const TABLET_SCREENING: ScreeningQuestion[] = [
  { key: 'isPhoneWorking', question: 'Does your tablet power on and work properly?', helper: 'It boots normally, opens apps, and stays powered on.' },
  { key: 'isTouchscreenWorking', question: 'Is the tablet touchscreen working properly?', helper: 'Touch and stylus/finger input respond everywhere without dead zones.' },
  { key: 'isDisplayOriginal', question: "Is the tablet's display original?", helper: 'Choose "Yes" if never replaced, or replaced at an authorised service centre.' },
  { key: 'hasValidWarranty', question: 'Is there a valid warranty for your tablet?', helper: 'Active brand warranty / AppleCare+ gives you a better price.' },
];

const LAPTOP_SCREENING: ScreeningQuestion[] = [
  { key: 'isPhoneWorking', question: 'Does your laptop power on and boot properly?', helper: 'It turns on, loads Windows/macOS normally, and stays powered on.' },
  { key: 'isTouchscreenWorking', question: 'Is the laptop display working properly without blackout?', helper: 'Screen lights up clearly with no blank display, heavy flicker, or dead panel.' },
  { key: 'isDisplayOriginal', question: "Is the laptop's display original?", helper: 'Choose "Yes" if the screen was never replaced, or replaced at an authorised service centre.' },
  { key: 'hasValidWarranty', question: 'Is there a valid brand warranty for your laptop?', helper: 'Active brand warranty / AppleCare+ gives you a higher quote.' },
];

const TV_SCREENING: ScreeningQuestion[] = [
  { key: 'isPhoneWorking', question: 'Does your Smart TV power on properly?', helper: 'It turns on with standby LED, boots the TV OS, and stays on.' },
  { key: 'isTouchscreenWorking', question: 'Is the TV picture / backlight working properly?', helper: 'Full screen displays picture clearly (not black screen with sound only).' },
  { key: 'isDisplayOriginal', question: "Is the TV's display panel original?", helper: 'Choose "Yes" if the panel was never replaced, or replaced by the brand.' },
  { key: 'hasValidWarranty', question: 'Is there a valid warranty for your Smart TV?', helper: 'Active brand warranty gives you a better price.' },
];

export const screeningQuestionsFor = (category?: string): ScreeningQuestion[] => {
  switch (category) {
    case 'tablet':
      return TABLET_SCREENING;
    case 'laptop':
      return LAPTOP_SCREENING;
    case 'tv':
      return TV_SCREENING;
    default:
      return SCREENING_QUESTIONS;
  }
};

const TABLET_PHYSICAL: PhysicalSection[] = [
  {
    key: 'screenDisplayCondition',
    title: 'Tablet screen condition',
    subtitle: 'Check the display on a white background for spots, patches, or lines.',
    summaryGroup: 'Screen',
    options: [
      { id: 'NO_SPOT', label: 'No spot', hint: 'Clear, uniform tablet display', art: 'display-clean', emoji: '📟', tone: 'good' },
      { id: 'MINOR_SPOTS', label: '1–2 minor spots', hint: 'Small spots, hardly noticeable', art: 'display-minor-spots', emoji: '🟡', badge: '!', tone: 'warn' },
      { id: 'MAJOR_SPOTS_OR_LINES', label: 'Major spots or lines', hint: 'Big patches, dead pixels or lines', art: 'display-major-spots', emoji: '💢', badge: '!', tone: 'bad' },
    ],
  },
  {
    key: 'touchGlassCondition',
    title: 'Tablet glass condition',
    subtitle: 'Check the front glass with the screen switched off.',
    summaryGroup: 'Screen',
    options: [
      { id: 'NO_SCRATCH', label: 'No scratch or crack', hint: 'Looks like new', art: 'glass-clean', emoji: '✨', tone: 'good' },
      { id: 'MINOR_SCRATCHES', label: 'Minor scratches', hint: '1–2 light scratches', art: 'glass-minor-scratches', emoji: '〰️', badge: '!', tone: 'warn' },
      { id: 'HEAVY_SCRATCHES', label: 'Heavy scratches', hint: 'Many or deep scratches', art: 'glass-heavy-scratches', emoji: '⚡', badge: '!', tone: 'warn' },
      { id: 'CRACKED_GLASS', label: 'Cracked or broken glass', hint: 'Cracks, chips or shattered', art: 'glass-cracked', emoji: '💔', badge: '!', tone: 'bad' },
    ],
  },
  {
    key: 'backPanelCondition',
    title: 'Tablet back panel condition',
    subtitle: 'Check the back shell or glass.',
    summaryGroup: 'Body',
    options: [
      { id: 'NO_DEFECTS', label: 'No defects on back', hint: 'Flawless', art: 'back-clean', emoji: '🛡️', tone: 'good' },
      { id: 'MINOR_SCRATCHES', label: 'Minor scratches', hint: 'Fewer than 2 light scratches', art: 'back-minor-scratches', emoji: '〰️', badge: '!', tone: 'warn' },
      { id: 'HEAVY_SCRATCHES', label: 'Heavy scratches', hint: 'Deep or many scratches', art: 'back-heavy-scratches', emoji: '🔨', badge: '!', tone: 'warn' },
      { id: 'BACK_PANEL_BROKEN', label: 'Back panel broken', hint: 'Cracked or dented badly', art: 'back-broken', emoji: '💔', badge: '!', tone: 'bad' },
    ],
  },
  {
    key: 'sidePanelCondition',
    title: 'Frame & corners condition',
    subtitle: 'Check the metal or plastic edges around the tablet.',
    summaryGroup: 'Body',
    options: [
      { id: 'NO_DEFECTS', label: 'No defects on frame', hint: 'Clean edges', art: 'frame-clean', emoji: '⬜', tone: 'good' },
      { id: 'MINOR_DENT_OR_SCRATCHES', label: 'Minor dent or scratches', hint: 'Light scuffs, small nick', art: 'frame-minor', emoji: '⚠️', tone: 'warn' },
      { id: 'HEAVY_DENT', label: 'Heavy dents or scratches', hint: 'Deep dents, paint peeled', art: 'frame-heavy-dent', emoji: '🔨', badge: '!', tone: 'bad' },
      { id: 'BENT_OR_BROKEN', label: 'Bent or broken frame', hint: 'Frame bent or separated', art: 'frame-bent', emoji: '📐', badge: '!', tone: 'bad' },
    ],
  },
];

const LAPTOP_PHYSICAL: PhysicalSection[] = [
  {
    key: 'screenDisplayCondition',
    title: 'Laptop display panel condition',
    subtitle: 'Check on a white/light screen for dead pixels, white spots, bleed, or lines.',
    summaryGroup: 'Screen',
    options: [
      { id: 'NO_SPOT', label: 'No spot / clean panel', hint: 'Bright, uniform display', art: 'display-clean', emoji: '💻', tone: 'good' },
      { id: 'MINOR_SPOTS', label: 'Minor spots / light bleed', hint: 'Small white spot or slight edge bleed', art: 'display-minor-spots', emoji: '🟡', badge: '!', tone: 'warn' },
      { id: 'MAJOR_SPOTS_OR_LINES', label: 'Major patches or lines', hint: 'Vertical/horizontal lines or dark patches', art: 'display-major-spots', emoji: '⚡', badge: '!', tone: 'bad' },
    ],
  },
  {
    key: 'touchGlassCondition',
    title: 'Screen surface & bezel condition',
    subtitle: 'Check for keyboard imprint marks, anti-glare peeling, scratches, or cracks.',
    summaryGroup: 'Screen',
    options: [
      { id: 'NO_SCRATCH', label: 'Clean screen & bezel', hint: 'No marks or cracks', art: 'glass-clean', emoji: '✨', tone: 'good' },
      { id: 'MINOR_SCRATCHES', label: 'Light keyboard marks', hint: '1–2 faint scratches or scuffs', art: 'glass-minor-scratches', emoji: '〰️', badge: '!', tone: 'warn' },
      { id: 'HEAVY_SCRATCHES', label: 'Heavy scratches / peeling', hint: 'Anti-glare coating worn or deep marks', art: 'glass-heavy-scratches', emoji: '💢', badge: '!', tone: 'warn' },
      { id: 'CRACKED_GLASS', label: 'Cracked screen / bezel', hint: 'Cracked display glass or broken bezel', art: 'glass-cracked', emoji: '💔', badge: '!', tone: 'bad' },
    ],
  },
  {
    key: 'backPanelCondition',
    title: 'Top lid & bottom base condition',
    subtitle: 'Check the laptop outer lid and underside.',
    summaryGroup: 'Body',
    options: [
      { id: 'NO_DEFECTS', label: 'Clean lid & base', hint: 'No dents or major marks', art: 'back-clean', emoji: '💼', tone: 'good' },
      { id: 'MINOR_SCRATCHES', label: 'Minor scuffs / scratches', hint: 'Light daily-use marks', art: 'back-minor-scratches', emoji: '〰️', badge: '!', tone: 'warn' },
      { id: 'HEAVY_SCRATCHES', label: 'Heavy scratches or dents', hint: 'Deep scratches or lid dents', art: 'back-heavy-scratches', emoji: '🔨', badge: '!', tone: 'warn' },
      { id: 'BACK_PANEL_BROKEN', label: 'Cracked / broken casing', hint: 'Bottom cover or lid cracked', art: 'back-broken', emoji: '💔', badge: '!', tone: 'bad' },
    ],
  },
  {
    key: 'sidePanelCondition',
    title: 'Hinges, corners & palmrest',
    subtitle: 'Check screen hinges, corners, and keyboard deck.',
    summaryGroup: 'Body',
    options: [
      { id: 'NO_DEFECTS', label: 'Tight hinges & clean edges', hint: 'Opens/closes smoothly', art: 'frame-clean', emoji: '🛡️', tone: 'good' },
      { id: 'MINOR_DENT_OR_SCRATCHES', label: 'Minor corner nick / wear', hint: 'Light edge wear or sticker marks', art: 'frame-minor', emoji: '⚠️', tone: 'warn' },
      { id: 'HEAVY_DENT', label: 'Loose hinge / heavy dent', hint: 'Wobbly hinge or deep corner dent', art: 'frame-heavy-dent', emoji: '🔨', badge: '!', tone: 'bad' },
      { id: 'BENT_OR_BROKEN', label: 'Broken hinge / bent chassis', hint: 'Hinge separated or chassis bent', art: 'frame-bent', emoji: '📐', badge: '!', tone: 'bad' },
    ],
  },
];

const TV_PHYSICAL: PhysicalSection[] = [
  {
    key: 'screenDisplayCondition',
    title: 'TV display panel condition',
    subtitle: 'Check the picture for spots, color patches, or lines.',
    summaryGroup: 'Screen',
    options: [
      { id: 'NO_SPOT', label: 'Clear picture / no spot', hint: 'Uniform brightness & colors', art: 'display-clean', emoji: '📺', tone: 'good' },
      { id: 'MINOR_SPOTS', label: '1–2 minor spots', hint: 'Small bright/dark spot', art: 'display-minor-spots', emoji: '🟡', badge: '!', tone: 'warn' },
      { id: 'MAJOR_SPOTS_OR_LINES', label: 'Lines or major patches', hint: 'Vertical/horizontal lines or patches', art: 'display-major-spots', emoji: '⚡', badge: '!', tone: 'bad' },
    ],
  },
  {
    key: 'touchGlassCondition',
    title: 'TV screen surface condition',
    subtitle: 'Check the front panel with the TV turned off.',
    summaryGroup: 'Screen',
    options: [
      { id: 'NO_SCRATCH', label: 'No scratch or crack', hint: 'Clean screen surface', art: 'glass-clean', emoji: '✨', tone: 'good' },
      { id: 'MINOR_SCRATCHES', label: 'Minor scratches', hint: '1–2 light surface marks', art: 'glass-minor-scratches', emoji: '〰️', badge: '!', tone: 'warn' },
      { id: 'HEAVY_SCRATCHES', label: 'Heavy scratches', hint: 'Deep or noticeable marks', art: 'glass-heavy-scratches', emoji: '💢', badge: '!', tone: 'warn' },
      { id: 'CRACKED_GLASS', label: 'Cracked / shattered panel', hint: 'Physical crack on screen', art: 'glass-cracked', emoji: '💔', badge: '!', tone: 'bad' },
    ],
  },
  {
    key: 'backPanelCondition',
    title: 'Back cover & wall-mount area',
    subtitle: 'Check the rear plastic housing and VESA screw holes.',
    summaryGroup: 'Body',
    options: [
      { id: 'NO_DEFECTS', label: 'Clean back cover', hint: 'No cracks or damage', art: 'back-clean', emoji: '🖥️', tone: 'good' },
      { id: 'MINOR_SCRATCHES', label: 'Minor scuffs', hint: 'Light mount marks', art: 'back-minor-scratches', emoji: '〰️', badge: '!', tone: 'warn' },
      { id: 'HEAVY_SCRATCHES', label: 'Heavy scratches / dents', hint: 'Deep scratches on rear', art: 'back-heavy-scratches', emoji: '🔨', badge: '!', tone: 'warn' },
      { id: 'BACK_PANEL_BROKEN', label: 'Back cover broken', hint: 'Cracked rear housing', art: 'back-broken', emoji: '💔', badge: '!', tone: 'bad' },
    ],
  },
  {
    key: 'sidePanelCondition',
    title: 'Bezel, frame & stand',
    subtitle: 'Check the outer frame and TV stand/legs.',
    summaryGroup: 'Body',
    options: [
      { id: 'NO_DEFECTS', label: 'Clean bezel & stand', hint: 'No dents or bends', art: 'frame-clean', emoji: '🛡️', tone: 'good' },
      { id: 'MINOR_DENT_OR_SCRATCHES', label: 'Minor bezel scuffs', hint: 'Small edge nick', art: 'frame-minor', emoji: '⚠️', tone: 'warn' },
      { id: 'HEAVY_DENT', label: 'Heavy dent / loose bezel', hint: 'Bezel dented or gap', art: 'frame-heavy-dent', emoji: '🔨', badge: '!', tone: 'bad' },
      { id: 'BENT_OR_BROKEN', label: 'Bent or broken frame', hint: 'Frame cracked or bent', art: 'frame-bent', emoji: '📐', badge: '!', tone: 'bad' },
    ],
  },
];

const TABLET_ISSUES: FunctionalIssue[] = [
  { key: 'batteryHealthBelow83', label: 'Battery drains fast / battery problem', art: 'battery', emoji: '🔋', tone: 'warn' },
  { key: 'frontCameraNotWorking', label: 'Front camera not working', art: 'front-camera', emoji: '🤳', tone: 'warn' },
  { key: 'backCameraNotWorking', label: 'Rear camera not working', art: 'back-camera', emoji: '📷', tone: 'warn' },
  { key: 'cameraGlassBroken', label: 'Camera glass broken', art: 'camera-glass', emoji: '🔍', tone: 'bad' },
  { key: 'networkProblem', label: 'SIM / Cellular network issue', art: 'network', emoji: '📶', tone: 'warn' },
  { key: 'chargingPortNotWorking', label: 'Charging port (USB-C / Lightning) issue', art: 'charging-port', emoji: '🔌', tone: 'warn' },
  { key: 'wifiOrBluetoothNotWorking', label: 'Wi-Fi or Bluetooth not working', art: 'wifi', emoji: '📡', tone: 'warn' },
  { key: 'earSpeakerNotWorking', label: 'Tablet speakers not working', art: 'speaker', emoji: '🔊', tone: 'warn' },
  { key: 'microphoneNotWorking', label: 'Microphone not working', art: 'microphone', emoji: '🎙️', tone: 'warn' },
  { key: 'biometricsNotWorking', label: 'Face ID / Touch ID not working', art: 'biometrics', emoji: '🔐', tone: 'warn' },
  { key: 'powerButtonNotWorking', label: 'Power button not working', art: 'power-button', emoji: '⏻', tone: 'warn' },
  { key: 'volumeButtonNotWorking', label: 'Volume button not working', art: 'volume-button', emoji: '🔉', tone: 'warn' },
  { key: 'vibratorNotWorking', label: 'Haptic / Vibration not working', art: 'vibration', emoji: '📳', tone: 'warn' },
  { key: 'proximitySensorNotWorking', label: 'Auto-brightness / Sensor issue', art: 'proximity', emoji: '🎛️', tone: 'warn' },
];

const LAPTOP_ISSUES: FunctionalIssue[] = [
  { key: 'batteryHealthBelow83', label: 'Battery health low / poor backup (< 2 hrs)', art: 'battery', emoji: '🔋', tone: 'warn' },
  { key: 'chargingPortNotWorking', label: 'Charging port / MagSafe / USB-C PD issue', art: 'charging-port', emoji: '🔌', tone: 'warn' },
  { key: 'powerButtonNotWorking', label: 'Keyboard keys sticky or not working', art: 'power-button', emoji: '⌨️', tone: 'warn' },
  { key: 'volumeButtonNotWorking', label: 'Trackpad / Touchpad not working', art: 'volume-button', emoji: '🖱️', tone: 'warn' },
  { key: 'earSpeakerNotWorking', label: 'Speakers crackling or not working', art: 'speaker', emoji: '🔊', tone: 'warn' },
  { key: 'microphoneNotWorking', label: 'Built-in microphone not working', art: 'microphone', emoji: '🎙️', tone: 'warn' },
  { key: 'frontCameraNotWorking', label: 'Webcam not working', art: 'front-camera', emoji: '📷', tone: 'warn' },
  { key: 'wifiOrBluetoothNotWorking', label: 'Wi-Fi or Bluetooth card not working', art: 'wifi', emoji: '📶', tone: 'warn' },
  { key: 'networkProblem', label: 'USB / HDMI / Audio jack port issue', art: 'network', emoji: '🔌', tone: 'warn' },
  { key: 'biometricsNotWorking', label: 'Fingerprint / Windows Hello not working', art: 'biometrics', emoji: '🔐', tone: 'warn' },
  { key: 'vibratorNotWorking', label: 'Cooling fan noisy / overheating', art: 'vibration', emoji: '🌀', tone: 'warn' },
  { key: 'proximitySensorNotWorking', label: 'Keyboard backlight / Lid sensor issue', art: 'proximity', emoji: '💡', tone: 'warn' },
];

const TV_ISSUES: FunctionalIssue[] = [
  { key: 'batteryHealthBelow83', label: 'Backlight dim or flickering', art: 'battery', emoji: '📺', tone: 'warn' },
  { key: 'wifiOrBluetoothNotWorking', label: 'Wi-Fi / Bluetooth / Smart OS issue', art: 'wifi', emoji: '📡', tone: 'warn' },
  { key: 'earSpeakerNotWorking', label: 'TV speakers distorted or no sound', art: 'speaker', emoji: '🔊', tone: 'warn' },
  { key: 'networkProblem', label: 'HDMI / USB / AV ports not working', art: 'network', emoji: '🎮', tone: 'warn' },
  { key: 'chargingPortNotWorking', label: 'Power supply / Power board issue', art: 'charging-port', emoji: '🔌', tone: 'warn' },
  { key: 'volumeButtonNotWorking', label: 'Original remote not working / missing', art: 'volume-button', emoji: '🕹️', tone: 'warn' },
  { key: 'powerButtonNotWorking', label: 'TV power / physical buttons not working', art: 'power-button', emoji: '🎛️', tone: 'warn' },
  { key: 'microphoneNotWorking', label: 'Voice remote / TV mic not working', art: 'microphone', emoji: '🎙️', tone: 'warn' },
];

/**
 * Functional issues worded for the selected device & category. Same keys (and therefore the same
 * price deduction) for every device; only labels & visuals adapt per category.
 */
export const functionalIssuesFor = (modelName?: string, category?: string): FunctionalIssue[] => {
  if (category === 'tablet') return TABLET_ISSUES;
  if (category === 'laptop') return LAPTOP_ISSUES;
  if (category === 'tv') return TV_ISSUES;
  return isIphoneModel(modelName)
    ? FUNCTIONAL_ISSUES
    : FUNCTIONAL_ISSUES.map((issue) =>
        issue.key === 'batteryHealthBelow83' ? { ...issue, label: BATTERY_LABEL_NON_IPHONE } : issue
      );
};

type AccessoryKey = 'hasOriginalCharger' | 'hasOriginalBox' | 'hasValidBill';

export const ACCESSORIES: AccessoryItem[] = [
  { key: 'hasOriginalCharger', label: 'Original charger', hint: 'Brand charger / cable', art: 'charger' },
  { key: 'hasOriginalBox', label: 'Box with same IMEI', hint: 'Original retail box', art: 'box' },
];
const BILL_ACCESSORY: AccessoryItem = { key: 'hasValidBill', label: 'Bill with same IMEI', hint: 'Purchase invoice', art: 'bill', emoji: '🧾', tone: 'good' };

const ACCESSORIES_BY_CATEGORY: Record<string, AccessoryItem[]> = {
  tablet: [
    { key: 'hasOriginalCharger', label: 'Original tablet charger', hint: 'Brand adapter & cable', art: 'charger', emoji: '🔌', tone: 'good' },
    { key: 'hasOriginalBox', label: 'Original tablet box', hint: 'Retail box with serial/IMEI', art: 'box', emoji: '📦', tone: 'good' },
  ],
  laptop: [
    { key: 'hasOriginalCharger', label: 'Original laptop charger', hint: 'Original power adapter / MagSafe', art: 'charger', emoji: '🔌', tone: 'good' },
    { key: 'hasOriginalBox', label: 'Original laptop box', hint: 'Retail box', art: 'box', emoji: '📦', tone: 'good' },
  ],
  tv: [
    { key: 'hasOriginalCharger', label: 'Original remote & power cord', hint: 'Working TV remote & cable', art: 'charger', emoji: '🎮', tone: 'good' },
    { key: 'hasOriginalBox', label: 'TV box & stand / wall mount', hint: 'Original stand or mount', art: 'box', emoji: '📦', tone: 'good' },
  ],
};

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

/** Accessories offered: charger and box for everyone, plus the bill for a device under warranty. */
export const accessoriesFor = (a: EvaluationAnswers, category?: string): AccessoryItem[] => {
  const base = (category && ACCESSORIES_BY_CATEGORY[category]) || ACCESSORIES;
  if (!underWarranty(a)) return base;
  if (category && category !== 'phone') {
    return [...base, { ...BILL_ACCESSORY, label: 'Original purchase bill', hint: 'Brand invoice' }];
  }
  return [...base, BILL_ACCESSORY];
};

const physicalSectionsForCategory = (category?: string): PhysicalSection[] => {
  switch (category) {
    case 'tablet':
      return TABLET_PHYSICAL;
    case 'laptop':
      return LAPTOP_PHYSICAL;
    case 'tv':
      return TV_PHYSICAL;
    default:
      return PHYSICAL_SECTIONS;
  }
};

/**
 * Physical questions shown to the customer. When the touchscreen doesn't work or the display isn't
 * original, the screen and touch-glass questions are skipped (that answer already prices the
 * display); only the back and side panels are asked.
 */
export const visiblePhysicalSections = (a: EvaluationAnswers, category?: string): PhysicalSection[] => {
  const sections = physicalSectionsForCategory(category);
  return a.isTouchscreenWorking === false || a.isDisplayOriginal === false
    ? sections.filter((s) => s.summaryGroup === 'Body')
    : sections;
};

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
export const buildSummary = (a: EvaluationAnswers, modelName?: string, category?: string): SummaryGroup[] => {
  const groups: SummaryGroup[] = [];

  const screening = screeningQuestionsFor(category).map((q) => yesNo(a[q.key], q.question)).filter(Boolean) as string[];
  if (screening.length) groups.push({ title: 'Screening questions', items: screening });

  const sections = physicalSectionsForCategory(category);
  for (const group of ['Screen', 'Body'] as const) {
    const items = sections.filter((s) => s.summaryGroup === group)
      .map((s) => s.options.find((o) => o.id === a[s.key])?.label)
      .filter(Boolean) as string[];
    if (items.length) groups.push({ title: group, items });
  }

  const faults = functionalIssuesFor(modelName, category).filter((f) => a.hardwareFaults[f.key]).map((f) => f.label);
  if (faults.length) groups.push({ title: 'Functional issues', items: faults });

  // Same order as the steps: accessories (bill included for a device under warranty), then device age.
  // A device that doesn't power on isn't asked about accessories.
  const accessories = a.isPhoneWorking === false ? [] : accessoriesFor(a, category).filter((x) => a[x.key]).map((x) => x.label);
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
