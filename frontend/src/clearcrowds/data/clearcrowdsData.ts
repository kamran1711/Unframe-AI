export type SceneId =
  | 'room-declutter'
  | 'edit-date'
  | 'remove-crowds'
  | 'product-relight'
  | 'remove-glasses'
  | 'remove-shadow'
  | 'edit-text'
  | 'real-estate-enhance'
  | 'photo-to-scan'
  | 'dust-removal'
  | 'reflection-removal'
  | 'virtual-staging'
  | 'warm-lighting'
  | 'remove-emoji'
  | 'remove-wires';

export interface FeatureMenuGroup {
  heading: string;
  items: { label: string; slug: string; scene: SceneId }[];
}

export const FEATURE_MENU_GROUPS: FeatureMenuGroup[] = [
  {
    heading: 'Clean & Restore',
    items: [
      { label: 'Remove background', slug: 'background-remover', scene: 'product-relight' },
      { label: 'Green screen remover', slug: 'green-screen-remover', scene: 'product-relight' },
      { label: 'Remove crowds', slug: 'remove-crowds', scene: 'remove-crowds' },
      { label: 'Remove shadows', slug: 'remove-shadow-from-photo', scene: 'remove-shadow' },
      { label: 'Remove glasses', slug: 'remove-glasses', scene: 'remove-glasses' },
      { label: 'Remove text', slug: 'remove-text-from-image', scene: 'edit-text' },
      { label: 'Unblur image', slug: 'unblur-image', scene: 'dust-removal' },
      { label: 'Unpixelate image', slug: 'unpixelate-image', scene: 'dust-removal' },
    ],
  },
  {
    heading: 'Adjust & Resize',
    items: [
      { label: 'AI image extender', slug: 'ai-image-extender', scene: 'real-estate-enhance' },
      { label: 'Brighten image', slug: 'image-brightener', scene: 'product-relight' },
      { label: 'Adjust contrast', slug: 'image-contrast-adjuster', scene: 'warm-lighting' },
      { label: 'Flip & mirror image', slug: 'mirror-selfie-and-flip-image', scene: 'remove-glasses' },
      { label: 'Stretch image', slug: 'image-stretcher', scene: 'real-estate-enhance' },
      { label: 'Crop profile picture', slug: 'profile-picture-cropper', scene: 'remove-glasses' },
      { label: 'Black & white', slug: 'black-and-white-image-converter', scene: 'photo-to-scan' },
    ],
  },
  {
    heading: 'Portraits & Effects',
    items: [
      { label: 'T-shirt mockup generator', slug: 't-shirt-mockup-generator', scene: 'product-relight' },
      { label: 'YouTube thumbnail maker', slug: 'youtube-thumbnail-maker', scene: 'edit-text' },
      { label: 'Remove red eye', slug: 'red-eye-remover', scene: 'remove-glasses' },
      { label: 'Add subject outline', slug: 'add-outline-to-image', scene: 'product-relight' },
      { label: 'Fisheye filter', slug: 'fisheye-filter', scene: 'remove-crowds' },
      { label: 'Sepia filter', slug: 'sepia-filter', scene: 'warm-lighting' },
      { label: 'Photo to pixel art', slug: 'pixel-art-converter', scene: 'remove-emoji' },
      { label: 'Whiten teeth', slug: 'teeth-whitening-photo-editor', scene: 'remove-glasses' },
    ],
  },
  {
    heading: 'Text & Documents',
    items: [
      { label: 'Image translator', slug: 'online-image-translator', scene: 'edit-text' },
      { label: 'Edit image text', slug: 'edit-text-in-image', scene: 'edit-text' },
      { label: 'Edit image numbers', slug: 'edit-numbers-in-image', scene: 'edit-date' },
      { label: 'Edit photo date', slug: 'edit-date-in-photo', scene: 'edit-date' },
      { label: 'Edit screenshot', slug: 'screenshot-editor', scene: 'edit-text' },
      { label: 'Photo to scanned document', slug: 'photo-to-scanned-document', scene: 'photo-to-scan' },
      { label: 'Unblur text', slug: 'unblur-text', scene: 'photo-to-scan' },
    ],
  },
  {
    heading: 'Property & Batch',
    items: [
      { label: 'Real estate photo editing', slug: 'real-estate-photo-editing', scene: 'real-estate-enhance' },
      { label: 'Enhance property photos', slug: 'real-estate-photo-enhancement', scene: 'warm-lighting' },
      { label: 'Declutter property photos', slug: 'real-estate-declutter', scene: 'room-declutter' },
      { label: 'Batch photo editor', slug: 'batch-photo-editor', scene: 'room-declutter' },
    ],
  },
];

export interface WaterfallCard {
  id: string;
  scene: SceneId;
  label: string;
  initialPos: number;
}

