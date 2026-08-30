import Dexie, { type Table } from 'dexie';
import { Profile, WorkoutSession, Program } from '../types';

export class LogbookDB extends Dexie {
  profile!: Table<Profile, number>;
  programs!: Table<Program, string>;
  logs!: Table<WorkoutSession, string>;

  constructor() {
    super('LogbookPrimeDB');
    this.version(1).stores({
      profile: '++id, name',
      programs: 'id, name',
      logs: 'id, date'
    });
  }
}

export const db = new LogbookDB();

export const DEFAULT_PROFILE: Profile = {
  name: 'Athlète',
  goal: 'hypertrophy',
  weightUnit: 'kg'
};

/** Meilleure performance (poids max, puis reps max à poids égal) pour un exercice donné. */
export async function getPersonalRecord(exerciseId: string) {
  const allLogs = await db.logs.toArray();
  let best: { weight: number; reps: number; date: string } | null = null;
  for (const log of allLogs) {
    const ex = log.exercises.find((e) => e.exerciseId === exerciseId);
    if (!ex) continue;
    for (const s of ex.sets) {
      if (!s.completed) continue;
      if (!best || s.weight > best.weight || (s.weight === best.weight && s.reps > best.reps)) {
        best = { weight: s.weight, reps: s.reps, date: log.date };
      }
    }
  }
  return best;
}

/** Dernière occurrence d'un exercice (pour affichage "séance précédente"). */
export async function getLastPerformance(exerciseId: string) {
  const logs = await db.logs.orderBy('date').reverse().toArray();
  for (const log of logs) {
    const ex = log.exercises.find((e) => e.exerciseId === exerciseId);
    if (ex && ex.sets.some((s) => s.completed)) return { date: log.date, sets: ex.sets };
  }
  return null;
}
