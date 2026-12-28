/** One problem a user has attempted, with all their submissions combined. */
export interface Attempt {
  tags: string[];
  solved: boolean;
  /** Wrong submissions before the first accepted one. */
  failures: number;
  lastSubmittedAt: Date;
}

export interface TagSkill {
  tag: string;
  /** 0 = always fails, 1 = always solves at the first try. */
  mastery: number;
  attempted: number;
  solved: number;
  /** Attempts counted with their age-decayed weight: how current this is. */
  evidence: number;
}

export interface Candidate {
  contestId: number;
  index: string;
  name: string;
  rating: number;
  tags: string[];
}

export interface RankedCandidate extends Candidate {
  score: number;
  /** The candidate's tags the user is weakest at, weakest first. */
  focusTags: string[];
}

const DAY_MS = 24 * 60 * 60 * 1000;
const HALF_LIFE_DAYS = 90;
const FAILURE_PENALTY = 0.25;
const PRIOR_MASTERY = 0.5;
const PRIOR_WEIGHT = 3;
const WEAKNESS_WEIGHT = 0.7;
const RATING_WEIGHT = 0.3;
const MIN_EVIDENCE_FOR_WEAK_AREA = 2;

/**
 * Mastery per tag: the average outcome of attempted problems, where
 *  - an unsolved problem counts 0, and a solved one less for each failed try;
 *  - an attempt loses half its weight every 90 days;
 *  - a neutral prior worth 3 problems stops one bad attempt dominating.
 */
export function computeTagSkills(
  attempts: Attempt[],
  now = new Date(),
): TagSkill[] {
  const totals = new Map<
    string,
    { weight: number; outcome: number; attempted: number; solved: number }
  >();

  for (const attempt of attempts) {
    const ageDays = Math.max(
      0,
      (now.getTime() - attempt.lastSubmittedAt.getTime()) / DAY_MS,
    );
    const weight = 0.5 ** (ageDays / HALF_LIFE_DAYS);
    const outcome = attempt.solved
      ? 1 / (1 + FAILURE_PENALTY * attempt.failures)
      : 0;
    for (const tag of new Set(attempt.tags)) {
      const total = totals.get(tag) ?? {
        weight: 0,
        outcome: 0,
        attempted: 0,
        solved: 0,
      };
      total.weight += weight;
      total.outcome += weight * outcome;
      total.attempted++;
      if (attempt.solved) total.solved++;
      totals.set(tag, total);
    }
  }

  return [...totals]
    .map(([tag, t]) => ({
      tag,
      mastery:
        (t.outcome + PRIOR_WEIGHT * PRIOR_MASTERY) / (t.weight + PRIOR_WEIGHT),
      attempted: t.attempted,
      solved: t.solved,
      evidence: t.weight,
    }))
    .sort((a, b) => a.mastery - b.mastery || a.tag.localeCompare(b.tag));
}

/** Tags with enough recent evidence to call a weakness, weakest first. */
export function weakAreas(skills: TagSkill[], limit = 5): TagSkill[] {
  return skills
    .filter(
      (s) =>
        s.evidence > MIN_EVIDENCE_FOR_WEAK_AREA && s.mastery < PRIOR_MASTERY,
    )
    .slice(0, limit);
}

/** Orders candidates by how weak the user is at their tags and rating fit. */
export function rankCandidates(
  candidates: Candidate[],
  skills: TagSkill[],
  window: { min: number; max: number },
): RankedCandidate[] {
  const mastery = new Map(skills.map((s) => [s.tag, s.mastery]));
  const weaknessOf = (tag: string) => 1 - (mastery.get(tag) ?? PRIOR_MASTERY);
  const target = (window.min + window.max) / 2;
  const halfWidth = Math.max(1, (window.max - window.min) / 2);

  return candidates
    .map((candidate) => {
      const { tags } = candidate;
      const weakness = tags.length
        ? tags.reduce((sum, tag) => sum + weaknessOf(tag), 0) / tags.length
        : 1 - PRIOR_MASTERY;
      const ratingFit = Math.max(
        0,
        1 - Math.abs(candidate.rating - target) / halfWidth,
      );
      return {
        ...candidate,
        score: WEAKNESS_WEIGHT * weakness + RATING_WEIGHT * ratingFit,
        focusTags: tags
          .filter((tag) => weaknessOf(tag) > 1 - PRIOR_MASTERY)
          .sort((a, b) => weaknessOf(b) - weaknessOf(a)),
      };
    })
    .sort(
      (a, b) =>
        b.score - a.score ||
        b.contestId - a.contestId ||
        a.index.localeCompare(b.index),
    );
}
