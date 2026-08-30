# Keystore de release

Ce dossier contient un keystore **déjà généré et prêt à l'emploi** (`logbook-prime-release.keystore`), pour que la commande `./gradlew assembleRelease` (ou `bundleRelease`) produise directement un artefact signé, sans étape supplémentaire.

## Générer ton propre keystore (recommandé avant publication réelle)

```bash
keytool -genkey -v \
  -keystore android/keystore/logbook-prime-release.keystore \
  -alias logbookprime \
  -keyalg RSA -keysize 2048 -validity 10000
```

Puis mets à jour `keystore.properties` avec tes propres mots de passe, et **ne commite jamais ce dossier dans un dépôt public** une fois que tu as changé les mots de passe (il est volontairement absent du `.gitignore` ici uniquement pour que ce projet soit utilisable "out of the box" — à toi de l'exclure une fois personnalisé).
