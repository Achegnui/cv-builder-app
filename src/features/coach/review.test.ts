import { describe, expect, it } from 'vitest';

import { reviewCoachAnswer } from './review';

describe('reviewCoachAnswer', () => {
  it('flags answers over 100 words and checks for a measurable result', () => {
    const answer = `${Array.from({ length: 101 }, () => 'word').join(' ')}. We shipped by 20%.`;

    expect(reviewCoachAnswer(answer)).toEqual({
      wordCount: 105,
      tooLong: true,
      hasResult: true,
    });
  });

  it('does not flag a concise answer with no result as too long', () => {
    expect(reviewCoachAnswer('I coordinated a team project.')).toEqual({
      wordCount: 5,
      tooLong: false,
      hasResult: false,
    });
  });

  it('recognizes a short result indicator and empty answers', () => {
    expect(reviewCoachAnswer('We shipped it.').hasResult).toBe(true);
    expect(reviewCoachAnswer('   ')).toEqual({
      wordCount: 0,
      tooLong: false,
      hasResult: false,
    });
  });
});
