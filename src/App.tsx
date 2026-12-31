import { useCallback, useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import { motion } from "framer-motion";
import { Toaster } from "sonner";
import {
  MapPin,
  Phone,
  MessageCircle,
  Clock,
  Sparkles,
  UtensilsCrossed,
  Shield,
  Tent,
  Accessibility,
  Heart,
  ExternalLink,
  Calendar,
  Users,
  ArrowDown,
  Award,
  Beer,
  Building2,
} from "lucide-react";
import {
  ACTIVITY_PILLARS,
  BOWLING_SPECIALS,
  HOME_QUICK_PRICES,
  HOURS_TABLE,
  LASER_TAG_MODES,
  MENU_MAIN,
  MENU_SIDES,
  NAV_SECONDARY,
  OPENING_BANNER,
  PRICES_TABLE,
  SITE_META,
  VENUE_IMAGES,
  type Lang,
} from "@/data/siteConfig";
import {
  attachPointerAndScrollGuards,
  motionBus,
  setProgressTarget,
} from "@/lib/motionBus";
import { SceneCanvas } from "@/scene/SceneCanvas";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ShimmerButton } from "@/components/ui/shimmer-button";
import { Marquee } from "@/components/ui/marquee";
import { BlurFade } from "@/components/ui/blur-fade";
import { BorderBeam } from "@/components/ui/border-beam";
import { BrandText, LodgeCrest, OliveSprigDivider } from "@/components/lodge/BrandText";
import { TiltCard } from "@/components/lodge/TiltCard";
import { LaserGalleryCarousel } from "@/components/lodge/LaserGalleryCarousel";
import { PackageConfigurator } from "@/components/lodge/PackageConfigurator";
import {
  ContactInquiryForm,
  NewsletterBirthdayForm,
} from "@/components/lodge/FormsAndClub";
import {
  FloatingWhatsAppAndDock,
  LodgeHeader,
} from "@/components/lodge/MobileNavAndDock";
import {
  SecondaryDrawer,
  type SecondaryPageId,
} from "@/components/lodge/SecondaryDrawer";

