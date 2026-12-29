"use client";

import { useState } from "react";
import { Panel } from "@/components/console/primitives";
import { Button } from "@/components/ui/button";
import { Field, Input, inputClass } from "@/components/ui/field";
import { DEMO_USER } from "@/core/data/dashboard-demo";
import { validateEmail } from "@/core/logic/auth";
import { UserProfile } from "@/core/models/user";
import { useSession } from "@/lib/use-session";

const LEVELS: UserProfile["fitnessLevel"][] = ["Beginner", "Intermediate", "Advanced"];
const ENVIRONMENTS: UserProfile["preferredEnvironment"][] = ["Gym", "Home", "Hybrid"];

function ProfileFields({ initial }: { initial: UserProfile }) {
  const [profile, setProfile] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);

  const update = <K extends keyof UserProfile>(key: K, value: UserProfile[K]) => {
    setSaved(false);
    setProfile((current) => ({ ...current, [key]: value }));
  };

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (profile.fullName.trim().length < 2) next.fullName = "Please enter your full name.";
    const emailError = validateEmail(profile.email);
    if (emailError) next.email = emailError;
    setErrors(next);
    setSaved(Object.keys(next).length === 0);
  };

  return (
    <form noValidate onSubmit={onSubmit} className="grid gap-6 xl:grid-cols-2">
      <Panel title="Personal details">
        <div className="space-y-5">
          <Field id="profile-name" label="Full name" error={errors.fullName}>
            <Input id="profile-name" autoComplete="name" value={profile.fullName} onChange={(event) => update("fullName", event.target.value)} invalid={Boolean(errors.fullName)} />
          </Field>
          <Field id="profile-email" label="Email" error={errors.email}>
            <Input id="profile-email" type="email" autoComplete="email" value={profile.email} onChange={(event) => update("email", event.target.value)} invalid={Boolean(errors.email)} />
          </Field>
          <p className="text-xs text-smoke">Member since: {profile.memberSinceLabel}</p>
        </div>
      </Panel>

      <Panel title="Training preferences">
        <div className="space-y-5">
          <Field id="profile-level" label="Fitness level">
            <select id="profile-level" value={profile.fitnessLevel} onChange={(event) => update("fitnessLevel", event.target.value as UserProfile["fitnessLevel"])} className={inputClass}>
              {LEVELS.map((level) => (
                <option key={level}>{level}</option>
              ))}
            </select>
          </Field>
          <Field id="profile-environment" label="Where you train">
            <select id="profile-environment" value={profile.preferredEnvironment} onChange={(event) => update("preferredEnvironment", event.target.value as UserProfile["preferredEnvironment"])} className={inputClass}>
              {ENVIRONMENTS.map((environment) => (
                <option key={environment}>{environment}</option>
              ))}
            </select>
          </Field>
          <Field id="profile-goal" label="Weekly session goal" hint="Between 1 and 7 sessions per week.">
            <Input
              id="profile-goal"
              type="number"
              min={1}
              max={7}
              value={profile.weeklyGoalSessions}
              onChange={(event) => update("weeklyGoalSessions", Math.max(1, Math.min(7, Number(event.target.value) || 1)))}
            />
          </Field>
        </div>
      </Panel>

      <div className="flex flex-wrap items-center gap-4 xl:col-span-2">
        <Button type="submit">Save changes</Button>
        <p role="status" aria-live="polite" className="text-sm text-fog">
          {saved ? "Checked. Accounts are not live yet, so changes are not stored after you leave this page." : ""}
        </p>
      </div>
    </form>
  );
}

export function ProfileForm() {
  const session = useSession();
  const user = session.user ?? DEMO_USER;
  // Re-mount when the demo session changes so the form picks up the signed-in profile.
  return <ProfileFields key={user.email} initial={user} />;
}
