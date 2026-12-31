/**
 * GO.Land — Central Editable Content & Pricing Configuration
 * Edit prices, opening hours, opening banner, menu items, and Hebrew review strings here
 * without touching any UI or 3D scene components.
 *
 * NOTE: Hebrew copy is drafted idiomatically for immediate RTL launch.
 * Search for "[עריכה]" comments if client review wishes to swap in final phrasing.
 * Brand rule: ALWAYS keep "GO.Land" in Latin letters in both languages.
 */

export type Lang = "he" | "en";

export interface LocalizedText {
  en: string;
  he: string;
}

export const SITE_META = {
  brandName: "GO.Land",
  tagline: {
    en: "Where Golanis Get Together",
    he: "איפה הגולנים נפגשים",
  } satisfies LocalizedText,
  phoneDisplay: "+972-58-497-6543",
  phoneHref: "tel:+972584976543",
  whatsappHref: "https://wa.me/972584976543",
  email: "alan@go-land.co.il",
  address: {
    en: "Delek Mall, Katzrin, Golan Heights",
    he: "קניון דלק, קצרין, רמת הגולן",
  } satisfies LocalizedText,
  wazeHref:
    "https://waze.com/ul?q=Delek%20Mall%20Katzrin%20Golan%20Heights&navigate=yes",
  googleMapsHref:
    "https://maps.google.com/?q=Delek+Mall+Katzrin+Golan+Heights",
  wixBookingsUrl: "#contact", // Swap with live Wix Bookings URL once published
  socials: [
    { label: "Facebook", handle: "GO.Land", href: "https://facebook.com" },
    { label: "Instagram", handle: "GO.Land", href: "https://instagram.com" },
    { label: "TikTok", handle: "GO.Land", href: "https://tiktok.com" },
  ],
  accessibilityPlaceholder: "[ACCESSIBILITY COORDINATOR CONTACT]",
  defaultLang: "he" as Lang,
};

export const OPENING_BANNER = {
  headline: {
    en: "Opening Summer, 2028",
    he: "פותחים בקיץ 2028",
  },
  sub: {
    en: "Join our list for opening news and offers.",
    he: "הצטרפו לרשימה לקבלת עדכונים והטבות לקראת הפתיחה.",
  },
  badge: {
    en: "Katzrin · Golan Heights",
    he: "קצרין · רמת הגולן",
  },
};

export const NAV_MAIN = [
  { id: "hero", label: { en: "Home", he: "בית" } },
  { id: "bowling", label: { en: "Bowling", he: "באולינג" } },
  { id: "vr-arena", label: { en: "VR Arena", he: "זירת VR" } },
  { id: "laser-tag", label: { en: "Laser Tag", he: "לייזר טאג" } },
  { id: "parties", label: { en: "Parties", he: "ימי הולדת ואירועים" } },
  { id: "groups", label: { en: "Groups & Events", he: "קבוצות ועסקים" } },
  { id: "food-bar", label: { en: "Food & Bar", he: "אוכל ובר" } },
  { id: "prices-hours", label: { en: "Prices & Hours", he: "מחירים ושעות" } },
  { id: "contact", label: { en: "Contact", he: "צור קשר" } },
] as const;

export const NAV_SECONDARY = [
  { id: "about", label: { en: "About Us", he: "עלינו" } },
  { id: "soldiers", label: { en: "Soldiers & IDF", he: "חיילים וצה״ל" } },
  { id: "camps", label: { en: "Camps", he: "קייטנות" } },
  { id: "accessibility", label: { en: "Accessibility", he: "נגישות" } },
] as const;

export interface ActivityPillar {
  id: string;
  sectionId: string;
  title: LocalizedText;
  summary: LocalizedText;
  priceLine: LocalizedText;
  accent: "amber" | "blue" | "crimson" | "olive";
}

