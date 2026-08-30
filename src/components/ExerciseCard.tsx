import { useEffect, useRef, useState } from 'react';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { SwipeableSetRow } from './SwipeableSetRow';
import { getLastPerformance, getPersonalRecord } from '../lib/db';

export const ExerciseCard = ({ exercise, onUpdateSet, onDeleteSet, onAddSet, onRemoveExercise }: any) => {
  const [restTime, setRestTime] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [last, setLast] = useState<{ date: string; sets: any[] } | null>(null);
  const [pr, setPr] = useState<{ weight: number; reps: number } | null>(null);

  useEffect(() => {
    getLastPerformance(exercise.exerciseId).then(setLast);
    getPersonalRecord(exercise.exerciseId).then(setPr);
  }, [exercise.exerciseId]);

  useEffect(() => () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
  }, []);

  const startRestTimer = async (seconds: number) => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setRestTime(seconds);

    try {
      const perm = await LocalNotifications.checkPermissions();
      if (perm.display !== 'granted') await LocalNotifications.requestPermissions();
      await LocalNotifications.schedule({
        notifications: [
          {
            title: 'Repos terminé !',
            body: `Reprends : ${exercise.name}`,
            id: Math.floor(Date.now() % 2147483647),
            schedule: { at: new Date(Date.now() + seconds * 1000) }
          }
        ]
      });
    } catch {
      // Notifications indisponibles (ex: navigateur web) — le minuteur visuel suffit.
    }

    intervalRef.current = setInterval(() => {
      setRestTime((prev) => {
        if (prev <= 1) {
          if (intervalRef.current) clearInterval(intervalRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  return (
    <div className="bg-surface border border-gray-800 rounded-xl p-4 mb-4 shadow-lg">
      <div className="flex justify-between items-center mb-1">
        <h3 className="text-xl font-bold text-primary font-condensed uppercase">{exercise.name}</h3>
        <button onClick={onRemoveExercise} className="text-gray-500 p-2 text-sm">
          Retirer
        </button>
      </div>

      {(last || pr) && (
        <div className="text-xs text-gray-500 mb-3 space-x-3">
          {last && (
            <span>
              Dernière fois : {last.sets.filter((s) => s.completed).map((s) => `${s.weight}kg×${s.reps}`).join(', ') || '—'}
            </span>
          )}
          {pr && <span className="text-primary">Record : {pr.weight}kg × {pr.reps}</span>}
        </div>
      )}

      <div className="space-y-2">
        {exercise.sets.map((set: any) => (
          <SwipeableSetRow
            key={set.id}
            set={set}
            onValidate={() => {
              onUpdateSet(exercise.id, set.id, { completed: true });
              startRestTimer(90);
            }}
            onDelete={() => onDeleteSet(exercise.id, set.id)}
            onUpdate={(updates: any) => onUpdateSet(exercise.id, set.id, updates)}
          />
        ))}
      </div>

      <div className="mt-4 flex justify-between items-center">
        {restTime > 0 ? (
          <span className="text-danger font-mono text-lg animate-pulse">
            Repos: {Math.floor(restTime / 60)}:{(restTime % 60).toString().padStart(2, '0')}
          </span>
        ) : (
          <span />
        )}
        <button
          onClick={() => {
            Haptics.impact({ style: ImpactStyle.Light });
            onAddSet(exercise.id);
          }}
          className="bg-gray-800 text-primary px-4 py-2 rounded-full font-bold active:scale-95 transition-transform"
        >
          + Série
        </button>
      </div>
    </div>
  );
};
