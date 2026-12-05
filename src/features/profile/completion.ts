import type { CvProfile } from './types';

export type ProfileSectionStatus = {
  personal: boolean;
  summary: boolean;
  experience: boolean;
  education: boolean;
  skills: boolean;
  projects: boolean;
  more: boolean;
};

export function getProfileSectionStatus(profile: CvProfile): ProfileSectionStatus {
  return {
    personal: Boolean(profile.personal.fullName.trim() && profile.personal.email.trim()),
    summary: Boolean(profile.summary.trim()),
    experience: profile.experience.some(
      (role) => role.title.trim() && role.company.trim() && role.result.trim(),
    ),
    education: profile.education.some(
      (edu) => edu.degree.trim() || edu.school.trim(),
    ),
    skills: Object.values(profile.skills).some((group) => group.length > 0),
    projects: profile.projects.some(
      (project) =>
        project.title.trim() &&
        project.stack.trim() &&
        project.link.trim() &&
        project.result.trim(),
    ),
    more: Object.values(profile.more).some((section) => section.length > 0),
  };
}

export function getProfileCompletion(profile: CvProfile): number {
  const sections = Object.values(getProfileSectionStatus(profile));
  const completed = sections.filter(Boolean).length;

  return Math.round((completed / sections.length) * 100);
}
