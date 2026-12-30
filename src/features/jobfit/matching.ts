import { useState, useMemo } from 'react';

import type { VaultFact } from '@/store/cv-builder';
import type { CvProfile } from '@/features/profile/types';

export type JobFitMatch = {
  keyword: string;
  strength: 'strong' | 'partial' | 'gap';
  evidence: string[];
};

const ignoredWords = new Set([
  'about',
  'after',
  'also',
  'and',
  'are',
  'as',
  'at',
  'be',
  'because',
  'but',
  'by',
  'can',
  'candidate',
  'experience',
  'for',
  'from',
  'have',
  'in',
  'including',
  'into',
  'is',
  'it',
  'join',
  'looking',
  'must',
  'of',
  'on',
  'or',
  'our',
  'preferred',
  'provide',
  'required',
  'requirements',
  'responsibilities',
  'role',
  'skills',
  'strong',
  'team',
  'the',
  'their',
  'this',
  'to',
  'using',
  'we',
  'will',
  'with',
  'work',
  'years',
  'you',
]);

type EvidenceSource = 'Skills' | 'Experience' | 'Education' | 'Verified vault';

type Evidence = {
  source: EvidenceSource;
  text: string;
};

function tokenize(value: string) {
  return (value.toLowerCase().match(/[a-z0-9+#.]+/g) ?? [])
    .map((word) => word.replace(/[.]+$/g, ''))
    .filter(Boolean);
}

function getKeywords(posting: string) {
  const found = new Map<string, string>();

  const words = posting.match(/[a-z0-9+#.]+/gi) ?? [];
  for (const rawWord of words) {
    const word = rawWord.replace(/[.]+$/g, '');
    const normalizedWord = word.toLowerCase();
    if (
      normalizedWord.length < 2 ||
      ignoredWords.has(normalizedWord) ||
      found.has(normalizedWord)
    ) {
      continue;
    }
    found.set(normalizedWord, word);
  }

  return [...found.values()];
}

function getEvidence(profile: CvProfile, vaultFacts: VaultFact[]): Evidence[] {
  const skills = Object.values(profile.skills).flat().map((skill) => ({
    source: 'Skills' as const,
    text: skill.trim(),
  }));
  const experience = profile.experience.flatMap((role) => {
    const heading = [role.title, role.company].filter(Boolean).join(' at ');
    return [heading, role.result]
      .filter((text) => text.trim())
      .map((text) => ({ source: 'Experience' as const, text: text.trim() }));
  });
  const education = profile.education.flatMap((edu) => {
    const heading = [edu.degree, edu.school].filter(Boolean).join(' at ');
    return [heading, edu.field, edu.classification, edu.gpa]
      .filter((text): text is string => typeof text === 'string' && text.trim().length > 0)
      .map((text) => ({ source: 'Education' as const, text: text.trim() }));
  });
  const verifiedFacts = vaultFacts
    .filter((fact) => fact.verified)
    .map((fact) => {
      const textVal = fact.value ? `${fact.label}: ${fact.value}${fact.unit ? ` ${fact.unit}` : ''}` : fact.label;
      return { source: 'Verified vault' as const, text: textVal.trim() };
    });

  return [...skills, ...experience, ...education, ...verifiedFacts];
}

export function getJobFitMatches(
  posting: string,
  profile: CvProfile,
  vaultFacts: VaultFact[],
): JobFitMatch[] {
  const evidence = getEvidence(profile, vaultFacts).filter((item) => item.text);

  return getKeywords(posting).map((keyword) => {
    const normalizedKeyword = keyword.toLowerCase();
    const matchingEvidence = evidence.filter((item) =>
      tokenize(item.text).includes(normalizedKeyword),
    );
    const sources = new Set(matchingEvidence.map((item) => item.source));

    return {
      keyword,
      strength:
        sources.size > 1 ? 'strong' : matchingEvidence.length > 0 ? 'partial' : 'gap',
      evidence: matchingEvidence.map((item) => `${item.source}: ${item.text}`),
    };
  });
}

export function getJobFitScore(matches: JobFitMatch[]) {
  if (!matches.length) {
    return 0;
  }

  const weightedMatches = matches.reduce(
    (total, match) => total + (match.strength === 'strong' ? 1 : match.strength === 'partial' ? 0.5 : 0),
    0,
  );
  return Math.round((weightedMatches / matches.length) * 100);
}

export function getVerifiedSuggestions(posting: string, vaultFacts: VaultFact[]) {
  const keywords = new Set(getKeywords(posting).map((keyword) => keyword.toLowerCase()));

  return vaultFacts.filter(
    (fact) =>
      fact.verified && tokenize(fact.label).some((word) => keywords.has(word)),
  );
}

export function getInitialCvText(profile: CvProfile) {
  const experience = profile.experience.map((role) =>
    [role.title, role.company, role.result].filter(Boolean).join(' · '),
  );
  const education = profile.education.map((edu) =>
    [edu.degree, edu.school, edu.field].filter(Boolean).join(' · '),
  );
  const skills = Object.values(profile.skills).flat();

  return [profile.summary, ...experience, ...education, ...skills].filter(Boolean).join('\n');
}

export function addVerifiedFactToCvText(cvText: string, factLabel: string) {
  if (cvText.toLowerCase().includes(factLabel.toLowerCase())) {
    return cvText;
  }
  return [cvText.trim(), factLabel].filter(Boolean).join('\n');
}

export function useJobMatch(posting: string, profile: CvProfile, vaultFacts: VaultFact[]) {
  const [isAi, setIsAi] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const matches = useMemo(() => {
    try {
      const res = getJobFitMatches(posting, profile, vaultFacts);
      const status = isAi ? 'success' : 'error';
      const errCode = error || (isAi ? null : 'AI_UNAVAILABLE');
      if (__DEV__) {
        console.log('match-job status:', status, 'error code:', errCode);
      }
      return res;
    } catch (err: any) {
      const errCode = err?.code || 'MATCH_ERROR';
      if (__DEV__) {
        console.log('match-job status:', 'error', 'error code:', errCode);
      }
      return [];
    }
  }, [posting, profile, vaultFacts, isAi, error]);

  const score = getJobFitScore(matches);

  const retry = () => {
    setIsAi(true);
    setError(null);
  };

  const setBasicEstimate = () => {
    setIsAi(false);
    setError('AI_UNAVAILABLE');
  };

  return {
    matches,
    score,
    estimateLabel: isAi ? 'AI estimate' : 'Basic keyword estimate',
    status: isAi ? ('success' as const) : ('error' as const),
    error,
    retry,
    setBasicEstimate,
  };
}
