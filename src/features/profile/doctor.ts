import type { CvProfile, ExperienceRole } from './types';

export type DoctorFindingKind =
  | 'duplicate-employer'
  | 'gpa-classification'
  | 'mixed-date-formats'
  | 'invalid-dates'
  | 'overlapping-dates';

export type DoctorFinding = {
  id: string;
  kind: DoctorFindingKind;
  title: string;
  summary: string;
  description: string;
  fixLabel: string;
  roleIds: string[];
};

type ParsedDate = {
  month: number;
  format: 'year-month' | 'month-year';
};

const monthNumbers: Record<string, number> = {
  jan: 1,
  january: 1,
  feb: 2,
  february: 2,
  mar: 3,
  march: 3,
  apr: 4,
  april: 4,
  may: 5,
  jun: 6,
  june: 6,
  jul: 7,
  july: 7,
  aug: 8,
  august: 8,
  sep: 9,
  sept: 9,
  september: 9,
  oct: 10,
  october: 10,
  nov: 11,
  november: 11,
  dec: 12,
  december: 12,
};

const classificationPattern =
  /\b(?:first[\s-]*class|upper second|lower second|second[\s-]*class|third[\s-]*class|2:1|2:2|distinction|merit|pass|summa cum laude|magna cum laude|cum laude)\b/i;

function parseDate(value: string, allowPresent = false): ParsedDate | 'present' | 'invalid' | null {
  const normalized = value.trim();
  if (!normalized) {
    return null;
  }
  if (allowPresent && /^(present|current|now)$/i.test(normalized)) {
    return 'present';
  }

  const yearMonth = /^(\d{4})-(\d{2})$/.exec(normalized);
  if (yearMonth) {
    const year = Number(yearMonth[1]);
    const month = Number(yearMonth[2]);
    return year > 0 && month >= 1 && month <= 12
      ? { month: year * 12 + month - 1, format: 'year-month' }
      : 'invalid';
  }

  const monthYear = /^([a-z]+)\.?\s+(\d{4})$/i.exec(normalized);
  if (monthYear) {
    const year = Number(monthYear[2]);
    const month = monthNumbers[monthYear[1].toLowerCase()];
    return year > 0 && month
      ? { month: year * 12 + month - 1, format: 'month-year' }
      : 'invalid';
  }

  return 'invalid';
}

export function isValidCvDate(value: string, allowPresent = false) {
  return parseDate(value, allowPresent) !== 'invalid';
}

function dateAsYearMonth(value: string) {
  const parsed = parseDate(value);
  if (!parsed || parsed === 'invalid' || parsed === 'present') {
    return value;
  }
  const year = Math.floor(parsed.month / 12);
  const month = (parsed.month % 12) + 1;
  return `${year}-${String(month).padStart(2, '0')}`;
}

function dateRangeIsInvalid(role: ExperienceRole) {
  const start = parseDate(role.start);
  const end = parseDate(role.end, true);
  if (start === 'invalid' || end === 'invalid') {
    return true;
  }
  return Boolean(
    start &&
      start !== 'present' &&
      end &&
      end !== 'present' &&
      end.month < start.month,
  );
}

function makeFinding(
  kind: DoctorFindingKind,
  roleIds: string[],
  title: string,
  summary: string,
  description: string,
  fixLabel: string,
): DoctorFinding {
  return {
    id: `${kind}:${roleIds.join(':')}`,
    kind,
    title,
    summary,
    description,
    fixLabel,
    roleIds,
  };
}

