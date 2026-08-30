import { useState, ChangeEvent } from 'react';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { exportUserData, importUserData } from '../lib/exportImport';
import { useAppStore } from '../store/useAppStore';
import { db } from '../lib/db';

const GOALS: { id: 'hypertrophy' | 'strength' | 'endurance'; label: string }[] = [
  { id: 'hypertrophy', label: 'Hypertrophie' },
  { id: 'strength', label: 'Force' },
  { id: 'endurance', label: 'Endurance' }
];

export const SettingsScreen = () => {
  const profile = useAppStore((s) => s.profile);
  const setProfile = useAppStore((s) => s.setProfile);
  const [resetting, setResetting] = useState(false);

  const handleImport = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const text = await file.text();
      const success = await importUserData(text);
      alert(success ? 'Import réussi !' : "Échec de l'import");
    }
  };

  const toggleUnit = () => {
    Haptics.impact({ style: ImpactStyle.Light });
    setProfile({ ...profile, weightUnit: profile.weightUnit === 'kg' ? 'lbs' : 'kg' });
  };

  const chooseGoal = (goal: typeof profile.goal) => {
    Haptics.impact({ style: ImpactStyle.Light });
    setProfile({ ...profile, goal });
  };

  const resetApp = async () => {
    if (!resetting) {
      setResetting(true);
      setTimeout(() => setResetting(false), 3000);
      return;
    }
    Haptics.impact({ style: ImpactStyle.Heavy });
    await db.delete();
    window.location.reload();
  };

  return (
    <div className="p-4 pt-10 min-h-screen pb-10">
      <h2 className="text-3xl font-condensed font-bold mb-6">Réglages</h2>

      <div className="space-y-4">
        <div className="bg-surface p-4 rounded-xl border border-gray-800">
          <h3 className="font-bold text-primary mb-3">Profil</h3>
          <input
            value={profile.name}
            onChange={(e) => setProfile({ ...profile, name: e.target.value })}
            placeholder="Ton nom"
            className="w-full bg-surfaceLight border border-gray-800 rounded-lg p-3 mb-3 text-white focus:border-primary outline-none"
          />
          <p className="text-sm text-gray-400 mb-2">Objectif</p>
          <div className="flex space-x-2 mb-4">
            {GOALS.map((g) => (
              <button
                key={g.id}
                onClick={() => chooseGoal(g.id)}
                className={`flex-1 py-2 rounded-lg text-sm font-bold ${
                  profile.goal === g.id ? 'bg-primary text-white' : 'bg-surfaceLight text-gray-400'
                }`}
              >
                {g.label}
              </button>
            ))}
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-400">Unité de poids</span>
            <button onClick={toggleUnit} className="px-4 py-1 rounded-full bg-surfaceLight text-white font-bold text-sm">
              {profile.weightUnit.toUpperCase()}
            </button>
          </div>
        </div>

        <div className="bg-surface p-4 rounded-xl border border-gray-800">
          <h3 className="font-bold text-primary mb-2">Données</h3>
          <p className="text-sm text-gray-400 mb-4">
            Sauvegarde tes données localement ou transfère-les vers un autre appareil (aucun compte, aucun cloud requis).
          </p>
          <div className="flex space-x-2">
            <button onClick={exportUserData} className="flex-1 bg-gray-800 text-white py-2 rounded-lg font-bold">
              Exporter
            </button>
            <label className="flex-1 bg-gray-800 text-white py-2 rounded-lg font-bold text-center cursor-pointer">
              Importer
              <input type="file" accept=".json" onChange={handleImport} className="hidden" />
            </label>
          </div>
        </div>

        <div className="bg-surface p-4 rounded-xl border border-gray-800">
          <h3 className="font-bold text-danger mb-2">Zone dangereuse</h3>
          <button
            onClick={resetApp}
            className={`w-full py-3 rounded-lg font-bold mt-2 border transition-colors ${
              resetting
                ? 'bg-danger text-white border-danger'
                : 'bg-red-900/20 text-red-500 border-red-900/50'
            }`}
          >
            {resetting ? 'Confirme : tout sera supprimé' : "Réinitialiser l'application"}
          </button>
        </div>
      </div>
    </div>
  );
};
