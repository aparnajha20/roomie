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
  { id: 1, title: 'Budget & Room', subtitle: 'Monthly rent range and room type.', badge: 'Budget' },
  { id: 2, title: 'Daily Routine & Sleep', subtitle: 'Work schedule and sleeping hours.', badge: 'Sleep' },
  { id: 3, title: 'Cleanliness & Food', subtitle: 'Tidiness and kitchen diet preferences.', badge: 'Home' },
  { id: 4, title: 'Habits & Guests', subtitle: 'Smoking, pets, and guest boundaries.', badge: 'Boundaries' },
];

/**
 * Streamlined 8-Question Essential Roommate Quiz
 * Only asks the required practical living questions (takes < 45 seconds).
 */
export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q37',
    number: 1,
    categoryId: 1,
    categoryTitle: 'Budget & Room',
    question: "What's your monthly rent budget?",
    type: 'single',
    options: ['Below ₹10,000', '₹10,000–₹15,000', '₹15,000–₹20,000', '₹20,000–₹30,000', 'Above ₹30,000'],
  },
  {
    id: 'q42',
    number: 2,
    categoryId: 1,
    categoryTitle: 'Budget & Room',
    question: 'What room setup are you looking for?',
    type: 'single',
    options: ['Private bedroom in shared apartment', 'Shared bedroom', 'Entire apartment with roommates', 'PG accommodation'],
  },
  {
    id: 'q1',
    number: 3,
    categoryId: 2,
    categoryTitle: 'Daily Routine & Sleep',
    question: 'Are you an early bird or a night owl?',
    type: 'single',
    options: ['Early bird', 'Night owl', 'Somewhere in between'],
  },
  {
    id: 'q33',
    number: 4,
    categoryId: 2,
    categoryTitle: 'Daily Routine & Sleep',
    question: 'What time do you usually go to sleep on weeknights?',
    type: 'single',
    options: ['Before 10 PM', '10 PM–12 AM', '12 AM–2 AM', 'After 2 AM'],
  },
  {
    id: 'q12',
    number: 5,
    categoryId: 3,
    categoryTitle: 'Cleanliness & Food',
    question: 'How clean and organized do you keep shared spaces?',
    type: 'single',
    options: ['Extremely organized', 'Clean and organized', 'I clean when necessary', 'A little messy'],
  },
  {
    id: 'q17',
    number: 6,
    categoryId: 3,
    categoryTitle: 'Cleanliness & Food',
    question: "What's your food preference?",
    type: 'single',
    options: ['Vegetarian', 'Eggetarian', 'Non-vegetarian', 'Vegan'],
  },
  {
    id: 'q6',
    number: 7,
    categoryId: 4,
    categoryTitle: 'Habits & Guests',
    question: 'Do you smoke?',
    type: 'single',
    options: ['Never', 'Occasionally', 'Regularly'],
    isSensitive: true,
  },
  {
    id: 'q23',
    number: 8,
    categoryId: 4,
    categoryTitle: 'Habits & Guests',
    question: 'Are overnight guests acceptable at home?',
    type: 'single',
    options: ['Yes, with prior notice', 'Occasionally', 'No'],
  },
];
