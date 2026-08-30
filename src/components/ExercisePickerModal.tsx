import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { EXERCISE_DB, MUSCLE_GROUPS } from '../lib/exerciseDB';

const normalize = (str: string) =>
  str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

interface Props {
  onPick: (exerciseId: string, name: string, target: string) => void;
  onClose: () => void;
}

/**
 * Panneau qui glisse depuis le bas (geste "bottom sheet", standard Android)
 * pour choisir un exercice à ajouter à la séance en cours, sans quitter l'écran.
 */
export const ExercisePickerModal = ({ onPick, onClose }: Props) => {
  const [search, setSearch] = useState('');
  const [muscle, setMuscle] = useState('Tous');

  const results = useMemo(() => {
    return Object.values(EXERCISE_DB).filter((ex) => {
      const matchSearch = normalize(ex.name).includes(normalize(search));
      const matchMuscle = muscle === 'Tous' || ex.target === muscle;
      return matchSearch && matchMuscle;
    });
  }, [search, muscle]);

  const pick = (ex: (typeof EXERCISE_DB)[string]) => {
    Haptics.impact({ style: ImpactStyle.Medium });
    onPick(ex.id, ex.name, ex.target);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 260 }}
        className="relative bg-surface rounded-t-3xl p-4 pt-3 max-h-[80vh] flex flex-col border-t border-gray-800"
      >
        <div className="w-10 h-1.5 bg-gray-700 rounded-full mx-auto mb-3" />
        <h3 className="text-xl font-bold font-condensed mb-3">Ajouter un exercice</h3>
        <input
          autoFocus
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Rechercher..."
          className="w-full bg-surfaceLight border border-gray-800 rounded-lg p-3 mb-3 text-white focus:border-primary outline-none"
        />
        <div className="flex overflow-x-auto space-x-2 pb-2 mb-3 scrollbar-hide">
          {['Tous', ...MUSCLE_GROUPS].map((m) => (
            <button
              key={m}
              onClick={() => setMuscle(m)}
              className={`px-3 py-1 rounded-full whitespace-nowrap text-sm ${
                muscle === m ? 'bg-primary text-white' : 'bg-surfaceLight text-gray-400'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
        <div className="overflow-y-auto space-y-2 pb-4">
          {results.map((ex) => (
            <button
              key={ex.id}
              onClick={() => pick(ex)}
              className="w-full text-left bg-surfaceLight p-3 rounded-lg active:bg-gray-700"
            >
              <p className="font-bold">{ex.name}</p>
              <p className="text-xs text-gray-500">{ex.target} · {ex.equipment}</p>
            </button>
          ))}
          {results.length === 0 && (
            <p className="text-gray-500 text-center py-6">Aucun résultat.</p>
          )}
        </div>
      </motion.div>
    </div>
  );
};
