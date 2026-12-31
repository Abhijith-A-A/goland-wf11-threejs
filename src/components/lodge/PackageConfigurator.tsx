import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Sparkles, Clock, Users } from "lucide-react";
import { PARTY_PACKAGES, type Lang } from "@/data/siteConfig";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";

type PkgKey = "birthday" | "barMitzvah" | "corporate";

export function PackageConfigurator({
  lang,
  onCheckDate,
}: {
  lang: Lang;
  onCheckDate: (pkgName: string) => void;
}) {
  const isRtl = lang === "he";
  const [selected, setSelected] = useState<PkgKey>("birthday");
  const [addLaserBday, setAddLaserBday] = useState(false);
  const [addLaserBar, setAddLaserBar] = useState(false);
  const [addVrCorp, setAddVrCorp] = useState(false);

  const renderPackage = (key: PkgKey) => {
    const pkg = PARTY_PACKAGES[key];
    const hasAddon =
      key === "birthday"
        ? addLaserBday
        : key === "barMitzvah"
        ? addLaserBar
        : addVrCorp;

    const addonPrice =
      key === "birthday"
        ? PARTY_PACKAGES.birthday.laserTagAddon
        : key === "barMitzvah"
        ? PARTY_PACKAGES.barMitzvah.laserTagAddon
        : PARTY_PACKAGES.corporate.vrAddon;

    const addonLabel =
      key === "corporate"
        ? isRtl
          ? `הוסיפו משחק VR לכל הקבוצה (\u2066+₪${addonPrice}\u2069)`
          : `Add a VR game for the group (+₪${addonPrice})`
        : isRtl
        ? `הוסיפו משחק לייזר טאג לכל הקבוצה (\u2066+₪${addonPrice.toLocaleString()}\u2069)`
        : `Add a laser tag game for the group (+₪${addonPrice.toLocaleString()})`;

    const setAddon =
      key === "birthday"
        ? setAddLaserBday
        : key === "barMitzvah"
        ? setAddLaserBar
        : setAddVrCorp;

    const total = pkg.basePrice + (hasAddon ? addonPrice : 0);

    return (
      <Card className="lodge-parchment border-0 text-[#241a12]">
        <CardHeader className="flex flex-col gap-3 pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="font-display text-2xl font-extrabold text-[#241a12]">
              {pkg.title[lang]}
            </CardTitle>
            <Badge className="bg-[#384e3c] px-3 py-1 text-xs font-semibold text-[#f5efe3] hover:bg-[#384e3c]">
              {isRtl ? "מחיר פתיחה" : "Opening price"}
            </Badge>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-sm font-medium text-[#564538]">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-4 text-[#9c6a3e]" />
              {isRtl ? `${pkg.durationHours} שעות` : `${pkg.durationHours} hours`}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users className="size-4 text-[#9c6a3e]" />
              {isRtl
                ? `עד ${pkg.maxGuests} ${pkg.guestUnit.he}`
                : `Up to ${pkg.maxGuests} ${pkg.guestUnit.en}`}
            </span>
          </div>
        </CardHeader>

        <CardContent className="flex flex-col gap-5">
          <ul className="flex flex-col gap-2.5 text-[15px] text-[#2c2117]">
            {pkg.includes[lang].map((line, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-[#384e3c]/15 text-[#384e3c]">
                  <Check className="size-3.5 stroke-[2.6]" />
                </span>
                <span>{line}</span>
              </li>
            ))}
          </ul>

          <Separator className="bg-[#9c6a3e]/25" />

          {/* Tactile Add-On Toggle */}
          <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#9c6a3e]/30 bg-[#fbf7ef] p-4 shadow-inner">
            <Label
              htmlFor={`addon-${key}`}
              className="flex cursor-pointer flex-col gap-0.5 text-sm font-semibold leading-snug text-[#241a12]"
            >
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="size-4 text-[#d9922c]" />
                {addonLabel}
              </span>
              <span className="text-xs font-normal text-[#665242]">
                {key === "corporate"
                  ? isRtl
                    ? "משחק מציאות מדומה משותף לקבוצה"
                    : "Shared virtual-reality adventure for your team"
                  : isRtl
                  ? "זירה דו-קומתית, 30 דקות של אקשן"
                  : "Two-level arena, 30 minutes of team play"}
              </span>
            </Label>
            <Switch
              id={`addon-${key}`}
              checked={hasAddon}
              onCheckedChange={setAddon}
              className="h-7 w-12 shrink-0 border border-[#9c6a3e]/45 data-[state=checked]:bg-[#d9922c] data-[state=unchecked]:bg-[#d8c9b1] [&_span]:size-5 [&_span]:bg-[#fbf7ef] [&_span]:shadow-md"
            />
          </div>

          {/* Animated Spring Price Readout */}
          <div className="flex items-baseline justify-between gap-3 rounded-2xl bg-[#241a12] px-5 py-4 text-[#f5efe3]">
            <span className="text-sm font-medium text-[#d8c8b0]">
              {isRtl ? "סה״כ משוער לחבילה" : "Estimated package total"}
            </span>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={total}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ type: "spring", stiffness: 320, damping: 26 }}
                className="font-display text-3xl font-extrabold text-[#f3be5e] tabular-nums"
              >
                ₪{total.toLocaleString()}
              </motion.span>
            </AnimatePresence>
          </div>
        </CardContent>

        <CardFooter className="flex flex-col gap-3 pt-2 sm:flex-row">
          <Button
            type="button"
            onClick={() => onCheckDate(pkg.title[lang])}
            className="tactile-press h-12 w-full rounded-xl bg-[#d9922c] text-base font-bold text-[#1a120b] shadow-[0_8px_22px_-6px_rgba(217,146,44,0.65)] hover:bg-[#e7a23c]"
          >
            {key === "corporate"
              ? isRtl
                ? "תכננו אירוע צוות"
                : "Plan a Group Event"
              : isRtl
              ? "בדקו תאריך פנוי"
              : "Check a Date"}
          </Button>
        </CardFooter>
      </Card>
    );
  };

  return (
    <Tabs
      value={selected}
      onValueChange={(v) => setSelected(v as PkgKey)}
      dir={isRtl ? "rtl" : "ltr"}
      className="flex flex-col gap-4"
    >
      <TabsList className="grid h-auto w-full grid-cols-3 gap-1.5 rounded-2xl border border-[#d9922c]/30 bg-[#201711]/90 p-1.5">
        <TabsTrigger
          value="birthday"
          className="relative min-h-[48px] rounded-xl px-2 py-2.5 text-xs font-bold text-[#e7d7be] data-[state=active]:bg-transparent data-[state=active]:text-[#1a120b] sm:text-sm"
        >
          {selected === "birthday" && (
            <motion.span
              layoutId="party-tab-pill"
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              className="absolute inset-0 rounded-xl bg-[#d9922c] shadow-[0_6px_18px_-4px_rgba(217,146,44,0.6)]"
            />
          )}
          <span className="relative z-10">{isRtl ? "יום הולדת" : "Birthday"}</span>
        </TabsTrigger>
        <TabsTrigger
          value="barMitzvah"
          className="relative min-h-[48px] rounded-xl px-2 py-2.5 text-xs font-bold text-[#e7d7be] data-[state=active]:bg-transparent data-[state=active]:text-[#1a120b] sm:text-sm"
        >
          {selected === "barMitzvah" && (
            <motion.span
              layoutId="party-tab-pill"
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              className="absolute inset-0 rounded-xl bg-[#d9922c] shadow-[0_6px_18px_-4px_rgba(217,146,44,0.6)]"
            />
          )}
          <span className="relative z-10">{isRtl ? "בר/בת מצווה" : "Bar Mitzvah"}</span>
        </TabsTrigger>
        <TabsTrigger
          value="corporate"
          className="relative min-h-[48px] rounded-xl px-2 py-2.5 text-xs font-bold text-[#e7d7be] data-[state=active]:bg-transparent data-[state=active]:text-[#1a120b] sm:text-sm"
        >
          {selected === "corporate" && (
            <motion.span
              layoutId="party-tab-pill"
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              className="absolute inset-0 rounded-xl bg-[#d9922c] shadow-[0_6px_18px_-4px_rgba(217,146,44,0.6)]"
            />
          )}
          <span className="relative z-10">{isRtl ? "אירוע חברה" : "Corporate"}</span>
        </TabsTrigger>
      </TabsList>

      <TabsContent value="birthday" className="mt-0">
        {renderPackage("birthday")}
      </TabsContent>
      <TabsContent value="barMitzvah" className="mt-0">
        {renderPackage("barMitzvah")}
      </TabsContent>
      <TabsContent value="corporate" className="mt-0">
        {renderPackage("corporate")}
      </TabsContent>
    </Tabs>
  );
}
