import { CompatibilityReport, UserProfile } from '../types/roomie';

function scoreMatch(valA: string | string[] | undefined, valB: string | string[] | undefined, nearMatches: Array<[string, string]> = []): number {
  if (!valA || !valB) return 75;
  if (Array.isArray(valA) && Array.isArray(valB)) {
    if (valA.length === 0 || valB.length === 0) return 75;
    const overlap = valA.filter((item) => valB.includes(item)).length;
    const union = new Set([...valA, ...valB]).size;
    return Math.round(50 + (overlap / Math.max(1, union)) * 50);
  }
  const a = String(valA);
  const b = String(valB);
  if (a === b) return 100;
  for (const [m1, m2] of nearMatches) {
    if ((a === m1 && b === m2) || (a === m2 && b === m1)) {
      return 80;
    }
  }
  return 40;
}

export function calculateCompatibility(user: UserProfile, candidate: UserProfile): CompatibilityReport {
  const a = user.quizAnswers;
  const b = candidate.quizAnswers;

  const matchingPoints: string[] = [];
  const conflictingPoints: string[] = [];
  const discussionPrompts: string[] = [];
  const dealbreakerReasons: string[] = [];

  // 1. Check mandatory dealbreakers configured by user
  if (user.dealbreakers.noSmoking && (b.q6 === 'Occasionally' || b.q6 === 'Regularly')) {
    dealbreakerReasons.push(`${candidate.fullName.split(' ')[0]} smokes (${b.q6.toLowerCase()}), which conflicts with your Non-Smoking dealbreaker.`);
  }
  if (user.dealbreakers.noDrinking && (b.q8 === 'Occasionally' || b.q8 === 'Socially' || b.q8 === 'Frequently')) {
    dealbreakerReasons.push(`${candidate.fullName.split(' ')[0]} drinks (${String(b.q8).toLowerCase()}), which conflicts with your Alcohol-Free dealbreaker.`);
  }
  if (user.dealbreakers.vegetarianOnly && (b.q17 === 'Non-vegetarian' || b.q17 === 'Eggetarian')) {
    dealbreakerReasons.push(`${candidate.fullName.split(' ')[0]} follows a ${b.q17} diet, while you require a strictly Vegetarian household.`);
  }
  if (user.dealbreakers.noPets && (b.q10 === 'Yes' || b.q10 === 'Planning to get one')) {
    dealbreakerReasons.push(`${candidate.fullName.split(' ')[0]} has or plans to get a pet (${b.q10}), conflicting with your No-Pets dealbreaker.`);
  }
  if (user.dealbreakers.noOvernightGuests && b.q23 !== 'No') {
    dealbreakerReasons.push(`${candidate.fullName.split(' ')[0]} is open to overnight guests (${b.q23}), conflicting with your No Overnight Guests dealbreaker.`);
  }
  if (user.dealbreakers.sameGenderOnly && user.gender !== candidate.gender) {
    dealbreakerReasons.push(`You enabled the Same-Gender Roommate dealbreaker.`);
  }

  // ---------------------------------------------------------------------------
  // WEIGHT 1: BUDGET & FINANCIAL COMPATIBILITY (25%)
  // ---------------------------------------------------------------------------
  const overlapMin = Math.max(user.monthlyBudgetMin, candidate.monthlyBudgetMin);
  const overlapMax = Math.min(user.monthlyBudgetMax, candidate.monthlyBudgetMax);
  let rangeScore = 50;
  if (overlapMax >= overlapMin) {
    rangeScore = 100;
    matchingPoints.push(`Aligned monthly rent budget (₹${overlapMin.toLocaleString('en-IN')}–₹${overlapMax.toLocaleString('en-IN')})`);
  } else {
    const gap = overlapMin - overlapMax;
    rangeScore = Math.max(25, 95 - Math.round(gap / 250));
    conflictingPoints.push(`Rent budget gap of ₹${gap.toLocaleString('en-IN')}/month`);
    discussionPrompts.push(`Can we find a 2BHK where rooms are priced proportionally (e.g., master vs. standard bedroom) to bridge our ₹${gap.toLocaleString('en-IN')} budget difference?`);
  }

  const q37Score = scoreMatch(a.q37, b.q37, [
    ['₹10,000–₹15,000', '₹15,000–₹20,000'],
    ['₹15,000–₹20,000', '₹20,000–₹30,000'],
  ]);
  const q39Score = scoreMatch(a.q39, b.q39, [
    ['Equally', 'Flexible'],
    ['According to individual usage', 'Flexible'],
  ]);
  const q40Score = scoreMatch(a.q40, b.q40, [
    ['Yes', 'Depends on cost'],
    ['No', 'Depends on cost'],
  ]);
  const q41Score = scoreMatch(a.q41, b.q41);

  const budgetScore = Math.round(
    rangeScore * 0.45 + q37Score * 0.2 + q39Score * 0.15 + q40Score * 0.1 + q41Score * 0.1
  );

  // ---------------------------------------------------------------------------
  // WEIGHT 2: LIFESTYLE & HABITS COMPATIBILITY (25%)
  // ---------------------------------------------------------------------------
  const q1Score = scoreMatch(a.q1, b.q1, [
    ['Early bird', 'Somewhere in between'],
    ['Night owl', 'Somewhere in between'],
  ]);
  const q2Score = scoreMatch(a.q2, b.q2, [
    ['Working professional', 'Work from home'],
    ['Work from home', 'Freelance'],
    ['Freelance', 'Flexible schedule'],
  ]);
  const q3Score = scoreMatch(a.q3, b.q3, [
    ['Mostly evenings', 'Mostly weekends'],
    ['Almost all the time', 'Mostly evenings'],
  ]);
  const q5Score = scoreMatch(a.q5, b.q5, [
    ['Extremely important', 'Somewhat important'],
    ['Somewhat important', 'I enjoy spending time together'],
  ]);

  // Smoking cross-check (Q6 vs Q7)
  let smokingScore = 95;
  if (b.q6 === 'Regularly' && a.q7 === 'No') {
    smokingScore = 20;
    conflictingPoints.push('Different boundaries around smoking at home');
  } else if (b.q6 === 'Never' && a.q6 === 'Never') {
    smokingScore = 100;
    matchingPoints.push('Both prefer a 100% smoke-free home');
  } else if (b.q6 === 'Occasionally' && a.q7 === 'Only outside the house') {
    smokingScore = 82;
    discussionPrompts.push('Are we aligned on keeping smoking strictly restricted to outside the building?');
  }

  // Drinking cross-check (Q8 vs Q9)
  let drinkingScore = 90;
  if ((b.q8 === 'Frequently' || b.q8 === 'Socially') && a.q9 === 'No') {
    drinkingScore = 30;
    conflictingPoints.push('Different comfort levels around alcohol at home');
  } else if (a.q8 === b.q8) {
    drinkingScore = 100;
  }

  // Pets cross-check (Q10 vs Q11)
  let petScore = 92;
  if ((b.q10 === 'Yes' || b.q10 === 'Planning to get one') && a.q11 === 'No') {
    petScore = 25;
    conflictingPoints.push('Pet ownership vs. pet-free preference');
  } else if (a.q11 === 'Yes' && (b.q10 === 'Yes' || b.q11 === 'Yes')) {
    petScore = 100;
    matchingPoints.push('Both are pet-friendly');
  }

  const lifestyleScore = Math.round(
    q1Score * 0.2 + q2Score * 0.15 + q3Score * 0.15 + q5Score * 0.15 + smokingScore * 0.15 + drinkingScore * 0.1 + petScore * 0.1
  );

  // ---------------------------------------------------------------------------
  // WEIGHT 3: CLEANLINESS & ORGANIZATION (15%)
  // ---------------------------------------------------------------------------
  const q12Score = scoreMatch(a.q12, b.q12, [
    ['Extremely organized', 'Clean and organized'],
    ['Clean and organized', 'I clean when necessary'],
    ['A little messy', 'I clean when necessary'],
  ]);
  const q13Score = scoreMatch(a.q13, b.q13, [
    ['Daily', 'Every alternate day'],
    ['Every alternate day', 'Weekly'],
    ['Weekly', 'As needed'],
  ]);
  const q14Score = scoreMatch(a.q14, b.q14, [
    ['Absolutely not', 'A few hours is okay'],
    ['A few hours is okay', "I don't mind"],
  ]);
  const q15Score = scoreMatch(a.q15, b.q15, [
    ['Yes', 'Flexible arrangement'],
    ['No', 'Flexible arrangement'],
  ]);
  const q16Score = scoreMatch(a.q16, b.q16, [
    ['Everything has its place', 'Some organization'],
  ]);

  const cleanlinessScore = Math.round(
    q12Score * 0.3 + q13Score * 0.25 + q14Score * 0.2 + q15Score * 0.15 + q16Score * 0.1
  );

  if (cleanlinessScore >= 85) {
    matchingPoints.push(`Shared cleanliness standards (${String(candidate.quizAnswers.q12 || 'Clean and organized').toLowerCase()})`);
  } else if (cleanlinessScore < 65) {
    conflictingPoints.push('Different expectations around kitchen dishes and cleaning frequency');
    discussionPrompts.push('How quickly should dishes in the sink be washed, and would hiring a daily househelp solve our cleaning routine differences?');
  }

  // ---------------------------------------------------------------------------
  // WEIGHT 4: SLEEP & NOISE PREFERENCES (10%)
  // ---------------------------------------------------------------------------
  const q33Score = scoreMatch(a.q33, b.q33, [
    ['Before 10 PM', '10 PM–12 AM'],
    ['10 PM–12 AM', '12 AM–2 AM'],
    ['12 AM–2 AM', 'After 2 AM'],
  ]);
  const q34Score = scoreMatch(a.q34, b.q34, [
    ['Before 6 AM', '6 AM–8 AM'],
    ['6 AM–8 AM', '8 AM–10 AM'],
    ['8 AM–10 AM', 'After 10 AM'],
  ]);
  const q35Score = scoreMatch(a.q35, b.q35, [
    ['Prefer silence', 'Low-volume music'],
    ['Low-volume music', 'Music is always welcome'],
  ]);
  const q36Score = scoreMatch(a.q36, b.q36, [
    ['Yes, completely fine', 'Yes, if calls are on headphones'],
    ['Yes, if calls are on headphones', 'Prefer quiet after midnight'],
  ]);

  const sleepScore = Math.round(q33Score * 0.35 + q34Score * 0.25 + q35Score * 0.2 + q36Score * 0.2);
  if (sleepScore >= 82) {
    matchingPoints.push(`Compatible sleep schedule (${candidate.quizAnswers.q33 || '10 PM–12 AM'})`);
  } else if (sleepScore < 65) {
    conflictingPoints.push(`Different sleep hours (${a.q33 || '10 PM–12 AM'} vs ${b.q33 || '12 AM–2 AM'})`);
    discussionPrompts.push('What quiet-hours rule should we follow on weeknights after 11 PM?');
  }

  // ---------------------------------------------------------------------------
  // WEIGHT 5: SOCIAL LIFE & GUESTS (10%)
  // ---------------------------------------------------------------------------
  const q22Score = scoreMatch(a.q22, b.q22, [
    ['Rarely', 'Occasionally'],
    ['Occasionally', 'Every weekend'],
    ['Every weekend', 'Frequently'],
  ]);
  const q23Score = scoreMatch(a.q23, b.q23, [
    ['Yes, with prior notice', 'Occasionally'],
  ]);
  const q24Score = scoreMatch(a.q24, b.q24, [
    ['Yes', 'Yes, with prior notice'],
    ['Yes, with prior notice', 'Limited visits'],
  ]);
  const q25Score = scoreMatch(a.q25, b.q25, [
    ['Love it', 'Occasionally'],
    ['Occasionally', 'Never'],
  ]);
  const q26Score = scoreMatch(a.q26, b.q26, [
    ['Maximum privacy', 'Balanced privacy and socializing'],
    ['Balanced privacy and socializing', 'Very social environment'],
  ]);

  const socialScore = Math.round(
    q22Score * 0.2 + q23Score * 0.25 + q24Score * 0.2 + q25Score * 0.15 + q26Score * 0.2
  );

  if (socialScore < 72 || a.q23 !== b.q23) {
    discussionPrompts.push('How much advance notice do we both prefer before inviting overnight guests or partners over?');
  } else {
    matchingPoints.push('Aligned on home privacy & guest boundaries');
  }

  // ---------------------------------------------------------------------------
  // WEIGHT 6: PERSONALITY & CONFLICT MANAGEMENT (10%)
  // ---------------------------------------------------------------------------
  const q27Score = scoreMatch(a.q27, b.q27, [
    ['Introvert', 'Ambivert'],
    ['Extrovert', 'Ambivert'],
  ]);
  const q28Score = scoreMatch(a.q28, b.q28, [
    ['Discuss immediately', 'Need some time before discussing'],
    ['Need some time before discussing', 'Prefer written communication'],
  ]);
  const q29Score = scoreMatch(a.q29, b.q29, [
    ['Someone who becomes a friend', 'A balance of friendship and privacy'],
    ['Someone who respects boundaries', 'A balance of friendship and privacy'],
    ['Someone independent', 'Someone who respects boundaries'],
  ]);
  const q31Score = scoreMatch(a.q31, b.q31);

  const personalityScore = Math.round(q27Score * 0.25 + q28Score * 0.3 + q29Score * 0.3 + q31Score * 0.15);

  if (personalityScore >= 82) {
    matchingPoints.push(`Similar communication & roommate vibe (${candidate.quizAnswers.q29 || 'Balanced friendship and privacy'})`);
  }

  // ---------------------------------------------------------------------------
  // WEIGHT 7: FOOD & KITCHEN PREFERENCES (5%)
  // ---------------------------------------------------------------------------
  const q17Score = scoreMatch(a.q17, b.q17, [
    ['Vegetarian', 'Vegan'],
    ['Vegetarian', 'Eggetarian'],
    ['Eggetarian', 'Non-vegetarian'],
  ]);
  const q18Score = scoreMatch(a.q18, b.q18, [
    ['Daily', 'Occasionally'],
    ['Rarely', 'I order food'],
  ]);
  const q19Score = scoreMatch(a.q19, b.q19, [
    ['Yes', 'Only selected items'],
    ['No', 'Only selected items'],
  ]);
  const q20Score = scoreMatch(a.q20, b.q20, [
    ['Split equally', 'Flexible'],
    ['Buy separately', 'Flexible'],
  ]);
  let nonVegConflict = false;
  if ((b.q17 === 'Non-vegetarian' || b.q17 === 'Eggetarian') && a.q21 === 'No') {
    nonVegConflict = true;
    conflictingPoints.push('Non-vegetarian cooking in shared kitchen');
  }

  const foodScore = nonVegConflict
    ? 35
    : Math.round(q17Score * 0.3 + q18Score * 0.2 + q19Score * 0.25 + q20Score * 0.25);

  if (foodScore >= 82) {
    matchingPoints.push(`Compatible kitchen & grocery habits (${candidate.quizAnswers.q17 || 'Flexible'})`);
  }

  // ---------------------------------------------------------------------------
  // WEIGHTED OVERALL SCORE
  // Budget 25% + Lifestyle 25% + Cleanliness 15% + Sleep 10% + Social 10% + Personality 10% + Food 5%
  // ---------------------------------------------------------------------------
  let rawWeighted =
    budgetScore * 0.25 +
    lifestyleScore * 0.25 +
    cleanlinessScore * 0.15 +
    sleepScore * 0.10 +
    socialScore * 0.10 +
    personalityScore * 0.10 +
    foodScore * 0.05;

  // Location & Move-In Bonus/Adjustment
  if (user.currentCity.toLowerCase() === candidate.currentCity.toLowerCase()) {
    matchingPoints.push(`Both looking in ${candidate.currentCity} (${candidate.preferredLocality})`);
  } else {
    rawWeighted -= 6;
    conflictingPoints.push(`Currently targeting different cities (${user.currentCity} vs ${candidate.currentCity})`);
  }

  const overallScore = Math.max(32, Math.min(99, Math.round(rawWeighted)));

  if (discussionPrompts.length === 0) {
    discussionPrompts.push(
      'How do you prefer splitting monthly electricity, Wi-Fi, and maid expenses?',
      'What does your ideal weeknight vs. weekend routine at home look like?'
    );
  }

  const topMatches = matchingPoints.slice(0, 3).join(', ').toLowerCase();
  const conflictNote =
    conflictingPoints.length > 0
      ? `You may want to discuss ${conflictingPoints[0].toLowerCase()} before moving in.`
      : `You may want to discuss overnight guests and shared grocery routines before moving in.`;

  const summaryText = `Your compatibility is ${overallScore}%! You both share ${
    topMatches || 'similar living standards, sleep schedules, and rent expectations'
  }. ${conflictNote}`;

  return {
    overallScore,
    breakdown: {
      budget: budgetScore,
      lifestyle: lifestyleScore,
      cleanliness: cleanlinessScore,
      sleep: sleepScore,
      social: socialScore,
      personality: personalityScore,
      food: foodScore,
    },
    matchingPoints: matchingPoints.slice(0, 5),
    conflictingPoints: conflictingPoints.slice(0, 4),
    dealbreakerTriggered: dealbreakerReasons.length > 0,
    dealbreakerReasons,
    summaryText,
    discussionPrompts: discussionPrompts.slice(0, 4),
  };
}

