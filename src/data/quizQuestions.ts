export interface QuizQuestion {
  id: string;
  number: number;
  categoryId: number;
  categoryTitle: string;
  question: string;
  type: 'single' | 'multi' | 'text';
  options?: string[];
  placeholder?: string;
  isOptional?: boolean;
  isSensitive?: boolean;
}

export interface QuizCategory {
  id: number;
  title: string;
  subtitle: string;
  badge: string;
}

export const QUIZ_CATEGORIES: QuizCategory[] = [
  { id: 1, title: 'Basic Lifestyle', subtitle: 'Your daily rhythm, work routine, and personal space boundaries.', badge: 'Rhythm' },
  { id: 2, title: 'Smoking, Drinking & Habits', subtitle: 'Honest habits and comfort levels around smoking, alcohol, and pets.', badge: 'Habits' },
  { id: 3, title: 'Cleanliness & Organization', subtitle: 'How spotless you keep common spaces, sinks, and schedules.', badge: 'Tidiness' },
  { id: 4, title: 'Food & Kitchen Habits', subtitle: 'Dietary preferences, cooking frequency, and shared kitchen etiquette.', badge: 'Kitchen' },
  { id: 5, title: 'Social Life & Guests', subtitle: 'Friends visiting, overnight guests, partners, and home privacy.', badge: 'Social' },
  { id: 6, title: 'Personality & Conflict Style', subtitle: 'How you communicate, resolve disagreements, and bond at home.', badge: 'Mindset' },
  { id: 7, title: 'Sleep & Noise Preferences', subtitle: 'Bedtimes, wake-up hours, music volume, and late-night work.', badge: 'Sleep' },
  { id: 8, title: 'Financial Compatibility', subtitle: 'Monthly rent range, deposits, utility splits, and housekeepers.', badge: 'Finance' },
  { id: 9, title: 'Room & Living Preferences', subtitle: 'Room setup, bathroom type, amenities, commute, and move timeline.', badge: 'Space' },
  { id: 10, title: 'Fun Personality Prompts', subtitle: 'Playful prompts that bring your home vibe and personality to life.', badge: 'Vibe' },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // CATEGORY 1: BASIC LIFESTYLE (1-5)
  {
    id: 'q1', number: 1, categoryId: 1, categoryTitle: 'Basic Lifestyle',
    question: 'Are you an early bird or a night owl?',
    type: 'single',
    options: ['Early bird', 'Night owl', 'Somewhere in between'],
  },
  {
    id: 'q2', number: 2, categoryId: 1, categoryTitle: 'Basic Lifestyle',
    question: "What's your typical daily routine?",
    type: 'single',
    options: ['Student', 'Working professional', 'Work from home', 'Freelance', 'Flexible schedule'],
  },
  {
    id: 'q3', number: 3, categoryId: 1, categoryTitle: 'Basic Lifestyle',
    question: 'How often do you stay at home?',
    type: 'single',
    options: ['Almost all the time', 'Mostly evenings', 'Mostly weekends', 'Rarely'],
  },
  {
    id: 'q4', number: 4, categoryId: 1, categoryTitle: 'Basic Lifestyle',
    question: 'How social are you?',
    type: 'single',
    options: ['Very social', 'Moderately social', 'Introverted', 'Depends on my mood'],
  },
  {
    id: 'q5', number: 5, categoryId: 1, categoryTitle: 'Basic Lifestyle',
    question: 'How important is personal space?',
    type: 'single',
    options: ['Extremely important', 'Somewhat important', 'I enjoy spending time together'],
  },

  // CATEGORY 2: SMOKING, DRINKING AND HABITS (6-11)
  {
    id: 'q6', number: 6, categoryId: 2, categoryTitle: 'Smoking, Drinking & Habits',
    question: 'Do you smoke?',
    type: 'single',
    options: ['Never', 'Occasionally', 'Regularly'],
    isSensitive: true,
  },
  {
    id: 'q7', number: 7, categoryId: 2, categoryTitle: 'Smoking, Drinking & Habits',
    question: 'Are you comfortable living with someone who smokes?',
    type: 'single',
    options: ['Yes', 'No', 'Only outside the house'],
  },
  {
    id: 'q8', number: 8, categoryId: 2, categoryTitle: 'Smoking, Drinking & Habits',
    question: 'Do you drink alcohol?',
    type: 'single',
    options: ['Never', 'Occasionally', 'Socially', 'Frequently'],
    isSensitive: true,
  },
  {
    id: 'q9', number: 9, categoryId: 2, categoryTitle: 'Smoking, Drinking & Habits',
    question: 'Are you comfortable living with someone who drinks?',
    type: 'single',
    options: ['Yes', 'No', 'Depends on frequency'],
  },
  {
    id: 'q10', number: 10, categoryId: 2, categoryTitle: 'Smoking, Drinking & Habits',
    question: 'Do you have any pets?',
    type: 'single',
    options: ['Yes', 'No', 'Planning to get one'],
  },
  {
    id: 'q11', number: 11, categoryId: 2, categoryTitle: 'Smoking, Drinking & Habits',
    question: 'Are you comfortable living with pets?',
    type: 'single',
    options: ['Yes', 'No', 'Depends on the pet'],
  },

  // CATEGORY 3: CLEANLINESS AND ORGANIZATION (12-16)
  {
    id: 'q12', number: 12, categoryId: 3, categoryTitle: 'Cleanliness & Organization',
    question: 'How clean are you?',
    type: 'single',
    options: ['Extremely organized', 'Clean and organized', 'A little messy', 'I clean when necessary'],
  },
  {
    id: 'q13', number: 13, categoryId: 3, categoryTitle: 'Cleanliness & Organization',
    question: 'How frequently should common spaces be cleaned?',
    type: 'single',
    options: ['Daily', 'Every alternate day', 'Weekly', 'As needed'],
  },
  {
    id: 'q14', number: 14, categoryId: 3, categoryTitle: 'Cleanliness & Organization',
    question: 'How do you feel about dishes left in the sink?',
    type: 'single',
    options: ['Absolutely not', 'A few hours is okay', "I don't mind"],
  },
  {
    id: 'q15', number: 15, categoryId: 3, categoryTitle: 'Cleanliness & Organization',
    question: 'Would you prefer a cleaning schedule?',
    type: 'single',
    options: ['Yes', 'No', 'Flexible arrangement'],
  },
  {
    id: 'q16', number: 16, categoryId: 3, categoryTitle: 'Cleanliness & Organization',
    question: 'How do you organize your belongings?',
    type: 'single',
    options: ['Everything has its place', 'Some organization', 'I am naturally messy'],
  },

  // CATEGORY 4: FOOD AND KITCHEN HABITS (17-21)
  {
    id: 'q17', number: 17, categoryId: 4, categoryTitle: 'Food & Kitchen Habits',
    question: "What's your food preference?",
    type: 'single',
    options: ['Vegetarian', 'Eggetarian', 'Non-vegetarian', 'Vegan'],
  },
  {
    id: 'q18', number: 18, categoryId: 4, categoryTitle: 'Food & Kitchen Habits',
    question: 'Do you cook?',
    type: 'single',
    options: ['Daily', 'Occasionally', 'Rarely', 'I order food'],
  },
  {
    id: 'q19', number: 19, categoryId: 4, categoryTitle: 'Food & Kitchen Habits',
    question: 'Would you share groceries?',
    type: 'single',
    options: ['Yes', 'No', 'Only selected items'],
  },
  {
    id: 'q20', number: 20, categoryId: 4, categoryTitle: 'Food & Kitchen Habits',
    question: 'How do you prefer managing kitchen expenses?',
    type: 'single',
    options: ['Split equally', 'Buy separately', 'Take turns', 'Flexible'],
  },
  {
    id: 'q21', number: 21, categoryId: 4, categoryTitle: 'Food & Kitchen Habits',
    question: 'Are you comfortable with your roommate cooking non-vegetarian food?',
    type: 'single',
    options: ['Yes', 'No', 'Only in designated utensils'],
  },

  // CATEGORY 5: SOCIAL LIFE AND GUESTS (22-26)
  {
    id: 'q22', number: 22, categoryId: 5, categoryTitle: 'Social Life & Guests',
    question: 'How often do you invite friends over?',
    type: 'single',
    options: ['Rarely', 'Occasionally', 'Every weekend', 'Frequently'],
  },
  {
    id: 'q23', number: 23, categoryId: 5, categoryTitle: 'Social Life & Guests',
    question: 'Are overnight guests acceptable?',
    type: 'single',
    options: ['Yes, with prior notice', 'Occasionally', 'No'],
  },
  {
    id: 'q24', number: 24, categoryId: 5, categoryTitle: 'Social Life & Guests',
    question: "Are you comfortable with your roommate's partner visiting?",
    type: 'single',
    options: ['Yes', 'Yes, with prior notice', 'Limited visits', 'No'],
  },
  {
    id: 'q25', number: 25, categoryId: 5, categoryTitle: 'Social Life & Guests',
    question: 'Do you enjoy hosting house parties?',
    type: 'single',
    options: ['Love it', 'Occasionally', 'Never'],
  },
  {
    id: 'q26', number: 26, categoryId: 5, categoryTitle: 'Social Life & Guests',
    question: 'How much privacy do you expect at home?',
    type: 'single',
    options: ['Maximum privacy', 'Balanced privacy and socializing', 'Very social environment'],
  },

  // CATEGORY 6: PERSONALITY AND CONFLICT MANAGEMENT (27-32)
  {
    id: 'q27', number: 27, categoryId: 6, categoryTitle: 'Personality & Conflict Style',
    question: 'Are you an introvert, extrovert or ambivert?',
    type: 'single',
    options: ['Introvert', 'Extrovert', 'Ambivert'],
  },
  {
    id: 'q28', number: 28, categoryId: 6, categoryTitle: 'Personality & Conflict Style',
    question: 'How do you handle disagreements?',
    type: 'single',
    options: ['Discuss immediately', 'Need some time before discussing', 'Prefer written communication', 'Avoid confrontation'],
  },
  {
    id: 'q29', number: 29, categoryId: 6, categoryTitle: 'Personality & Conflict Style',
    question: 'What type of roommate do you prefer?',
    type: 'single',
    options: ['Someone who becomes a friend', 'Someone independent', 'Someone who respects boundaries', 'A balance of friendship and privacy'],
  },
  {
    id: 'q30', number: 30, categoryId: 6, categoryTitle: 'Personality & Conflict Style',
    question: "What's your biggest roommate pet peeve?",
    type: 'single',
    options: ['Unwashed dishes & messy kitchen', 'Loud calls or music late at night', 'Using my stuff without asking', 'Unannounced overnight guests'],
  },
  {
    id: 'q31', number: 31, categoryId: 6, categoryTitle: 'Personality & Conflict Style',
    question: 'What is one thing you cannot compromise on?',
    type: 'single',
    options: ['Timely rent & bill payments', 'Hygiene in bathroom & kitchen', 'Mutual respect & quiet hours', 'Safety & locking doors'],
  },
  {
    id: 'q32', number: 32, categoryId: 6, categoryTitle: 'Personality & Conflict Style',
    question: 'Complete this sentence: "My ideal roommate is someone who..."',
    type: 'text',
    placeholder: 'e.g., communicates openly, enjoys occasional chai together, and respects quiet weeknights.',
    isOptional: true,
  },

  // CATEGORY 7: SLEEP AND NOISE PREFERENCES (33-36)
  {
    id: 'q33', number: 33, categoryId: 7, categoryTitle: 'Sleep & Noise Preferences',
    question: 'What time do you usually sleep?',
    type: 'single',
    options: ['Before 10 PM', '10 PM–12 AM', '12 AM–2 AM', 'After 2 AM'],
  },
  {
    id: 'q34', number: 34, categoryId: 7, categoryTitle: 'Sleep & Noise Preferences',
    question: 'What time do you wake up?',
    type: 'single',
    options: ['Before 6 AM', '6 AM–8 AM', '8 AM–10 AM', 'After 10 AM'],
  },
  {
    id: 'q35', number: 35, categoryId: 7, categoryTitle: 'Sleep & Noise Preferences',
    question: 'How do you feel about music at home?',
    type: 'single',
    options: ['Prefer silence', 'Low-volume music', 'Music is always welcome'],
  },
  {
    id: 'q36', number: 36, categoryId: 7, categoryTitle: 'Sleep & Noise Preferences',
    question: 'Are you comfortable with someone working late at night?',
    type: 'single',
    options: ['Yes, completely fine', 'Yes, if calls are on headphones', 'Prefer quiet after midnight'],
  },

  // CATEGORY 8: FINANCIAL COMPATIBILITY (37-41)
  {
    id: 'q37', number: 37, categoryId: 8, categoryTitle: 'Financial Compatibility',
    question: "What's your monthly rent budget?",
    type: 'single',
    options: ['Below ₹5,000', '₹5,000–₹10,000', '₹10,000–₹15,000', '₹15,000–₹20,000', '₹20,000–₹30,000', 'Above ₹30,000'],
  },
  {
    id: 'q38', number: 38, categoryId: 8, categoryTitle: 'Financial Compatibility',
    question: 'Preferred security deposit?',
    type: 'single',
    options: ['1 month rent', '2 months rent', 'Up to 3 months rent', 'Flexible based on property'],
  },
  {
    id: 'q39', number: 39, categoryId: 8, categoryTitle: 'Financial Compatibility',
    question: 'How should electricity and utility bills be divided?',
    type: 'single',
    options: ['Equally', 'According to individual usage', 'Flexible'],
  },
  {
    id: 'q40', number: 40, categoryId: 8, categoryTitle: 'Financial Compatibility',
    question: 'Are you comfortable hiring a housekeeper?',
    type: 'single',
    options: ['Yes', 'No', 'Depends on cost'],
  },
  {
    id: 'q41', number: 41, categoryId: 8, categoryTitle: 'Financial Compatibility',
    question: 'How do you prefer managing rent payments?',
    type: 'single',
    options: ['Individual payments', 'One person pays and collects', 'Direct payment to landlord'],
  },

  // CATEGORY 9: ROOM AND LIVING PREFERENCES (42-48)
  {
    id: 'q42', number: 42, categoryId: 9, categoryTitle: 'Room & Living Preferences',
    question: 'Preferred accommodation?',
    type: 'single',
    options: ['Shared bedroom', 'Private bedroom in shared apartment', 'Entire apartment with roommates', 'PG accommodation'],
  },
  {
    id: 'q43', number: 43, categoryId: 9, categoryTitle: 'Room & Living Preferences',
    question: 'Preferred bathroom?',
    type: 'single',
    options: ['Attached', 'Shared', 'No preference'],
  },
  {
    id: 'q44', number: 44, categoryId: 9, categoryTitle: 'Room & Living Preferences',
    question: 'Furnished or unfurnished?',
    type: 'single',
    options: ['Fully Furnished', 'Semi-Furnished', 'Unfurnished', 'Open to any'],
  },
  {
    id: 'q45', number: 45, categoryId: 9, categoryTitle: 'Room & Living Preferences',
    question: 'Preferred amenities? (Select all that apply)',
    type: 'multi',
    options: ['Wi-Fi', 'AC', 'Washing machine', 'Balcony', 'Gym', 'Parking', 'Kitchen', 'Security', 'Power backup'],
  },
  {
    id: 'q46', number: 46, categoryId: 9, categoryTitle: 'Room & Living Preferences',
    question: 'Preferred location and maximum commute time?',
    type: 'single',
    options: ['Under 15 mins to metro/office', 'Within 30 mins commute', 'Up to 45 mins commute', 'Work from home (location flexible)'],
  },
  {
    id: 'q47', number: 47, categoryId: 9, categoryTitle: 'Room & Living Preferences',
    question: 'When are you planning to move?',
    type: 'single',
    options: ['Immediately', 'Within 2 weeks', 'Next month', 'In 2–3 months'],
  },
  {
    id: 'q48', number: 48, categoryId: 9, categoryTitle: 'Room & Living Preferences',
    question: 'Expected duration of stay?',
    type: 'single',
    options: ['3–6 months', '6–11 months', '1 year or more', 'Flexible'],
  },

  // CATEGORY 10: FUN PERSONALITY QUESTIONS (49-55)
  {
    id: 'q49', number: 49, categoryId: 10, categoryTitle: 'Fun Personality Prompts',
    question: 'My ideal Sunday looks like...',
    type: 'single',
    options: [
      'Filter coffee, a slow brunch & reading on the balcony',
      'Exploring cafes, street food or a weekend trek',
      'Meal prepping, deep cleaning & resetting for Monday',
      'Sleeping in till noon & binge-watching a series',
    ],
    isOptional: true,
  },
  {
    id: 'q50', number: 50, categoryId: 10, categoryTitle: 'Fun Personality Prompts',
    question: 'I am most likely to spend my money on...',
    type: 'single',
    options: [
      'Specialty coffee & ordering gourmet food',
      'Cozy home decor, plants & warm lamps',
      'Concert tickets, travel & weekend getaways',
      'Tech gadgets, fitness & books',
    ],
    isOptional: true,
  },
  {
    id: 'q51', number: 51, categoryId: 10, categoryTitle: 'Fun Personality Prompts',
    question: 'My apartment must always have...',
    type: 'single',
    options: [
      'Good natural sunlight, plants & fresh air',
      'Fast Wi-Fi, stocked snacks & cold brew',
      'Warm ambient lighting & a spotless kitchen',
      'A cozy couch for movie marathons',
    ],
    isOptional: true,
  },
  {
    id: 'q52', number: 52, categoryId: 10, categoryTitle: 'Fun Personality Prompts',
    question: 'One thing that instantly annoys me is...',
    type: 'single',
    options: [
      'Wet bathroom floors & empty ice trays',
      'Passive-aggressive texts instead of talking directly',
      'Speakerphone reels at 1 AM on a Tuesday',
      'Lights and AC left running in empty rooms',
    ],
    isOptional: true,
  },
  {
    id: 'q53', number: 53, categoryId: 10, categoryTitle: 'Fun Personality Prompts',
    question: 'My perfect roommate movie night involves...',
    type: 'single',
    options: [
      'Ordering biryani or pizza & watching a thriller',
      'Comfort sitcom reruns with homemade Maggi',
      'Studio Ghibli or indie films with masala chai',
      'Board games & a curated playlist after the movie',
    ],
    isOptional: true,
  },
  {
    id: 'q54', number: 54, categoryId: 10, categoryTitle: 'Fun Personality Prompts',
    question: 'If we disagree, I would rather...',
    type: 'single',
    options: [
      'Talk it out calmly over a cup of chai the same evening',
      'Send a thoughtful message first so neither of us feels cornered',
      'Agree on clear house ground rules so nobody takes it personally',
    ],
    isOptional: true,
  },
  {
    id: 'q55', number: 55, categoryId: 10, categoryTitle: 'Fun Personality Prompts',
    question: 'My home vibe is best described as...',
    type: 'single',
    options: [
      'Calm sanctuary — peaceful, sunlit & clutter-free',
      'Warm & welcoming — good music, shared meals & laughter',
      'Focused & independent — respectful co-living with zero drama',
      'Creative & vibrant — plants, books & great conversations',
    ],
    isOptional: true,
  },
];
