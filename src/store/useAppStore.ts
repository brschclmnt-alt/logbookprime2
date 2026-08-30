import { create } from 'zustand';
import { WorkoutSession, Program, Profile } from '../types';
import { db, DEFAULT_PROFILE } from '../lib/db';

interface AppState {
  hydrated: boolean;
  profile: Profile;
  program: Program | null;
  activeSession: WorkoutSession | null;

  hydrate: () => Promise<void>;
  startSession: (session: WorkoutSession) => void;
  updateSession: (session: WorkoutSession) => void;
  addExerciseToSession: (exerciseId: string, name: string, target: string) => void;
  endSession: () => Promise<void>;
  discardSession: () => void;

  setProgram: (program: Program) => Promise<void>;
  advanceProgram: () => Promise<void>;

  setProfile: (profile: Profile) => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  hydrated: false,
  profile: DEFAULT_PROFILE,
  program: null,
  activeSession: null,

  hydrate: async () => {
    const [profiles, programs] = await Promise.all([
      db.profile.toArray(),
      db.programs.toArray()
    ]);
    set({
      profile: profiles[0] ?? DEFAULT_PROFILE,
      program: programs[0] ?? null,
      hydrated: true
    });
  },

  startSession: (session) => set({ activeSession: session }),
  updateSession: (session) => set({ activeSession: session }),

  addExerciseToSession: (exerciseId, name, target) => {
    const { activeSession } = get();
    if (!activeSession) return;
    const newExercise = {
      id: Math.random().toString(36).slice(2, 9),
      exerciseId,
      name,
      target,
      sets: [{ id: Math.random().toString(36).slice(2, 9), weight: 0, reps: 10, completed: false }]
    };
    set({ activeSession: { ...activeSession, exercises: [...activeSession.exercises, newExercise] } });
  },

  endSession: async () => {
    const { activeSession } = get();
    if (!activeSession) return;
    await db.logs.add({ ...activeSession, completed: true, date: new Date().toISOString() });
    await get().advanceProgram();
    set({ activeSession: null });
  },

  discardSession: () => set({ activeSession: null }),

  setProgram: async (program) => {
    await db.programs.clear();
    await db.programs.add(program);
    set({ program });
  },

  advanceProgram: async () => {
    const { program } = get();
    if (!program || program.sessions.length === 0) return;
    const nextIndex = (program.nextSessionIndex + 1) % program.sessions.length;
    const updated = { ...program, nextSessionIndex: nextIndex };
    await db.programs.put(updated);
    set({ program: updated });
  },

  setProfile: async (profile) => {
    await db.profile.clear();
    await db.profile.add(profile);
    set({ profile });
  }
}));
