export interface Profile {
  id?: number;
  name: string;
  goal: 'hypertrophy' | 'strength' | 'endurance';
  weightUnit: 'kg' | 'lbs';
}

export interface ExerciseSet {
  id: string;
  weight: number;
  reps: number;
  completed: boolean;
}

export interface WorkoutExercise {
  id: string;
  exerciseId: string;
  name: string;
  target: string;
  sets: ExerciseSet[];
}

export interface WorkoutSession {
  id: string;
  date: string;
  name: string;
  templateId?: string;
  exercises: WorkoutExercise[];
  durationMinutes?: number;
  completed?: boolean;
}

/** Exercice dans un template de séance (pas encore de poids/reps réalisés). */
export interface TemplateExercise {
  id: string;
  exerciseId: string;
  name: string;
  target: string;
  targetSets: number;
  targetReps: string; // ex: "8-12"
}

export interface SessionTemplate {
  id: string;
  name: string;
  muscles: string[];
  exercises: TemplateExercise[];
}

export interface Program {
  id: string;
  name: string;
  daysPerWeek: number;
  sessions: SessionTemplate[];
  createdAt: string;
  /** index de la prochaine séance du programme à proposer (rotation) */
  nextSessionIndex: number;
}
