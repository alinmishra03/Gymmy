import RotateCcw from "lucide-react-native/icons/rotate-ccw";
import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { DEFAULT_PRICING_CONFIG } from "@core/config/pricing";
import { formatPlanPrice } from "@core/logic/subscription";
import { ConsoleScreen } from "@/components/console";
import { Panel } from "@/components/dashboard";
import { TextField } from "@/components/forms";
import { Section } from "@/components/marketing";
import { PlanCards } from "@/components/plans";
import { Button, Notice } from "@/components/ui";

const START = Object.fromEntries(DEFAULT_PRICING_CONFIG.map((plan) => [plan.id, String(plan.pricing.priceAmount ?? "")]));

/** Keeps digits and one decimal point with up to two decimals. */
function cleanPrice(text: string): string {
  return text.replace(",", ".").replace(/[^\d.]/g, "").match(/^\d{0,7}(\.\d{0,2})?/)?.[0] ?? "";
}

export default function AdminPricingScreen() {
  // Typed text is kept as is, so a half-finished value such as "49." stays editable.
  const [draft, setDraft] = useState<Record<string, string>>(START);
  const plans = DEFAULT_PRICING_CONFIG.map((plan) => {
    const amount = Number.parseFloat(draft[plan.id]);
    return { ...plan, pricing: { ...plan.pricing, priceAmount: Number.isNaN(amount) ? null : amount } };
  });

  return (
    <ConsoleScreen
      area="admin"
      current="/admin/pricing"
      title="Pricing management"
      description="Try out prices for each plan and see how the subscription cards will look."
    >
      <Panel title="Plan prices" description="Leave a field empty to preview a plan without a price">
        <View style={styles.body}>
          {plans.map((plan) => (
            <TextField
              key={plan.id}
              label={`${plan.name} (${plan.pricing.currencyCode})`}
              hint={`Shown as: ${formatPlanPrice(plan)} · ${plan.durationLabel}`}
              keyboardType="decimal-pad"
              placeholder={plan.pricing.displayPlaceholder}
              value={draft[plan.id]}
              onChangeText={(text) => setDraft((current) => ({ ...current, [plan.id]: cleanPrice(text) }))}
            />
          ))}
          <Button variant="outline" icon={RotateCcw} label="Reset" disabled={draft === START} onPress={() => setDraft(START)} />
          <Notice>
            Values typed here only update the preview below. They are not saved and do not change the public pricing page.
            Real prices are set in the central pricing config.
          </Notice>
        </View>
      </Panel>
      <Section title="Card preview">
        <PlanCards plans={plans} />
      </Section>
    </ConsoleScreen>
  );
}

const styles = StyleSheet.create({ body: { gap: 20, padding: 16 } });
