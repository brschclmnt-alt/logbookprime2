import { useState, useEffect, lazy, Suspense } from 'react';
import { App as CapacitorApp } from '@capacitor/app';
import { Home, History, Book, Settings, Dumbbell } from 'lucide-react';
import { useAppStore } from './store/useAppStore';
import { HomeScreen } from './screens/HomeScreen';

// Écrans secondaires chargés à la demande (code-splitting) : réduit le
// JavaScript initial à télécharger/parser au premier lancement, important
// sur un téléphone Android d'entrée de gamme.
const HistoryScreen = lazy(() => import('./screens/HistoryScreen').then((m) => ({ default: m.HistoryScreen })));
const LibraryScreen = lazy(() => import('./screens/LibraryScreen').then((m) => ({ default: m.LibraryScreen })));
const SettingsScreen = lazy(() => import('./screens/SettingsScreen').then((m) => ({ default: m.SettingsScreen })));
const SessionScreen = lazy(() => import('./screens/SessionScreen').then((m) => ({ default: m.SessionScreen })));

const ScreenFallback = () => (
  <div className="p-10 text-center text-gray-500">Chargement…</div>
);

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const activeSession = useAppStore((state) => state.activeSession);
  const hydrated = useAppStore((state) => state.hydrated);
  const hydrate = useAppStore((state) => state.hydrate);

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    const listener = CapacitorApp.addListener('backButton', () => {
      if (activeSession && activeTab !== 'session') {
        setActiveTab('session');
      } else if (activeTab !== 'home') {
        setActiveTab('home');
      } else {
        CapacitorApp.exitApp();
      }
    });
    return () => {
      listener.then((l) => l.remove());
    };
  }, [activeTab, activeSession]);

  if (!hydrated) {
    return (
      <div className="h-full w-full flex items-center justify-center text-gray-500">
        Chargement…
      </div>
    );
  }

  const renderScreen = () => {
    if (activeSession && activeTab === 'session') return <SessionScreen onEnd={() => setActiveTab('home')} />;
    switch (activeTab) {
      case 'home':
        return <HomeScreen onStartSession={() => setActiveTab('session')} />;
      case 'history':
        return <HistoryScreen />;
      case 'library':
        return <LibraryScreen />;
      case 'settings':
        return <SettingsScreen />;
      default:
        return <HomeScreen onStartSession={() => setActiveTab('session')} />;
    }
  };

  return (
    <div className="flex flex-col h-full bg-background">
      <div className="flex-1 overflow-y-auto pb-20">
        <Suspense fallback={<ScreenFallback />}>{renderScreen()}</Suspense>
      </div>

      <nav className="fixed bottom-0 w-full bg-surface border-t border-gray-800 flex justify-around p-3 pb-safe">
        <NavBtn id="home" icon={<Home />} label="Accueil" active={activeTab} set={setActiveTab} />
        <NavBtn id="history" icon={<History />} label="Histo" active={activeTab} set={setActiveTab} />

        <button
          onClick={() => setActiveTab(activeSession ? 'session' : 'home')}
          className={`p-4 rounded-full -mt-6 shadow-lg flex items-center justify-center transition-colors ${
            activeSession ? 'bg-danger text-white animate-pulse' : 'bg-primary text-white'
          }`}
        >
          <Dumbbell size={28} />
        </button>

        <NavBtn id="library" icon={<Book />} label="Biblio" active={activeTab} set={setActiveTab} />
        <NavBtn id="settings" icon={<Settings />} label="Réglages" active={activeTab} set={setActiveTab} />
      </nav>
    </div>
  );
}

const NavBtn = ({ id, icon, label, active, set }: any) => (
  <button onClick={() => set(id)} className={`flex flex-col items-center ${active === id ? 'text-primary' : 'text-gray-500'}`}>
    {icon}
    <span className="text-[10px] mt-1 font-sans">{label}</span>
  </button>
);
