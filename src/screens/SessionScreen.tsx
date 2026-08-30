import { useState } from 'react';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { useAppStore } from '../store/useAppStore';
import { ExerciseCard } from '../components/ExerciseCard';
import { ExercisePickerModal } from '../components/ExercisePickerModal';

export const SessionScreen = ({ onEnd }: { onEnd: () => void }) => {
  const activeSession = useAppStore((s) => s.activeSession);
  const updateSession = useAppStore((s) => s.updateSession);
  const endSession = useAppStore((s) => s.endSession);
  const discardSession = useAppStore((s) => s.discardSession);
  const addExerciseToSession = useAppStore((s) => s.addExerciseToSession);
  const [showPicker, setShowPicker] = useState(false);

  if (!activeSession) return null;

  const handleUpdateSet = (exerciseId: string, setId: string, updates: any) => {
    const newExercises = activeSession.exercises.map((ex) => {
      if (ex.id !== exerciseId) return ex;
      return { ...ex, sets: ex.sets.map((s) => (s.id === setId ? { ...s, ...updates } : s)) };
    });
    updateSession({ ...activeSession, exercises: newExercises });
  };

  const handleAddSet = (exerciseId: string) => {
    const newExercises = activeSession.exercises.map((ex) => {
      if (ex.id !== exerciseId) return ex;
      const lastSet = ex.sets[ex.sets.length - 1] || { weight: 0, reps: 10 };
      return {
        ...ex,
        sets: [...ex.sets, { id: Date.now().toString(), weight: lastSet.weight, reps: lastSet.reps, completed: false }]
      };
    });
    updateSession({ ...activeSession, exercises: newExercises });
  };

  const handleRemoveSet = (exerciseId: string, setId: string) => {
    const newExercises = activeSession.exercises.map((ex) => {
      if (ex.id !== exerciseId) return ex;
      return { ...ex, sets: ex.sets.filter((s) => s.id !== setId) };
    });
    updateSession({ ...activeSession, exercises: newExercises });
  };

  const handleRemoveExercise = (exerciseId: string) => {
    updateSession({ ...activeSession, exercises: activeSession.exercises.filter((ex) => ex.id !== exerciseId) });
  };

  const finishSession = async () => {
    Haptics.impact({ style: ImpactStyle.Heavy });
    await endSession();
    onEnd();
  };

  const cancelSession = () => {
    if (confirm('Abandonner cette séance ? Rien ne sera enregistré.')) {
      discardSession();
      onEnd();
    }
  };

  const completedSets = activeSession.exercises.reduce(
    (n, ex) => n + ex.sets.filter((s) => s.completed).length,
    0
  );

  return (
    <div className="p-4 pt-10 min-h-screen pb-8">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h2 className="text-3xl font-bold font-condensed uppercase">{activeSession.name}</h2>
          <p className="text-gray-500 text-sm">{completedSets} séries validées</p>
        </div>
        <button onClick={cancelSession} className="text-gray-500 text-sm px-3 py-2">
          Abandonner
        </button>
      </div>

      {activeSession.exercises.length === 0 && (
        <p className="text-gray-500 text-center py-10">
          Aucun exercice pour l'instant — ajoute-en un ci-dessous.
        </p>
      )}

      {activeSession.exercises.map((ex) => (
        <ExerciseCard
          key={ex.id}
          exercise={ex}
          onUpdateSet={handleUpdateSet}
          onAddSet={handleAddSet}
          onDeleteSet={handleRemoveSet}
          onRemoveExercise={() => handleRemoveExercise(ex.id)}
        />
      ))}

      <button
        onClick={() => setShowPicker(true)}
        className="w-full py-4 bg-surface text-primary font-bold rounded-xl border border-gray-800 active:scale-95 transition-transform mb-4"
      >
        + Ajouter un exercice
      </button>

      <button
        onClick={finishSession}
        disabled={activeSession.exercises.length === 0}
        className="w-full py-4 bg-primary text-white font-bold rounded-xl active:scale-95 transition-transform text-lg shadow-[0_0_15px_rgba(255,107,53,0.5)] disabled:opacity-40"
      >
        Terminer la séance
      </button>

      {showPicker && (
        <ExercisePickerModal
          onPick={(id, name, target) => addExerciseToSession(id, name, target)}
          onClose={() => setShowPicker(false)}
        />
      )}
    </div>
  );
};