export function App() {
  const [lang, setLang] = useState<Lang>(SITE_META.defaultLang);
  const [paused, setPaused] = useState(false);
  const [activePillar, setActivePillar] = useState<string>("bowling");
  const [secondaryPage, setSecondaryPage] = useState<SecondaryPageId>(null);
  const [prefillPlan, setPrefillPlan] = useState("");
  const lenisRef = useRef<Lenis | null>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const isRtl = lang === "he";

  // Sync document direction & language cleanly for RTL/LTR mirroring
  useEffect(() => {
    document.documentElement.dir = isRtl ? "rtl" : "ltr";
    document.documentElement.lang = lang;
  }, [isRtl, lang]);

  // Initialize Lenis smooth scroll + deterministic scroll progress bridge
  useEffect(() => {
    const cleanupGuards = attachPointerAndScrollGuards();

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    motionBus.reducedMotion = prefersReduced;

    const updateSectionStops = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const stopFor = (id: string, fallback: number) => {
        const el = document.getElementById(id);
        if (!el) return fallback;
        const centerY = el.offsetTop + el.offsetHeight * 0.28 - window.innerHeight * 0.22;
        return Math.max(0, Math.min(1, centerY / maxScroll));
      };
      motionBus.sectionStops = {
        hero: 0,
        bowling: stopFor("bowling", 0.26),
        vr: stopFor("vr-arena", 0.41),
        laser: stopFor("laser-tag", 0.56),
        parties: stopFor("parties", 0.72),
        food: stopFor("food-bar", 0.84),
        contact: stopFor("contact", 0.96),
      };
    };

    const updateProgressFromScroll = () => {
      if (motionBus.qaLocked) return;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const p = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      setProgressTarget(p, false);
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${p})`;
      }
    };

    let rafId = 0;
    if (!prefersReduced) {
      const lenis = new Lenis({
        duration: 1.05,
        easing: (t) => 1 - Math.pow(1 - t, 3),
        smoothWheel: true,
        touchMultiplier: 1.5,
      });
      lenisRef.current = lenis;
      lenis.on("scroll", updateProgressFromScroll);

      const tick = (time: number) => {
        lenis.raf(time);
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    } else {
      window.addEventListener("scroll", updateProgressFromScroll, { passive: true });
    }

    updateSectionStops();
    updateProgressFromScroll();
    window.addEventListener("resize", updateSectionStops, { passive: true });
    const ro = new ResizeObserver(updateSectionStops);
    ro.observe(document.body);

    // Deterministic Motion QA Hook for automated Playwright / DevTools verification
    window.__motionQA = {
      seek: (progress: number) => {
        const clamped = Math.max(0, Math.min(1, progress));
        motionBus.qaLocked = true;
        const maxScroll = Math.max(
          1,
          document.documentElement.scrollHeight - window.innerHeight
        );
        const targetY = clamped * maxScroll;
        if (lenisRef.current) {
          lenisRef.current.scrollTo(targetY, { immediate: true, force: true });
        }
        window.scrollTo({ top: targetY, behavior: "instant" as ScrollBehavior });
        setProgressTarget(clamped, true);
        if (progressBarRef.current) {
          progressBarRef.current.style.transform = `scaleX(${clamped})`;
        }
      },
      getProgress: () => motionBus.smoothProgress,
      getChapter: () => motionBus.currentChapter,
      getStats: () => ({ ...motionBus.rendererInfo }),
      setLang: (next) => setLang(next),
      openSection: (id) => {
        if (["about", "soldiers", "camps", "accessibility"].includes(id)) {
          setSecondaryPage(id as SecondaryPageId);
        } else {
          document.getElementById(id)?.scrollIntoView({ behavior: "instant" as ScrollBehavior });
        }
      },
      unlock: () => {
        motionBus.qaLocked = false;
      },
    };

    return () => {
      cleanupGuards();
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("resize", updateSectionStops);
      window.removeEventListener("scroll", updateProgressFromScroll);
      lenisRef.current?.destroy();
      lenisRef.current = null;
      delete window.__motionQA;
    };
  }, []);

  const togglePause = useCallback(() => {
    setPaused((prev) => {
      const next = !prev;
      motionBus.paused = next;
      return next;
    });
  }, []);

  const scrollToId = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    motionBus.qaLocked = false;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: -78, duration: 1.0 });
    } else {
      el.scrollIntoView({ behavior: "auto" });
    }
  }, []);

  const handlePlanEvent = useCallback(
    (topic: string) => {
      setPrefillPlan(topic);
      scrollToId("contact");
    },
    [scrollToId]
  );

  return (
    <TooltipProvider>
      <div className="relative min-h-screen w-full text-[#f5efe3]" dir={isRtl ? "rtl" : "ltr"}>
        {/* Pure-Code Procedural 3D Golan Lodge World (fixed behind live HTML) */}
        <SceneCanvas />

        {/* Subtle Hairline Scroll Progress Bar */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px] bg-transparent"
        >
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left bg-gradient-to-r from-[#9c6a3e] via-[#f3be5e] to-[#d9922c]"
            style={{ transform: "scaleX(0)" }}
          />
        </div>

        {/* Sticky Lodge Header */}
        <LodgeHeader
          lang={lang}
          onToggleLang={() => setLang((l) => (l === "he" ? "en" : "he"))}
          paused={paused}
          onTogglePause={togglePause}
          onNavigate={scrollToId}
          onOpenSecondary={(id) => setSecondaryPage(id)}
        />

        {/* Floating WhatsApp & Thumb-Friendly Mobile Quick Dock */}
        <FloatingWhatsAppAndDock lang={lang} />

        {/* Toast Feedback */}
        <Toaster
          position="top-center"
          dir={isRtl ? "rtl" : "ltr"}
          toastOptions={{
            style: {
              background: "#221912",
              color: "#f5efe3",
              border: "1px solid rgba(217,146,44,0.45)",
            },
          }}
        />

        {/* Main Scroll-Driven Editorial Lodge Overlay */}
        <main className="relative z-10 flex flex-col gap-16 pb-32 pt-24 sm:gap-24 md:pb-24">
          {/* ================================================================
              CHAPTER 1: HERO — THE GOLAN HORIZON & LODGE LANTERNS
             ================================================================ */}
          <section
            id="hero"
            className="mx-auto flex w-full max-w-6xl flex-col justify-center gap-8 px-4 pt-2 sm:px-6 lg:min-h-[84svh]"
          >
            {/* Opening Summer 2028 Banner Strip */}
            <div className="mx-auto w-fit sm:mx-0">
              <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-[#f3be5e]/45 bg-[#231912]/88 px-4 py-1.5 text-xs font-bold tracking-wide text-[#f3be5e] shadow-[0_10px_28px_-10px_rgba(0,0,0,0.65)] backdrop-blur-md sm:text-sm">
                <Sparkles className="size-3.5 text-[#d9922c]" />
                <span>{OPENING_BANNER.headline[lang]}</span>
                <span className="hidden text-[#b9a58c] sm:inline">·</span>
                <span className="hidden text-[#e6d7be] sm:inline">
                  {OPENING_BANNER.badge[lang]}
                </span>
              </div>
            </div>

            <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
              {/* Hero Copy Stack */}
              <div className="flex flex-col gap-5 lg:col-span-7">
                <BlurFade duration={0.45} offset={10} blur="4px">
                  <div className="lodge-timber-glass relative overflow-clip rounded-[2rem] p-6 sm:p-8 lg:p-9">
                    <BorderBeam
                      size={180}
                      duration={11}
                      colorFrom="#f3be5e"
                      colorTo="#9c6a3e"
                      borderWidth={1.5}
                    />
                    <p className="font-hand text-xl font-bold text-[#f3be5e] sm:text-2xl">
                      {isRtl ? "קצרין · רמת הגולן" : "Katzrin · Golan Heights"}
                    </p>
                    <h1 className="mt-1 text-start font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-[#fbf7ef] sm:text-5xl lg:text-6xl">
                      <span className="block text-[#fbf7ef]">
                        <bdi dir="ltr">GO.Land</bdi>
                      </span>
                      <span className="mt-1 block text-2xl font-bold text-[#f3be5e] sm:text-3xl lg:text-[2.45rem]">
                        {isRtl
                          ? "הבית של הגולן לבילוי משותף."
                          : SITE_META.tagline.en}
                      </span>
                    </h1>
                    <p className="mt-4 max-w-xl text-base leading-relaxed text-[#ede0cb] sm:text-lg">
                      {isRtl
                        ? "לגולן יש סוף סוף מקום להיפגש בו. עשרה מסלולי באולינג, זירת VR מרובת משתתפים, זירת לייזר טאג ומטבח בשרי גלאט כשר ובר — הכל תחת קורת גג אחת בקצרין."
                        : "The Golan finally has a place to gather. Ten bowling lanes, a multiplayer VR arena, a laser tag arena and a Glatt kosher meat kitchen and bar, all under one roof in Katzrin."}
                    </p>
                    <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#d7c6ae] sm:text-[15px]">
                      {isRtl
                        ? "תביאו את הילדים אחר הצהריים, תיפגשו עם חברים במוצ״ש, חגגו יום הולדת או בר מצווה בלי לנסוע לטבריה. עם מי שלא תבואו — יש כאן משהו לכל אחד."
                        : "Bring the kids on a weekday afternoon. Meet your friends on a Saturday night. Celebrate a birthday or a bar mitzvah without driving to Tiberias. Bring your team, your class or your unit. Whoever you're with, there's something here for every one of them."}
                    </p>

                    {/* Primary CTAs */}
                    <div className="mt-6 flex flex-wrap items-center gap-3">
                      <ShimmerButton
                        type="button"
                        onClick={() => scrollToId("parties")}
                        background="linear-gradient(135deg, #d9922c 0%, #b87119 100%)"
                        shimmerColor="#fff4d6"
                        borderRadius="0.95rem"
                        className="h-12 px-6 text-base font-extrabold text-[#1a120b] shadow-[0_14px_30px_-10px_rgba(217,146,44,0.85)]"
                      >
                        <span className="relative z-10 text-[#1a120b]">
                          {isRtl ? "להזמנת מסיבה" : "Book a Party"}
                        </span>
                      </ShimmerButton>
                      <Button
                        type="button"
                        onClick={() => handlePlanEvent(isRtl ? "תכנון אירוע קבוצתי" : "Group Event")}
                        variant="outline"
                        className="tactile-press h-12 rounded-[0.95rem] border-[#f3be5e]/45 bg-[#2a1f16]/85 px-5 text-base font-bold text-[#fbf7ef] hover:bg-[#3a2b1e]"
                      >
                        {isRtl ? "תכנון אירוע" : "Plan an Event"}
                      </Button>
                      <Button
                        type="button"
                        onClick={() => scrollToId("prices-hours")}
                        variant="ghost"
                        className="tactile-press h-12 rounded-[0.95rem] px-4 text-sm font-bold text-[#f3be5e] hover:bg-[#d9922c]/15"
                      >
                        {isRtl ? "מחירים ושעות" : "See Prices & Hours"}
                      </Button>
                    </div>
                  </div>
                </BlurFade>
              </div>

              {/* Framed Golan Golden-Hour Postcard Still (never a full-page bg!) */}
              <div className="lg:col-span-5">
                <BlurFade delay={0.12} duration={0.5} offset={14} blur="4px">
                  <TiltCard intensity={6} className="mx-auto max-w-md lg:max-w-none">
                    <figure className="lodge-photo-frame animate-lantern-float bg-[#1f1610]">
                      <img
                        src={VENUE_IMAGES.golanSunset}
                        alt={
                          isRtl
                            ? "שקיעת זהב בהרי הבזלת של רמת הגולן עם נוף לכנרת"
                            : "Golden hour over rolling basalt hills and Tabor oaks in the Golan Heights overlooking the Sea of Galilee"
                        }
                        className="aspect-[16/10] w-full object-cover"
                      />
                      <figcaption className="relative z-10 flex items-center justify-between gap-2 bg-[#1c140e]/95 px-4 py-3 text-xs font-semibold text-[#e6d7be]">
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin className="size-3.5 text-[#d9922c]" />
                          {SITE_META.address[lang]}
                        </span>
                        <span className="font-hand text-base text-[#f3be5e]">
                          {isRtl ? "קרוב לבית" : "Right at home"}
                        </span>
                      </figcaption>
                    </figure>
                  </TiltCard>
                </BlurFade>
              </div>
            </div>

            <div className="hidden items-center justify-center gap-2 text-xs font-semibold tracking-wider text-[#d9c8b0]/80 lg:flex">
              <ArrowDown className="size-4 animate-bounce text-[#f3be5e]" />
              <span>
                {isRtl
                  ? "גללו כדי לסייר במתחם התלת-ממדי של GO.Land"
                  : "Scroll to journey through our procedural 3D Golan lodge"}
              </span>
            </div>
          </section>

          {/* ================================================================
              FOUR ACTIVITY PILLARS, QUICK PRICES & OPENING BANNER
             ================================================================ */}
          <section
            id="pillars"
            className="scroll-rise mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 sm:px-6"
          >
            <div className="flex flex-col gap-2 text-center sm:text-start">
              <p className="font-hand text-2xl font-bold text-[#f3be5e]">
                {isRtl ? "הכל תחת קורת גג אחת" : "All under one warm roof"}
              </p>
              <h2 className="font-display text-3xl font-extrabold text-[#fbf7ef] sm:text-4xl">
                {isRtl
                  ? "בחרו מסלול. הכל באותו בניין חם, עם אותו אוכל נהדר."
                  : "Pick a lane. All of them are inside the same warm building, with the same great food."}
              </h2>
            </div>

            {/* Interactive 4-Pillar Switcher with shared-element layoutId */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {ACTIVITY_PILLARS.map((pillar) => {
                const isActive = activePillar === pillar.id;
                return (
                  <button
                    key={pillar.id}
                    type="button"
                    onClick={() => {
                      setActivePillar(pillar.id);
                      scrollToId(pillar.sectionId);
                    }}
                    className="tactile-press hover-lift relative flex min-h-[164px] flex-col justify-between gap-3 rounded-[1.45rem] border border-[#d9922c]/28 bg-[#221912]/88 p-5 text-start backdrop-blur-md transition-colors hover:border-[#f3be5e]/60"
                  >
                    {isActive && (
                      <motion.span
                        layoutId="pillar-active-glow"
                        transition={{ type: "spring", stiffness: 280, damping: 28 }}
                        className="pointer-events-none absolute inset-0 rounded-[1.45rem] border-2 border-[#f3be5e]/75 bg-[#d9922c]/10"
                      />
                    )}
                    <div className="relative z-10 flex flex-col gap-1.5">
                      <span
                        className="inline-block h-1.5 w-10 rounded-full"
                        style={{
                          background:
                            pillar.accent === "blue"
                              ? "#58a6ff"
                              : pillar.accent === "crimson"
                              ? "#c74838"
                              : pillar.accent === "olive"
                              ? "#6b9365"
                              : "#d9922c",
                        }}
                      />
                      <h3 className="font-display text-xl font-extrabold text-[#fbf7ef]">
                        {pillar.title[lang]}
                      </h3>
                      <p className="text-sm leading-relaxed text-[#d9cbb5]">
                        {pillar.summary[lang]}
                      </p>
                    </div>
                    <span className="relative z-10 font-display text-sm font-bold text-[#f3be5e] tabular-nums">
                      {pillar.priceLine[lang]}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Home Quick Prices + Party Teasers */}
            <div className="grid gap-6 lg:grid-cols-12">
              <Card className="lodge-parchment border-0 lg:col-span-7">
                <CardHeader className="pb-3">
                  <CardTitle className="font-display text-2xl font-extrabold text-[#241a12]">
                    {isRtl ? "בלי הפתעות בכניסה" : "No surprises at the door"}
                  </CardTitle>
                  <p className="text-sm text-[#564538]">
                    {isRtl
                      ? "כל מה שאפשר להזמין במקום — כולל נעליים, ניקוד ושירות."
                      : "Everything you can book on the day, with shoes, scoring and service included."}
                  </p>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-[#9c6a3e]/30 hover:bg-transparent">
                          <TableHead className="text-start font-bold text-[#384e3c]">
                            {isRtl ? "פעילות" : "Activity"}
                          </TableHead>
                          <TableHead className="text-start font-bold text-[#384e3c]">
                            {isRtl ? "מחיר / פרטים" : "Price / details"}
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {HOME_QUICK_PRICES.map((row, idx) => (
                          <TableRow key={idx} className="border-[#9c6a3e]/20">
                            <TableCell className="font-semibold text-[#241a12]">
                              {row.activity[lang]}
                            </TableCell>
                            <TableCell className="font-medium text-[#4a3b2f] tabular-nums">
                              {row.detail[lang]}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>

              <div className="flex flex-col gap-4 lg:col-span-5">
                <Card className="lodge-timber-glass border-0 text-[#f5efe3]">
                  <CardHeader className="pb-2">
                    <CardTitle className="font-display text-xl font-extrabold text-[#f3be5e]">
                      {isRtl ? "מסיבת יום הולדת" : "Birthday Party"}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-2">
                    <p className="text-sm text-[#e4d6c0]">
                      {isRtl
                        ? "שעתיים, עד 20 ילדים — באולינג, VR, נקניקייה וצ׳יפס, שתייה וקישוטים."
                        : "2 hours, up to 20 children."}
                    </p>
                    <Button
                      type="button"
                      variant="link"
                      onClick={() => scrollToId("parties")}
                      className="h-auto w-fit p-0 font-bold text-[#f3be5e]"
                    >
                      {isRtl ? "₪2,000 מחיר פתיחה ←" : "₪2,000 opening price →"}
                    </Button>
                  </CardContent>
                </Card>

                <Card className="lodge-timber-glass border-0 text-[#f5efe3]">
                  <CardHeader className="pb-2">
                    <CardTitle className="font-display text-xl font-extrabold text-[#f3be5e]">
                      {isRtl ? "מסיבת בר/בת מצווה" : "Bar Mitzvah Party"}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-col gap-2">
                    <p className="text-sm text-[#e4d6c0]">
                      {isRtl
                        ? "5 שעות, עד 50 ילדים — שעתיים באולינג, VR, המבורגר וצ׳יפס, שתייה וקישוטים."
                        : "5 hours, up to 50 children."}
                    </p>
                    <Button
                      type="button"
                      variant="link"
                      onClick={() => scrollToId("parties")}
                      className="h-auto w-fit p-0 font-bold text-[#f3be5e]"
                    >
                      {isRtl ? "₪6,000 מחיר פתיחה ←" : "₪6,000 opening price →"}
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>

            {/* Opening Summer 2028 Newsletter & Birthday Club Card */}
            <Card className="lodge-parchment relative overflow-clip border-0 p-6 sm:p-8">
              <div className="mb-4 flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge className="bg-[#a63a2b] px-3 py-1 text-xs font-bold text-[#fbf7ef] hover:bg-[#a63a2b]">
                    {OPENING_BANNER.headline[lang]}
                  </Badge>
                  <span className="font-hand text-xl font-bold text-[#384e3c]">
                    {isRtl ? "מועדון ימי ההולדת" : "Birthday Club"}
                  </span>
                </div>
                <h3 className="font-display text-2xl font-extrabold text-[#241a12]">
                  {OPENING_BANNER.sub[lang]}
                </h3>
              </div>
              <NewsletterBirthdayForm lang={lang} variant="parchment" idPrefix="hero-news" />
              <OliveSprigDivider className="mt-4" />
            </Card>
          </section>

          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
            <OliveSprigDivider darkSurface />
          </div>

          {/* ================================================================
              CHAPTER 2: BOWLING — LATHE PINS & MARBLED BALL STAGE
             ================================================================ */}
          <section
            id="bowling"
            className="scroll-rise mx-auto grid w-full max-w-6xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-12"
          >
            <div className="flex flex-col gap-5 lg:col-span-6">
              <div className="lodge-timber-glass rounded-[1.8rem] p-6 sm:p-8">
                <p className="font-hand text-2xl font-bold text-[#f3be5e]">
                  {isRtl ? "10 מסלולים חדישים" : "Ten modern lanes"}
                </p>
                <h2 className="mt-1 font-display text-3xl font-extrabold text-[#fbf7ef] sm:text-4xl">
                  {isRtl
                    ? "עשרה מסלולים. לכל גיל. נעליים כלולות."
                    : "Ten lanes. Every age. Shoes included."}
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[#e5d6bf]">
                  {isRtl
                    ? "עשרת המסלולים החדישים שלנו מצוידים בניקוד אלקטרוני, ישיבה נוחה וכדורים לכל גיל ורמה — משחקנים מתחילים ועד שחקני ליגה קבועים. השכרת נעליים כלולה בכל מחיר, ואוכל ושתייה מגיעים ישר למסלול."
                    : "Our ten modern lanes have electronic scoring, comfortable lane seating and balls for every age and skill level, from first-timers to league regulars. Shoe rental is included in every price, and food and drinks come straight to your lane."}
                </p>

                <Accordion type="single" collapsible defaultValue="power-play" className="mt-6">
                  {BOWLING_SPECIALS.map((spec) => (
                    <AccordionItem
                      key={spec.id}
                      value={spec.id}
                      className="border-[#d9922c]/25"
                    >
                      <AccordionTrigger className="min-h-[52px] text-start font-display text-base font-bold text-[#fbf7ef] hover:text-[#f3be5e] hover:no-underline">
                        <span className="flex w-full flex-wrap items-center justify-between gap-2 pe-2">
                          <span>{spec.title[lang]}</span>
                          <span className="rounded-lg bg-[#d9922c]/20 px-2.5 py-0.5 text-sm font-bold text-[#f3be5e] tabular-nums">
                            {spec.price[lang]}
                          </span>
                        </span>
                      </AccordionTrigger>
                      <AccordionContent className="text-sm leading-relaxed text-[#dfd0b8]">
                        <p>{spec.body[lang]}</p>
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            </div>

            <div className="lg:col-span-6">
              <TiltCard intensity={6}>
                <figure className="lodge-photo-frame bg-[#1c140e]">
                  <img
                    src={VENUE_IMAGES.bowlingLanes}
                    alt={
                      isRtl
                        ? "מסלולי באולינג מעץ ממוחזר, בר אבן בזלת ונוף לגולן ב-GO.Land"
                        : "Bowling lanes framed by reclaimed timber columns, stone bar, and Golan hills outside at GO.Land"
                    }
                    className="aspect-[16/10] w-full object-cover"
                    loading="lazy"
                  />
                  <figcaption className="relative z-10 flex flex-wrap items-center justify-between gap-2 bg-[#1c140e]/95 px-4 py-3 text-sm text-[#e8dac3]">
                    <span className="font-semibold">
                      {isRtl ? "אוכל ושתייה ישר למסלול" : "Food & drinks delivered straight to your lane"}
                    </span>
                    <span className="font-bold text-[#f3be5e] tabular-nums">
                      {isRtl ? "₪40 שיא / ₪35 שפל" : "₪40 peak / ₪35 off-peak"}
                    </span>
                  </figcaption>
                </figure>
              </TiltCard>
            </div>
          </section>

          {/* ================================================================
              CHAPTER 3: VR ARENA — FRAMED NEON ACCENT INSIDE WARM TIMBER
              (Strictly virtual gameplay/missions — NO same-room / NO exclusivity claims!)
             ================================================================ */}
          <section
            id="vr-arena"
            className="scroll-rise mx-auto grid w-full max-w-6xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-12"
          >
            <div className="order-2 lg:order-1 lg:col-span-6">
              <TiltCard intensity={7}>
                <div className="vr-framed-bezel relative overflow-clip rounded-[1.8rem] p-2.5 sm:p-3">
                  <BorderBeam
                    size={160}
                    duration={8}
                    colorFrom="#58a6ff"
                    colorTo="#8b6bff"
                    borderWidth={2}
                  />
                  <figure className="relative overflow-clip rounded-[1.25rem] bg-[#16121c]">
                    <img
                      src={VENUE_IMAGES.vrArena}
                      alt={
                        isRtl
                          ? "זירת VR למשחקי מציאות מדומה משותפים בתוך הלאונג׳ של GO.Land"
                          : "GO.Land VR Arena framed inside the warm timber and stone lodge"
                      }
                      className="aspect-[16/10] w-full object-cover"
                      loading="lazy"
                    />
                    <figcaption className="flex flex-wrap items-center justify-between gap-2 bg-[#1a151c]/95 px-4 py-3 text-xs font-semibold text-[#e2dbf7] sm:text-sm">
                      <span>
                        {isRtl
                          ? "משימות שיתופיות ועולמות וירטואליים"
                          : "Cooperative missions & shared virtual worlds"}
                      </span>
                      <span className="text-[#8fc4ff] tabular-nums">
                        {isRtl ? "עד 6 שחקנים · 15 דק׳" : "Up to 6 players · 15 min"}
                      </span>
                    </figcaption>
                  </figure>
                </div>
              </TiltCard>
            </div>

            <div className="order-1 flex flex-col gap-5 lg:order-2 lg:col-span-6">
              <div className="lodge-timber-glass relative overflow-clip rounded-[1.8rem] border-[#58a6ff]/35 p-6 sm:p-8">
                <p className="font-hand text-2xl font-bold text-[#8fc4ff]">
                  {isRtl ? "מציאות מדומה קבוצתית" : "Multiplayer virtual worlds"}
                </p>
                <h2 className="mt-1 font-display text-3xl font-extrabold text-[#fbf7ef] sm:text-4xl">
                  {isRtl
                    ? "נכנסים לתוך המשחק, יחד."
                    : "Step inside the game, together."}
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[#e6d7c0]">
                  {isRtl
                    ? "זירת ה-VR שלנו לעד 6 שחקנים לוקחת אתכם ואת החברים לעולמות וירטואליים סוחפים למשימות שיתופיות, קרבות ראש בראש והרפתקאות צוות. חברתי כמו באולינג וקולנועי כמו שובר קופות."
                    : "Our 6-player VR arena brings you and your friends into immersive virtual worlds for cooperative missions, head-to-head battles and team adventures. It's as social as bowling and as cinematic as a blockbuster."}
                </p>

                <div className="mt-5 grid grid-cols-3 gap-2.5 text-center">
                  <div className="rounded-xl border border-[#58a6ff]/30 bg-[#1a1822]/85 px-2 py-3">
                    <span className="block font-display text-xl font-extrabold text-[#8fc4ff] tabular-nums">
                      15
                    </span>
                    <span className="text-xs text-[#d6cff0]">
                      {isRtl ? "דקות משחק" : "minutes"}
                    </span>
                  </div>
                  <div className="rounded-xl border border-[#8b6bff]/30 bg-[#1a1822]/85 px-2 py-3">
                    <span className="block font-display text-xl font-extrabold text-[#c2b0ff] tabular-nums">
                      6
                    </span>
                    <span className="text-xs text-[#d6cff0]">
                      {isRtl ? "שחקנים" : "players max"}
                    </span>
                  </div>
                  <div className="rounded-xl border border-[#d9922c]/35 bg-[#201812]/85 px-2 py-3">
                    <span
                      dir="ltr"
                      className="block font-display text-xl font-extrabold text-[#f3be5e] tabular-nums"
                    >
                      8–99
                    </span>
                    <span className="text-xs text-[#dfd0b8]">
                      {isRtl ? "גילאים" : "ages"}
                    </span>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <Button
                    type="button"
                    onClick={() => handlePlanEvent(isRtl ? "סשן VR (15 דקות)" : "VR Arena session (15 min)")}
                    className="tactile-press h-12 rounded-xl bg-[#d9922c] px-5 font-bold text-[#1a120b] hover:bg-[#e8a43e]"
                  >
                    {isRtl ? "הזמינו סשן" : "Book a session"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => scrollToId("parties")}
                    className="tactile-press h-12 rounded-xl border-[#58a6ff]/45 bg-[#1b1a24]/85 px-5 font-bold text-[#e6e0fb] hover:bg-[#242235]"
                  >
                    {isRtl ? "הוסיפו VR למסיבה" : "Add VR to a party"}
                  </Button>
                </div>
              </div>
            </div>
          </section>

          {/* ================================================================
              CHAPTER 4: LASER TAG — TWO-LEVEL ARENA + EMBLA GALLERY + MARQUEE
             ================================================================ */}
          <section
            id="laser-tag"
            className="scroll-rise mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 sm:px-6"
          >
            <div className="grid items-center gap-8 lg:grid-cols-12">
              <div className="flex flex-col gap-5 lg:col-span-5">
                <div className="lodge-timber-glass rounded-[1.8rem] p-6 sm:p-8">
                  <p className="font-hand text-2xl font-bold text-[#f3be5e]">
                    {isRtl ? "שתי קומות · מחסות אמיתיים" : "Two levels, real cover"}
                  </p>
                  <h2 className="mt-1 font-display text-3xl font-extrabold text-[#fbf7ef] sm:text-4xl">
                    {isRtl
                      ? "מתחמשים. מתאחדים. מדליקים את הזירה."
                      : "Suit up. Team up. Light it up."}
                  </h2>
                  <p className="mt-3 text-base leading-relaxed text-[#e6d7c0]">
                    {isRtl
                      ? "זירת הלייזר טאג המעוצבת שלנו כוללת אפודים מקצועיים, ציוד מתקדם וניקוד אלקטרוני. זו פעילות יום ההולדת הכי טובה לגילאי 8–14, אהובה על נוער ומבוגרים, ומגבשת למשרדים וליחידות צה״ל. כבר לא צריך לנסוע שעה כדי לשחק."
                      : "Our themed laser tag arena has professional vests, phasers and electronic scoring. It's the best birthday activity there is for ages 8 to 14, a favorite with teens and young adults, and a team-builder for offices and IDF units. No more driving an hour to play."}
                  </p>
                  <p className="mt-3 text-sm font-semibold text-[#f3be5e]">
                    {isRtl
                      ? "30 דקות למשחק · עד 24 שחקנים · גילאי 6–99 · גובה מינימלי: 120 ס״מ"
                      : "Games are 30 minutes, for up to 24 players. Minimum age: 6. Maximum age: 99. Minimum height: 120 cm."}
                  </p>

                  <div className="mt-6 flex flex-wrap gap-2.5">
                    <Button
                      type="button"
                      onClick={() => handlePlanEvent(isRtl ? "משחק לייזר טאג" : "Laser Tag game")}
                      className="tactile-press h-12 rounded-xl bg-[#d9922c] px-5 font-bold text-[#1a120b] hover:bg-[#e8a43e]"
                    >
                      {isRtl ? "הזמינו משחק" : "Book a game"}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => scrollToId("parties")}
                      className="tactile-press h-12 rounded-xl border-[#c74838]/55 bg-[#261a16]/90 px-4 font-bold text-[#f5efe3] hover:bg-[#35211a]"
                    >
                      {isRtl ? "הוסיפו למסיבה" : "Add laser tag to a party"}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      onClick={() =>
                        handlePlanEvent(
                          isRtl ? "טורנירים וליגות לייזר טאג" : "Laser Tag tournaments & leagues"
                        )
                      }
                      className="tactile-press h-12 rounded-xl px-4 text-sm font-bold text-[#67dfb2] hover:bg-[#32c48d]/12"
                    >
                      {isRtl ? "שאלו על טורנירים וליגות" : "Ask about tournaments and leagues"}
                    </Button>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7">
                <LaserGalleryCarousel lang={lang} />
              </div>
            </div>

            {/* Official Magic UI Marquee showcasing the 17+ game modes */}
            <div className="lodge-timber-glass overflow-clip rounded-2xl py-3">
              <div className="mb-1.5 px-4 text-xs font-bold tracking-wide text-[#f3be5e]">
                {isRtl
                  ? "מעל 17 מצבי משחק כולל:"
                  : "Over 17 game modes including:"}
              </div>
              <Marquee pauseOnHover className="[--duration:36s] [--gap:0.65rem]">
                {LASER_TAG_MODES.map((mode, idx) => (
                  <Badge
                    key={idx}
                    variant="outline"
                    className="whitespace-nowrap border-[#d9922c]/40 bg-[#2a1e16] px-3.5 py-1.5 text-sm font-semibold text-[#f5efe3]"
                  >
                    <span
                      className="me-1.5 inline-block size-2 rounded-full"
                      style={{
                        background:
                          idx % 3 === 0
                            ? "#e84855"
                            : idx % 3 === 1
                            ? "#32c48d"
                            : "#f3be5e",
                      }}
                    />
                    {mode[lang]}
                  </Badge>
                ))}
              </Marquee>
            </div>
          </section>

          {/* ================================================================
              CHAPTER 5: PARTIES, GROUPS, SOLDIERS & CAMPS
             ================================================================ */}
          <section
            id="parties"
            className="scroll-rise mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 sm:px-6"
          >
            <div className="grid items-start gap-8 lg:grid-cols-12">
              <div className="flex flex-col gap-5 lg:col-span-5">
                <div className="lodge-timber-glass rounded-[1.8rem] p-6">
                  <p className="font-hand text-xl font-bold text-[#f3be5e] sm:text-2xl">
                    {isRtl ? "אתם מביאים את העוגה" : "You bring the birthday cake"}
                  </p>
                  <h2 className="mt-1 font-display text-3xl font-extrabold text-[#fbf7ef] sm:text-4xl">
                    {isRtl
                      ? "המסיבה שידברו עליה כל השנה."
                      : "The party they'll talk about all year."}
                  </h2>
                  <p className="mt-3 text-base leading-relaxed text-[#e6d7c0]">
                    {isRtl
                      ? "אנחנו דואגים לבאולינג, למשחקים, לאוכל, לשתייה ולקישוטים — באזור המסיבות השמור שלכם. תביאו את עוגת יום ההולדת, תגיעו ופשוט תחגגו."
                      : "We handle the bowling, the games, the food, the drinks and the decorations, in your own reserved party area. You bring the birthday cake, show up, and celebrate."}
                  </p>
                </div>

                <TiltCard intensity={5}>
                  <figure className="lodge-photo-frame bg-[#1c140e]">
                    <img
                      src={VENUE_IMAGES.partyLoft}
                      alt={
                        isRtl
                          ? "גלריית ימי ההולדת העליונה שצופה אל מסלולי הבאולינג והבר ב-GO.Land"
                          : "Upstairs mezzanine birthday party loft overlooking the bowling lanes and bar at GO.Land"
                      }
                      className="aspect-[16/10] w-full object-cover"
                      loading="lazy"
                    />
                    <figcaption className="relative z-10 bg-[#1c140e]/95 px-4 py-3 text-sm text-[#e6d7c0]">
                      {isRtl
                        ? "גלריית אירועים שמורה מעל המסלולים והבר"
                        : "Reserved upstairs party loft overlooking the lanes & bar"}
                    </figcaption>
                  </figure>
                </TiltCard>
              </div>

              <div className="lg:col-span-7">
                <PackageConfigurator lang={lang} onCheckDate={handlePlanEvent} />
              </div>
            </div>

            {/* Groups, Sponsorships, Soldiers & IDF, Camps */}
            <div id="groups" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card className="lodge-timber-glass flex flex-col justify-between border-0 p-5 text-[#f5efe3]">
                <div className="flex flex-col gap-2">
                  <Building2 className="size-6 text-[#f3be5e]" />
                  <h3 className="font-display text-lg font-extrabold text-[#fbf7ef]">
                    {isRtl ? "קבוצות ובתי ספר" : "Schools & Groups"}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#d9cbb5]">
                    {isRtl
                      ? "מארחים בתי ספר, תנועות נוער, אירועי סוף שנה וארגונים מכל הסוגים."
                      : "We host schools, youth movements, end-of-year events and organizations of every kind."}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="link"
                  onClick={() => handlePlanEvent(isRtl ? "אירוע בית ספר / ארגון" : "School / Youth Group Event")}
                  className="mt-4 inline-flex min-h-[44px] h-auto w-fit items-center p-0 py-2 font-bold text-[#f3be5e]"
                >
                  {isRtl ? "בנו איתנו אירוע ←" : "Plan an afternoon →"}
                </Button>
              </Card>

              <Card className="lodge-timber-glass flex flex-col justify-between border-0 p-5 text-[#f5efe3]">
                <div className="flex flex-col gap-2">
                  <Beer className="size-6 text-[#f3be5e]" />
                  <h3 className="font-display text-lg font-extrabold text-[#fbf7ef]">
                    {isRtl ? "חסויות לעסקים" : "Local Sponsors"}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#d9cbb5]">
                    {isRtl
                      ? "תנו חסות לערב Wine & Bowl או Beer & Bowl, טורניר חודשי או פרסום במסכי הניקוד."
                      : "Sponsor a Wine & Bowl or Beer & Bowl night, monthly tournament, scoring screens or lobby signs."}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="link"
                  onClick={() => handlePlanEvent(isRtl ? "חסות עסקית מקומית" : "Local Business Sponsorship")}
                  className="mt-4 inline-flex min-h-[44px] h-auto w-fit items-center p-0 py-2 font-bold text-[#f3be5e]"
                >
                  {isRtl ? "דברו איתנו ←" : "Ask for options →"}
                </Button>
              </Card>

              <Card className="lodge-timber-glass flex flex-col justify-between border-0 p-5 text-[#f5efe3]">
                <div className="flex flex-col gap-2">
                  <Shield className="size-6 text-[#67dfb2]" />
                  <h3 className="font-display text-lg font-extrabold text-[#fbf7ef]">
                    {isRtl ? "חיילים וצה״ל" : "Soldiers & IDF"}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#d9cbb5]">
                    {isRtl
                      ? "30% הנחה עם תעודת חוגר בתוקף. ימי יחידה וגיבושים ל-20 עד 50 חיילים."
                      : "30% off with valid IDF ID. Unit outings and gibushim for 20 to 50 soldiers."}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="link"
                  onClick={() => setSecondaryPage("soldiers")}
                  className="mt-4 inline-flex min-h-[44px] h-auto w-fit items-center p-0 py-2 font-bold text-[#67dfb2]"
                >
                  {isRtl ? "פרטים מלאים ←" : "See IDF details →"}
                </Button>
              </Card>

              <Card className="lodge-timber-glass flex flex-col justify-between border-0 p-5 text-[#f5efe3]">
                <div className="flex flex-col gap-2">
                  <Tent className="size-6 text-[#f3be5e]" />
                  <h3 className="font-display text-lg font-extrabold text-[#fbf7ef]">
                    {isRtl ? "קייטנות חופש" : "Holiday Camps"}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#d9cbb5]">
                    {isRtl
                      ? "א׳–ה׳ 09:00–12:00 בקיץ, חנוכה ולפני פסח. ₪400 לילד לשבוע."
                      : "Sun–Thu, 9:00 AM–12:00 PM in summer (7 wks), Chanukah & before Pesach. ₪400/week."}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="link"
                  onClick={() => setSecondaryPage("camps")}
                  className="mt-4 inline-flex min-h-[44px] h-auto w-fit items-center p-0 py-2 font-bold text-[#f3be5e]"
                >
                  {isRtl ? "קבוצות גיל ←" : "View grade groups →"}
                </Button>
              </Card>
            </div>
          </section>

          {/* ================================================================
              CHAPTER 6: FOOD & BAR — GLATT KOSHER HEARTH
             ================================================================ */}
          <section
            id="food-bar"
            className="scroll-rise mx-auto grid w-full max-w-6xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-12"
          >
            <div className="lg:col-span-5">
              <TiltCard intensity={6}>
                <figure className="lodge-photo-frame bg-[#1c140e]">
                  <img
                    src={VENUE_IMAGES.kosherBurger}
                    alt={
                      isRtl
                        ? "המבורגר 200 גרם גלאט כשר, נקניקייה, צ׳יפס וטבעות בצל על שולחן עץ"
                        : "Glatt kosher 200g hamburger, hot dog, crispy fries and onion rings served on dark weathered oak"
                    }
                    className="aspect-[4/3] w-full object-cover"
                    loading="lazy"
                  />
                  <figcaption className="relative z-10 flex items-center justify-between gap-2 bg-[#1c140e]/95 px-4 py-3 text-sm text-[#e8dac3]">
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      <Award className="size-4 text-[#f3be5e]" />
                      {isRtl
                        ? "כשר גלאט · מועצה דתית גולן"
                        : "Glatt Kosher · Moatza Datit Golan"}
                    </span>
                  </figcaption>
                </figure>
              </TiltCard>
            </div>

            <div className="lg:col-span-7">
              <Card className="lodge-parchment border-0 p-1 sm:p-2">
                <CardHeader>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-hand text-2xl font-bold text-[#384e3c]">
                        {isRtl ? "מטבח בשרי גלאט ובר" : "Glatt kosher meat kitchen & bar"}
                      </p>
                      <CardTitle className="font-display text-3xl font-extrabold text-[#241a12]">
                        {isRtl
                          ? "אוכל כשר שנעשה לשיתוף."
                          : "Kosher food made for sharing."}
                      </CardTitle>
                    </div>
                    <Badge className="bg-[#384e3c] px-3 py-1 text-xs font-bold text-[#f5efe3] hover:bg-[#384e3c]">
                      <UtensilsCrossed className="me-1 size-3.5" />
                      {isRtl ? "בשרי גלאט" : "Glatt Kosher"}
                    </Badge>
                  </div>
                  <p className="mt-1 text-sm text-[#564538]">
                    {isRtl
                      ? "המטבח הבשרי הגלאט כשר שלנו (בהשגחת מועצה דתית גולן) מגיש בדיוק את מה שבא לכם לאכול בערב יציאה — באזור הישיבה או ישר למסלול. מבוגרים יכולים ליהנות מבירה ויין בבר."
                      : "Our Glatt kosher meat kitchen (certified by Moatza Datit Golan) serves the food you actually want on a night out, in our dining area or delivered right to your lane. Adults can enjoy beer and wine at the bar."}
                  </p>
                </CardHeader>
                <CardContent className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <h3 className="mb-2 font-display text-base font-extrabold text-[#384e3c]">
                      {isRtl ? "מנות עיקריות" : "Main items"}
                    </h3>
                    <Table>
                      <TableBody>
                        {MENU_MAIN.map((item, idx) => (
                          <TableRow key={idx} className="border-[#9c6a3e]/20">
                            <TableCell className="py-2.5 pe-2 text-sm font-semibold text-[#241a12]">
                              {item.name[lang]}
                            </TableCell>
                            <TableCell className="py-2.5 text-end font-display font-extrabold text-[#a63a2b] tabular-nums">
                              {item.price}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  <div>
                    <h3 className="mb-2 font-display text-base font-extrabold text-[#384e3c]">
                      {isRtl ? "תוספות, נשנושים ושתייה" : "Sides, snacks and drinks"}
                    </h3>
                    <Table>
                      <TableBody>
                        {MENU_SIDES.map((item, idx) => (
                          <TableRow key={idx} className="border-[#9c6a3e]/20">
                            <TableCell className="py-2 pe-2 text-sm font-semibold text-[#241a12]">
                              {item.name[lang]}
                            </TableCell>
                            <TableCell className="py-2 text-end font-display font-bold text-[#384e3c] tabular-nums">
                              {item.price}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            </div>
          </section>

          {/* ================================================================
              CHAPTER 7: PRICES, HOURS, CONTACT & CLOSING
             ================================================================ */}
          <section
            id="prices-hours"
            className="scroll-rise mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 sm:px-6"
          >
            <div className="flex flex-col gap-1">
              <p className="font-hand text-2xl font-bold text-[#f3be5e]">
                {isRtl ? "שקוף ופשוט" : "Simple & transparent"}
              </p>
              <h2 className="font-display text-3xl font-extrabold text-[#fbf7ef] sm:text-4xl">
                {isRtl ? "מחירים ושעות פעילות" : "Prices & Hours"}
              </h2>
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
              <Card className="lodge-parchment border-0 lg:col-span-7">
                <CardHeader className="pb-2">
                  <CardTitle className="font-display text-xl font-extrabold text-[#241a12]">
                    {isRtl ? "מחירון פעילויות" : "Activity Prices"}
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-[#9c6a3e]/30 hover:bg-transparent">
                          <TableHead className="text-start font-bold text-[#384e3c]">
                            {isRtl ? "פעילות" : "Activity"}
                          </TableHead>
                          <TableHead className="text-start font-bold text-[#384e3c]">
                            {isRtl ? "מחיר" : "Price"}
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {PRICES_TABLE.map((row, idx) => (
                          <TableRow key={idx} className="border-[#9c6a3e]/20">
                            <TableCell className="font-semibold text-[#241a12]">
                              {row.activity[lang]}
                            </TableCell>
                            <TableCell className="font-bold text-[#a63a2b] tabular-nums">
                              {row.price[lang]}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                  <p className="rounded-xl bg-[#384e3c]/12 px-4 py-3 text-xs leading-relaxed text-[#2d2117] sm:text-sm">
                    <strong>{isRtl ? "שעות שיא: " : "Peak hours: "}</strong>
                    {isRtl
                      ? "ראשון עד חמישי מ-16:00 עד הסגירה, בקרי שישי בקיץ ומוצ״ש בחורף. "
                      : "Sunday to Thursday from 4:00 PM to close, summer Friday mornings, and winter Saturday nights. "}
                    <strong>{isRtl ? "שעות שפל: " : "Off-peak: "}</strong>
                    {isRtl
                      ? "ראשון עד חמישי, 13:00–16:00."
                      : "Sunday to Thursday, 1:00 to 4:00 PM."}
                  </p>
                </CardContent>
              </Card>

              <Card className="lodge-timber-glass border-0 text-[#f5efe3] lg:col-span-5">
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 font-display text-xl font-extrabold text-[#f3be5e]">
                    <Clock className="size-5" />
                    {isRtl ? "שעות פתיחה" : "Opening Hours"}
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                  <div className="flex flex-col gap-3">
                    {HOURS_TABLE.map((row, idx) => (
                      <div
                        key={idx}
                        className="flex flex-col gap-0.5 border-b border-[#d9922c]/20 pb-3 last:border-b-0 last:pb-0"
                      >
                        <span className="font-display text-sm font-bold text-[#f3be5e]">
                          {row.day[lang]}
                        </span>
                        <span className="text-sm text-[#e8dac3] tabular-nums">
                          {row.hours[lang]}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="rounded-xl border border-[#d9922c]/30 bg-[#d9922c]/12 px-4 py-3 text-sm font-semibold text-[#fbf7ef]">
                    {isRtl
                      ? "סגורים בשבתות ובחגי ישראל."
                      : "We are closed on Shabbat and the chagim."}
                  </div>
                </CardContent>
              </Card>
            </div>
          </section>

          {/* CONTACT & CHECK A DATE */}
          <section
            id="contact"
            className="scroll-rise mx-auto w-full max-w-6xl px-4 sm:px-6"
          >
            <div className="grid gap-6 lg:grid-cols-12">
              <Card className="lodge-parchment border-0 p-2 sm:p-3 lg:col-span-7">
                <CardHeader>
                  <p className="font-hand text-2xl font-bold text-[#384e3c]">
                    {isRtl ? "בואו לבקר" : "Come on over"}
                  </p>
                  <CardTitle className="font-display text-3xl font-extrabold text-[#241a12]">
                    {isRtl ? "צרו קשר או בדקו תאריך" : "Contact & Check a Date"}
                  </CardTitle>
                  <p className="text-sm text-[#564538]">
                    {isRtl
                      ? "הזמנות אונליין לימי הולדת, אירועים, VR ולייזר טאג זמינות גם דרך Wix Bookings."
                      : "Online booking for parties, events, VR and laser tag sessions is powered via Wix Bookings."}
                  </p>
                </CardHeader>
                <CardContent>
                  <ContactInquiryForm lang={lang} prefillPlan={prefillPlan} />
                </CardContent>
              </Card>

              <div className="flex flex-col gap-4 lg:col-span-5">
                <Card className="lodge-timber-glass border-0 p-6 text-[#f5efe3]">
                  <h3 className="font-display text-2xl font-extrabold text-[#f3be5e]">
                    <bdi dir="ltr">GO.Land, Katzrin</bdi>
                  </h3>
                  <p className="mt-1 text-base text-[#e6d7c0]">
                    {SITE_META.address[lang]}
                  </p>

                  <Separator className="my-4 bg-[#d9922c]/25" />

                  <div className="flex flex-col gap-2.5 text-sm">
                    <a
                      href={SITE_META.phoneHref}
                      className="tactile-press flex min-h-[48px] items-center gap-3 rounded-xl bg-[#2a1f16] px-4 font-bold text-[#fbf7ef] hover:bg-[#3a2b1e]"
                    >
                      <Phone className="size-4 text-[#f3be5e]" />
                      <span dir="ltr">{SITE_META.phoneDisplay}</span>
                    </a>
                    <a
                      href={SITE_META.whatsappHref}
                      target="_blank"
                      rel="noreferrer"
                      className="tactile-press flex min-h-[48px] items-center gap-3 rounded-xl bg-[#25855a] px-4 font-bold text-[#fbf7ef] hover:bg-[#2b9967]"
                    >
                      <MessageCircle className="size-4" />
                      <span>
                        {isRtl ? "פתחו שיחה ב-WhatsApp" : "Tap to WhatsApp"}
                      </span>
                    </a>
                    <a
                      href={`mailto:${SITE_META.email}`}
                      className="tactile-press flex min-h-[48px] items-center gap-3 rounded-xl border border-[#d9922c]/35 bg-[#201711] px-4 font-semibold text-[#f3be5e]"
                      dir="ltr"
                    >
                      <span>{SITE_META.email}</span>
                    </a>
                  </div>

                  {/* Map Navigation Deep Links (Waze & Google Maps) */}
                  <div className="mt-4 grid grid-cols-2 gap-2.5">
                    <Button
                      asChild
                      className="tactile-press h-12 rounded-xl bg-[#384e3c] font-bold text-[#f5efe3] hover:bg-[#46634b]"
                    >
                      <a href={SITE_META.wazeHref} target="_blank" rel="noreferrer">
                        <MapPin className="size-4" data-icon="inline-start" />
                        Waze
                      </a>
                    </Button>
                    <Button
                      asChild
                      variant="outline"
                      className="tactile-press h-12 rounded-xl border-[#d9922c]/45 bg-[#2a1f16] font-bold text-[#f5efe3] hover:bg-[#3b2c1f]"
                    >
                      <a href={SITE_META.googleMapsHref} target="_blank" rel="noreferrer">
                        <ExternalLink className="size-4" data-icon="inline-start" />
                        Google Maps
                      </a>
                    </Button>
                  </div>

                  {/* Compact Visual Map Card for Delek Mall, Katzrin */}
                  <div className="mt-4 overflow-clip rounded-xl border border-[#d9922c]/25 bg-[#1b140e] p-3">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#d6c5ad]">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[#f3be5e]">
                        <Calendar className="size-3.5" />
                        {isRtl ? "Wix Bookings" : "Wix Bookings Ready"}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="size-3.5" />
                        {isRtl ? "קניון דלק, קצרין" : "Delek Mall, Katzrin"}
                      </span>
                    </div>
                    <iframe
                      title={isRtl ? "מפת קניון דלק קצרין" : "Map of Delek Mall, Katzrin"}
                      src="https://www.openstreetmap.org/export/embed.html?bbox=35.6805%2C32.9875%2C35.7025%2C33.0005&layer=mapnik&marker=32.9935%2C35.6915"
                      className="mt-2 h-40 w-full rounded-lg border border-[#d9922c]/20 grayscale-[20%] sepia-[18%]"
                      loading="lazy"
                    />
                  </div>
                </Card>
              </div>
            </div>
          </section>
        </main>

        {/* ================================================================
            FOOTER — SECONDARY MENU, NEWSLETTER, SOCIALS & COLOPHON
           ================================================================ */}
        <footer className="relative z-10 border-t border-[#d9922c]/25 bg-[#140e0a]/[0.96] pb-32 pt-12 text-[#e6d7c0] backdrop-blur-md md:pb-24">
          <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 sm:px-6">
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="flex flex-col gap-4 lg:col-span-5">
                <div className="flex items-center gap-3">
                  <LodgeCrest className="size-12" />
                  <div>
                    <div className="font-display text-2xl font-extrabold text-[#fbf7ef]">
                      <BrandText text="GO.Land" />
                    </div>
                    <div className="font-hand text-xl text-[#f3be5e]">
                      {SITE_META.tagline[lang]}
                    </div>
                  </div>
                </div>
                <p className="max-w-sm text-sm leading-relaxed text-[#cbbba2]">
                  {isRtl
                    ? "נבנה על ידי שכנים, בשביל שכנים. קניון דלק, קצרין, רמת הגולן."
                    : "Built by neighbors, for neighbors. Delek Mall, Katzrin, Golan Heights."}
                </p>

                {/* Secondary Navigation (About · Soldiers · Camps · Accessibility) */}
                <nav
                  aria-label={isRtl ? "קישורים משניים" : "Secondary navigation"}
                  className="flex flex-wrap gap-2 pt-1"
                >
                  {NAV_SECONDARY.map((item) => {
                    const icon =
                      item.id === "about" ? (
                        <Heart className="size-3.5" />
                      ) : item.id === "soldiers" ? (
                        <Shield className="size-3.5" />
                      ) : item.id === "camps" ? (
                        <Tent className="size-3.5" />
                      ) : (
                        <Accessibility className="size-3.5" />
                      );
                    return (
                      <Button
                        key={item.id}
                        type="button"
                        variant="outline"
                        onClick={() =>
                          setSecondaryPage(item.id as Exclude<SecondaryPageId, null>)
                        }
                        className="tactile-press h-11 rounded-xl border-[#d9922c]/35 bg-[#201711] px-3.5 text-sm font-semibold text-[#f3e6cf] hover:bg-[#312319]"
                      >
                        {icon}
                        <span>{item.label[lang]}</span>
                      </Button>
                    );
                  })}
                </nav>
              </div>

              <div className="lodge-timber-glass rounded-[1.5rem] p-5 sm:p-6 lg:col-span-7">
                <h3 className="mb-1 font-display text-xl font-extrabold text-[#f3be5e]">
                  {OPENING_BANNER.headline[lang]} —{" "}
                  {isRtl ? "ניוזלטר ומועדון ימי הולדת" : "Newsletter & Birthday Club"}
                </h3>
                <p className="mb-4 text-sm text-[#d6c6ae]">
                  {OPENING_BANNER.sub[lang]}
                </p>
                <NewsletterBirthdayForm
                  lang={lang}
                  variant="dark"
                  idPrefix="footer-news"
                />
              </div>
            </div>

            <Separator className="bg-[#d9922c]/20" />

            <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-[#cbb89c] md:pe-44">
              <div className="flex flex-wrap items-center gap-3">
                {SITE_META.socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    dir="ltr"
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2 font-semibold text-[#e6d7c0] hover:text-[#f3be5e]"
                  >
                    <span>{s.label}:</span>
                    <bdi dir="ltr" className="font-bold">{s.handle}</bdi>
                  </a>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono text-[11px] text-[#e8a89f]" dir="ltr">
                  {SITE_META.accessibilityPlaceholder}
                </span>
                <span>·</span>
                <span dir="ltr">© 2026 GO.Land</span>
              </div>
            </div>
          </div>
        </footer>

        {/* Secondary Pages Modal/Drawer (About Us, Soldiers & IDF, Camps, Accessibility) */}
        <SecondaryDrawer
          activePage={secondaryPage}
          onClose={() => setSecondaryPage(null)}
          lang={lang}
          onPlanEvent={handlePlanEvent}
        />
      </div>
    </TooltipProvider>
  );
}

export default App;
