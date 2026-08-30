import { useState, useMemo } from 'react';
import { useLongPress } from '../lib/useLongPress';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { EXERCISE_DB, MUSCLE_GROUPS, Exercise } from '../lib/exerciseDB';
import { useAppStore } from '../store/useAppStore';

const normalize = (str: string) => str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Composant séparé : `useLongPress` doit être appelé au niveau d'un composant
 * fixe, jamais dans une boucle directement (règle des hooks React). */
function ExerciseListItem({ ex, onLongPress }: { ex: Exercise; onLongPress: (ex: Exercise) => void }) {
  const bind = useLongPress(() => onLongPress(ex), { threshold: 400 });
  return (
    <div {...bind()} className="bg-surface p-4 rounded-lg select-none active:bg-gray-800">
      <h4 className="font-bold text-lg">{ex.name}</h4>
      <p className="text-sm text-gray-500">{ex.target} · {ex.equipment}</p>
    </div>
  );
}

export const LibraryScreen = () => {
  const [search, setSearch] = useState('');
  const [activeMuscle, setActiveMuscle] = useState('Tous');
  const [toast, setToast] = useState<string | null>(null);
  const activeSession = useAppStore((s) => s.activeSession);
  const addExerciseToSession = useAppStore((s) => s.addExerciseToSession);

  const filteredExercises = useMemo(() => {
    return Object.values(EXERCISE_DB).filter((ex) => {
      const matchSearch = normalize(ex.name).includes(normalize(search));
      const matchMuscle = activeMuscle === 'Tous' || ex.target === activeMuscle;
      return matchSearch && matchMuscle;
    });
  }, [search, activeMuscle]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 1800);
  };

  const handleLongPress = (ex: Exercise) => {
    Haptics.impact({ style: ImpactStyle.Heavy });
    if (activeSession) {
      addExerciseToSession(ex.id, ex.name, ex.target);
      showToast(`${ex.name} ajouté à la séance`);
    } else {
      showToast('Lance une séance pour y ajouter cet exercice');
    }
  };

  return (
    <div className="p-4 pt-10 min-h-screen relative">
      <h2 className="text-3xl font-condensed font-bold mb-4">Bibliothèque</h2>
      <input
        type="text"
        placeholder="Rechercher..."
        className="w-full bg-surface border border-gray-800 rounded-lg p-3 mb-4 text-white focus:border-primary outline-none"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <div className="flex overflow-x-auto space-x-2 pb-2 mb-4 scrollbar-hide">
        {['Tous', ...MUSCLE_GROUPS].map((m) => (
          <button
            key={m}
            onClick={() => {
              Haptics.impact({ style: ImpactStyle.Light });
              setActiveMuscle(m);
            }}
            className={`px-4 py-1 rounded-full whitespace-nowrap text-sm ${
              activeMuscle === m ? 'bg-primary text-white' : 'bg-surface text-gray-400'
            }`}
          >
            {m}
          </button>
        ))}
      </div>
      <p className="text-xs text-gray-600 mb-3">
        Appui long sur un exercice pour l'ajouter à la séance en cours ({filteredExercises.length} résultats)
      </p>
      <div className="space-y-3 pb-10">
        {filteredExercises.map((ex) => (
          <ExerciseListItem key={ex.id} ex={ex} onLongPress={handleLongPress} />
        ))}
        {filteredExercises.length === 0 && (
          <p className="text-gray-500 text-center py-10">Aucun exercice trouvé.</p>
        )}
      </div>

      {toast && (
        <div className="fixed bottom-24 left-4 right-4 bg-gray-900 border border-gray-700 text-white text-sm text-center py-3 rounded-xl shadow-lg animate-fadeUp">
          {toast}
        </div>
      )}
    </div>
  );
};
