import { useMemo, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { db } from '../lib/db';
import { EXERCISE_DB } from '../lib/exerciseDB';

function computeVolume(session: { exercises: { sets: { weight: number; reps: number; completed: boolean }[] }[] }) {
  return session.exercises.reduce(
    (total, ex) => total + ex.sets.filter((s) => s.completed).reduce((n, s) => n + s.weight * s.reps, 0),
    0
  );
}

/** Estimation du 1RM (formule d'Epley) : poids × (1 + reps / 30). */
function estimate1RM(weight: number, reps: number) {
  return Math.round(weight * (1 + reps / 30));
}

export const HistoryScreen = () => {
  const logs = useLiveQuery(() => db.logs.orderBy('date').reverse().toArray());
  const [exerciseFilter, setExerciseFilter] = useState<string | null>(null);

  const chartData = useMemo(() => {
    if (!logs) return [];
    return [...logs]
      .reverse()
      .slice(-10)
      .map((log) => ({
        name: new Date(log.date).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }),
        volume: computeVolume(log)
      }));
  }, [logs]);

  // Liste des exercices déjà pratiqués, pour proposer un suivi individuel.
  const practicedExercises = useMemo(() => {
    if (!logs) return [];
    const ids = new Set<string>();
    logs.forEach((log) => log.exercises.forEach((ex) => ids.add(ex.exerciseId)));
    return [...ids].map((id) => EXERCISE_DB[id]).filter(Boolean);
  }, [logs]);

  const exerciseProgress = useMemo(() => {
    if (!logs || !exerciseFilter) return [];
    const points: { name: string; oneRM: number; maxWeight: number }[] = [];
    [...logs].reverse().forEach((log) => {
      const ex = log.exercises.find((e) => e.exerciseId === exerciseFilter);
      if (!ex) return;
      const completed = ex.sets.filter((s) => s.completed);
      if (completed.length === 0) return;
      const best1RM = Math.max(...completed.map((s) => estimate1RM(s.weight, s.reps)));
      const maxWeight = Math.max(...completed.map((s) => s.weight));
      points.push({
        name: new Date(log.date).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }),
        oneRM: best1RM,
        maxWeight
      });
    });
    return points;
  }, [logs, exerciseFilter]);

  return (
    <div className="p-4 pt-10 min-h-screen pb-10">
      <h2 className="text-3xl font-condensed font-bold mb-4">Historique</h2>

      {chartData.length > 0 && (
        <div className="bg-surface rounded-xl p-4 mb-6 h-64 border border-gray-800">
          <h3 className="text-sm text-gray-400 mb-2">Volume total par séance (kg × reps)</h3>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData}>
              <XAxis dataKey="name" stroke="#666" fontSize={12} />
              <YAxis stroke="#666" fontSize={12} />
              <Tooltip contentStyle={{ backgroundColor: '#1A1917', border: 'none', borderRadius: '8px' }} />
              <Line type="monotone" dataKey="volume" stroke="#FF6B35" strokeWidth={3} dot={{ r: 4, fill: '#FF6B35' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {practicedExercises.length > 0 && (
        <div className="mb-6">
          <h3 className="text-sm text-gray-400 mb-2">Progression par exercice</h3>
          <div className="flex overflow-x-auto space-x-2 pb-2 mb-3 scrollbar-hide">
            {practicedExercises.map((ex) => (
              <button
                key={ex.id}
                onClick={() => setExerciseFilter(exerciseFilter === ex.id ? null : ex.id)}
                className={`px-3 py-1 rounded-full whitespace-nowrap text-sm ${
                  exerciseFilter === ex.id ? 'bg-primary text-white' : 'bg-surface text-gray-400 border border-gray-800'
                }`}
              >
                {ex.name}
              </button>
            ))}
          </div>

          {exerciseFilter && exerciseProgress.length > 0 && (
            <div className="bg-surface rounded-xl p-4 h-56 border border-gray-800">
              <h4 className="text-xs text-gray-500 mb-2">
                1RM estimé (formule d'Epley) — {EXERCISE_DB[exerciseFilter]?.name}
              </h4>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={exerciseProgress}>
                  <XAxis dataKey="name" stroke="#666" fontSize={12} />
                  <YAxis stroke="#666" fontSize={12} />
                  <Tooltip contentStyle={{ backgroundColor: '#1A1917', border: 'none', borderRadius: '8px' }} />
                  <Line type="monotone" dataKey="oneRM" stroke="#FF453A" strokeWidth={3} dot={{ r: 4, fill: '#FF453A' }} name="1RM estimé (kg)" />
                  <Line type="monotone" dataKey="maxWeight" stroke="#FF6B35" strokeWidth={2} strokeDasharray="4 4" dot={{ r: 3 }} name="Poids max (kg)" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}

      <div className="space-y-4">
        {logs?.map((log) => (
          <div key={log.id} className="bg-surface p-4 rounded-xl border border-gray-800">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="font-bold text-lg text-primary">{log.name}</h4>
                <p className="text-sm text-gray-400">
                  {new Date(log.date).toLocaleDateString('fr-FR')} · {log.exercises.length} exercices
                </p>
              </div>
              <p className="text-sm font-mono text-gray-300">{computeVolume(log).toLocaleString('fr-FR')} kg</p>
            </div>
          </div>
        ))}
        {(!logs || logs.length === 0) && (
          <p className="text-gray-500 text-center mt-10">Aucun historique pour le moment.</p>
        )}
      </div>
    </div>
  );
};