export function getDoctorFindings(profile: CvProfile): DoctorFinding[] {
  const findings: DoctorFinding[] = [];
  const employerRoles = new Map<string, ExperienceRole[]>();

  for (const role of profile.experience) {
    const employer = role.company.trim().toLowerCase();
    if (employer) {
      employerRoles.set(employer, [...(employerRoles.get(employer) ?? []), role]);
    }
  }

  for (const roles of employerRoles.values()) {
    if (roles.length > 1) {
      findings.push(
        makeFinding(
          'duplicate-employer',
          roles.map((role) => role.id),
          'Duplicate entry',
          'Same company listed more than once',
          `The company ${roles[0].company} appears in ${roles.length} experience entries. Merge them if they describe the same continuous role.`,
          'Merge into one role',
        ),
      );
    }
  }

  for (const edu of profile.education) {
    if (classificationPattern.test(edu.gpa.trim())) {
      findings.push(
        makeFinding(
          'gpa-classification',
          [edu.id],
          'GPA mislabeled',
          'Classification found in GPA field',
          'Move the degree classification into its own field so your GPA and classification are not confused.',
          'Move to classification',
        ),
      );
    }
  }

  const parsedDates = profile.experience.flatMap((role) =>
    [role.start, role.end]
      .map((value) => parseDate(value))
      .filter((parsed): parsed is ParsedDate => parsed !== null && parsed !== 'invalid' && parsed !== 'present'),
  );
  const dateFormats = new Set(parsedDates.map((date) => date.format));
  if (dateFormats.size > 1) {
    findings.push(
      makeFinding(
        'mixed-date-formats',
        [],
        'Mixed date formats',
        'Dates use more than one format',
        'Use YYYY-MM throughout your experience dates. Recognized month names can be converted automatically.',
        'Use YYYY-MM everywhere',
      ),
    );
  }

  const validDateRoles = profile.experience.filter((role) => !dateRangeIsInvalid(role));
  for (const role of profile.experience) {
    if (dateRangeIsInvalid(role)) {
      findings.push(
        makeFinding(
          'invalid-dates',
          [role.id],
          'Check your dates',
          `${role.title || 'Experience'} has an impossible or invalid date range`,
          'Review the start and end dates. Use YYYY-MM or a month and year, and make sure the end is not before the start.',
          'Correct dates',
        ),
      );
    }
  }

  const datedRoles = validDateRoles
    .map((role) => ({
      role,
      start: parseDate(role.start),
      end: parseDate(role.end, true),
    }))
    .filter(
      (entry): entry is { role: ExperienceRole; start: ParsedDate; end: ParsedDate | 'present' | null } =>
        entry.start !== null && entry.start !== 'invalid',
    )
    .sort((left, right) => left.start.month - right.start.month);

  for (let firstIndex = 0; firstIndex < datedRoles.length; firstIndex += 1) {
    const first = datedRoles[firstIndex];
    for (let secondIndex = firstIndex + 1; secondIndex < datedRoles.length; secondIndex += 1) {
      const second = datedRoles[secondIndex];
      const firstEnd = first.end === null || first.end === 'present' ? Number.POSITIVE_INFINITY : first.end.month;
      if (second.start.month <= firstEnd) {
        findings.push(
          makeFinding(
            'overlapping-dates',
            [first.role.id, second.role.id],
            'Overlapping dates',
            `${first.role.title || 'One role'} overlaps with ${second.role.title || 'another role'}`,
            'These experience dates overlap. If the overlap is not intentional, adjust the earlier end date or the later start date.',
            'Correct overlapping dates',
          ),
        );
      }
    }
  }

  return findings;
}

export function applyDoctorFix(profile: CvProfile, finding: DoctorFinding): CvProfile {
  if (finding.kind === 'gpa-classification') {
    const [eduId] = finding.roleIds;
    return {
      ...profile,
      education: profile.education.map((edu) => {
        if (!eduId || edu.id === eduId) {
          const value = edu.gpa.trim();
          const classification = edu.classification.trim();
          const updatedClassification = [...new Set([classification, value].filter(Boolean))].join(' · ');
          return {
            ...edu,
            classification: updatedClassification,
            gpa: '',
          };
        }
        return edu;
      }),
    };
  }

  if (finding.kind === 'mixed-date-formats') {
    return {
      ...profile,
      experience: profile.experience.map((role) => ({
        ...role,
        start: dateAsYearMonth(role.start),
        end: dateAsYearMonth(role.end),
      })),
    };
  }

  if (finding.kind === 'duplicate-employer') {
    const [firstId, ...otherIds] = finding.roleIds;
    const first = profile.experience.find((role) => role.id === firstId);
    const others = otherIds
      .map((id) => profile.experience.find((role) => role.id === id))
      .filter((role): role is ExperienceRole => role !== undefined);
    if (!first || !others.length) {
      return profile;
    }

    const roles = [first, ...others];
    const starts = roles
      .map((role) => ({ value: role.start, date: parseDate(role.start) }))
      .filter((item): item is { value: string; date: ParsedDate } => item.date !== null && item.date !== 'invalid')
      .sort((left, right) => left.date.month - right.date.month);
    const ends = roles.map((role) => ({ value: role.end, date: parseDate(role.end, true) }));
    const endIsPresent = ends.some((item) => item.date === 'present' || item.date === null);
    const latestEnd = ends
      .filter((item): item is { value: string; date: ParsedDate } => item.date !== null && item.date !== 'invalid' && item.date !== 'present')
      .sort((left, right) => right.date.month - left.date.month)[0];
    const uniqueValues = (values: string[]) => [...new Set(values.map((value) => value.trim()).filter(Boolean))];
    const merged: ExperienceRole = {
      ...first,
      title: uniqueValues(roles.map((role) => role.title)).join(' / '),
      start: starts[0]?.value ?? first.start,
      end: endIsPresent ? '' : latestEnd?.value ?? first.end,
      result: uniqueValues(roles.map((role) => role.result)).join('\n'),
    };
    const removedIds = new Set(otherIds);
    return {
      ...profile,
      experience: profile.experience.map((role) => (role.id === firstId ? merged : role)).filter((role) => !removedIds.has(role.id)),
    };
  }

  return profile;
}
