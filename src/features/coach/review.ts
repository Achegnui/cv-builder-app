export type CoachAnswerReview = {
  wordCount: number;
  tooLong: boolean;
  hasResult: boolean;
};

const maximumAnswerWords = 100;
const resultTerms =
  /\b(result|increased|reduced|saved|improved|raised|cut|delivered|grew|reached|shipped|completed)\b|\bby\s+\d+%|\bto\s+\d+\b/i;

export function reviewCoachAnswer(answer: string): CoachAnswerReview {
  const words = answer.trim().split(/\s+/).filter(Boolean);

  return {
    wordCount: words.length,
    tooLong: words.length > maximumAnswerWords,
    hasResult: resultTerms.test(answer),
  };
}
