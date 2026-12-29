import Check from "lucide-react-native/icons/check";
import { Pressable, StyleSheet, View } from "react-native";
import { DEFAULT_PRICING_CONFIG } from "@core/config/pricing";
import { formatPlanDuration, formatPlanPrice } from "@core/logic/subscription";
import type { PlanId, SubscriptionPlan } from "@core/models/subscription";
import { AppText } from "@/components/typography";
import { Button } from "@/components/ui";
import { useGo } from "@/lib/navigation";
import { colors, fonts } from "@/theme";

/** Subscription cards. Prices come only from the shared pricing config. */
export function PlanCards({ plans = DEFAULT_PRICING_CONFIG }: { plans?: SubscriptionPlan[] }) {
  const go = useGo();
  return (
    <View style={styles.cards}>
      {plans.map((plan) => (
        <View key={plan.id} style={[styles.card, plan.featured && styles.featured]}>
          <View style={styles.top}>
            <AppText variant="eyebrow">{plan.durationLabel}</AppText>
            {plan.badge ? (
              <View style={plan.featured && styles.badge}>
                <AppText variant="eyebrow" style={[styles.badgeText, plan.featured && { color: colors.ink }]}>
                  {plan.badge}
                </AppText>
              </View>
            ) : null}
          </View>
          <AppText variant="display">{plan.name}</AppText>
          <AppText>{plan.tagline}</AppText>
          <View style={styles.price}>
            <AppText style={styles.amount}>
              {formatPlanPrice(plan)}
              {plan.pricing.priceAmount === null ? null : <AppText> {formatPlanDuration(plan)}</AppText>}
            </AppText>
            <AppText variant="caption">{plan.pricing.billingNote}</AppText>
          </View>
          {plan.features.map((feature) => (
            <View key={feature} style={styles.feature}>
              <Check size={16} color={colors.ember} style={styles.featureIcon} />
              <AppText style={styles.flex}>{feature}</AppText>
            </View>
          ))}
          <Button
            variant={plan.featured ? "primary" : "outline"}
            label="Subscribe"
            hint={`Subscribe to the ${plan.name} plan`}
            onPress={() => go(`/checkout?plan=${plan.id}`)}
          />
          <AppText variant="caption" style={styles.center}>
            Includes a {plan.trialDays}-day free trial
          </AppText>
        </View>
      ))}
    </View>
  );
}

interface PlanPickerProps {
  value: PlanId;
  onChange: (next: PlanId) => void;
  disabled?: boolean;
  /** Show each plan's tagline instead of only its length. */
  detailed?: boolean;
}

export function PlanPicker({ value, onChange, disabled = false, detailed = false }: PlanPickerProps) {
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="Choose a plan" style={[styles.picker, disabled && { opacity: 0.5 }]}>
      {DEFAULT_PRICING_CONFIG.map((plan) => {
        const selected = plan.id === value;
        return (
          <Pressable
            key={plan.id}
            accessibilityRole="radio"
            accessibilityLabel={`${plan.name}, ${plan.durationLabel}, ${formatPlanPrice(plan)}`}
            accessibilityState={{ checked: selected, disabled }}
            disabled={disabled}
            onPress={() => onChange(plan.id)}
            style={[styles.option, selected && styles.featured]}
          >
            <View style={[styles.radio, selected && styles.radioSelected]}>
              {selected ? <Check size={13} strokeWidth={3} color={colors.ink} /> : null}
            </View>
            <View style={styles.flex}>
              <AppText variant="title">{plan.name}</AppText>
              <AppText variant="caption">{plan.durationLabel}</AppText>
              {detailed ? <AppText style={styles.tagline}>{plan.tagline}</AppText> : null}
            </View>
            <AppText style={styles.optionPrice}>{formatPlanPrice(plan)}</AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { textAlign: "center" },
  cards: { gap: 20 },
  card: { gap: 14, padding: 20, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.coal },
  featured: { borderColor: colors.ember, backgroundColor: colors.graphite },
  top: { minHeight: 24, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  badge: { paddingHorizontal: 8, paddingVertical: 4, backgroundColor: colors.ember },
  badgeText: { fontSize: 10, lineHeight: 14, letterSpacing: 1.2, color: colors.fog },
  price: { gap: 8, paddingVertical: 16, borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.line },
  amount: { fontFamily: fonts.display, fontSize: 40, lineHeight: 44, color: colors.bone },
  feature: { flexDirection: "row", gap: 12 },
  featureIcon: { marginTop: 3 },
  picker: { gap: 12 },
  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.coal,
  },
  radio: { width: 22, height: 22, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: colors.smoke, borderRadius: 11 },
  radioSelected: { borderColor: colors.ember, backgroundColor: colors.ember },
  tagline: { marginTop: 4 },
  optionPrice: { fontFamily: fonts.display, fontSize: 24, lineHeight: 28, color: colors.bone },
});
