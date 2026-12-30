"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LogOut, Trash2 } from "lucide-react";
import { PasswordInput } from "@/components/auth/password-input";
import { Panel } from "@/components/console/primitives";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, Input, inputClass } from "@/components/ui/field";
import { validateEmail, validateResetPasswordForm } from "@/core/logic/auth";
import { formatShortDate, type SessionItemDto } from "@/core/models/member-api";
import { UserProfile } from "@/core/models/user";
import { authService } from "@/core/services";
import { memberApi } from "@/lib/member-api";
import { useSession } from "@/lib/use-session";
import { getApiErrorMessage } from "@/lib/web-api";

const LEVELS: UserProfile["fitnessLevel"][] = ["Beginner", "Intermediate", "Advanced"];
const ENVIRONMENTS: UserProfile["preferredEnvironment"][] = ["Gym", "Home", "Hybrid"];

function ProfileFields({ initial }: { initial: UserProfile }) {
  const router = useRouter();
  const [name, setName] = useState(initial.fullName);
  const [fitnessLevel, setFitnessLevel] = useState(initial.fitnessLevel);
  const [preferredEnvironment, setPreferredEnvironment] = useState(initial.preferredEnvironment);
  const [weeklyGoalSessions, setWeeklyGoalSessions] = useState(initial.weeklyGoalSessions);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [newEmail, setNewEmail] = useState("");
  const [emailPassword, setEmailPassword] = useState("");
  const [emailMsg, setEmailMsg] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [emailSaving, setEmailSaving] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [pwdMsg, setPwdMsg] = useState<string | null>(null);
  const [pwdError, setPwdError] = useState<string | null>(null);
  const [pwdSaving, setPwdSaving] = useState(false);

  const [sessions, setSessions] = useState<SessionItemDto[]>([]);
  const [sessionsLoading, setSessionsLoading] = useState(true);
  const [sessionsError, setSessionsError] = useState<string | null>(null);

  const [deletePassword, setDeletePassword] = useState("");
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadSessions = async () => {
    setSessionsLoading(true);
    setSessionsError(null);
    try {
      const res = await memberApi.listSessions();
      setSessions(res.sessions);
    } catch (err) {
      setSessionsError(getApiErrorMessage(err, "Unable to load active sessions."));
    } finally {
      setSessionsLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    memberApi
      .listSessions()
      .then((res) => {
        if (active) {
          setSessions(res.sessions);
          setSessionsError(null);
        }
      })
      .catch((err) => {
        if (active) setSessionsError(getApiErrorMessage(err, "Unable to load active sessions."));
      })
      .finally(() => {
        if (active) setSessionsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const saveProfile = async (event: React.FormEvent) => {
    event.preventDefault();
    setProfileMsg(null);
    setProfileError(null);
    if (name.trim().length < 2) {
      setProfileError("Please enter your full name (at least 2 characters).");
      return;
    }
    setProfileSaving(true);
    try {
      await memberApi.updateProfile({
        name: name.trim(),
        fitnessLevel,
        preferredEnvironment,
        weeklyGoalSessions: Math.max(1, Math.min(7, weeklyGoalSessions)),
      });
      await authService.hydrateSession?.();
      setProfileMsg("Profile preferences saved.");
    } catch (err) {
      setProfileError(getApiErrorMessage(err, "Unable to update profile."));
    } finally {
      setProfileSaving(false);
    }
  };

  const requestEmailUpdate = async (event: React.FormEvent) => {
    event.preventDefault();
    setEmailMsg(null);
    setEmailError(null);
    const err = validateEmail(newEmail);
    if (err) {
      setEmailError(err);
      return;
    }
    if (!emailPassword) {
      setEmailError("Current password is required.");
      return;
    }
    setEmailSaving(true);
    try {
      const res = await memberApi.requestEmailChange({
        newEmail: newEmail.trim(),
        currentPassword: emailPassword,
      });
      setNewEmail("");
      setEmailPassword("");
      setEmailMsg(res.message ?? "Verification sent to your new email address.");
    } catch (e) {
      setEmailError(getApiErrorMessage(e, "Unable to request email change."));
    } finally {
      setEmailSaving(false);
    }
  };

  const updatePassword = async (event: React.FormEvent) => {
    event.preventDefault();
    setPwdMsg(null);
    setPwdError(null);
    if (!currentPassword) {
      setPwdError("Current password is required.");
      return;
    }
    const check = validateResetPasswordForm(newPassword, confirmNewPassword);
    if (!check.valid) {
      setPwdError(check.errors.password ?? check.errors.confirmPassword ?? "Invalid password.");
      return;
    }
    setPwdSaving(true);
    try {
      await memberApi.changePassword({
        currentPassword,
        newPassword,
        confirmNewPassword,
      });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      setPwdMsg("Password changed and all other sessions revoked.");
      await loadSessions();
    } catch (err) {
      setPwdError(getApiErrorMessage(err, "Unable to change password."));
    } finally {
      setPwdSaving(false);
    }
  };

  const revokeSession = async (id: string) => {
    try {
      await memberApi.revokeSession(id);
      await loadSessions();
    } catch (err) {
      setSessionsError(getApiErrorMessage(err, "Unable to revoke session."));
    }
  };

  const logoutEverywhere = async () => {
    try {
      await memberApi.logoutAll();
      await authService.signOut();
      router.replace("/login");
    } catch (err) {
      setSessionsError(getApiErrorMessage(err, "Unable to sign out all devices."));
    }
  };

  const removeAccount = async (event: React.FormEvent) => {
    event.preventDefault();
    setDeleteError(null);
    if (!deletePassword || deleteConfirmation !== "DELETE") {
      setDeleteError('Enter your password and type "DELETE" to confirm.');
      return;
    }
    setDeleting(true);
    try {
      await memberApi.deleteAccount({ currentPassword: deletePassword, confirmation: "DELETE" });
      await authService.signOut();
      router.replace("/");
    } catch (err) {
      setDeleteError(getApiErrorMessage(err, "Unable to delete account."));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-8">
      <form noValidate onSubmit={saveProfile} className="grid gap-6 xl:grid-cols-2">
        <Panel title="Personal details">
          <div className="space-y-5">
            <Field id="profile-name" label="Full name">
              <Input
                id="profile-name"
                autoComplete="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </Field>
            <Field id="profile-email" label="Current email">
              <Input id="profile-email" type="email" value={initial.email} readOnly />
            </Field>
            <p className="text-xs text-smoke">
              Member since: {initial.memberSinceLabel} · Verification:{" "}
              {initial.emailVerified ? "Verified" : "Pending"}
            </p>
          </div>
        </Panel>

        <Panel title="Training preferences">
          <div className="space-y-5">
            <Field id="profile-level" label="Fitness level">
              <select
                id="profile-level"
                value={fitnessLevel}
                onChange={(event) => setFitnessLevel(event.target.value as UserProfile["fitnessLevel"])}
                className={inputClass}
              >
                {LEVELS.map((level) => (
                  <option key={level}>{level}</option>
                ))}
              </select>
            </Field>
            <Field id="profile-environment" label="Where you train">
              <select
                id="profile-environment"
                value={preferredEnvironment}
                onChange={(event) =>
                  setPreferredEnvironment(event.target.value as UserProfile["preferredEnvironment"])
                }
                className={inputClass}
              >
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
                value={weeklyGoalSessions}
                onChange={(event) =>
                  setWeeklyGoalSessions(Math.max(1, Math.min(7, Number(event.target.value) || 1)))
                }
              />
            </Field>
          </div>
        </Panel>

        <div className="flex flex-wrap items-center gap-4 xl:col-span-2">
          <Button type="submit" disabled={profileSaving}>
            {profileSaving ? "Saving…" : "Save preferences"}
          </Button>
          {profileMsg ? <p className="text-sm text-fog">{profileMsg}</p> : null}
          {profileError ? <p className="text-sm text-red-300">{profileError}</p> : null}
        </div>
      </form>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Change email address" description="Requires password confirmation and new email verification">
          <form onSubmit={requestEmailUpdate} className="space-y-4">
            <Field id="new-email" label="New email address">
              <Input id="new-email" type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} />
            </Field>
            <Field id="email-pwd" label="Current password">
              <PasswordInput id="email-pwd" value={emailPassword} onChange={(e) => setEmailPassword(e.target.value)} />
            </Field>
            {emailError ? <p className="text-xs text-red-300">{emailError}</p> : null}
            {emailMsg ? <p className="text-xs text-fog">{emailMsg}</p> : null}
            <Button type="submit" variant="outline" disabled={emailSaving}>
              {emailSaving ? "Submitting…" : "Request email change"}
            </Button>
          </form>
        </Panel>

        <Panel title="Change password" description="New password must be at least 12 characters">
          <form onSubmit={updatePassword} className="space-y-4">
            <Field id="cur-pwd" label="Current password">
              <PasswordInput id="cur-pwd" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
            </Field>
            <Field id="new-pwd" label="New password">
              <PasswordInput id="new-pwd" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
            </Field>
            <Field id="conf-pwd" label="Confirm new password">
              <PasswordInput id="conf-pwd" value={confirmNewPassword} onChange={(e) => setConfirmNewPassword(e.target.value)} />
            </Field>
            {pwdError ? <p className="text-xs text-red-300">{pwdError}</p> : null}
            {pwdMsg ? <p className="text-xs text-fog">{pwdMsg}</p> : null}
            <Button type="submit" variant="outline" disabled={pwdSaving}>
              {pwdSaving ? "Updating…" : "Update password"}
            </Button>
          </form>
        </Panel>
      </div>

      <Panel
        title="Active sessions"
        description="Signed-in devices holding refresh tokens"
        action={
          <Button size="sm" variant="outline" onClick={() => void logoutEverywhere()}>
            <LogOut aria-hidden className="size-3.5" />
            Log out all devices
          </Button>
        }
      >
        {sessionsError ? <p className="mb-3 text-sm text-red-300">{sessionsError}</p> : null}
        {sessionsLoading ? (
          <p className="text-sm text-fog">Loading active sessions…</p>
        ) : sessions.length === 0 ? (
          <p className="text-sm text-fog">No active sessions found.</p>
        ) : (
          <ul className="divide-y divide-line">
            {sessions.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="text-sm font-medium text-bone">
                    {item.deviceLabel}{" "}
                    {item.isCurrent ? <Badge tone="ember">Current</Badge> : null}
                  </p>
                  <p className="mt-0.5 text-xs text-smoke">
                    {item.ipAddressMasked ?? "IP hidden"} · Last active {formatShortDate(item.lastActivityAt)}
                  </p>
                </div>
                {!item.isCurrent ? (
                  <Button size="sm" variant="ghost" onClick={() => void revokeSession(item.id)}>
                    Revoke
                  </Button>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title="Delete account" description="Permanent account closure">
        <form onSubmit={removeAccount} className="grid gap-4 sm:grid-cols-2">
          <Field id="del-pwd" label="Current password">
            <PasswordInput id="del-pwd" value={deletePassword} onChange={(e) => setDeletePassword(e.target.value)} />
          </Field>
          <Field id="del-confirm" label='Type "DELETE" to confirm'>
            <Input id="del-confirm" value={deleteConfirmation} onChange={(e) => setDeleteConfirmation(e.target.value)} />
          </Field>
          <div className="sm:col-span-2">
            {deleteError ? <p className="mb-3 text-xs text-red-300">{deleteError}</p> : null}
            <Button type="submit" variant="outline" disabled={deleting}>
              <Trash2 aria-hidden className="size-3.5" />
              {deleting ? "Deleting…" : "Delete my account"}
            </Button>
          </div>
        </form>
      </Panel>
    </div>
  );
}

export function ProfileForm() {
  const session = useSession();
  if (!session.user) {
    return <div className="h-48 animate-pulse border hairline bg-coal" />;
  }
  return <ProfileFields key={session.user.id + session.user.email} initial={session.user} />;
}
