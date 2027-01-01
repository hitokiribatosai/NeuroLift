import { resolveCanonicalExerciseName } from './exerciseData';

export type ExerciseEvidence = {
  name: string;
  group: 'Chest' | 'Back' | 'Shoulders' | 'Legs' | 'Arms';
  targetKey: string;
  level: 'direct' | 'related';
  summaryKey: string;
  source: string;
  sourceTitle: string;
};

// Curated from peer-reviewed PubMed training/biomechanics studies. "Direct" means
// the named movement was directly tested; "related" means a closely related
// movement family was tested rather than this exact variation.
export const EXERCISE_EVIDENCE: ExerciseEvidence[] = [
  {
    name: 'Barbell Incline Bench Press',
    group: 'Chest',
    targetKey: 'research_target_upper_chest',
    level: 'direct',
    summaryKey: 'research_incline_press_summary',
    source: 'https://pubmed.ncbi.nlm.nih.gov/32922646/',
    sourceTitle: 'Effects of horizontal and incline bench press on neuromuscular adaptations in untrained young men',
  },
  {
    name: 'Barbell Bench Press',
    group: 'Chest',
    targetKey: 'research_target_chest_triceps',
    level: 'direct',
    summaryKey: 'research_pushup_summary',
    source: 'https://pubmed.ncbi.nlm.nih.gov/29541130/',
    sourceTitle: 'Low-load bench press and push-up induce similar muscle hypertrophy and strength gain',
  },
  {
    name: 'Push Up',
    group: 'Chest',
    targetKey: 'research_target_chest_triceps',
    level: 'direct',
    summaryKey: 'research_pushup_summary',
    source: 'https://pubmed.ncbi.nlm.nih.gov/29541130/',
    sourceTitle: 'Low-load bench press and push-up induce similar muscle hypertrophy and strength gain',
  },
  {
    name: 'Lat Pulldown',
    group: 'Back',
    targetKey: 'research_target_lats',
    level: 'direct',
    summaryKey: 'research_lat_pulldown_summary',
    source: 'https://pubmed.ncbi.nlm.nih.gov/24662157/',
    sourceTitle: 'Effects of grip width on muscle strength and activation in the lat pull-down',
  },
  {
    name: 'Wide-Grip Lat Pulldown',
    group: 'Back',
    targetKey: 'research_target_lats',
    level: 'direct',
    summaryKey: 'research_lat_pulldown_summary',
    source: 'https://pubmed.ncbi.nlm.nih.gov/24662157/',
    sourceTitle: 'Effects of grip width on muscle strength and activation in the lat pull-down',
  },
  {
    name: 'Dumbbell Lateral Raise',
    group: 'Shoulders',
    targetKey: 'research_target_lateral_deltoid',
    level: 'direct',
    summaryKey: 'research_lateral_raise_summary',
    source: 'https://pubmed.ncbi.nlm.nih.gov/40692697/',
    sourceTitle: 'Dumbbell versus cable lateral raises for lateral deltoid hypertrophy',
  },
  {
    name: 'Leaning Cable Lateral Raise',
    group: 'Shoulders',
    targetKey: 'research_target_lateral_deltoid',
    level: 'direct',
    summaryKey: 'research_lateral_raise_summary',
    source: 'https://pubmed.ncbi.nlm.nih.gov/40692697/',
    sourceTitle: 'Dumbbell versus cable lateral raises for lateral deltoid hypertrophy',
  },
  {
    name: 'Barbell Squat',
    group: 'Legs',
    targetKey: 'research_target_quads_glutes',
    level: 'direct',
    summaryKey: 'research_squat_summary',
    source: 'https://pubmed.ncbi.nlm.nih.gov/37877099/',
    sourceTitle: 'Hip thrust and back squat training elicit similar gluteus muscle hypertrophy',
  },
  {
    name: 'Barbell Hip Thrust',
    group: 'Legs',
    targetKey: 'research_target_glutes',
    level: 'direct',
    summaryKey: 'research_hip_thrust_summary',
    source: 'https://pubmed.ncbi.nlm.nih.gov/37877099/',
    sourceTitle: 'Hip thrust and back squat training elicit similar gluteus muscle hypertrophy',
  },
  {
    name: 'Seated Leg Curl',
    group: 'Legs',
    targetKey: 'research_target_hamstrings',
    level: 'direct',
    summaryKey: 'research_leg_curl_summary',
    source: 'https://pubmed.ncbi.nlm.nih.gov/33009197/',
    sourceTitle: 'Greater hamstrings muscle hypertrophy after training at long versus short muscle lengths',
  },
  {
    name: 'Lying Leg Curl',
    group: 'Legs',
    targetKey: 'research_target_hamstrings',
    level: 'direct',
    summaryKey: 'research_leg_curl_summary',
    source: 'https://pubmed.ncbi.nlm.nih.gov/33009197/',
    sourceTitle: 'Greater hamstrings muscle hypertrophy after training at long versus short muscle lengths',
  },
  {
    name: 'Standing Calf Raise (Machine)',
    group: 'Legs',
    targetKey: 'research_target_soleus',
    level: 'direct',
    summaryKey: 'research_calf_raise_summary',
    source: 'https://pubmed.ncbi.nlm.nih.gov/38156065/',
    sourceTitle: 'Triceps surae muscle hypertrophy is greater after standing versus seated calf-raise training',
  },
  {
    name: 'Seated Calf Raise',
    group: 'Legs',
    targetKey: 'research_target_soleus',
    level: 'direct',
    summaryKey: 'research_calf_raise_summary',
    source: 'https://pubmed.ncbi.nlm.nih.gov/38156065/',
    sourceTitle: 'Triceps surae muscle hypertrophy is greater after standing versus seated calf-raise training',
  },
  {
    name: 'Bodyweight Squat',
    group: 'Legs',
    targetKey: 'research_target_quads_glutes',
    level: 'related',
    summaryKey: 'research_bodyweight_squat_summary',
    source: 'https://pubmed.ncbi.nlm.nih.gov/31230110/',
    sourceTitle: 'Effects of squat training with different depths on lower limb muscle volumes',
  },
  {
    name: 'Dumbbell Goblet Squat',
    group: 'Legs',
    targetKey: 'research_target_quads_glutes',
    level: 'related',
    summaryKey: 'research_goblet_squat_summary',
    source: 'https://pubmed.ncbi.nlm.nih.gov/31230110/',
    sourceTitle: 'Effects of squat training with different depths on lower limb muscle volumes',
  },
  {
    name: 'Cable Rope Overhead Tricep Extension',
    group: 'Arms',
    targetKey: 'research_target_triceps',
    level: 'direct',
    summaryKey: 'research_overhead_tricep_summary',
    source: 'https://pubmed.ncbi.nlm.nih.gov/35819335/',
    sourceTitle: 'Triceps brachii hypertrophy is greater in overhead versus neutral arm position',
  },
  {
    name: 'Dumbbell Preacher Curl',
    group: 'Arms',
    targetKey: 'research_target_elbow_flexors',
    level: 'direct',
    summaryKey: 'research_preacher_curl_summary',
    source: 'https://pubmed.ncbi.nlm.nih.gov/36828324/',
    sourceTitle: 'Training in the initial range of motion promotes greater adaptations in the arm curl',
  },
  {
    name: 'Barbell Curl',
    group: 'Arms',
    targetKey: 'research_target_elbow_flexors',
    level: 'related',
    summaryKey: 'research_curl_summary',
    source: 'https://pubmed.ncbi.nlm.nih.gov/31268995/',
    sourceTitle: 'Single-joint exercise results in higher hypertrophy of elbow flexors than multijoint exercise',
  },
];

const evidenceByName = new Map<string, ExerciseEvidence>(
  EXERCISE_EVIDENCE.map(item => [item.name, item])
);

export function getExerciseEvidence(name: string): ExerciseEvidence | null {
  return evidenceByName.get(resolveCanonicalExerciseName(name)) ?? null;
}

export function compareEvidencePriority(a: string, b: string): number {
  const rank = (name: string) => {
    const entry = getExerciseEvidence(name);
    if (!entry) return 2;
    return entry.level === 'direct' ? 0 : 1;
  };
  const diff = rank(a) - rank(b);
  return diff !== 0 ? diff : a.localeCompare(b);
}

export function getResearchExercisesForGroup(group: string): ExerciseEvidence[] {
  return EXERCISE_EVIDENCE.filter(item => item.group === group);
}
