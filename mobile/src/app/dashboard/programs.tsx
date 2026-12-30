import Check from "lucide-react-native/icons/check";
import Pause from "lucide-react-native/icons/pause";
import Play from "lucide-react-native/icons/play";
import { useCallback, useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import {
  programCoverBySlug,
  type ProgramEnrollmentDto,
  type ProgramSummaryDto,
} from "@core/models/member-api";
import { ConsoleScreen } from "@/components/console";
import { Panel, ProgressBar } from "@/components/dashboard";
import { Section } from "@/components/marketing";
import { AppText } from "@/components/typography";
import { Badge, Button, CardGrid, EmptyState, HeroImage } from "@/components/ui";
import { getMobileErrorMessage, mobileApi } from "@/lib/mobile-api";
import { programsHref, useGo } from "@/lib/navigation";
import { useAuth } from "@/state/auth-store";
import { colors } from "@/theme";

export default function MyProgramsScreen() {
  const go = useGo();
  const { signedIn, restrictedSession } = useAuth();
  const [enrollments, setEnrollments] = useState<ProgramEnrollmentDto[]>([]);
  const [catalogue, setCatalogue] = useState<ProgramSummaryDto[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!signedIn) return;
    setError(null);
    try {
      const [enrRes, catRes] = await Promise.all([mobileApi.listEnrollments(), mobileApi.listPrograms()]);
      setEnrollments(enrRes.enrollments);
      setCatalogue(catRes.programs);
    } catch (err) {
      setError(getMobileErrorMessage(err, "Unable to load your programs."));
    }
  }, [signedIn]);

  useEffect(() => {
    if (!signedIn) return;
    let active = true;
    Promise.all([mobileApi.listEnrollments(), mobileApi.listPrograms()])
      .then(([enrRes, catRes]) => {
        if (!active) return;
        setEnrollments(enrRes.enrollments);
        setCatalogue(catRes.programs);
        setError(null);
      })
      .catch((err) => {
        if (active) setError(getMobileErrorMessage(err, "Unable to load your programs."));
      });
    return () => {
      active = false;
    };
  }, [signedIn]);

  const completeNext = async (program: ProgramEnrollmentDto) => {
    setBusyId(program.id);
    setError(null);
    setFeedback(null);
    try {
      const detail = await mobileApi.getProgramBySlug(program.programSlug);
      const next = detail.program.sessions[program.completedCount] ?? detail.program.sessions[0];
      if (!next) {
        setError("No sessions found on this program.");
        return;
      }
      await mobileApi.completeProgramSession({
        enrollmentId: program.id,
        sessionKey: next.sessionKey,
        durationMinutes: next.estimatedMinutes || 30,
      });
      setFeedback(`Completed "${next.title}".`);
      await load();
    } catch (err) {
      setError(getMobileErrorMessage(err, "Unable to mark session complete."));
    } finally {
      setBusyId(null);
    }
  };

  const setStatus = async (enrollmentId: string, status: "active" | "paused" | "cancelled") => {
    setBusyId(enrollmentId);
    setError(null);
    setFeedback(null);
    try {
      await mobileApi.updateEnrollmentStatus(enrollmentId, status);
      setFeedback(`Program marked ${status}.`);
      await load();
    } catch (err) {
      setError(getMobileErrorMessage(err, "Unable to update enrollment."));
    } finally {
      setBusyId(null);
    }
  };

  const enroll = async (program: ProgramSummaryDto) => {
    setBusyId(program.id);
    setError(null);
    setFeedback(null);
    try {
      await mobileApi.enrollInProgram(program.id);
      setFeedback(`Enrolled in "${program.title}".`);
      await load();
    } catch (err) {
      setError(getMobileErrorMessage(err, "Unable to enroll."));
    } finally {
      setBusyId(null);
    }
  };

  const activeSlugs = new Set(enrollments.filter((e) => e.status !== "cancelled").map((e) => e.programSlug));
  const available = catalogue.filter((item) => !activeSlugs.has(item.slug));

  return (
    <ConsoleScreen
      current="/dashboard/programs"
      title="My programs"
      description="Your active workout programs, session completions, and enrollment controls."
    >
      {error ? <AppText accessibilityRole="alert" style={{ color: colors.danger }}>{error}</AppText> : null}
      {feedback ? <AppText style={{ color: colors.positive }}>{feedback}</AppText> : null}

      {enrollments.length === 0 ? (
        <Panel title="Active enrollments">
          <EmptyState title="No enrolled programs" message="Choose a published program below once your email is verified." />
        </Panel>
      ) : (
        <CardGrid
          items={enrollments}
          keyOf={(program) => program.id}
          render={(program) => {
            const busy = busyId === program.id;
            const finished = program.status === "completed" || program.completedCount >= program.totalSessions;
            return (
              <View style={styles.card}>
                <HeroImage image={programCoverBySlug(program.programSlug, program.programEnvironment)} alt={program.programTitle} />
                <View style={styles.body}>
                  <View style={styles.rowBetween}>
                    <AppText variant="eyebrow">
                      {program.programLevel} · Week {program.currentWeek}
                    </AppText>
                    <Badge color={program.status === "active" ? colors.positive : colors.smoke}>{program.status}</Badge>
                  </View>
                  <AppText variant="display" style={styles.title}>
                    {program.programTitle}
                  </AppText>
                  <View style={styles.counts}>
                    <AppText variant="caption">
                      {program.completedCount} of {program.totalSessions} sessions
                    </AppText>
                    <AppText variant="caption">{program.completionPercent}%</AppText>
                  </View>
                  <View style={styles.bar}>
                    <ProgressBar value={program.completionPercent} label={`${program.programTitle} progress`} />
                  </View>
                  {program.status === "active" ? (
                    <>
                      <Button
                        icon={Check}
                        label={finished ? "Completed" : "Mark session done"}
                        disabled={busy || finished}
                        onPress={() => void completeNext(program)}
                      />
                      <Button
                        variant="outline"
                        icon={Pause}
                        label="Pause program"
                        disabled={busy}
                        onPress={() => void setStatus(program.id, "paused")}
                      />
                    </>
                  ) : null}
                  {program.status === "paused" ? (
                    <Button
                      icon={Play}
                      label="Resume program"
                      disabled={busy}
                      onPress={() => void setStatus(program.id, "active")}
                    />
                  ) : null}
                </View>
              </View>
            );
          }}
        />
      )}

      <Section title="Published backend catalog">
        {available.length === 0 ? (
          <AppText variant="caption">No additional published programs available right now.</AppText>
        ) : (
          <View style={styles.list}>
            {available.map((item) => (
              <View key={item.id} style={styles.catalogCard}>
                <AppText variant="eyebrow">{item.level} · {item.environment}</AppText>
                <AppText variant="title">{item.title}</AppText>
                <AppText variant="caption">{item.summary}</AppText>
                <Button
                  label={restrictedSession ? "Verify email to enroll" : "Enroll"}
                  disabled={restrictedSession || busyId === item.id}
                  onPress={() => void enroll(item)}
                />
              </View>
            ))}
          </View>
        )}
        <Button variant="outline" label="Browse library" onPress={() => go(programsHref())} />
      </Section>
    </ConsoleScreen>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderColor: colors.line, backgroundColor: colors.coal },
  body: { gap: 12, padding: 16 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  title: { fontSize: 30, lineHeight: 32 },
  counts: { flexDirection: "row", justifyContent: "space-between", gap: 12, marginTop: 4 },
  bar: { flexDirection: "row" },
  list: { gap: 12 },
  catalogCard: { gap: 8, padding: 16, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.coal },
});
