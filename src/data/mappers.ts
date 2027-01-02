import type { CvProfile, ExperienceRole, EducationEntry, Project, SkillGroups, MoreSections } from '@/features/profile/types';
import type { Cv, CvFormat, CvStyle, ExportSettings, VaultFact, Job } from '@/store/cv-builder';


export function mapProfileToDb(profile: any) {
  const profileRow: Record<string, any> = {};
  if (profile.summary !== undefined) profileRow.summary = profile.summary;
  if (profile.language !== undefined) profileRow.language = profile.language;
  if (profile.tourSeen !== undefined) profileRow.tour_seen = profile.tourSeen;
  if (profile.setupDone !== undefined) profileRow.setup_done = profile.setup_done;
  if (profile.personal) {
    if (profile.personal.fullName !== undefined) profileRow.display_name = profile.personal.fullName;
    profileRow.defaults = {
      phone: profile.personal.phone || '',
      location: profile.personal.location || '',
      role: profile.personal.role || '',
      link: profile.personal.link || '',
    };
  }
  return profileRow;
}

export function mapDbToProfile(profileRow: any, itemsRows: any[], userEmail = ''): CvProfile {
  const defaults = profileRow?.defaults || {};
  const personal = {
    fullName: profileRow?.display_name || '',
    email: userEmail,
    phone: defaults.phone || '',
    location: defaults.location || '',
    role: defaults.role || '',
    link: defaults.link || '',
  };

  const experience: ExperienceRole[] = [];
  const education: EducationEntry[] = [];
  const projects: Project[] = [];
  const skills: SkillGroups = { frontend: [], backend: [], mobile: [], other: [] };
  const more: MoreSections = { certifications: [], awards: [], languages: [], publications: [], grants: [] };

  for (const row of itemsRows || []) {
    const sec = row.section;
    const data = row.data || {};
    const id = row.id;
    const createdAt = row.created_at;
    const updatedAt = row.updated_at;

    if (sec === 'experience') {
      experience.push({
        id,
        createdAt,
        updatedAt,
        title: data.title || '',
        company: data.company || '',
        start: data.start || '',
        end: data.end || '',
        result: data.result || '',
      });
    } else if (sec === 'education') {
      education.push({
        id,
        createdAt,
        updatedAt,
        degree: data.degree || '',
        school: data.school || '',
        field: data.field || '',
        classification: data.classification || '',
        gpa: data.gpa || '',
        startYear: data.startYear || '',
        endYear: data.endYear || '',
        notes: data.notes || '',
      });
    } else if (sec === 'projects') {
      projects.push({
        id,
        createdAt,
        updatedAt,
        title: data.title || '',
        stack: data.stack || '',
        link: data.link || '',
        result: data.result || '',
      });
    } else if (sec === 'skills') {
      const group = data.group as keyof SkillGroups;
      const skill = data.skill || data.name || '';
      if (group && skills[group] && skill) {
        skills[group].push(skill);
      }
    } else if (sec === 'certifications') {
      const val = data.value || data.text || '';
      if (val) more.certifications.push(val);
    } else if (sec === 'awards') {
      const val = data.value || data.text || '';
      if (val) more.awards.push(val);
    } else if (sec === 'languages') {
      const val = data.value || data.text || '';
      if (val) more.languages.push(val);
    } else if (sec === 'publications') {
      const val = data.value || data.text || '';
      const kind = data.kind;
      if (val) {
        if (kind === 'grant') {
          more.grants.push(val);
        } else {
          more.publications.push(val);
        }
      }
    }
  }

  return {
    id: profileRow?.id,
    createdAt: profileRow?.created_at,
    updatedAt: profileRow?.updated_at,
    personal,
    summary: profileRow?.summary || '',
    experience,
    education,
    skills,
    projects,
    more,
  };
}

export function mapCvToDb(cv: Cv) {
  return {
    name: cv.name,
    region_id: cv.regionId,
    template_id: cv.templateId,
    font_id: cv.style.fontId,
    style: cv.style,
    content: cv.content || {},
  };
}

export function mapDbToCv(row: any): Cv {
  return {
    id: row.id,
    name: row.name || 'CV',
    regionId: (row.region_id || 'US') as CvFormat,
    templateId: (row.template_id || 'Classic') as ExportSettings['template'],
    style: row.style || {
      paperSize: 'Letter',
      accentColor: 'teal',
      spacing: 'Comfortable',
      blackOnly: false,
      country: 'US',
      fontId: row.font_id || 'inter',
    },
    content: row.content || {},
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function mapFactToDb(fact: Partial<VaultFact> & { value?: string; unit?: string; context?: string; imported?: boolean }): any {
  const row: Record<string, any> = {};
  if (fact.label !== undefined) row.label = fact.label;
  if (fact.value !== undefined) row.value = fact.value;
  if (fact.unit !== undefined) row.unit = fact.unit;
  if (fact.category !== undefined) row.context = fact.category;
  if (fact.context !== undefined) row.context = fact.context;
  if (fact.verified !== undefined) row.verified = fact.verified;
  if (fact.imported !== undefined) row.imported = fact.imported;
  return row;
}

export function mapDbToFact(row: any): VaultFact {
  return {
    id: row.id,
    ownerId: row.user_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    label: row.label || '',
    value: row.value || '',
    unit: row.unit || '',
    category: row.context || row.unit || 'General',
    verified: Boolean(row.verified),
  };
}

export function mapJobToDb(job: Partial<Job> & { body?: string }) {
  return {
    title: job.title || 'Job posting',
    body: job.text || job.body || '',
  };
}

export function mapDbToJob(row: any): Job {
  return {
    id: row.id,
    ownerId: row.user_id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    savedAt: row.created_at,
    title: row.title || 'Job posting',
    text: row.body || '',
    company: row.company || '',
    status: row.status || 'saved',
    appliedOn: row.applied_on || null,
    followUpOn: row.follow_up_on || null,
    notes: row.notes || '',
  };
}
