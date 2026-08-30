import { useState } from 'react';
import { Reorder } from 'framer-motion';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { GripVertical, Trash2, Plus } from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { Program, SessionTemplate, TemplateExercise } from '../types';
import { ExercisePickerModal } from '../components/ExercisePickerModal';

const uid = () => Math.random().toString(36).slice(2, 9);

export const ProgramEditorScreen = ({ onDone }: { onDone: () => void }) => {
  const program = useAppStore((s) => s.program);
  const setProgram = useAppStore((s) => s.setProgram);
  const [draft, setDraft] = useState<Program | null>(program);
  const [openSessionId, setOpenSessionId] = useState<string | null>(null);
  const [pickerForSession, setPickerForSession] = useState<string | null>(null);

  if (!draft) {
    return (
      <div className="p-6 pt-12 text-center text-gray-400">
        Aucun programme à modifier — crée-en un d'abord.
        <button onClick={onDone} className="block mx-auto mt-4 text-primary font-bold">
          Retour
        </button>
      </div>
    );
  }

  const updateSessions = (sessions: SessionTemplate[]) => setDraft({ ...draft, sessions });

  const updateExercises = (sessionId: string, exercises: TemplateExercise[]) => {
    updateSessions(draft.sessions.map((s) => (s.id === sessionId ? { ...s, exercises } : s)));
  };

  const removeExercise = (sessionId: string, exerciseId: string) => {
    Haptics.impact({ style: ImpactStyle.Medium });
    const session = draft.sessions.find((s) => s.id === sessionId)!;
    updateExercises(sessionId, session.exercises.filter((e) => e.id !== exerciseId));
  };

  const addExercise = (sessionId: string, exerciseId: string, name: string, target: string) => {
    const session = draft.sessions.find((s) => s.id === sessionId)!;
    const newExercise: TemplateExercise = {
      id: uid(),
      exerciseId,
      name,
      target,
      targetSets: 3,
      targetReps: '8-12'
    };
    updateExercises(sessionId, [...session.exercises, newExercise]);
  };

  const updateTarget = (sessionId: string, exerciseId: string, updates: Partial<TemplateExercise>) => {
    const session = draft.sessions.find((s) => s.id === sessionId)!;
    updateExercises(
      sessionId,
      session.exercises.map((e) => (e.id === exerciseId ? { ...e, ...updates } : e))
    );
  };

  const removeSession = (sessionId: string) => {
    Haptics.impact({ style: ImpactStyle.Medium });
    updateSessions(draft.sessions.filter((s) => s.id !== sessionId));
  };

  const save = async () => {
    Haptics.impact({ style: ImpactStyle.Heavy });
    await setProgram({ ...draft, nextSessionIndex: Math.min(draft.nextSessionIndex, Math.max(0, draft.sessions.length - 1)) });
    onDone();
  };

  return (
    <div className="p-4 pt-10 min-h-screen pb-24">
      <h2 className="text-3xl font-condensed font-bold mb-1">Modifier le programme</h2>
      <p className="text-gray-400 text-sm mb-6">
        Maintiens et glisse <GripVertical className="inline w-4 h-4" /> pour réordonner les séances ou les exercices.
      </p>

      <Reorder.Group axis="y" values={draft.sessions} onReorder={updateSessions} className="space-y-3">
        {draft.sessions.map((session) => (
          <Reorder.Item
            key={session.id}
            value={session}
            className="bg-surface border border-gray-800 rounded-xl overflow-hidden"
          >
            <div
              className="flex items-center justify-between p-4 cursor-pointer"
              onClick={() => setOpenSessionId(openSessionId === session.id ? null : session.id)}
            >
              <div className="flex items-center space-x-2">
                <GripVertical className="text-gray-600" size={18} />
                <div>
                  <p className="font-bold">{session.name}</p>
                  <p className="text-xs text-gray-500">{session.exercises.length} exercices</p>
                </div>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  removeSession(session.id);
                }}
                className="text-gray-600 p-2"
              >
                <Trash2 size={18} className="text-red-500/70" />
              </button>
            </div>

            {openSessionId === session.id && (
              <div className="px-4 pb-4">
                <Reorder.Group
                  axis="y"
                  values={session.exercises}
                  onReorder={(exercises) => updateExercises(session.id, exercises)}
                  className="space-y-2"
                >
                  {session.exercises.map((ex) => (
                    <Reorder.Item key={ex.id} value={ex} className="bg-surfaceLight rounded-lg p-3">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <GripVertical className="text-gray-600" size={14} />
                          <p className="font-semibold text-sm">{ex.name}</p>
                        </div>
                        <button onClick={() => removeExercise(session.id, ex.id)}>
                          <Trash2 size={14} className="text-red-500/70" />
                        </button>
                      </div>
                      <div className="flex items-center space-x-4 pl-6 text-xs text-gray-400">
                        <label className="flex items-center space-x-1">
                          <span>Séries</span>
                          <input
                            type="number"
                            value={ex.targetSets}
                            onChange={(e) =>
                              updateTarget(session.id, ex.id, { targetSets: parseInt(e.target.value, 10) || 1 })
                            }
                            className="w-12 bg-transparent border-b border-gray-700 text-white text-center outline-none focus:border-primary"
                          />
                        </label>
                        <label className="flex items-center space-x-1">
                          <span>Reps</span>
                          <input
                            value={ex.targetReps}
                            onChange={(e) => updateTarget(session.id, ex.id, { targetReps: e.target.value })}
                            className="w-14 bg-transparent border-b border-gray-700 text-white text-center outline-none focus:border-primary"
                          />
                        </label>
                      </div>
                    </Reorder.Item>
                  ))}
                </Reorder.Group>

                <button
                  onClick={() => setPickerForSession(session.id)}
                  className="w-full mt-3 py-2 flex items-center justify-center space-x-1 text-primary text-sm font-bold bg-surfaceLight rounded-lg"
                >
                  <Plus size={16} />
                  <span>Ajouter un exercice</span>
                </button>
              </div>
            )}
          </Reorder.Item>
        ))}
      </Reorder.Group>

      <button
        onClick={save}
        className="fixed bottom-4 left-4 right-4 py-4 bg-danger text-white font-bold rounded-xl active:scale-95 transition-transform text-lg shadow-[0_0_15px_rgba(255,69,58,0.4)]"
      >
        Enregistrer les modifications
      </button>

      {pickerForSession && (
        <ExercisePickerModal
          onPick={(id, name, target) => addExercise(pickerForSession, id, name, target)}
          onClose={() => setPickerForSession(null)}
        />
      )}
    </div>
  );
};