export const WATERFALL_ROW_1: WaterfallCard[] = [
  { id: 'wf-room', scene: 'room-declutter', label: 'Room before and after clutter removal', initialPos: 54 },
  { id: 'wf-date', scene: 'edit-date', label: 'Poster before and after its date was edited', initialPos: 48 },
  { id: 'wf-crowds', scene: 'remove-crowds', label: 'Travel photo before and after crowd removal', initialPos: 52 },
  { id: 'wf-relight', scene: 'product-relight', label: 'Product photo before and after relighting', initialPos: 46 },
];

export const WATERFALL_ROW_2: WaterfallCard[] = [
  { id: 'wf-glasses', scene: 'remove-glasses', label: 'Portrait before and after glasses removal', initialPos: 50 },
  { id: 'wf-shadow', scene: 'remove-shadow', label: 'Photo before and after shadow removal', initialPos: 55 },
  { id: 'wf-text', scene: 'edit-text', label: 'Event poster before and after text editing', initialPos: 48 },
  { id: 'wf-listing', scene: 'real-estate-enhance', label: 'Listing photo before and after enhancement', initialPos: 52 },
];

export type SuiteTabId = 'batch' | 'edit-text' | 'poster-agent' | 'remove';

export interface SuiteTab {
  id: SuiteTabId;
  navLabel: string;
  title: string;
  description: string;
  detailsLabel: string;
  scene: SceneId;
  bullets: { text: string; presetScene: SceneId }[];
}

export const SUITE_TABS: SuiteTab[] = [
  {
    id: 'batch',
    navLabel: 'Batch Photo Editor',
    title: 'Edit a whole set in one workspace',
    description: 'Upload a batch, apply one cleanup, and review every result together.',
    detailsLabel: 'View details',
    scene: 'room-declutter',
    bullets: [
      { text: 'Use the larger PC canvas to inspect every image in the batch.', presetScene: 'room-declutter' },
      { text: 'Switch tools and presets without leaving the multi-photo workspace.', presetScene: 'remove-crowds' },
      { text: 'Review and continue the same batch flow from the phone layout.', presetScene: 'real-estate-enhance' },
    ],
  },
  {
    id: 'edit-text',
    navLabel: 'Edit Text',
    title: 'Change embedded text in seconds',
    description: 'OCR isolates words, prices, and dates so you can rewrite them while keeping the exact photo intact.',
    detailsLabel: 'View details',
    scene: 'edit-text',
    bullets: [
      { text: 'Select any detected word, number, or date straight on the image.', presetScene: 'edit-text' },
      { text: 'Match surrounding typography, grain, and ambient lighting automatically.', presetScene: 'edit-date' },
      { text: 'Update menus, event posters, and screenshots without source files.', presetScene: 'edit-text' },
    ],
  },
  {
    id: 'poster-agent',
    navLabel: 'Poster Agent',
    title: 'Turn clean shots into campaign layouts',
    description: 'Take a cleaned product or interior frame and generate balanced posters ready for listings and ads.',
    detailsLabel: 'View details',
    scene: 'product-relight',
    bullets: [
      { text: 'Pair product relighting with clean editorial typography in one step.', presetScene: 'product-relight' },
      { text: 'Switch headline placement and format ratios without re-exporting assets.', presetScene: 'edit-text' },
      { text: 'Keep brand colors and spacing consistent across an entire drop.', presetScene: 'warm-lighting' },
    ],
  },
  {
    id: 'remove',
    navLabel: 'Remove',
    title: 'Clear distractions with background-aware fill',
    description: 'Erase tourists, room clutter, glasses, power lines, and harsh shadows in one focused pass.',
    detailsLabel: 'View details',
    scene: 'remove-crowds',
    bullets: [
      { text: 'Remove crowds and photobombers while reconstructing stone and architecture.', presetScene: 'remove-crowds' },
      { text: 'Clear cords, boxes, and visual noise from interiors before listing.', presetScene: 'room-declutter' },
      { text: 'Lift shadows and reflections without washing out surface detail.', presetScene: 'remove-shadow' },
    ],
  },
];

export interface RemoveCategory {
  id: string;
  label: string;
  scene: SceneId;
}

export const REMOVE_CATEGORIES: RemoveCategory[] = [
  { id: 'people', label: 'People', scene: 'remove-crowds' },
  { id: 'clutter', label: 'Clutter', scene: 'room-declutter' },
  { id: 'emoji', label: 'Emoji', scene: 'remove-emoji' },
  { id: 'glasses', label: 'Glasses', scene: 'remove-glasses' },
  { id: 'objects', label: 'Objects', scene: 'remove-wires' },
  { id: 'shadows', label: 'Remove Shadows from Photo', scene: 'remove-shadow' },
];

export interface IndustryPresetCard {
  category: string;
  title: string;
  scene: SceneId;
}

export interface IndustryRow {
  title: string;
  description: string;
  presets: IndustryPresetCard[];
}

