# Logbook Prime

Application de suivi de musculation pour Android — React + TypeScript + Capacitor, offline-first (IndexedDB), gestes natifs, génération de programmes, projet Android complet avec icône adaptative et signature prête à l'emploi.

👉 **[ROADMAP.md](./ROADMAP.md)** liste tout ce qui a été fait et les 3 façons d'obtenir l'APK (Android Studio, ligne de commande, CI automatique).

## Démarrage rapide

```bash
npm install
npm run dev            # développement web
npm run build           # build de production
npx cap sync android    # synchronise le projet Android déjà généré
npx cap open android    # ouvre Android Studio pour lancer/compiler
```

## Structure

```
src/
├── App.tsx                    # shell : navigation, bouton retour Android, code-splitting
├── screens/                   # Accueil, Séance, Historique, Bibliothèque, Réglages,
│                               # Créateur et Éditeur de programme
├── components/                # SwipeableSetRow, ExerciseCard, ExercisePickerModal
├── store/useAppStore.ts       # état global (Zustand)
├── lib/
│   ├── db.ts                  # Dexie (IndexedDB) + records personnels
│   ├── exerciseDB.ts          # 208 exercices, 12 groupes musculaires
│   ├── programBuilder.ts      # génération de splits (PPL, Upper/Lower, Full Body, Bro Split)
│   ├── exportImport.ts        # sauvegarde/restauration JSON
│   └── useLongPress.ts        # hook d'appui long (geste natif)
android/                       # projet Android déjà généré et synchronisé
android/keystore/              # keystore de release prêt à l'emploi
.github/workflows/             # CI : compile l'APK à chaque push
```