export const ACTIVITY_PILLARS: ActivityPillar[] = [
  {
    id: "bowling",
    sectionId: "bowling",
    title: { en: "10 Bowling Lanes", he: "10 מסלולי באולינג" },
    summary: {
      en: "Electronic scoring, comfortable lane seating, shoes included, food to your lane.",
      he: "ניקוד אלקטרוני, ישיבה נוחה, נעליים כלולות, ואוכל שמגיע ישר למסלול.",
    },
    priceLine: {
      en: "₪40 peak / ₪35 off-peak",
      he: "₪40 שיא / ₪35 שפל",
    },
    accent: "amber",
  },
  {
    id: "vr",
    sectionId: "vr-arena",
    title: { en: "VR Arena", he: "זירת VR" },
    summary: {
      en: "A shared virtual-reality game you play with your friends.",
      he: "משחק מציאות מדומה משותף שמשחקים עם החברים.",
    },
    priceLine: {
      en: "₪45 · 15 min · up to 6 players",
      he: "₪45 · 15 דק׳ · עד 6 שחקנים",
    },
    accent: "blue",
  },
  {
    id: "laser",
    sectionId: "laser-tag",
    title: { en: "Laser Tag Arena", he: "זירת לייזר טאג" },
    summary: {
      en: "Two levels, real cover, 17+ game modes with electronic vests and phasers.",
      he: "שתי קומות, מחסות אמיתיים ויותר מ-17 מצבי משחק עם אפודים וציוד מקצועי.",
    },
    priceLine: {
      en: "₪45 · 30 min · up to 24 players",
      he: "₪45 · 30 דק׳ · עד 24 שחקנים",
    },
    accent: "crimson",
  },
  {
    id: "food",
    sectionId: "food-bar",
    title: { en: "Glatt Kosher Kitchen & Bar", he: "מטבח בשרי גלאט ובר" },
    summary: {
      en: "Certified by Moatza Datit Golan. Burgers, hot dogs, fries, beer and wine.",
      he: "בהשגחת מועצה דתית גולן. המבורגרים, נקניקיות, צ׳יפס, בירה ויין.",
    },
    priceLine: {
      en: "Mains from ₪35",
      he: "עיקריות החל מ-₪35",
    },
    accent: "olive",
  },
];

export const HOME_QUICK_PRICES = [
  {
    activity: {
      en: "Bowling, per game per person",
      he: "באולינג, למשחק לאדם",
    },
    detail: {
      en: "Shoes included — ₪40 peak / ₪35 off-peak",
      he: "נעליים כלולות — ₪40 בשיא / ₪35 בשפל",
    },
  },
  {
    activity: {
      en: "VR Arena, one 15-minute game",
      he: "זירת VR, משחק אחד של 15 דקות",
    },
    detail: {
      en: "Up to 6 players — ₪45 per person",
      he: "עד 6 שחקנים — ₪45 לאדם",
    },
  },
  {
    activity: {
      en: "Laser Tag, one 30-minute game",
      he: "לייזר טאג, משחק אחד של 30 דקות",
    },
    detail: {
      en: "Up to 24 players — ₪45 per person",
      he: "עד 24 שחקנים — ₪45 לאדם",
    },
  },
  {
    activity: {
      en: "Laser Tag, 3 games",
      he: "לייזר טאג, 3 משחקים",
    },
    detail: {
      en: "₪110 per person",
      he: "₪110 לאדם",
    },
  },
];

export const BOWLING_SPECIALS = [
  {
    id: "power-play",
    title: { en: "3-Hour Power Play!", he: "3 שעות פאוור פליי!" },
    price: { en: "₪80 / person", he: "₪80 לאדם" },
    schedule: {
      en: "Sunday to Thursday, 1:00 to 4:00 PM",
      he: "ראשון עד חמישי, 13:00–16:00",
    },
    body: {
      en: "Unlimited bowling Sunday to Thursday, 1:00 to 4:00 PM, for ₪80 per person. Perfect for retirees, parents with little ones, students and anyone who works from home. (Not available during summer or school holidays.)",
      he: "באולינג ללא הגבלה בימים ראשון עד חמישי בין 13:00 ל-16:00 ב-₪80 לאדם. מושלם לגמלאים, הורים עם קטנטנים, סטודנטים ועובדים מהבית. (לא תקף בקיץ או בחופשות בתי הספר.)",
    },
  },
  {
    id: "league",
    title: { en: "Bowling League", he: "ליגת הבאולינג" },
    price: { en: "₪500 / month", he: "₪500 לחודש" },
    schedule: {
      en: "Mondays and Wednesdays, 7:00 to 10:00 PM",
      he: "שני ורביעי, 19:00–22:00",
    },
    body: {
      en: "Mondays and Wednesdays, 7:00 to 10:00 PM. Unlimited league bowling for ₪500 a month.",
      he: "ימי שני ורביעי בין 19:00 ל-22:00. משחקי ליגה ללא הגבלה ב-₪500 לחודש.",
    },
  },
  {
    id: "erev-shabbat",
    title: { en: "Erev Shabbat Bowling!", he: "באולינג ערב שבת!" },
    price: { en: "₪250 / family of 4", he: "₪250 למשפחה של 4" },
    schedule: { en: "Summer Fridays", he: "ימי שישי בקיץ" },
    body: {
      en: "Summer Fridays: a family of four gets one game of bowling, two hamburgers and two hot dogs for ₪250.",
      he: "ימי שישי בקיץ: משפחה של ארבעה מקבלת משחק באולינג אחד, שני המבורגרים ושתי נקניקיות ב-₪250.",
    },
  },
  {
    id: "punch-card",
    title: { en: "Punch Card", he: "כרטיסייה" },
    price: { en: "11th game FREE", he: "המשחק ה-11 חינם" },
    schedule: { en: "Any regular game", he: "לכל משחק רגיל" },
    body: {
      en: "Bowl 10 games, the 11th is free.",
      he: "משחקים 10 משחקים, והמשחק ה-11 עלינו.",
    },
  },
];

