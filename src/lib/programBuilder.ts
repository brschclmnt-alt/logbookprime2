import { EXERCISE_DB } from './exerciseDB';
import { Program, SessionTemplate, TemplateExercise } from '../types';

export interface SplitDefinition {
  id: string;
  name: string;
  sub: string;
  daysOptions: number[];
  /** Pour chaque nombre de jours possible, la liste ordonnée des séances (par clé de sessionDef) à répéter en boucle. */
  schedules: Record<number, string[]>;
  sessionDefs: Record<string, { name: string; muscles: string[] }>;
}

export const SPLITS: SplitDefinition[] = [
  {
    id: 'ppl',
    name: 'Push Pull Legs',
    sub: '3 à 6 jours · Hypertrophie classique',
    daysOptions: [3, 4, 5, 6],
    sessionDefs: {
      push: { name: 'Push', muscles: ['Pectoraux', 'Épaules (Push)', 'Triceps'] },
      pull: { name: 'Pull', muscles: ['Dos', 'Biceps'] },
      legs: { name: 'Legs', muscles: ['Quadriceps', 'Ischio-jambiers', 'Fessiers'] }
    },
    schedules: {
      3: ['push', 'pull', 'legs'],
      4: ['push', 'pull', 'legs', 'push'],
      5: ['push', 'pull', 'legs', 'push', 'pull'],
      6: ['push', 'pull', 'legs', 'push', 'pull', 'legs']
    }
  },
  {
    id: 'upper_lower',
    name: 'Upper / Lower',
    sub: '4 jours · Force + Hypertrophie',
    daysOptions: [4],
    sessionDefs: {
      upper: { name: 'Upper', muscles: ['Pectoraux', 'Dos', 'Épaules (Push)', 'Biceps', 'Triceps'] },
      lower: { name: 'Lower', muscles: ['Quadriceps', 'Ischio-jambiers', 'Fessiers'] }
    },
    schedules: { 4: ['upper', 'lower', 'upper', 'lower'] }
  },
  {
    id: 'full_body',
    name: 'Full Body',
    sub: '2 à 4 jours · Fréquence maximale',
    daysOptions: [2, 3, 4],
    sessionDefs: {
      full: {
        name: 'Full Body',
        muscles: ['Pectoraux', 'Dos', 'Épaules (Push)', 'Quadriceps', 'Ischio-jambiers', 'Biceps', 'Triceps']
      }
    },
    schedules: {
      2: ['full', 'full'],
      3: ['full', 'full', 'full'],
      4: ['full', 'full', 'full', 'full']
    }
  },
  {
    id: 'bro',
    name: 'Bro Split',
    sub: '5 jours · Un muscle par séance',
    daysOptions: [5],
    sessionDefs: {
      chest: { name: 'Pectoraux', muscles: ['Pectoraux'] },
      back: { name: 'Dos', muscles: ['Dos', 'Arrière épaule / Rotateurs', 'Trapèzes'] },
      shoulders: { name: 'Épaules', muscles: ['Épaules (Push)', 'Arrière épaule / Rotateurs'] },
      arms: { name: 'Bras', muscles: ['Biceps', 'Triceps'] },
      legs: { name: 'Jambes', muscles: ['Quadriceps', 'Ischio-jambiers', 'Fessiers', 'Mollets'] }
    },
    schedules: { 5: ['chest', 'back', 'shoulders', 'arms', 'legs'] }
  }
];

const uid = () => Math.random().toString(36).slice(2, 9);

/** Répartit les exercices dispo pour un muscle donné, en piochant `count` exercices variés. */
function pickExercises(muscle: string, count: number): TemplateExercise[] {
  const pool = Object.values(EXERCISE_DB).filter((e) => e.target === muscle);
  const picked: TemplateExercise[] = [];
  const step = Math.max(1, Math.floor(pool.length / count));
  for (let i = 0; i < count && i * step < pool.length; i++) {
    const ex = pool[i * step];
    const isIsolation = /isolation|curl|extension|élévation|pushdown|mollet|shrug/i.test(ex.pattern);
    picked.push({
      id: uid(),
      exerciseId: ex.id,
      name: ex.name,
      target: ex.target,
      targetSets: isIsolation ? 3 : 4,
      targetReps: isIsolation ? '12-20' : '6-10'
    });
  }
  return picked;
}

/** Construit un programme complet à partir d'un split et d'un nombre de jours/semaine. */
export function buildProgram(splitId: string, daysPerWeek: number, exercisesPerMuscle = 2): Program {
  const split = SPLITS.find((s) => s.id === splitId);
  if (!split) throw new Error(`Split inconnu: ${splitId}`);
  const schedule = split.schedules[daysPerWeek] ?? split.schedules[split.daysOptions[0]];

  const sessions: SessionTemplate[] = schedule.map((sessionKey) => {
    const def = split.sessionDefs[sessionKey];
    const exercises = def.muscles.flatMap((m) => pickExercises(m, exercisesPerMuscle));
    return { id: uid(), name: def.name, muscles: def.muscles, exercises };
  });

  return {
    id: uid(),
    name: `${split.name} · ${daysPerWeek}j/sem`,
    daysPerWeek,
    sessions,
    createdAt: new Date().toISOString(),
    nextSessionIndex: 0
  };
}