export const INDUSTRIES: IndustryRow[] = [
  {
    title: 'Travel photography',
    description:
      'Keep the view and the people you care about. Remove the strangers who happened to walk through the frame.',
    presets: [
      { category: 'Objects & Clutter', title: 'Crowds', scene: 'remove-crowds' },
      { category: 'Accessories', title: 'Remove Glasses', scene: 'remove-glasses' },
      { category: 'Objects & Clutter', title: 'Dust', scene: 'dust-removal' },
    ],
  },
  {
    title: 'Product & e-commerce',
    description:
      'Clean the messy edge of a product shot before it becomes a listing image, marketplace photo, or ad creative.',
    presets: [
      { category: 'Objects & Clutter', title: 'Reflection', scene: 'reflection-removal' },
      { category: 'Lighting Cleanup', title: 'Shadow', scene: 'remove-shadow' },
      { category: 'Common', title: 'Enhance', scene: 'product-relight' },
    ],
  },
  {
    title: 'Real estate & interiors',
    description:
      'Take a room that is almost ready and remove the details that make buyers focus on the mess instead of the space.',
    presets: [
      { category: 'Clean', title: 'Room Declutter', scene: 'room-declutter' },
      { category: 'Decorate', title: 'Virtual Staging: Modern Neutral', scene: 'virtual-staging' },
      { category: 'Decorate', title: 'Warm Lighting Enhancement', scene: 'warm-lighting' },
    ],
  },
];

export const DIFFERENCE_POINTS: string[] = [
  'Purpose-built cleanup paths reduce guesswork before editing',
  'Before/after examples set realistic expectations for each tool',
  'The same visual system carries from website to app entry credits',
  'Preview-first messaging keeps the product promise believable',
];

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'How do I turn a photo into a scan?',
    answer:
      'Straighten a photographed page, crop the surroundings and reduce uneven light. Choose color, grayscale or black and white, then review the result before downloading an image or a single-page PDF.',
  },
  {
    question: 'Can I remove shadows from a photo?',
    answer:
      'Reduce unwanted phone, hand and window shadows in document and product photos. Compare the result with the original before saving, especially where shadows cover text or fine detail.',
  },
  {
    question: 'How does ClearCrowds remove objects from photos?',
    answer:
      'ClearCrowds uses AI to remove selected unwanted areas from a photo, then fill the missing background with generated detail. Results vary by scene complexity, image quality, and the size of the removed object.',
  },
  {
    question: 'Can I use ClearCrowds for product, listing, or social photos?',
    answer:
      'Yes. ClearCrowds is built for product, travel, portrait, and real estate cleanup workflows. Review the current app terms before using edited images in commercial campaigns or resale contexts.',
  },
  {
    question: 'What file formats and resolutions are supported?',
    answer:
      'ClearCrowds supports common web image formats such as JPG, PNG, and WebP. The app shows current upload limits and export options during the editing flow.',
  },
  {
    question: 'How is my data protected?',
    answer:
      'Your photo is uploaded for processing and may remain in edit history after the session. This workflow has no fixed automatic deletion deadline.',
  },
];

export interface PricingTier {
  id: string;
  name: string;
  tagline: string;
  credits: { weekly: string; monthly: string; annual: string };
  price: { weekly: string; monthly: string; annual: string };
  highlight?: boolean;
  features: string[];
}

export const PRICING_TIERS: PricingTier[] = [
  {
    id: 'pack',
    name: 'Credit Pack',
    tagline: 'One-time top-up, no subscription required.',
    credits: { weekly: '100 credits', monthly: '100 credits', annual: '100 credits' },
    price: { weekly: '$9.99', monthly: '$9.99', annual: '$9.99' },
    features: [
      '~50 standard photo cleanups',
      'All core removal & scan presets',
      'Unlimited HD watermark-free exports',
      'Credits never expire',
    ],
  },
  {
    id: 'premium',
    name: 'Premium',
    tagline: 'For travelers, creators, and everyday photo fixes.',
    credits: { weekly: '75 credits / wk', monthly: '300 credits / mo', annual: '300 credits / mo' },
    price: { weekly: '$4.99', monthly: '$14.99', annual: '$9.99' },
    highlight: true,
    features: [
      'All Remove, Edit Text & Photo to Scan tools',
      'Ad-free workspace across Web, iOS & Android',
      'Unlimited HD watermark-free downloads',
      'Priority cleanup processing queue',
    ],
  },
  {
    id: 'max',
    name: 'Max & Business',
    tagline: 'For real estate teams, studios, and e-commerce.',
    credits: { weekly: '350 credits / wk', monthly: '1,500 credits / mo', annual: '1,500 credits / mo' },
    price: { weekly: '$12.99', monthly: '$39.99', annual: '$27.99' },
    features: [
      'Full Batch Photo Editor unlocked',
      'Real Estate Declutter & Virtual Staging presets',
      'API, CLI & Agent skill workflow access',
      'Team credit pool & commercial export rights',
    ],
  },
];

export const LANGUAGES = ['English', 'Español', 'Français', 'Deutsch', '日本語', '한국어'];
