export const GRATITUDE_PROMPTS: string[] = [
  "Look around you. What's something nearby you're glad to have?",
  'Is there something in the weather or light today you noticed?',
  'Think of someone who did something kind for you recently.',
  'Who made you smile today, even briefly?',
  'A warm drink, a good song, a comfortable bed — what small comfort did you enjoy today?',
  "What's something you have that's easy to take for granted — a roof, food, electricity?",
  "What's something you did today that you're a little proud of?",
  'What did your body let you do today?',
  'Was there something hard today that still taught you something?',
  "What's a problem that turned out smaller than you feared?",
  'Think of a good moment from this week.',
  "What's something you're looking forward to?",
  "What's something today that could have gone wrong, but didn't?",
  'Compare today to your hardest day — what feels better right now?',
  'What smelled, tasted, or sounded good today?',
  'Where did you feel most at ease today?',
  "Is there someone you haven't thanked in a while?",
  "What's something someone taught you that still helps you?",
  'You woke up today. What\'s one reason that\'s good?',
  "What's something ordinary you'd miss if it were gone?",
];

export function randomPrompt(exclude?: string): string {
  if (GRATITUDE_PROMPTS.length <= 1) return GRATITUDE_PROMPTS[0];
  let next = GRATITUDE_PROMPTS[Math.floor(Math.random() * GRATITUDE_PROMPTS.length)];
  while (next === exclude) {
    next = GRATITUDE_PROMPTS[Math.floor(Math.random() * GRATITUDE_PROMPTS.length)];
  }
  return next;
}