export const LASER_TAG_MODES: LocalizedText[] = [
  { en: "Solo Elimination", he: "הדחה אישית" },
  { en: "Team Battle", he: "קרב קבוצות" },
  { en: "Capture the Flag", he: "תפוס את הדגל" },
  { en: "Zombies", he: "זומבים" },
  { en: "Vampires", he: "ערפדים" },
  { en: "Commanders", he: "מפקדים" },
  { en: "Domination", he: "שליטה" },
  { en: "VIP Escort", he: "ליווי אח״מ" },
  { en: "Tag Relay", he: "מרוץ שליחים" },
  { en: "Freeze Tag", he: "תופסת הקפאה" },
  { en: "Stealth Night", he: "לילה שקט" },
  { en: "Base Defense", he: "הגנה על הבסיס" },
  { en: "Three-Squad", he: "שלוש קבוצות" },
  { en: "Last Player Standing", he: "השורד האחרון" },
  { en: "Rapid Fire", he: "אש מהירה" },
  { en: "Tournament Heats", he: "מוקדמות טורניר" },
  { en: "Custom Unit Drills", he: "משחקי גיבוש" },
];

export const PARTY_PACKAGES = {
  birthday: {
    id: "birthday",
    title: { en: "Birthday Party", he: "מסיבת יום הולדת" },
    durationHours: 2,
    maxGuests: 20,
    basePrice: 2000,
    laserTagAddon: 700,
    guestUnit: { en: "children", he: "ילדים" },
    includes: {
      en: [
        "1 hour of bowling",
        "One VR game per child",
        "A hot dog and fries for each child",
        "Drinks and decorations",
        "Your own reserved party area",
      ],
      he: [
        "שעת באולינג",
        "משחק VR אחד לכל ילד",
        "נקניקייה וצ׳יפס לכל ילד",
        "שתייה וקישוטים",
        "אזור מסיבות שמור רק לכם",
      ],
    },
  },
  barMitzvah: {
    id: "barMitzvah",
    title: { en: "Bar Mitzvah Party", he: "מסיבת בר/בת מצווה" },
    durationHours: 5,
    maxGuests: 50,
    basePrice: 6000,
    laserTagAddon: 1750,
    guestUnit: { en: "children", he: "ילדים" },
    includes: {
      en: [
        "2 hours of bowling",
        "One VR game per child",
        "A hamburger and fries for each child",
        "Drinks and decorations",
        "Your own reserved party area",
      ],
      he: [
        "שעתיים באולינג",
        "משחק VR אחד לכל ילד",
        "המבורגר וצ׳יפס לכל ילד",
        "שתייה וקישוטים",
        "אזור מסיבות שמור רק לכם",
      ],
    },
  },
  corporate: {
    id: "corporate",
    title: { en: "Corporate Event", he: "אירוע חברה / צוות" },
    durationHours: 2,
    maxGuests: 10,
    basePrice: 1300,
    vrAddon: 375,
    guestUnit: { en: "adults", he: "מבוגרים" },
    includes: {
      en: [
        "1 hour of bowling",
        "A laser tag game per person",
        "A hamburger and two large sodas each",
        "Combine packages or book the whole venue for larger groups",
      ],
      he: [
        "שעת באולינג",
        "משחק לייזר טאג לכל משתתף",
        "המבורגר ושתי שתייה גדולות לכל אחד",
        "אפשר לשלב חבילות או לסגור את כל המקום לקבוצות גדולות",
      ],
    },
  },
};

export const MENU_MAIN = [
  {
    name: { en: "Hot dog with fries or onion rings", he: "נקניקייה עם צ׳יפס או טבעות בצל" },
    price: "₪35",
  },
  {
    name: { en: "Hamburger, 200g", he: "המבורגר 200 גרם" },
    price: "₪55",
  },
  {
    name: {
      en: "Hamburger with fries or onion rings",
      he: "המבורגר עם צ׳יפס או טבעות בצל",
    },
    price: "₪60",
  },
  {
    name: {
      en: "Shnitzelonim with fries or onion rings",
      he: "שניצלונים עם צ׳יפס או טבעות בצל",
    },
    price: "₪45",
  },
];

