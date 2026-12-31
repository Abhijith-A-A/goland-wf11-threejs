import { MessageCircle, Phone, MapPin, Menu, Pause, Play, Globe } from "lucide-react";
import { NAV_MAIN, NAV_SECONDARY, SITE_META, type Lang } from "@/data/siteConfig";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { BrandText, LodgeCrest } from "./BrandText";
import type { SecondaryPageId } from "./SecondaryDrawer";
import { useState } from "react";

/**
 * Sticky Lodge Header with RTL/LTR language switcher, compact main navigation,
 * Pause Motion toggle, and tactile mobile Sheet drawer.
 */
export function LodgeHeader({
  lang,
  onToggleLang,
  paused,
  onTogglePause,
  onNavigate,
  onOpenSecondary,
}: {
  lang: Lang;
  onToggleLang: () => void;
  paused: boolean;
  onTogglePause: () => void;
  onNavigate: (id: string) => void;
  onOpenSecondary: (id: Exclude<SecondaryPageId, null>) => void;
}) {
  const isRtl = lang === "he";
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-3 pt-2.5 sm:px-5 sm:pt-3">
      <div className="lodge-header-bar mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 rounded-2xl px-3 sm:px-4">
        {/* Brand Crest */}
        <button
          type="button"
          onClick={() => onNavigate("hero")}
          className="tactile-press flex min-h-[48px] items-center gap-2.5 rounded-xl px-1 text-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3be5e]"
        >
          <LodgeCrest />
          <div className="flex flex-col leading-none">
            <span className="font-display text-lg font-extrabold text-[#fbf7ef] sm:text-xl">
              <BrandText text={SITE_META.brandName} />
            </span>
            <span className="font-hand text-sm text-[#f3be5e] sm:text-base">
              {SITE_META.tagline[lang]}
            </span>
          </div>
        </button>

        {/* Desktop Nav */}
        <nav
          aria-label={isRtl ? "ניווט ראשי" : "Main navigation"}
          className="hidden items-center gap-0.5 xl:flex"
        >
          {NAV_MAIN.slice(1, 8).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className="tactile-press whitespace-nowrap rounded-lg px-2.5 py-2 text-[13.5px] font-semibold text-[#efe4d2] transition-colors duration-150 hover:bg-[#d9922c]/18 hover:text-[#f3be5e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3be5e]"
            >
              {item.label[lang]}
            </button>
          ))}
        </nav>

        {/* Utilities: Pause Motion + Language Switcher + Mobile Menu */}
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onTogglePause}
            aria-label={
              paused
                ? isRtl
                  ? "המשך תנועת רקע"
                  : "Resume 3D motion"
                : isRtl
                ? "השהה תנועת רקע"
                : "Pause 3D motion"
            }
            title={paused ? (isRtl ? "המשך תנועה" : "Resume motion") : isRtl ? "השהה תנועה" : "Pause motion"}
            className="tactile-press hidden size-11 rounded-xl text-[#efe4d2] hover:bg-[#d9922c]/20 hover:text-[#f3be5e] sm:inline-flex"
          >
            {paused ? <Play className="size-4" /> : <Pause className="size-4" />}
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={onToggleLang}
            aria-label={isRtl ? "Switch language to English" : "החלפת שפה לעברית"}
            className="tactile-press h-11 min-w-[78px] rounded-xl border-[#d9922c]/45 bg-[#2a1f16]/90 px-3 text-xs font-bold text-[#f3be5e] hover:bg-[#3b2b1d]"
          >
            <Globe className="size-3.5" data-icon="inline-start" />
            <span>{isRtl ? "EN" : "עברית"}</span>
          </Button>

          <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
            <SheetTrigger asChild>
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label={isRtl ? "תפריט ניווט" : "Open navigation menu"}
                className="tactile-press size-12 rounded-xl border-[#d9922c]/45 bg-[#2a1f16]/90 text-[#f5efe3] hover:bg-[#3b2b1d] xl:hidden"
              >
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent
              side={isRtl ? "right" : "left"}
              dir={isRtl ? "rtl" : "ltr"}
              className="border-[#d9922c]/30 bg-[#1b140f] text-[#f5efe3]"
            >
              <SheetHeader className="text-start">
                <SheetTitle className="flex items-center gap-2.5 font-display text-xl font-extrabold text-[#f3be5e]">
                  <LodgeCrest className="size-9" />
                  <BrandText text={SITE_META.brandName} />
                </SheetTitle>
              </SheetHeader>

              <div className="mt-5 flex flex-col gap-1">
                {NAV_MAIN.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      onNavigate(item.id);
                    }}
                    className="tactile-press flex min-h-[48px] items-center rounded-xl px-3 text-start text-base font-semibold text-[#f5efe3] transition-colors hover:bg-[#d9922c]/18 hover:text-[#f3be5e]"
                  >
                    {item.label[lang]}
                  </button>
                ))}
              </div>

              <Separator className="my-4 bg-[#d9922c]/25" />

              <div className="flex flex-col gap-1">
                {NAV_SECONDARY.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      onOpenSecondary(item.id as Exclude<SecondaryPageId, null>);
                    }}
                    className="tactile-press flex min-h-[48px] items-center rounded-xl px-3 text-start text-sm font-medium text-[#d8c8b0] transition-colors hover:bg-[#384e3c]/35 hover:text-[#f5efe3]"
                  >
                    {item.label[lang]}
                  </button>
                ))}
              </div>

              <div className="mt-5 flex flex-col gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onTogglePause}
                  className="h-12 w-full justify-start rounded-xl border-[#d9922c]/35 bg-[#261c15] text-[#f5efe3]"
                >
                  {paused ? <Play className="size-4" data-icon="inline-start" /> : <Pause className="size-4" data-icon="inline-start" />}
                  {paused
                    ? isRtl
                      ? "הפעלת תנועת תלת-ממד"
                      : "Resume 3D Motion"
                    : isRtl
                    ? "השהיית תנועת תלת-ממד"
                    : "Pause 3D Motion"}
                </Button>
                <a
                  href={SITE_META.phoneHref}
                  className="tactile-press flex h-12 items-center justify-center gap-2 rounded-xl bg-[#d9922c] text-sm font-bold text-[#1a120b]"
                >
                  <Phone className="size-4" />
                  <span dir="ltr">{SITE_META.phoneDisplay}</span>
                </a>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}