export function generateRoomieAIBio(user: UserProfile): string {
  const chronotype = String(user.quizAnswers.q1 || 'Balanced schedule');
  const routine = String(user.quizAnswers.q2 || user.occupation);
  const cleanliness = String(user.quizAnswers.q12 || 'clean and organized');
  const food = String(user.quizAnswers.q17 || 'foodie');
  const homeVibe = String(user.quizAnswers.q55 || 'Calm sanctuary — peaceful, sunlit & clutter-free').split('—')[0].trim();
  const sunday = String(user.quizAnswers.q49 || 'exploring local cafes and relaxing at home').toLowerCase();

  return `Hey! I'm ${user.fullName.split(' ')[0]}, a ${user.age}-year-old ${user.occupation} (${routine.toLowerCase()}) looking for a warm, respectful shared home in ${user.preferredLocality}, ${user.currentCity}. I'm naturally a ${chronotype.toLowerCase()} who keeps common spaces ${cleanliness.toLowerCase()} and follows a ${food.toLowerCase()} diet. My ideal home vibe is "${homeVibe}" — and on Sundays you'll usually find me ${sunday}. Looking for someone communicative who values both good conversations and personal space!`;
}

export function compareTwoRoommatesAI(
  user: UserProfile,
  candA: UserProfile,
  candB: UserProfile
): {
  repA: CompatibilityReport;
  repB: CompatibilityReport;
  verdictTitle: string;
  comparisonBullets: string[];
  disclaimer: string;
} {
  const repA = calculateCompatibility(user, candA);
  const repB = calculateCompatibility(user, candB);
  const firstA = candA.fullName.split(' ')[0];
  const firstB = candB.fullName.split(' ')[0];

  const higher = repA.overallScore >= repB.overallScore ? firstA : firstB;
  const diff = Math.abs(repA.overallScore - repB.overallScore);

  const verdictTitle =
    diff <= 3
      ? `${firstA} (${repA.overallScore}%) and ${firstB} (${repB.overallScore}%) are very closely matched with your lifestyle!`
      : `${higher} scores ${diff}% higher overall compatibility with your daily habits and budget.`;

  const comparisonBullets = [
    `Budget & Finances (25% weight): ${firstA} scores ${repA.breakdown.budget}% (₹${candA.monthlyBudgetMin.toLocaleString('en-IN')}–₹${candA.monthlyBudgetMax.toLocaleString('en-IN')}) vs. ${firstB} at ${repB.breakdown.budget}% (₹${candB.monthlyBudgetMin.toLocaleString('en-IN')}–₹${candB.monthlyBudgetMax.toLocaleString('en-IN')}).`,
    `Cleanliness & Chores (15% weight): ${firstA} is "${candA.quizAnswers.q12 || 'Clean'}" (${repA.breakdown.cleanliness}% match) while ${firstB} is "${candB.quizAnswers.q12 || 'Organized'}" (${repB.breakdown.cleanliness}% match).`,
    `Sleep & Quiet Hours (10% weight): ${firstA} sleeps around ${candA.quizAnswers.q33 || '11 PM'} (${repA.breakdown.sleep}% match) whereas ${firstB} sleeps around ${candB.quizAnswers.q33 || '12 AM'} (${repB.breakdown.sleep}% match).`,
    `Social & Guest Policy (10% weight): ${firstA} scores ${repA.breakdown.social}% on guest boundaries vs. ${firstB} at ${repB.breakdown.social}%.`,
  ];

  return {
    repA,
    repB,
    verdictTitle,
    comparisonBullets,
    disclaimer:
      'Roomie AI explains compatibility based on shared questionnaire responses and financial alignment — it never makes personal judgments and does not guarantee interpersonal chemistry. Always meet in a public cafe or schedule a video call first!',
  };
}
