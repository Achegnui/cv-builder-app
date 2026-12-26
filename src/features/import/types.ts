import { z } from 'zod';

export const extractedItemSchema = z.object({
  text: z.string(),
  confidence: z.number(),
});

export const extractedCvSchema = z.object({
  basicInfo: z.object({
    phone: extractedItemSchema.optional(),
    location: extractedItemSchema.optional(),
    role: extractedItemSchema.optional(),
  }),
  experience: z.array(extractedItemSchema),
  education: z.array(extractedItemSchema),
  skills: z.array(extractedItemSchema),
  facts: z.array(extractedItemSchema),
});

export type ExtractedItem = z.infer<typeof extractedItemSchema>;
export type ExtractedCv = z.infer<typeof extractedCvSchema>;
