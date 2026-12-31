import { Shield, Heart, Tent, Accessibility, MessageCircle, Mail } from "lucide-react";
import { SITE_META, type Lang } from "@/data/siteConfig";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { BrandText, OliveSprigDivider } from "./BrandText";

export type SecondaryPageId = "about" | "soldiers" | "camps" | "accessibility" | null;

export function SecondaryDrawer({
  activePage,
  onClose,
  lang,
  onPlanEvent,
}: {
  activePage: SecondaryPageId;
  onClose: () => void;
  lang: Lang;
  onPlanEvent: (topic: string) => void;
}) {
  const isRtl = lang === "he";

  const content: Record<
    Exclude<SecondaryPageId, null>,
    {
      icon: typeof Heart;
      title: string;
      subtitle: string;
      paragraphs: string[];
      ctaLabel?: string;
      ctaTopic?: string;
      placeholderNote?: string;
    }
  > = {
    about: {
      icon: Heart,
      title: isRtl ? "עלינו" : "About Us",
      subtitle: isRtl ? "נבנה על ידי שכנים, בשביל שכנים." : "Built by neighbors, for neighbors.",
      paragraphs: isRtl
        ? [
            "GO.Land הוקם על ידי אלן וחנה פראזין, תושבי הגולן הוותיקים שרצו מקום קרוב לבית שבו המשפחה שלהם ושלכם יכולה להיפגש. כל החלטה שלנו מתחילה בשאלה אחת: האם היינו מביאים לכאן את הילדים שלנו?",
            "אנחנו מעסיקים תושבים מקומיים, קונים מתוצרת מקומית, שומרים על מטבח בשרי גלאט כשר ועל שעות פעילות שומרות שבת, ותורמים 10% מהתזרים החיובי לצדקה. אנחנו בונים עבור התושבים, לא עבור תיירות חולפת.",
          ]
        : [
            "GO.Land was founded by Alan and Chana Frazin, longtime Golan residents who wanted somewhere close to home where their own family, and yours, could get together. Every choice we make starts with one question: would we bring our own kids here?",
            "We hire locally, buy locally, keep a Glatt kosher kitchen and Shabbat-observant hours, and give 10% of our positive cash flow to charity. We are building for the residents, not for transient tourism.",
          ],
      ctaLabel: isRtl ? "דברו איתנו" : "Say hello",
      ctaTopic: "General inquiry",
    },
    soldiers: {
      icon: Shield,
      title: isRtl ? "חיילים וצה״ל" : "Soldiers & IDF",
      subtitle: isRtl ? "הערב הפנוי שלכם מסודר." : "Your evening off, sorted.",
      paragraphs: isRtl
        ? [
            "משרתים בגולן? בואו לשחק באולינג, לייזר טאג או VR, ולתפוס המבורגר עם החבר׳ה. חיילים מקבלים 30% הנחה בהצגת תעודת חוגר בתוקף.",
            "ימי יחידה וגיבושים: הביאו 20 עד 50 חיילים ללייזר טאג, באולינג, VR ואוכל.",
          ]
        : [
            "Serving in the Golan? Come bowl, play laser tag or VR, and grab a burger with your friends. Soldiers get 30% off with valid IDF ID.",
            "Unit outings and gibushim: bring 20 to 50 soldiers for laser tag, bowling, VR and food.",
          ],
      ctaLabel: isRtl ? "תאמו ערב יחידה" : "Book a Unit Outing",
      ctaTopic: "IDF unit outing (20–50 soldiers)",
    },
    camps: {
      icon: Tent,
      title: isRtl ? "קייטנות" : "Camps",
      subtitle: isRtl ? "בקרים של חופש, מסודרים." : "Holiday mornings, handled.",
      paragraphs: isRtl
        ? [
            "קייטנות באולינג וגיימינג בימים ראשון עד חמישי, 09:00 עד 12:00, במהלך חופשת הקיץ (7 שבועות), חנוכה והשבוע שלפני פסח.",
            "הילדים מקבלים הדרכת באולינג, זמן בזירת ה-VR וחטיפים, בקבוצות לפי כיתות: ג׳–ד׳, ה׳–ו׳, ז׳–ח׳ וט׳–י׳ (מינימום 5 ילדים בקבוצה). ₪400 לילד לשבוע.",
          ]
        : [
            "Bowling and gaming camps, Sunday to Thursday, 9:00 AM to 12:00 PM, during summer vacation (7 weeks), Chanukah and the week before Pesach.",
            "Kids get bowling instruction, VR arena time and snacks, in groups by grade: 3–4, 5–6, 7–8 and 9–10 (minimum 5 children per group). ₪400 per child per week.",
          ],
      ctaLabel: isRtl ? "שאלו על הרשמה לקייטנה" : "Ask About Camp Dates",
      ctaTopic: "Holiday camp inquiry (₪400/week)",
    },
    accessibility: {
      icon: Accessibility,
      title: isRtl ? "הצהרת נגישות" : "Accessibility Statement",
      subtitle: isRtl ? "מקום פתוח ונגיש לכל תושבי הגולן." : "Welcoming everyone in the Golan.",
      paragraphs: isRtl
        ? [
            "GO.Land בקניון דלק, קצרין, פועלת להנגשת המתחם והאתר לכלל המבקרים, כולל ניווט מקלדת מלא, תמיכה בכיוון RTL/LTR, ניגודיות גבוהה והפחתת תנועה (prefers-reduced-motion).",
            "לפניות, התאמות מיוחדות או משוב בנושא נגישות במתחם או באתר, ניתן לפנות לרכז/ת הנגישות שלנו:",
          ]
        : [
            "GO.Land at Delek Mall, Katzrin is committed to welcoming every visitor, including full keyboard navigation, high-contrast parchment surfaces, RTL/LTR mirroring, and reduced-motion fallbacks across our website.",
            "For venue or website accessibility requests, accommodations, or feedback, please reach our accessibility coordinator:",
          ],
      placeholderNote: SITE_META.accessibilityPlaceholder,
    },
  };

  const data = activePage ? content[activePage] : null;
  const Icon = data?.icon ?? Heart;

  return (
    <Dialog open={activePage !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        dir={isRtl ? "rtl" : "ltr"}
        className="lodge-parchment max-h-[88svh] overflow-y-auto rounded-[1.5rem] border-[#9c6a3e]/45 p-6 text-[#241a12] sm:max-w-[560px]"
      >
        {data ? (
          <>
            <DialogHeader className="flex flex-col gap-2 text-start">
              <div className="flex items-center gap-3">
                <span className="inline-flex size-11 items-center justify-center rounded-full bg-[#384e3c] text-[#f5efe3]">
                  <Icon className="size-5" />
                </span>
                <div>
                  <DialogTitle className="font-display text-2xl font-extrabold text-[#241a12]">
                    <BrandText text={data.title} />
                  </DialogTitle>
                  <DialogDescription className="text-sm font-medium text-[#6e563f]">
                    {data.subtitle}
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <OliveSprigDivider />

            <div className="flex flex-col gap-3 text-[15.5px] leading-relaxed text-[#2d2118]">
              {data.paragraphs.map((p, idx) => (
                <p key={idx}>
                  <BrandText text={p} />
                </p>
              ))}
              {data.placeholderNote ? (
                <div className="rounded-xl border-2 border-dashed border-[#a63a2b]/55 bg-[#fbf7ef] px-4 py-3 font-mono text-sm font-semibold text-[#a63a2b]" dir="ltr">
                  {data.placeholderNote}
                </div>
              ) : null}
            </div>

            <Separator className="my-2 bg-[#9c6a3e]/25" />

            <div className="flex flex-wrap items-center gap-3">
              {data.ctaLabel ? (
                <Button
                  type="button"
                  onClick={() => {
                    onClose();
                    onPlanEvent(data.ctaTopic || data.title);
                  }}
                  className="tactile-press h-12 rounded-xl bg-[#d9922c] px-5 font-bold text-[#1a120b] hover:bg-[#e8a23d]"
                >
                  {data.ctaLabel}
                </Button>
              ) : null}
              <Button
                asChild
                variant="outline"
                className="tactile-press h-12 rounded-xl border-[#384e3c]/50 bg-[#fbf7ef] text-[#241a12] hover:bg-[#384e3c]/12 hover:text-[#241a12]"
              >
                <a href={SITE_META.whatsappHref} target="_blank" rel="noreferrer">
                  <MessageCircle className="size-4 text-[#25855a]" data-icon="inline-start" />
                  WhatsApp
                </a>
              </Button>
              <Button
                asChild
                variant="outline"
                className="tactile-press h-12 rounded-xl border-[#9c6a3e]/50 bg-[#fbf7ef] text-[#241a12] hover:bg-[#d9922c]/15 hover:text-[#241a12]"
              >
                <a href={`mailto:${SITE_META.email}`}>
                  <Mail className="size-4 text-[#9c6a3e]" data-icon="inline-start" />
                  <span dir="ltr">{SITE_META.email}</span>
                </a>
              </Button>
            </div>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
