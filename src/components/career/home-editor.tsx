"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Briefcase, Lock, Upload } from "lucide-react";
import { toast } from "sonner";
import { PremiumCard, PrimaryButton, SecondaryButton } from "@/components/career/shell";
import { FadeIn } from "@/components/career/motion";
import { TagInput } from "@/components/forms/tag-input";
import { useCareer } from "@/contexts/career-context";
import { CITY_OPTIONS } from "@/lib/mock/career-data";
import { MAX_PROFILE_EDITS, type EmploymentType } from "@/types/career";
import { cn } from "@/lib/utils";

function Chip({
  active,
  label,
  onClick,
  disabled,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active}
      className={cn(
        "rounded-full border px-4 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-60",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-card text-foreground hover:border-primary/30"
      )}
    >
      {label}
    </button>
  );
}

const inputCls =
  "mt-2 h-11 w-full rounded-2xl border border-border bg-card px-4 text-sm outline-none focus:border-primary/40 disabled:cursor-not-allowed disabled:opacity-60";

const sameList = (a: string[], b: string[]) =>
  a.length === b.length && a.every((v, i) => v === b[i]);

/** Home page for users who finished onboarding: edit profile data, limited to MAX_PROFILE_EDITS saves. */
export function HomeEditor() {
  const router = useRouter();
  const { t, locale, profile, editsLeft, saveProfile, saving } = useCareer();
  const analysis = profile.analysis;
  const locked = editsLeft <= 0;

  const [name, setName] = useState(analysis?.name ?? "");
  const [years, setYears] = useState(String(analysis?.yearsExperience ?? 0));
  const [titles, setTitles] = useState(profile.jobTitles);
  const [skills, setSkills] = useState(analysis?.skills ?? []);
  const [cities, setCities] = useState(profile.location.cities);
  const [types, setTypes] = useState<EmploymentType[]>(profile.location.employmentTypes);

  const yearsNum = Math.max(0, Math.min(60, Number(years) || 0));

  const changed = useMemo(
    () =>
      name.trim() !== (analysis?.name ?? "") ||
      yearsNum !== (analysis?.yearsExperience ?? 0) ||
      !sameList(titles, profile.jobTitles) ||
      !sameList(skills, analysis?.skills ?? []) ||
      !sameList(cities, profile.location.cities) ||
      !sameList(types, profile.location.employmentTypes),
    [name, yearsNum, titles, skills, cities, types, analysis, profile]
  );

  const toggle = <T extends string>(list: T[], value: T, setter: (v: T[]) => void) =>
    setter(list.includes(value) ? list.filter((i) => i !== value) : [...list, value]);

  async function handleSave() {
    if (locked) return;
    if (!changed) {
      toast.message(t.home.noChanges);
      return;
    }
    try {
      await saveProfile({
        analysis: analysis
          ? { ...analysis, name: name.trim(), yearsExperience: yearsNum, skills }
          : analysis,
        jobTitles: titles,
        location: { ...profile.location, cities, employmentTypes: types },
        profileEditsUsed: (profile.profileEditsUsed ?? 0) + 1,
      });
      toast.success(t.home.saved);
      router.push("/onboarding/search");
    } catch {
      toast.error(t.auth.errorGeneric);
    }
  }

  return (
    <div className="space-y-6">
      <FadeIn>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              {t.home.greeting}
              {analysis?.name ? `${locale === "ar" ? "، " : ", "}${analysis.name}` : ""}
            </h1>
            <p className="mt-3 max-w-xl text-muted-foreground">{t.home.subtitle}</p>
          </div>
          <PrimaryButton href="/jobs" className="shrink-0">
            <Briefcase className="me-2 size-[18px]" strokeWidth={2} />
            {t.welcome.viewJobs}
          </PrimaryButton>
        </div>
      </FadeIn>

      <div
        className={cn(
          "flex flex-wrap items-center gap-3 rounded-2xl border px-5 py-4 text-sm",
          locked ? "border-destructive/40 bg-destructive/5" : "border-border bg-card"
        )}
        role="status"
      >
        {locked ? <Lock className="size-[18px] text-destructive" strokeWidth={2} /> : null}
        <span className="font-semibold">
          {editsLeft} {t.home.editsLeft} {MAX_PROFILE_EDITS}
        </span>
        <span className="text-muted-foreground">{locked ? t.home.noEditsLeft : t.home.editNote}</span>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <PremiumCard className="space-y-4">
          <h2 className="text-lg font-semibold">{t.home.personal}</h2>
          <div>
            <label htmlFor="home-name" className="block text-sm font-medium">{t.home.name}</label>
            <input id="home-name" value={name} disabled={locked} onChange={(e) => setName(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label htmlFor="home-years" className="block text-sm font-medium">{t.home.years}</label>
            <input id="home-years" type="number" min={0} max={60} inputMode="numeric" value={years} disabled={locked} onChange={(e) => setYears(e.target.value)} className={cn(inputCls, "max-w-[10rem]")} />
          </div>
        </PremiumCard>

        <PremiumCard className="space-y-4">
          <h2 className="text-lg font-semibold">{t.home.resume}</h2>
          <p className="text-sm text-muted-foreground">{t.home.resumeHint}</p>
          {locked ? (
            <SecondaryButton disabled>
              <Upload className="me-2 size-[18px]" strokeWidth={2} />
              {t.home.uploadNew}
            </SecondaryButton>
          ) : (
            <SecondaryButton href="/upload?replace=1">
              <Upload className="me-2 size-[18px]" strokeWidth={2} />
              {t.home.uploadNew}
            </SecondaryButton>
          )}
        </PremiumCard>

        <PremiumCard className="space-y-5">
          <div>
            <h2 className="mb-3 text-lg font-semibold">{t.home.titles}</h2>
            <fieldset disabled={locked} className="disabled:opacity-60">
              <TagInput tags={titles} onChange={setTitles} placeholder={t.home.addTitle} />
            </fieldset>
          </div>
          <div>
            <h2 className="mb-3 text-lg font-semibold">{t.home.skills}</h2>
            <fieldset disabled={locked} className="disabled:opacity-60">
              <TagInput tags={skills} onChange={setSkills} placeholder={t.home.addSkill} />
            </fieldset>
          </div>
        </PremiumCard>

        <PremiumCard className="space-y-5">
          <h2 className="text-lg font-semibold">{t.home.location}</h2>
          <div className="flex flex-wrap gap-2">
            {CITY_OPTIONS.map((c) => (
              <Chip key={c} label={c} active={cities.includes(c)} disabled={locked} onClick={() => toggle(cities, c, setCities)} />
            ))}
          </div>
          <div className="flex flex-wrap gap-2 border-t border-border pt-5">
            {(["remote", "hybrid", "onsite"] as const).map((type) => (
              <Chip key={type} label={t.location[type]} active={types.includes(type)} disabled={locked} onClick={() => toggle(types, type, setTypes)} />
            ))}
          </div>
        </PremiumCard>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <PrimaryButton onClick={handleSave} disabled={locked || saving || !changed}>
          {saving ? t.common.loading : t.home.save}
        </PrimaryButton>
      </div>
    </div>
  );
}