export const MENU_SIDES = [
  { name: { en: "French fries or onion rings", he: "צ׳יפס או טבעות בצל" }, price: "₪15" },
  { name: { en: "Popcorn", he: "פופקורן" }, price: "₪10" },
  { name: { en: "Smoothies", he: "שייקים" }, price: "₪30" },
  { name: { en: "Icees", he: "ברד" }, price: "₪10" },
  { name: { en: "Soft drinks", he: "שתייה קלה" }, price: "₪7–15" },
  { name: { en: "Beer and wine", he: "בירה ויין" }, price: "₪28–33" },
];

export const PRICES_TABLE = [
  {
    activity: {
      en: "Bowling, per game per person (shoes included)",
      he: "באולינג, למשחק לאדם (נעליים כלולות)",
    },
    price: { en: "₪40 peak / ₪35 off-peak", he: "₪40 שיא / ₪35 שפל" },
  },
  {
    activity: {
      en: "3-Hour Power Play! (Sun–Thu 1:00–4:00 PM)",
      he: "3 שעות פאוור פליי! (א׳–ה׳ 13:00–16:00)",
    },
    price: { en: "₪80 per person", he: "₪80 לאדם" },
  },
  {
    activity: { en: "VR Arena, one 15-minute game", he: "זירת VR, משחק 15 דקות" },
    price: { en: "₪45 per person", he: "₪45 לאדם" },
  },
  {
    activity: { en: "VR Arena, 3 games", he: "זירת VR, 3 משחקים" },
    price: { en: "₪110 per person", he: "₪110 לאדם" },
  },
  {
    activity: { en: "Laser Tag, one 30-minute game", he: "לייזר טאג, משחק 30 דקות" },
    price: { en: "₪45 per person", he: "₪45 לאדם" },
  },
  {
    activity: { en: "Laser Tag, 3 games", he: "לייזר טאג, 3 משחקים" },
    price: { en: "₪110 per person", he: "₪110 לאדם" },
  },
];

export const HOURS_TABLE = [
  {
    day: { en: "Sunday to Wednesday", he: "ראשון עד רביעי" },
    hours: { en: "1:00 PM to 11:00 PM", he: "13:00–23:00" },
  },
  {
    day: { en: "Thursday", he: "חמישי" },
    hours: { en: "1:00 PM to 1:00 AM", he: "13:00–01:00" },
  },
  {
    day: { en: "Friday", he: "שישי" },
    hours: {
      en: "Summer: 10:00 AM to 2:00 PM | Winter: closed",
      he: "קיץ: 10:00–14:00 | חורף: סגור",
    },
  },
  {
    day: { en: "Saturday", he: "שבת" },
    hours: {
      en: "Summer: closed | Winter: from 2 hours after sunset to 1:00 AM",
      he: "קיץ: סגור | חורף: משעתיים אחרי צאת השבת עד 01:00",
    },
  },
];

export const BIRTHDAY_MONTHS = [
  { value: "01", en: "January", he: "ינואר" },
  { value: "02", en: "February", he: "פברואר" },
  { value: "03", en: "March", he: "מרץ" },
  { value: "04", en: "April", he: "אפריל" },
  { value: "05", en: "May", he: "מאי" },
  { value: "06", en: "June", he: "יוני" },
  { value: "07", en: "July", he: "יולי" },
  { value: "08", en: "August", he: "אוגוסט" },
  { value: "09", en: "September", he: "ספטמבר" },
  { value: "10", en: "October", he: "אוקטובר" },
  { value: "11", en: "November", he: "נובמבר" },
  { value: "12", en: "December", he: "דצמבר" },
];

export const VENUE_IMAGES = {
  golanSunset: "./images/golan-golden-hour.jpg",
  bowlingLanes: "./images/bowling-lanes-lodge.jpg",
  vrArena: "./images/vr-arena-lodge.jpg",
  laserWestern: "./images/laser-tag-western.jpg",
  laserEntrance: "./images/laser-tag-entrance.jpg",
  laserMezzanine: "./images/laser-tag-mezzanine.jpg",
  partyLoft: "./images/party-loft-mezzanine.jpg",
  kosherBurger: "./images/kosher-burger-board.jpg",
  oliveSprig: "./images/olive-sprig.jpg",
};