/**
 * Floating WhatsApp button present on EVERY view (brief requirement) +
 * Thumb-friendly mobile bottom action dock for tap-to-call & Waze navigation.
 */
export function FloatingWhatsAppAndDock({ lang }: { lang: Lang }) {
  const isRtl = lang === "he";
  return (
    <>
      {/* Desktop/Tablet Floating WhatsApp Button (mobile uses the bottom quick dock below to avoid duplicate buttons) */}
      <a
        href={SITE_META.whatsappHref}
        target="_blank"
        rel="noreferrer"
        aria-label={isRtl ? "דברו איתנו ב-WhatsApp" : "Chat on WhatsApp"}
        className="tactile-press fixed bottom-6 end-6 z-40 hidden h-14 items-center justify-center gap-2.5 rounded-full border-2 border-[#f5efe3]/30 bg-[#25855a] px-5 text-[#fbf7ef] shadow-[0_14px_30px_-8px_rgba(0,0,0,0.7)] transition-transform duration-200 hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f3be5e] md:inline-flex"
      >
        <MessageCircle className="size-6 shrink-0" />
        <span className="text-sm font-bold">
          {isRtl ? "WhatsApp מהיר" : "WhatsApp"}
        </span>
      </a>

      {/* Thumb-friendly Mobile Quick Dock (Call · Waze · WhatsApp) */}
      <div className="fixed inset-x-3 bottom-2.5 z-30 md:hidden">
        <nav
          aria-label={isRtl ? "פעולות מהירות" : "Quick actions"}
          className="lodge-timber-glass grid grid-cols-3 gap-1.5 rounded-2xl p-1.5"
        >
          <a
            href={SITE_META.phoneHref}
            className="tactile-press flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl bg-[#2a1f16] text-xs font-bold text-[#f5efe3]"
          >
            <Phone className="size-4 text-[#f3be5e]" />
            <span>{isRtl ? "חייגו" : "Call"}</span>
          </a>
          <a
            href={SITE_META.wazeHref}
            target="_blank"
            rel="noreferrer"
            className="tactile-press flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl bg-[#2a1f16] text-xs font-bold text-[#f5efe3]"
          >
            <MapPin className="size-4 text-[#f3be5e]" />
            <span>{isRtl ? "ניווט" : "Waze"}</span>
          </a>
          <a
            href={SITE_META.whatsappHref}
            target="_blank"
            rel="noreferrer"
            className="tactile-press flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl bg-[#25855a] text-xs font-bold text-[#fbf7ef]"
          >
            <MessageCircle className="size-4" />
            <span>WhatsApp</span>
          </a>
        </nav>
      </div>
    </>
  );
}
