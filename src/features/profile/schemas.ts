import { z } from 'zod';

export const personalSchema = z.object({
  fullName: z.string().trim().min(1, 'Enter your name.'),
  email: z.string().trim().email('Enter a valid email address.'),
  phone: z.string(),
  location: z.string(),
  role: z.string(),
  link: z.string(),
});

export const summarySchema = z.object({
  summary: z.string().trim().min(1, 'Add a short professional summary.'),
});

export const experienceSchema = z.object({
  title: z.string().trim().min(1, 'Enter a job title.'),
  company: z.string().trim().min(1, 'Enter a company name.'),
  start: z.string(),
  end: z.string(),
  result: z.string().trim().min(1, 'Add a result or contribution.'),
});

export const educationSchema = z.object({
  degree: z.string().trim(),
  school: z.string().trim(),
  field: z.string().trim(),
  classification: z.string().trim(),
  gpa: z.string().trim(),
  startYear: z.string().trim(),
  endYear: z.string().trim(),
  notes: z.string().trim(),
}).refine((data) => data.degree.trim() || data.school.trim(), {
  message: 'Enter your degree or school.',
  path: ['degree'],
});

export const skillSchema = z.object({
  skill: z.string().trim().min(1, 'Enter a skill.'),
});

export const projectSchema = z.object({
  title: z.string().trim().min(1, 'Enter a project name.'),
  stack: z.string().trim().min(1, 'Add the tools or technology used.'),
  link: z.string().trim().url('Enter a valid project URL.'),
  result: z.string().trim().min(1, 'Add one result.'),
});

export const moreSectionsSchema = z.object({
  certifications: z.string(),
  awards: z.string(),
  languages: z.string(),
  publications: z.string(),
  grants: z.string(),
});

export type PersonalForm = z.infer<typeof personalSchema>;
export type SummaryForm = z.infer<typeof summarySchema>;
export type ExperienceForm = z.infer<typeof experienceSchema>;
export type EducationForm = z.infer<typeof educationSchema>;
export type SkillForm = z.infer<typeof skillSchema>;
export type ProjectForm = z.infer<typeof projectSchema>;
export type MoreSectionsForm = z.infer<typeof moreSectionsSchema>;
