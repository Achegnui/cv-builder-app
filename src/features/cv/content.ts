import type { CvProfile } from '../profile/types';
import type { CvContent } from '../../store/cv-builder';

export function applyCvContent(profile: CvProfile, content?: CvContent): CvProfile {
  if (!content) {
    return profile;
  }

  const hiddenExp = new Set(content.hidden?.experience || []);
  const hiddenEdu = new Set(content.hidden?.education || []);
  const hiddenProj = new Set(content.hidden?.projects || []);
  const hiddenSkills = new Set(content.hidden?.skills || []);

  const summary = content.summary !== undefined && content.summary.trim().length > 0
    ? content.summary
    : profile.summary;

  const experience = profile.experience.filter((exp) => !hiddenExp.has(exp.id));
  const education = profile.education.filter((edu) => !hiddenEdu.has(edu.id));
  const projects = profile.projects.filter((proj) => !hiddenProj.has(proj.id));

  const skills: CvProfile['skills'] = {
    frontend: profile.skills.frontend.filter((s) => !hiddenSkills.has(s)),
    backend: profile.skills.backend.filter((s) => !hiddenSkills.has(s)),
    mobile: profile.skills.mobile.filter((s) => !hiddenSkills.has(s)),
    other: profile.skills.other.filter((s) => !hiddenSkills.has(s)),
  };

  return {
    ...profile,
    summary,
    experience,
    education,
    projects,
    skills,
  };
}
