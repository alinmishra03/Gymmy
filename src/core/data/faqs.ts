import { DEFAULT_PRICING_CONFIG, TRIAL_DURATION_DAYS } from "../config/pricing";
import { getPlanPriceLabel } from "../logic/subscription";

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQS: FaqItem[] = [
  {
    id: "faq-trial",
    question: "How does the 7-day free trial work?",
    answer:
      "Every subscription tier is planned to include a seven-day free trial so you can explore structured workout programs, nutrition guides, and dashboard views before committing. This site is currently a frontend preview, so live trial activation and billing are not available yet.",
  },
  {
    id: "faq-pricing",
    question: "How much does a Gymmy subscription cost?",
    answer:
      `The Monthly plan is ${getPlanPriceLabel(DEFAULT_PRICING_CONFIG, "monthly")}, Quarterly is ${getPlanPriceLabel(DEFAULT_PRICING_CONFIG, "quarterly")}, and Annual is ${getPlanPriceLabel(DEFAULT_PRICING_CONFIG, "annual")}. Every plan starts with a ${TRIAL_DURATION_DAYS}-day free trial. No charges can occur in this frontend preview.`,
  },
  {
    id: "faq-levels",
    question: "Do I need gym equipment or prior experience to start?",
    answer:
      "No. Gymmy includes Beginner Fitness and Home Workouts designed for minimal equipment such as a mat, light dumbbells, or bodyweight. Intermediate and Advanced gym plans are also available when you are ready.",
  },
  {
    id: "faq-nutrition",
    question: "Are the nutrition guides strict diets?",
    answer:
      "Never. All Gymmy nutrition content is educational, balanced, and age-appropriate. It focuses on practical balanced plates, vegetarian and non-vegetarian meal ideas, healthy eating habits, and hydration — with no crash diets or restrictive rules.",
  },
  {
    id: "faq-auth",
    question: "Are login, registration, and checkout currently active?",
    answer:
      "Not yet. During Phase 1, the authentication screens, checkout flow, member dashboard, and admin console are fully styled, responsive frontend interfaces using clearly labelled sample data. Live accounts and database persistence are scheduled for Phase 2.",
  },
  {
    id: "faq-mobile",
    question: "Will Gymmy also have a mobile app?",
    answer:
      "Yes — that is part of the roadmap. The website's data models, business logic, configuration, and service interfaces are deliberately separated from the UI so a future React Native or Expo mobile app can reuse the same backend architecture.",
  },
];
