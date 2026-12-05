export type ExperienceRole = {
  id: string;
  createdAt?: string;
  updatedAt?: string;
  title: string;
  company: string;
  start: string;
  end: string;
  result: string;
};

export type EducationEntry = {
  id: string;
  createdAt?: string;
  updatedAt?: string;
  degree: string;
  school: string;
  field?: string;
  classification: string;
  gpa: string;
  startYear: string;
  endYear: string;
  notes?: string;
};

export type SkillGroup = 'frontend' | 'backend' | 'mobile' | 'other';

export type SkillGroups = Record<SkillGroup, string[]>;

export type Project = {
  id: string;
  createdAt?: string;
  updatedAt?: string;
  title: string;
  stack: string;
  link: string;
  result: string;
};

export type MoreSections = {
  certifications: string[];
  awards: string[];
  languages: string[];
  publications: string[];
  grants: string[];
};

export type ProfileDefaults = {
  phone: string;
  location: string;
  role: string;
  link: string;
};

export type CvProfile = {
  id?: string;
  ownerId?: string;
  createdAt?: string;
  updatedAt?: string;
  personal: {
    fullName: string;
    email: string;
    phone: string;
    location: string;
    role: string;
    link: string;
  };
  summary: string;
  experience: ExperienceRole[];
  education: EducationEntry[];
  skills: SkillGroups;
  projects: Project[];
  more: MoreSections;
};

const now = new Date().toISOString();

export const emptyProfile: CvProfile = {
  id: createProfileEntryId(),
  ownerId: 'default-user',
  createdAt: now,
  updatedAt: now,
  personal: {
    fullName: '',
    email: '',
    phone: '',
    location: '',
    role: '',
    link: '',
  },
  summary: '',
  experience: [],
  education: [],
  skills: {
    frontend: [],
    backend: [],
    mobile: [],
    other: [],
  },
  projects: [],
  more: {
    certifications: [],
    awards: [],
    languages: [],
    publications: [],
    grants: [],
  },
};

export function createProfileEntryId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export const skillGroups: { key: SkillGroup; label: string }[] = [
  { key: 'frontend', label: 'Frontend' },
  { key: 'backend', label: 'Backend and data' },
  { key: 'mobile', label: 'Mobile' },
  { key: 'other', label: 'Other' },
];
