import { NutritionGuide } from "../models/nutrition";

export const NUTRITION_GUIDES: NutritionGuide[] = [
  {
    id: "nut-01",
    slug: "balanced-plate-method",
    title: "Building a Balanced Everyday Plate",
    category: "Balanced Meal Guides",
    readTimeMinutes: 5,
    summary:
      "A simple, flexible visual guide to combining quality proteins, colourful vegetables, steady carbohydrates, and healthy fats — without strict tracking.",
    image: "/images/nutrition-nonveg.jpg",
    imageAlt: "Plate of salmon, quinoa, and roasted broccoli beside lemon wedges",
    keyTakeaways: [
      "Aim to fill roughly half your plate with colourful vegetables or fruit.",
      "Include a dependable source of protein to support recovery and fullness.",
      "Choose whole-grain or starchy carbohydrates to fuel active days.",
      "Finish with a modest portion of unsaturated fats like olive oil, nuts, or avocado.",
    ],
    exampleMeals: [
      {
        name: "Herb Chicken & Brown Rice Bowl",
        components: "Grilled chicken, brown rice, roasted broccoli, sliced avocado, sesame seeds",
        prepTime: "20 min",
      },
      {
        name: "Mediterranean Whole-Grain Wrap",
        components: "Whole-wheat wrap, hummus, leafy greens, cucumber, roasted peppers, lean protein",
        prepTime: "10 min",
      },
    ],
    guidancePoints: [
      {
        heading: "Flexibility over perfection",
        body: "Not every meal needs to look like a textbook diagram. Treat the balanced plate as a helpful compass across the whole week rather than a rigid rulebook.",
      },
      {
        heading: "Eat steadily around training",
        body: "Having a regular meal or light snack with carbohydrates and protein before and after exercise helps sustain energy and comfortable recovery.",
      },
    ],
    disclaimer:
      "Educational guidance only — not medical nutrition therapy. Consult a registered dietitian or healthcare provider for individual dietary needs.",
  },
  {
    id: "nut-02",
    slug: "vegetarian-meal-ideas",
    title: "Wholesome Vegetarian Meal Ideas",
    category: "Vegetarian Ideas",
    readTimeMinutes: 6,
    summary:
      "Colourful, satisfying plant-forward meal ideas combining legumes, tofu, dairy, whole grains, nuts, and seeds for everyday energy.",
    image: "/images/nutrition-veg.jpg",
    imageAlt: "Vegetarian bowl with roasted sweet potato, chickpeas, lentils, and baby spinach",
    keyTakeaways: [
      "Pair legumes (lentils, beans, chickpeas) with whole grains for varied amino acids.",
      "Include iron-rich plant foods alongside vitamin C sources like citrus or bell peppers.",
      "Greek yogurt, paneer, tofu, tempeh, and edamame offer convenient everyday protein.",
      "Batch-cooking a grain and legume once a week makes weekday lunches effortless.",
    ],
    exampleMeals: [
      {
        name: "Warm Lentil & Sweet Potato Bowl",
        components: "Cooked lentils, roasted sweet potato, spiced chickpeas, spinach, tahini drizzle",
        prepTime: "25 min",
      },
      {
        name: "Tofu & Vegetable Stir-Fry",
        components: "Pressed firm tofu, snap peas, carrots, bell pepper, jasmine or brown rice",
        prepTime: "18 min",
      },
      {
        name: "Berry & Greek Yogurt Parfait",
        components: "Plain Greek yogurt, rolled oats, mixed berries, chopped walnuts, chia seeds",
        prepTime: "5 min",
      },
    ],
    guidancePoints: [
      {
        heading: "Build flavour naturally",
        body: "Herbs, roasted garlic, toasted spices, lemon juice, and sesame oil keep plant-forward meals genuinely enjoyable week after week.",
      },
      {
        heading: "Keep pantry staples ready",
        body: "Canned chickpeas, red lentils, frozen spinach, oats, and nut butter help you assemble balanced meals in minutes.",
      },
    ],
  },
  {
    id: "nut-03",
    slug: "non-vegetarian-meal-ideas",
    title: "Simple Non-Vegetarian Meal Ideas",
    category: "Non-Vegetarian Ideas",
    readTimeMinutes: 6,
    summary:
      "Approachable, balanced meal ideas built around fish, poultry, eggs, and seasonal vegetables cooked with everyday methods.",
    image: "/images/nutrition-nonveg.jpg",
    imageAlt: "Herb-seared salmon plate with quinoa, charred asparagus, and fresh lemon",
    keyTakeaways: [
      "Rotate protein choices across poultry, oily fish, eggs, and plant proteins.",
      "Simple cooking methods like roasting, grilling, or pan-searing preserve flavour and nutrients.",
      "Pair lean animal proteins with high-fibre sides such as quinoa, beans, and vegetables.",
      "Leftover roasted proteins make fast next-day salads, bowls, or whole-grain sandwiches.",
    ],
    exampleMeals: [
      {
        name: "Herb-Seared Salmon & Quinoa",
        components: "Baked or pan-seared salmon, lemon wedge, fluffy quinoa, roasted asparagus",
        prepTime: "20 min",
      },
      {
        name: "Egg & Vegetable Toast Plate",
        components: "Scrambled or poached eggs, whole-grain sourdough, sautéed spinach, tomatoes",
        prepTime: "10 min",
      },
      {
        name: "One-Pan Chicken & Root Vegetables",
        components: "Seasoned chicken pieces, baby potatoes, carrots, green beans, olive oil",
        prepTime: "30 min",
      },
    ],
    guidancePoints: [
      {
        heading: "Balance across the whole plate",
        body: "Pairing protein with plenty of vegetables and whole-grain energy helps meals keep you comfortably satisfied through the afternoon.",
      },
      {
        heading: "Easy food-safety basics",
        body: "Store cooked proteins promptly in sealed containers, reheat thoroughly, and enjoy chilled leftovers within two to three days.",
      },
    ],
  },
  {
    id: "nut-04",
    slug: "nutrition-education-basics",
    title: "Understanding Macronutrients Calmly",
    category: "Nutrition Education",
    readTimeMinutes: 5,
    summary:
      "Clear, age-appropriate education on how protein, carbohydrates, fats, fibre, and micronutrients work together to support active bodies.",
    image: "/images/nutrition-veg.jpg",
    imageAlt: "Bowl of lentils, chickpeas, roasted sweet potato, and spinach",
    keyTakeaways: [
      "Carbohydrates are your body's preferred quick fuel for training and brain focus.",
      "Protein supports muscle repair, connective tissues, and steady satiety.",
      "Healthy fats aid vitamin absorption and overall hormone and brain health.",
      "Fibre supports digestion and comes naturally from fruits, vegetables, beans, and whole grains.",
    ],
    guidancePoints: [
      {
        heading: "No 'good' or 'bad' food labels",
        body: "All foods can fit within an overall nourishing routine. Building positive, calm eating habits matters far more than chasing extreme rules or cutting entire food groups.",
      },
      {
        heading: "Listen to natural cues",
        body: "Regular meals, slower eating, and noticing hunger and fullness cues help most active people fuel appropriately without stress.",
      },
    ],
  },
  {
    id: "nut-05",
    slug: "sustainable-healthy-habits",
    title: "Healthy Eating Habits That Stick",
    category: "Healthy Habits",
    readTimeMinutes: 4,
    summary:
      "Practical weekly routines — from simple grocery lists to keeping nourishing snacks visible — that support consistency without restriction.",
    image: "/images/nutrition-veg.jpg",
    imageAlt: "Bowl of lentils, chickpeas, roasted sweet potato, and spinach",
    keyTakeaways: [
      "Plan just three repeatable breakfasts or lunches to cut daily decision fatigue.",
      "Keep washed fruit, cut vegetables, yogurt, or nuts easy to grab when hungry.",
      "Enjoy social meals mindfully rather than skipping meals earlier in the day.",
      "Pair nutrition consistency with regular sleep — tired days naturally crave quick energy.",
    ],
    guidancePoints: [
      {
        heading: "Start with one small habit",
        body: "Adding one extra serving of vegetables a day or drinking water with breakfast creates lasting momentum without feeling overwhelming.",
      },
      {
        heading: "Cook together when possible",
        body: "Learning a handful of reliable 20-minute recipes builds confidence in the kitchen and saves money throughout the week.",
      },
    ],
  },
  {
    id: "nut-06",
    slug: "everyday-hydration-guide",
    title: "Hydration Guidance for Active Days",
    category: "Hydration Guidance",
    readTimeMinutes: 4,
    summary:
      "Practical tips for staying comfortably hydrated before, during, and after workouts using water and hydrating whole foods.",
    image: "/images/nutrition-hydration.jpg",
    imageAlt: "Matte-black insulated water bottle beside lemon and cucumber water carafe",
    keyTakeaways: [
      "Sip water steadily across the day instead of trying to catch up all at once at night.",
      "Keep a reusable bottle nearby during desk hours and workouts as a simple visual cue.",
      "Hydrating foods like cucumber, oranges, melons, soups, and yogurt also contribute fluids.",
      "Pale-yellow urine is a simple general indicator of comfortable hydration for most people.",
    ],
    guidancePoints: [
      {
        heading: "Adjust for heat and activity",
        body: "Warmer weather and longer workouts naturally increase fluid needs. Drink according to thirst and replenish with water and regular meals afterwards.",
      },
      {
        heading: "Keep flavour simple",
        body: "Adding lemon slices, cucumber, mint, or a splash of citrus can make plain water more enjoyable without relying on overly sweet drinks.",
      },
    ],
  },
];
