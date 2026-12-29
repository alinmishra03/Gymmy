import { useLocalSearchParams } from "expo-router";
import { useRef } from "react";
import { type ScrollViewInstance, View } from "react-native";
import { TRIAL_DURATION_DAYS } from "@core/config/pricing";
import { FaqSection, NumberedList, PageHero, Section } from "@/components/marketing";
import { PlanCards } from "@/components/plans";
import { Screen } from "@/components/screen";
import { Notice } from "@/components/ui";

const TRIAL_STEPS = [
  {
    title: "Create your account",
    body: "Sign up and choose the plan length that suits you. You need an account before starting a trial.",
  },
  {
    title: `Train free for ${TRIAL_DURATION_DAYS} days`,
    body: "Explore trial-included programs, nutrition guides, and your dashboard during the trial period.",
  },
  {
    title: "Continue or cancel",
    body: "Stay on your chosen plan when the trial ends, or cancel beforehand from your subscription settings.",
  },
];

export default function PricingScreen() {
  const { section } = useLocalSearchParams<{ section?: string }>();
  const scroll = useRef<ScrollViewInstance>(null);
  const layout = useRef<{ hero?: number; faq?: number; done?: boolean }>({});

  // Links such as "Frequently Asked Questions" open this screen at the answers, once.
  const placeAtFaq = (changes: { hero?: number; faq?: number }) => {
    const { hero, faq, done } = Object.assign(layout.current, changes);
    if (section !== "faq" || done || hero === undefined || faq === undefined) return;
    layout.current.done = true;
    scroll.current?.scrollTo({ y: hero + faq, animated: false });
  };

  return (
    <Screen
      back
      scrollRef={scroll}
      hero={
        <View onLayout={(event) => placeAtFaq({ hero: event.nativeEvent.layout.height })}>
          <PageHero
            eyebrow="Pricing"
            title="Simple plans. Free to start."
            description={`Choose monthly, quarterly, or annual access. Every plan opens with a ${TRIAL_DURATION_DAYS}-day free trial.`}
          />
        </View>
      }
    >
      <PlanCards />
      <Notice title="Preview checkout">
        Prices are in Indian Rupees (INR). Checkout in this app is a preview only. No payment details are collected and
        nothing is charged.
      </Notice>
      <Section eyebrow="The free trial" title={`How the ${TRIAL_DURATION_DAYS}-day trial works.`}>
        <NumberedList items={TRIAL_STEPS} />
      </Section>
      <View onLayout={(event) => placeAtFaq({ faq: event.nativeEvent.layout.y })}>
        <FaqSection />
      </View>
    </Screen>
  );
}
