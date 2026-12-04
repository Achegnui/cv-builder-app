import type { ExtractedCv } from './types';

export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

export async function extractCv(file: {
  name?: string;
  size?: number;
  uri?: string;
  mimeType?: string;
}): Promise<ExtractedCv> {
  if (file.size && file.size > MAX_FILE_SIZE) {
    throw new Error('File is too large (maximum 10 MB). Please choose a smaller file.');
  }

  // TODO: Real AI extraction will run on a server later. Do not call any AI service from the app.
  await new Promise((resolve) => setTimeout(resolve, 1500));

  return {
    basicInfo: {
      phone: { text: '+237 6XX XXX XXX', confidence: 0.95 },
      location: { text: 'Douala, Cameroon', confidence: 0.92 },
      role: { text: 'Frontend developer', confidence: 0.88 },
    },
    experience: [
      { text: 'Built a property portal in Next.js used by 500 users', confidence: 0.91 },
      { text: 'Team of 4 (Software Developer)', confidence: 0.85 },
    ],
    education: [
      { text: 'BSc Computer Science, University of Buea', confidence: 0.90 },
    ],
    skills: [
      { text: 'React, TypeScript, Next.js, Tailwind CSS', confidence: 0.93 },
    ],
    facts: [
      { text: 'Cut load time by 40%', confidence: 0.45 }, // Low confidence (< 0.6)
    ],
  };
}
