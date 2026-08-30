import { useState } from 'react';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { SPLITS, buildProgram } from '../lib/programBuilder';
import { useAppStore } from '../store/useAppStore';

export const ProgramBuilderScreen = ({ onDone }: { onDone: () => void }) => {
  const setProgram = useAppStore((s) => s.setProgram);
  const [splitId, setSplitId] = useState(SPLITS[0].id);
  const split = SPLITS.find((s) => s.id === splitId)!;
  const [days, setDays] = useState(split.daysOptions[0]);

  const chooseSplit = (id: string) => {
    Haptics.impact({ style: ImpactStyle.Light });
    const s = SPLITS.find((sp) => sp.id === id)!;
    setSplitId(id);
    setDays(s.daysOptions[0]);
  };

  const confirm = async () => {
    Haptics.impact({ style: ImpactStyle.Medium });
    const program = buildProgram(splitId, days);
    await setProgram(program);
    onDone();
  };

  return (
    <div className="p-4 pt-10 min-h-screen pb-24">
      <h2 className="text-3xl font-condensed font-bold mb-1">Nouveau programme</h2>
      <p className="text-gray-400 text-sm mb-6">Choisis une structure d'entraînement, on génère les séances.</p>

      <div className="space-y-3 mb-6">
        {SPLITS.map((s) => (
          <button
            key={s.id}
            onClick={() => chooseSplit(s.id)}
            className={`w-full text-left p-4 rounded-xl border transition-colors ${
              splitId === s.id ? 'border-primary bg-primary/10' : 'border-gray-800 bg-surface'
            }`}
          >
            <p className="font-bold text-lg">{s.name}</p>
            <p className="text-gray-400 text-sm">{s.sub}</p>
          </button>
        ))}
      </div>

      <p className="text-sm text-gray-400 mb-2">Jours par semaine</p>
      <div className="flex space-x-2 mb-8">
        {split.daysOptions.map((d) => (
          <button
            key={d}
            onClick={() => { Haptics.impact({ style: ImpactStyle.Light }); setDays(d); }}
            className={`w-12 h-12 rounded-full font-bold ${
              days === d ? 'bg-primary text-white' : 'bg-surface text-gray-400 border border-gray-800'
            }`}
          >
            {d}
          </button>
        ))}
      </div>

      <button
        onClick={confirm}
        className="w-full py-4 bg-danger text-white font-bold rounded-xl active:scale-95 transition-transform text-lg shadow-[0_0_15px_rgba(255,69,58,0.4)]"
      >
        Créer le programme
      </button>
    </div>
  );
};
