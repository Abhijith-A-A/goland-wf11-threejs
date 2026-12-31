import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Cake, Mail, Send } from "lucide-react";
import { toast } from "sonner";
import {
  BIRTHDAY_MONTHS,
  SITE_META,
  type Lang,
} from "@/data/siteConfig";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

function validEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

/**
 * Newsletter + Optional Birthday Club sign-up (shared by Home Banner & Footer).
 * Routes inquiries to alan@go-land.co.il via validated confirmation + mailto fallback.
 */
export function NewsletterBirthdayForm({
  lang,
  variant = "parchment",
  idPrefix = "news",
}: {
  lang: Lang;
  variant?: "parchment" | "dark";
  idPrefix?: string;
}) {
  const isRtl = lang === "he";
  const isDark = variant === "dark";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [joinClub, setJoinClub] = useState(false);
  const [birthMonth, setBirthMonth] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !validEmail(email)) {
      setError(
        isRtl
          ? "נא להזין שם וכתובת אימייל תקינה."
          : "Please enter your name and a valid email address."
      );
      return;
    }
    setError("");
    setSubmitted(true);
    toast.success(
      isRtl
        ? `תודה ${name}! נרשמתם לרשימת GO.Land (${SITE_META.email}).`
        : `Welcome ${name}! You're on the GO.Land list (${SITE_META.email}).`
    );
  };

  if (submitted) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
        className="flex flex-col gap-2 rounded-2xl border border-[#384e3c]/40 bg-[#384e3c]/18 p-5"
      >
        <div className="flex items-center gap-2 text-base font-bold text-[#f3be5e]">
          <CheckCircle2 className="size-5 shrink-0 text-[#32c48d]" />
          <span className={isDark ? "text-[#f5efe3]" : "text-[#241a12]"}>
            {isRtl ? "אתם ברשימה!" : "You're on the list!"}
          </span>
        </div>
        <p className={isDark ? "text-sm text-[#e0d2bc]" : "text-sm text-[#4a3b2f]"}>
          {isRtl
            ? `הפנייה הוכנה עבור ${SITE_META.email}${
                joinClub && birthMonth ? " (כולל מועדון ימי ההולדת)" : ""
              }.`
            : `Your signup has been prepared for ${SITE_META.email}${
                joinClub && birthMonth ? " (Birthday Club included)" : ""
              }.`}
        </p>
        <a
          href={`mailto:${SITE_META.email}?subject=${encodeURIComponent(
            "GO.Land Newsletter / Birthday Club"
          )}&body=${encodeURIComponent(
            `Name: ${name}\nEmail: ${email}\nPhone: ${phone}\nBirthday Club: ${
              joinClub ? `Yes (Month: ${birthMonth || "TBD"})` : "No"
            }`
          )}`}
          className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-[#d9922c] underline underline-offset-4"
        >
          <Mail className="size-4" />
          {isRtl ? "שלחו עכשיו גם במייל" : "Open email copy to alan@go-land.co.il"}
        </a>
      </motion.div>
    );
  }

  const inputClass = isDark
    ? "h-12 rounded-xl border-[#d9922c]/30 bg-[#17110d]/90 text-[#f5efe3] placeholder:text-[#b4a48e]"
    : "h-12 rounded-xl border-[#9c6a3e]/40 bg-[#fbf7ef] text-[#241a12] placeholder:text-[#7c6956]";

  const labelClass = isDark
    ? "text-sm font-semibold text-[#efe4d2]"
    : "text-sm font-semibold text-[#2b2017]";

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${idPrefix}-name`} className={labelClass}>
            {isRtl ? "שם מלא" : "Name"}
          </Label>
          <Input
            id={`${idPrefix}-name`}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={isRtl ? "לדוגמה: דנה כהן" : "Your name"}
            className={inputClass}
            required
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${idPrefix}-email`} className={labelClass}>
            {isRtl ? "אימייל" : "Email"}
          </Label>
          <Input
            id={`${idPrefix}-email`}
            type="email"
            dir="ltr"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            className={inputClass}
            required
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${idPrefix}-phone`} className={labelClass}>
            {isRtl ? "טלפון" : "Phone"}
          </Label>
          <Input
            id={`${idPrefix}-phone`}
            type="tel"
            dir="ltr"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="050-000-0000"
            className={inputClass}
          />
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <Checkbox
            id={`${idPrefix}-club`}
            checked={joinClub}
            onCheckedChange={(v) => setJoinClub(v === true)}
            className="size-5 border-[#d9922c] data-[state=checked]:bg-[#d9922c] data-[state=checked]:text-[#1a120b]"
          />
          <Label
            htmlFor={`${idPrefix}-club`}
            className={`inline-flex cursor-pointer items-center gap-2 text-sm font-semibold ${
              isDark ? "text-[#f3e7d3]" : "text-[#2b2017]"
            }`}
          >
            <Cake className="size-4 text-[#d9922c]" />
            {isRtl ? "הצטרפות למועדון ימי ההולדת" : "Join the Birthday Club"}
          </Label>
        </div>

        <AnimatePresence initial={false}>
          {joinClub && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
              className="overflow-hidden"
            >
              <div className="flex flex-col gap-1.5 pt-1 sm:max-w-[260px]">
                <Label htmlFor={`${idPrefix}-month`} className={labelClass}>
                  {isRtl ? "חודש יום ההולדת של הילד/ה" : "Child's birthday month"}
                </Label>
                <Select value={birthMonth} onValueChange={setBirthMonth} dir={isRtl ? "rtl" : "ltr"}>
                  <SelectTrigger id={`${idPrefix}-month`} className={inputClass}>
                    <SelectValue
                      placeholder={isRtl ? "בחרו חודש" : "Select month"}
                    />
                  </SelectTrigger>
                  <SelectContent className="border-[#d9922c]/30 bg-[#221912] text-[#f5efe3]">
                    <SelectGroup>
                      {BIRTHDAY_MONTHS.map((m) => (
                        <SelectItem key={m.value} value={m.value}>
                          {isRtl ? m.he : m.en}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {error ? (
        <p className="text-sm font-semibold text-[#e05242]" role="alert">
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          type="submit"
          className="tactile-press h-12 rounded-xl bg-[#d9922c] px-6 text-base font-bold text-[#1a120b] shadow-[0_8px_22px_-8px_rgba(217,146,44,0.7)] hover:bg-[#eab049]"
        >
          <Send className="size-4" data-icon="inline-start" />
          {isRtl ? "הצטרפו לרשימה" : "Join Our List"}
        </Button>
        <span className={`text-xs ${isDark ? "text-[#ccbda9]" : "text-[#635040]"}`}>
          {isRtl ? `נשלח אל ${SITE_META.email}` : `Sends to ${SITE_META.email}`}
        </span>
      </div>
    </form>
  );
}

/**
 * Contact & Party Date Inquiry Form targeting alan@go-land.co.il
 */
export function ContactInquiryForm({
  lang,
  prefillPlan = "",
}: {
  lang: Lang;
  prefillPlan?: string;
}) {
  const isRtl = lang === "he";
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [plan, setPlan] = useState(prefillPlan);
  const [date, setDate] = useState("");
  const [guestCount, setGuestCount] = useState("");
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState("");

  React.useEffect(() => {
    if (prefillPlan) setPlan(prefillPlan);
  }, [prefillPlan]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      setErr(
        isRtl
          ? "נא להזין שם ומספר טלפון לחזרה."
          : "Please enter your name and phone number."
      );
      return;
    }
    if (email.trim() && !validEmail(email)) {
      setErr(
        isRtl ? "כתובת האימייל אינה תקינה." : "Please check your email address."
      );
      return;
    }
    setErr("");
    setSent(true);
    toast.success(
      isRtl
        ? `הפנייה שלכם נשלחה ל-${SITE_META.email}!`
        : `Inquiry ready for ${SITE_META.email}!`
    );
  };

  if (sent) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
        className="flex flex-col gap-3 rounded-2xl border border-[#384e3c]/40 bg-[#384e3c]/16 p-6 text-[#241a12]"
      >
        <div className="flex items-center gap-2 font-display text-xl font-bold text-[#241a12]">
          <CheckCircle2 className="size-6 text-[#384e3c]" />
          {isRtl ? "תודה! קיבלנו את הפרטים" : "Thanks! We got your note"}
        </div>
        <p className="text-sm text-[#4a3b2f]">
          {isRtl
            ? `הפרטים שלכם מוכנים לשליחה ישירה אל ${SITE_META.email}. נחזור אליכם בהקדם.`
            : `Your inquiry for "${plan || "GO.Land visit"}" is ready to send to ${SITE_META.email}.`}
        </p>
        <div className="flex flex-wrap gap-3">
          <a
            href={`mailto:${SITE_META.email}?subject=${encodeURIComponent(
              `GO.Land Inquiry: ${plan || "Event / Visit"}`
            )}&body=${encodeURIComponent(
              `Name: ${name}\nPhone: ${phone}\nEmail: ${email}\nPlanning: ${plan}\nPreferred Date: ${date}\nGuests/Children: ${guestCount}`
            )}`}
            className="tactile-press inline-flex h-12 items-center gap-2 rounded-xl bg-[#384e3c] px-5 text-sm font-bold text-[#f5efe3]"
          >
            <Mail className="size-4" />
            {isRtl ? "שליחה באימייל" : "Send via Email"}
          </a>
          <Button
            type="button"
            variant="outline"
            onClick={() => setSent(false)}
            className="h-12 rounded-xl border-[#9c6a3e]/50 text-[#241a12]"
          >
            {isRtl ? "פנייה נוספת" : "Send another"}
          </Button>
        </div>
      </motion.div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="contact-name" className="text-sm font-semibold text-[#2b2017]">
            {isRtl ? "שם מלא *" : "Name *"}
          </Label>
          <Input
            id="contact-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={isRtl ? "השם שלכם" : "Full name"}
            className="h-12 rounded-xl border-[#9c6a3e]/40 bg-[#fbf7ef] text-[#241a12]"
            required
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="contact-phone" className="text-sm font-semibold text-[#2b2017]">
            {isRtl ? "טלפון *" : "Phone *"}
          </Label>
          <Input
            id="contact-phone"
            type="tel"
            dir="ltr"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+972-5x-xxx-xxxx"
            className="h-12 rounded-xl border-[#9c6a3e]/40 bg-[#fbf7ef] text-[#241a12]"
            required
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="contact-email" className="text-sm font-semibold text-[#2b2017]">
            {isRtl ? "אימייל" : "Email"}
          </Label>
          <Input
            id="contact-email"
            type="email"
            dir="ltr"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            className="h-12 rounded-xl border-[#9c6a3e]/40 bg-[#fbf7ef] text-[#241a12]"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="contact-date" className="text-sm font-semibold text-[#2b2017]">
            {isRtl ? "תאריך מועדף" : "Preferred date"}
          </Label>
          <Input
            id="contact-date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="h-12 rounded-xl border-[#9c6a3e]/40 bg-[#fbf7ef] text-[#241a12]"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <Label htmlFor="contact-plan" className="text-sm font-semibold text-[#2b2017]">
            {isRtl ? "מה מתכננים?" : "What you're planning"}
          </Label>
          <Textarea
            id="contact-plan"
            value={plan}
            onChange={(e) => setPlan(e.target.value)}
            placeholder={
              isRtl
                ? "יום הולדת, בר מצווה, ערב צוות, ביקור משפחתי, ספונסר..."
                : "Birthday party, bar mitzvah, corporate outing, IDF unit, camp, sponsor..."
            }
            className="min-h-[84px] rounded-xl border-[#9c6a3e]/40 bg-[#fbf7ef] text-[#241a12]"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="contact-guests" className="text-sm font-semibold text-[#2b2017]">
            {isRtl ? "מספר משתתפים" : "Number of guests"}
          </Label>
          <Input
            id="contact-guests"
            type="number"
            min={1}
            max={250}
            value={guestCount}
            onChange={(e) => setGuestCount(e.target.value)}
            placeholder={isRtl ? "לדוגמה: 20" : "e.g. 20"}
            className="h-12 rounded-xl border-[#9c6a3e]/40 bg-[#fbf7ef] text-[#241a12] tabular-nums"
          />
        </div>
      </div>

      {err ? (
        <p className="text-sm font-semibold text-[#a63a2b]" role="alert">
          {err}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          type="submit"
          className="tactile-press h-12 rounded-xl bg-[#384e3c] px-7 text-base font-bold text-[#f5efe3] shadow-[0_10px_24px_-8px_rgba(56,78,60,0.6)] hover:bg-[#46634b]"
        >
          <Send className="size-4" data-icon="inline-start" />
          {isRtl ? "שלחו פנייה" : "Send Inquiry"}
        </Button>
        <span className="text-xs text-[#635040]">
          {isRtl ? `יעד הפנייה: ${SITE_META.email}` : `Every form sends to ${SITE_META.email}`}
        </span>
      </div>
    </form>
  );
}
