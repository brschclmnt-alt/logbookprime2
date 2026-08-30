import { useState } from 'react';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { useAppStore } from '../store/useAppStore';
import { ProgramBuilderScreen } from './ProgramBuilderScreen';
import { ProgramEditorScreen } from './ProgramEditorScreen';
import { WorkoutExercise, ExerciseSet, SessionTemplate } from '../types';

const uid = () => Math.random().toString(36).slice(2, 9);

/** Convertit un template de séance (objectifs) en séance réelle vide, prête à remplir. */
function templateToSession(template: SessionTemplate) {
  const exercises: WorkoutExercise[] = template.exercises.map((te) => {
    const repsGuess = parseInt(te.targetReps.split('-')[0], 10) || 10;
    const sets: ExerciseSet[] = Array.from({ length: te.targetSets }).map(() => ({
      id: uid(),
      weight: 0,
      reps: repsGuess,
      completed: false
    }));
    return { id: uid(), exerciseId: te.exerciseId, name: te.name, target: te.target, sets };
  });
  return {
    id: Date.now().toString(),
    date: new Date().toISOString(),
    name: template.name,
    templateId: template.id,
    exercises
  };
}

export const HomeScreen = ({ onStartSession }: any) => {
  const program = useAppStore((s) => s.program);
  const startSession = useAppStore((s) => s.startSession);
  const [showBuilder, setShowBuilder] = useState(false);
  const [showEditor, setShowEditor] = useState(false);

  const startEmptySession = () => {
    Haptics.impact({ style: ImpactStyle.Medium });
    startSession({
      id: Date.now().toString(),
      date: new Date().toISOString(),
      name: 'Séance Rapide',
      exercises: []
    });
    onStartSession();
  };

  const startTemplate = (template: SessionTemplate) => {
    Haptics.impact({ style: ImpactStyle.Medium });
    startSession(templateToSession(template));
    onStartSession();
  };

  if (showBuilder) {
    return <ProgramBuilderScreen onDone={() => setShowBuilder(false)} />;
  }

  if (showEditor) {
    return <ProgramEditorScreen onDone={() => setShowEditor(false)} />;
  }

  const nextSession = program?.sessions[program.nextSessionIndex % program.sessions.length];

  return (
    <div className="p-6 pt-12 min-h-screen">
      <h1 className="text-5xl font-condensed font-bold text-primary mb-1 tracking-wide uppercase text-center">
        Logbook Prime
      </h1>
      <p className="text-gray-400 mb-10 text-center">Prêt à détruire tes fibres ?</p>

      {program && nextSession ? (
        <div className="mb-6">
          <p className="text-gray-400 text-sm mb-2">{program.name} · séance suivante</p>
          <button
            onClick={() => startTemplate(nextSession)}
            className="w-full text-left bg-surface border border-primary/40 rounded-2xl p-5 active:scale-[0.98] transition-transform shadow-[0_0_15px_rgba(255,107,53,0.15)]"
          >
            <p className="text-2xl font-bold font-condensed text-primary">{nextSession.name}</p>
            <p className="text-gray-400 text-sm">{nextSession.muscles.join(' · ')}</p>
            <p className="text-gray-500 text-xs mt-2">{nextSession.exercises.length} exercices</p>
          </button>
        </div>
      ) : (
        <button
          onClick={() => setShowBuilder(true)}
          className="w-full mb-6 border border-dashed border-gray-700 rounded-2xl p-6 text-center text-gray-400 active:scale-[0.98] transition-transform"
        >
          Aucun programme actif
          <br />
          <span className="text-primary font-bold">Créer un programme →</span>
        </button>
      )}

      <button
        onClick={startEmptySession}
        className="bg-danger text-white px-8 py-4 rounded-2xl font-bold text-xl shadow-[0_0_20px_rgba(255,69,58,0.4)] active:scale-95 transition-all w-full"
      >
        Séance libre
      </button>

      {program && (
        <button
          onClick={() => setShowEditor(true)}
          className="w-full mt-4 py-3 text-primary text-sm font-bold"
        >
          Modifier le programme
        </button>
      )}
      {program && (
        <button
          onClick={() => setShowBuilder(true)}
          className="w-full py-2 text-gray-500 text-sm underline"
        >
          Changer de programme
        </button>
      )}
    </div>
  );
};
