import { WorkoutProgram } from "../models/program";

export const WORKOUT_PROGRAMS: WorkoutProgram[] = [
  {
    id: "prog-01",
    slug: "beginner-foundation",
    title: "Foundations of Movement",
    category: "Beginner Fitness",
    tags: ["Beginner Fitness", "General Fitness", "Full Body"],
    level: "Beginner",
    durationWeeks: 6,
    sessionsPerWeek: 3,
    sessionLengthMinutes: 40,
    environment: "Gym or Home",
    equipment: ["Exercise mat", "Light dumbbells or kettlebell", "Optional resistance band"],
    coverImage: "/images/hero-gym.jpg",
    imageAlt: "Athlete selecting a pair of dumbbells from a rack in a dark concrete gym",
    shortDescription:
      "A welcoming 6-week full-body plan focused on safe movement patterns, posture, and steady weekly consistency.",
    overview:
      "Designed for anyone starting fresh or returning after time away. Each session pairs simple compound movements with clear coaching cues, comfortable rest periods, and manageable progression so confidence grows alongside strength.",
    whoItIsFor: [
      "Complete beginners looking for clear weekly structure",
      "People returning to exercise after a long break",
      "Anyone wanting to learn squat, hinge, push, and pull basics safely",
    ],
    highlights: [
      "Three balanced full-body sessions each week",
      "Step-by-step form cues before loading weight",
      "Gentle progression with built-in recovery days",
      "Home and gym equipment swaps included",
    ],
    weeklyStructure: [
      {
        weekNumber: 1,
        theme: "Learn the Patterns",
        description: "Focus on bodyweight control, breathing, and consistent warm-ups.",
      },
      {
        weekNumber: 2,
        theme: "Light Resistance",
        description: "Introduce light dumbbells or bands while keeping crisp range of motion.",
      },
      {
        weekNumber: 3,
        theme: "Build Cadence",
        description: "Steady tempos and slightly shorter rest intervals to improve endurance.",
      },
      {
        weekNumber: 4,
        theme: "Confidence Block",
        description: "Add an extra working set to primary movement patterns.",
      },
      {
        weekNumber: 5,
        theme: "Balanced Progression",
        description: "Progress rep quality and stability on single-leg and core work.",
      },
      {
        weekNumber: 6,
        theme: "Consolidate & Celebrate",
        description: "Review form milestones and prepare to transition into intermediate work.",
      },
    ],
    sampleSessions: [
      {
        dayLabel: "Session A",
        title: "Full-Body Essentials",
        focus: "Lower body squat, horizontal push, and core stability",
        durationMinutes: 40,
        exercises: [
          {
            name: "Goblet Squat (or Bodyweight Squat)",
            sets: "3",
            reps: "10–12",
            rest: "75s",
            coachingCue: "Keep chest proud, knees tracking over toes, and sit down smoothly.",
          },
          {
            name: "Incline Push-Up",
            sets: "3",
            reps: "8–10",
            rest: "60s",
            coachingCue: "Maintain a straight line from shoulders to heels; lower with control.",
          },
          {
            name: "Single-Arm Dumbbell Row",
            sets: "3",
            reps: "10 each side",
            rest: "60s",
            coachingCue: "Pull elbow toward your hip without rotating the torso.",
          },
          {
            name: "Dead Bug",
            sets: "2",
            reps: "8 each side",
            rest: "45s",
            coachingCue: "Gently press your lower back toward the mat as you extend opposite limbs.",
          },
        ],
      },
    ],
    safetyNote:
      "Stop any movement that causes sharp pain or dizziness. Start with lighter resistance than you think you need and prioritize steady breathing and full control.",
    accessTier: "trial-included",
  },
  {
    id: "prog-02",
    slug: "progressive-strength-builder",
    title: "Progressive Strength Builder",
    category: "Strength Training",
    tags: ["Strength Training", "Gym Workouts", "Progressive Overload"],
    level: "Intermediate",
    durationWeeks: 10,
    sessionsPerWeek: 4,
    sessionLengthMinutes: 55,
    environment: "Gym",
    equipment: ["Barbell & plates", "Adjustable bench", "Dumbbells", "Cable machine"],
    coverImage: "/images/prog-strength.jpg",
    imageAlt: "Athlete standing over a loaded barbell in a dark gym",
    shortDescription:
      "An upper/lower strength progression built around compound lifts, measurable rep targets, and structured deloads.",
    overview:
      "Move beyond random workouts with a disciplined 10-week upper/lower split. You will train the major compound lifts alongside targeted accessory work that supports joint health and balanced muscular development.",
    whoItIsFor: [
      "Lifters comfortable with core barbell and dumbbell movements",
      "Members ready to follow a written progression plan",
      "Gym-goers seeking a structured four-day weekly rhythm",
    ],
    highlights: [
      "Four focused upper/lower sessions per week",
      "Built-in week 5 and week 10 recovery deload guidance",
      "Balanced push, pull, hinge, squat, and carry programming",
      "Clear rest prescriptions for quality force output",
    ],
    weeklyStructure: [
      {
        weekNumber: 1,
        theme: "Baseline Calibration",
        description: "Establish clean working loads leaving 2–3 controlled reps in reserve.",
      },
      {
        weekNumber: 2,
        theme: "Accumulation Phase",
        description: "Build technical volume across main compound lifts.",
      },
      {
        weekNumber: 3,
        theme: "Tempo & Control",
        description: "Refine eccentric control to strengthen joints and positions.",
      },
      {
        weekNumber: 4,
        theme: "Volume Peak I",
        description: "Add controlled load or reps where technique remained sharp.",
      },
      {
        weekNumber: 5,
        theme: "Active Deload",
        description: "Reduce sets by 35% to absorb fatigue and refresh motivation.",
      },
    ],
    sampleSessions: [
      {
        dayLabel: "Day 1",
        title: "Lower Body Strength",
        focus: "Hinge emphasis, unilateral balance, and trunk bracing",
        durationMinutes: 55,
        exercises: [
          {
            name: "Trap Bar or Barbell Deadlift",
            sets: "4",
            reps: "5",
            rest: "150s",
            coachingCue: "Brace the midsection before initiating the push through the floor.",
          },
          {
            name: "Bulgarian Split Squat",
            sets: "3",
            reps: "8 each leg",
            rest: "90s",
            coachingCue: "Keep front foot flat and control the descent smoothly.",
          },
          {
            name: "Hamstring Curl Machine",
            sets: "3",
            reps: "10–12",
            rest: "75s",
            coachingCue: "Pause briefly at peak contraction and avoid rushing the return.",
          },
          {
            name: "Weighted Plank",
            sets: "3",
            reps: "35–45s",
            rest: "60s",
            coachingCue: "Keep ribs gently tucked and breathe steadily.",
          },
        ],
      },
    ],
    safetyNote:
      "Always warm up with progressive lighter sets before working loads. Use safety pins or a competent spotter when training near challenging barbell sets.",
    accessTier: "subscription",
  },
  {
    id: "prog-03",
    slug: "minimalist-home-sculpt",
    title: "Home Strength & Consistency",
    category: "Home Workouts",
    tags: ["Home Workouts", "Beginner Fitness", "Minimal Equipment"],
    level: "Beginner",
    durationWeeks: 8,
    sessionsPerWeek: 4,
    sessionLengthMinutes: 35,
    environment: "Home",
    equipment: ["Exercise mat", "Pair of adjustable dumbbells", "Loop resistance band"],
    coverImage: "/images/prog-home.jpg",
    imageAlt: "Minimalist living space with matte-black dumbbells and charcoal exercise mat",
    shortDescription:
      "Quiet, apartment-friendly 35-minute sessions requiring only a mat, a pair of dumbbells, and minimal floor space.",
    overview:
      "Consistent training does not require a commute. This 8-week home plan fits smoothly into busy schedules with low-impact circuits, balanced strength blocks, and quick mobility finishes.",
    whoItIsFor: [
      "Busy professionals or students training from home",
      "Anyone seeking quiet, jump-free apartment-friendly workouts",
      "Beginners transitioning from bodyweight to light dumbbells",
    ],
    highlights: [
      "No jumping or loud impact required",
      "Under 35 minutes from warm-up to cool-down",
      "Clear bodyweight regressions for every exercise",
      "Flexible Monday–Sunday scheduling",
    ],
    weeklyStructure: [
      {
        weekNumber: 1,
        theme: "Setup Your Space",
        description: "Establish a dependable time slot and learn the four core circuits.",
      },
      {
        weekNumber: 2,
        theme: "Steady Rhythm",
        description: "Focus on smooth transitions and consistent posture.",
      },
      {
        weekNumber: 3,
        theme: "Time Under Tension",
        description: "Slow lowering phases make light weights feel meaningfully effective.",
      },
      {
        weekNumber: 4,
        theme: "Midpoint Check-In",
        description: "Add an extra round on days energy feels high.",
      },
    ],
    sampleSessions: [
      {
        dayLabel: "Session 1",
        title: "Full-Body Dumbbell Flow",
        focus: "Strength and light aerobic conditioning at home",
        durationMinutes: 35,
        exercises: [
          {
            name: "Dumbbell Reverse Lunge",
            sets: "3",
            reps: "10 each leg",
            rest: "60s",
            coachingCue: "Step back gently and drive up evenly through the front heel.",
          },
          {
            name: "Floor Press",
            sets: "3",
            reps: "10–12",
            rest: "60s",
            coachingCue: "Lower elbows to a gentle touch at 45 degrees from the torso.",
          },
          {
            name: "Bent-Over Dumbbell Row",
            sets: "3",
            reps: "12",
            rest: "60s",
            coachingCue: "Hinge back with a neutral spine and pause briefly at the top.",
          },
          {
            name: "Glute Bridge",
            sets: "3",
            reps: "15",
            rest: "45s",
            coachingCue: "Lift hips until thighs and torso align without arching the lower back.",
          },
        ],
      },
    ],
    safetyNote:
      "Clear a flat, non-slip area before starting and keep water nearby. Substitute bodyweight variations anytime fatigue affects form.",
    accessTier: "trial-included",
  },
  {
    id: "prog-04",
    slug: "mobility-and-joint-care",
    title: "Daily Mobility & Joint Flow",
    category: "Mobility & Flexibility",
    tags: ["Mobility & Flexibility", "Recovery", "Home Workouts"],
    level: "Beginner",
    durationWeeks: 4,
    sessionsPerWeek: 5,
    sessionLengthMinutes: 20,
    environment: "Gym or Home",
    equipment: ["Exercise mat", "Optional yoga block or rolled towel"],
    coverImage: "/images/prog-mobility.jpg",
    imageAlt: "Athlete performing a hip-flexor and thoracic rotation stretch on a dark mat",
    shortDescription:
      "Guided 20-minute mobility sessions to ease desk stiffness, expand usable range of motion, and support recovery.",
    overview:
      "Flexibility is not about forcing positions — it is about building calm, active control at your end ranges. Pair this standalone 4-week flow with any strength plan or use it as a daily reset.",
    whoItIsFor: [
      "Desk workers experiencing tight hips, shoulders, or upper back",
      "Lifters wanting smoother warm-ups and better squat depth",
      "Anyone looking for calm, low-intensity recovery sessions",
    ],
    highlights: [
      "Short 20-minute daily sessions that are easy to keep",
      "Targets hips, thoracic spine, ankles, and shoulders",
      "Breath-led pacing with gentle progression",
      "Pairs seamlessly with Gymmy strength plans",
    ],
    weeklyStructure: [
      {
        weekNumber: 1,
        theme: "Unwind & Breathe",
        description: "Introduce nasal breathing and gentle joint circles.",
      },
      {
        weekNumber: 2,
        theme: "Hips & Lower Back",
        description: "Explore comfortable lunge rotations and pelvic control.",
      },
      {
        weekNumber: 3,
        theme: "Upper Back & Shoulders",
        description: "Open thoracic extension and overhead comfort.",
      },
      {
        weekNumber: 4,
        theme: "Integrated Flow",
        description: "Combine full-body transitions you can keep as a lifelong routine.",
      },
    ],
    sampleSessions: [
      {
        dayLabel: "Flow A",
        title: "Desk Reset Sequence",
        focus: "Thoracic spine, hip flexors, and shoulder blades",
        durationMinutes: 20,
        exercises: [
          {
            name: "Cat-Cow Articulation",
            sets: "2",
            reps: "8 slow cycles",
            rest: "20s",
            coachingCue: "Move one spinal segment at a time paired with smooth exhales.",
          },
          {
            name: "Half-Kneeling Hip Flexor + Reach",
            sets: "2",
            reps: "40s each side",
            rest: "20s",
            coachingCue: "Gently tuck the pelvis before leaning forward slightly.",
          },
          {
            name: "Open Book Thoracic Rotation",
            sets: "2",
            reps: "6 each side",
            rest: "20s",
            coachingCue: "Follow your moving hand with your eyes while keeping knees stacked.",
          },
        ],
      },
    ],
    safetyNote:
      "Never push into pinching, numbness, or sharp joint discomfort. Aim for a gentle, controllable stretch sensation.",
    accessTier: "trial-included",
  },
  {
    id: "prog-05",
    slug: "intermediate-hypertrophy-split",
    title: "Balanced Upper / Lower",
    category: "Intermediate Fitness",
    tags: ["Intermediate Fitness", "Gym Workouts", "Strength Training"],
    level: "Intermediate",
    durationWeeks: 8,
    sessionsPerWeek: 4,
    sessionLengthMinutes: 50,
    environment: "Gym",
    equipment: ["Dumbbells", "Cables", "Barbell or machines"],
    coverImage: "/images/prog-intermediate.jpg",
    imageAlt: "Long row of dumbbells lined up on a gym rack",
    shortDescription:
      "Well-rounded muscle and strength development balancing compound movements, joint-friendly machines, and recovery.",
    overview:
      "Built for members who already train consistently and want sharper structure. Each workout blends moderate-rep strength anchors with focused accessory work so you leave energized rather than exhausted.",
    whoItIsFor: [
      "Consistent trainees with 6+ months of foundational lifting",
      "Members aiming to balance strength, muscle tone, and posture",
      "Gym users preferring 45–55 minute purposeful sessions",
    ],
    highlights: [
      "Smart exercise sequencing to protect shoulders and knees",
      "Balanced horizontal and vertical pushing/pulling ratios",
      "Clear progression notes without extreme fatigue",
      "Optional conditioning finisher suggestions",
    ],
    weeklyStructure: [
      {
        weekNumber: 1,
        theme: "Technical Groove",
        description: "Lock in smooth tempos and crisp rest timers.",
      },
      {
        weekNumber: 2,
        theme: "Rep Progression",
        description: "Build to the top of each listed rep range before adding load.",
      },
      {
        weekNumber: 3,
        theme: "Quality Volume",
        description: "Maintain full ranges of motion as working weights climb slightly.",
      },
      {
        weekNumber: 4,
        theme: "Reset & Reassess",
        description: "Note favorite movements and adjust loads responsibly for weeks 5–8.",
      },
    ],
    sampleSessions: [
      {
        dayLabel: "Upper A",
        title: "Press & Pull Balance",
        focus: "Upper chest, mid-back, and shoulder health",
        durationMinutes: 50,
        exercises: [
          {
            name: "Incline Dumbbell Press",
            sets: "3",
            reps: "8–10",
            rest: "90s",
            coachingCue: "Keep shoulder blades softly set against the bench throughout.",
          },
          {
            name: "Seated Cable Row",
            sets: "3",
            reps: "10–12",
            rest: "90s",
            coachingCue: "Pause one beat at the torso and control the reach forward.",
          },
          {
            name: "Lateral Raise",
            sets: "3",
            reps: "12–15",
            rest: "60s",
            coachingCue: "Raise smoothly with relaxed traps and soft elbows.",
          },
          {
            name: "Face Pull",
            sets: "2",
            reps: "15",
            rest: "45s",
            coachingCue: "Draw the rope toward eye level with thumbs turning back gently.",
          },
        ],
      },
    ],
    safetyNote:
      "Leave 1–2 solid reps in reserve on most sets to sustain technique and long-term joint comfort.",
    accessTier: "subscription",
  },
  {
    id: "prog-06",
    slug: "everyday-general-conditioning",
    title: "All-Round Conditioning",
    category: "General Fitness",
    tags: ["General Fitness", "Cardio", "Home Workouts"],
    level: "Intermediate",
    durationWeeks: 6,
    sessionsPerWeek: 3,
    sessionLengthMinutes: 40,
    environment: "Gym or Home",
    equipment: ["Rower/bike or open floor", "Moderate dumbbells or kettlebell"],
    coverImage: "/images/prog-general.jpg",
    imageAlt: "Athlete reaching for dumbbells on a rack beside a gym mirror",
    shortDescription:
      "Combine brisk aerobic conditioning with functional strength to build sustainable energy for everyday life.",
    overview:
      "A balanced approach to stamina, heart health, and work capacity. Sessions mix steady aerobic intervals with practical carries, squats, and core resilience — never extreme punishment workouts.",
    whoItIsFor: [
      "Members wanting better stamina without giving up strength",
      "Active adults preparing for hiking, sports, or busy routines",
      "People who enjoy varied, energetic 40-minute sessions",
    ],
    highlights: [
      "Blend of steady Zone-2 pacing and crisp intervals",
      "No extreme exhaustion or unsafe sprint quotas",
      "Works on a rower, stationary bike, or bodyweight circuit",
      "Built-in recovery breathing protocols",
    ],
    weeklyStructure: [
      {
        weekNumber: 1,
        theme: "Aerobic Base",
        description: "Find conversational pacing and steady heart-rate recovery.",
      },
      {
        weekNumber: 2,
        theme: "Work-to-Rest Control",
        description: "Alternate moderate strength stations with calm recovery walks.",
      },
      {
        weekNumber: 3,
        theme: "Mixed Modality",
        description: "Link carries, hinges, and cardio bursts smoothly.",
      },
      {
        weekNumber: 4,
        theme: "Endurance Progress",
        description: "Extend steady aerobic intervals slightly while staying composed.",
      },
    ],
    sampleSessions: [
      {
        dayLabel: "Session B",
        title: "Engine & Carry",
        focus: "Sustainable cardiovascular output and trunk stamina",
        durationMinutes: 40,
        exercises: [
          {
            name: "Moderate Row or Brisk Bike",
            sets: "4",
            reps: "3 min steady",
            rest: "90s",
            coachingCue: "Keep output repeatable across all four rounds.",
          },
          {
            name: "Farmer's Carry",
            sets: "3",
            reps: "30m walk",
            rest: "60s",
            coachingCue: "Stand tall, keep shoulders down, and walk smoothly.",
          },
          {
            name: "Kettlebell Swing (or Hip Hinge)",
            sets: "3",
            reps: "12",
            rest: "60s",
            coachingCue: "Snap the hips forward crisply while keeping arms relaxed.",
          },
        ],
      },
    ],
    safetyNote:
      "Hydrate well before conditioning sessions and pace yourself so you could still speak short sentences between intervals.",
    accessTier: "subscription",
  },
  {
    id: "prog-07",
    slug: "advanced-athletic-performance",
    title: "Athletic Performance Block",
    category: "Advanced Fitness",
    tags: ["Advanced Fitness", "Strength Training", "Power"],
    level: "Advanced",
    durationWeeks: 12,
    sessionsPerWeek: 5,
    sessionLengthMinutes: 60,
    environment: "Gym",
    equipment: ["Barbell", "Plyometric box", "Pull-up bar", "Dumbbells", "Kettlebells"],
    coverImage: "/images/prog-advanced.jpg",
    imageAlt: "Loaded dumbbell dusted with chalk on a dark surface",
    shortDescription:
      "A comprehensive 12-week strength, power, and athletic conditioning plan for experienced trainees.",
    overview:
      "Structured in three distinct 4-week phases — force base, explosive power, and athletic integration. Designed for disciplined athletes who respect warm-ups, sleep, nutrition, and deliberate recovery days.",
    whoItIsFor: [
      "Experienced trainees with 18+ months of consistent lifting",
      "Athletes comfortable with compound lifts and controlled plyometrics",
      "Dedicated members training 5 days per week with recovery habits",
    ],
    highlights: [
      "Three structured 4-week periodized training blocks",
      "Low-rep power pairings with heavy compound strength",
      "Dedicated mobility and aerobic flush session weekly",
      "Built-in readiness check-in reminders",
    ],
    weeklyStructure: [
      {
        weekNumber: 1,
        theme: "Phase 1 · Capacity",
        description: "Build durable tendon and muscular work capacity.",
      },
      {
        weekNumber: 5,
        theme: "Phase 2 · Power",
        description: "Layer crisp low-volume jumps and velocity-focused barbell sets.",
      },
      {
        weekNumber: 9,
        theme: "Phase 3 · Performance",
        description: "Combine strength, power, and sustainable athletic conditioning.",
      },
      {
        weekNumber: 12,
        theme: "Peak & Recover",
        description: "Test favorite performance benchmarks safely, then take a restorative week.",
      },
    ],
    sampleSessions: [
      {
        dayLabel: "Day 1",
        title: "Lower Power & Strength",
        focus: "Explosive intent followed by controlled compound strength",
        durationMinutes: 60,
        exercises: [
          {
            name: "Box Jump (step down)",
            sets: "4",
            reps: "3",
            rest: "120s",
            coachingCue: "Land softly with athletic knees and step down carefully every rep.",
          },
          {
            name: "Back Squat",
            sets: "4",
            reps: "5",
            rest: "180s",
            coachingCue: "Control the descent and accelerate smoothly through the sticking point.",
          },
          {
            name: "Romanian Deadlift",
            sets: "3",
            reps: "8",
            rest: "120s",
            coachingCue: "Push hips back while keeping the bar close to the legs.",
          },
        ],
      },
    ],
    safetyNote:
      "Power exercises should always be performed fresh with crisp technique. Reduce volume immediately during high life-stress or poor sleep weeks.",
    accessTier: "subscription",
  },
  {
    id: "prog-08",
    slug: "complete-gym-split",
    title: "Modern Gym Blueprint",
    category: "Gym Workouts",
    tags: ["Gym Workouts", "Intermediate Fitness", "Push Pull Legs"],
    level: "Intermediate",
    durationWeeks: 8,
    sessionsPerWeek: 3,
    sessionLengthMinutes: 50,
    environment: "Gym",
    equipment: ["Free weights", "Cable tower", "Standard gym machines"],
    coverImage: "/images/prog-gym.jpg",
    imageAlt: "Athlete lifting a dumbbell from a rack against a concrete wall",
    shortDescription:
      "Navigate any standard gym floor with confidence using a streamlined three-day push, pull, and legs blueprint.",
    overview:
      "No guesswork, no wandering between machines. Each session lists straightforward equipment options and practical swaps if a bench or cable station is busy during peak hours.",
    whoItIsFor: [
      "Gym members wanting a repeatable, uncluttered three-day routine",
      "Trainees who prefer straightforward equipment substitutions",
      "People balancing work, study, and fitness three days a week",
    ],
    highlights: [
      "Clear machine and free-weight swap suggestions",
      "Peak-hour friendly workout layouts",
      "Trackable rep ranges for calm week-to-week progress",
      "Designed for 50-minute focused gym visits",
    ],
    weeklyStructure: [
      {
        weekNumber: 1,
        theme: "Map the Floor",
        description: "Find comfortable bench heights and starting weights.",
      },
      {
        weekNumber: 2,
        theme: "Consistent Tempo",
        description: "Standardize lowering speed and rest periods.",
      },
      {
        weekNumber: 4,
        theme: "Smart Swaps",
        description: "Use listed cable or machine alternatives whenever needed.",
      },
      {
        weekNumber: 8,
        theme: "Block Review",
        description: "Compare starting reps and form comfort across all three days.",
      },
    ],
    sampleSessions: [
      {
        dayLabel: "Pull Day",
        title: "Back, Rear Delts & Biceps",
        focus: "Posture-supporting pulling patterns",
        durationMinutes: 50,
        exercises: [
          {
            name: "Lat Pulldown",
            sets: "3",
            reps: "8–12",
            rest: "90s",
            coachingCue: "Lead the pull with elbows down toward your sides.",
          },
          {
            name: "Chest-Supported Machine Row",
            sets: "3",
            reps: "10–12",
            rest: "75s",
            coachingCue: "Keep chest lightly resting on the pad and squeeze shoulder blades gently.",
          },
          {
            name: "Dumbbell Hammer Curl",
            sets: "3",
            reps: "10–12",
            rest: "60s",
            coachingCue: "Keep upper arms still with no rocking through the torso.",
          },
        ],
      },
    ],
    safetyNote:
      "Adjust seat pins and safety catches before lifting. Return dumbbells and plates cleanly after use.",
    accessTier: "subscription",
  },
];
