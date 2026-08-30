import { db } from './db';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { Capacitor } from '@capacitor/core';

export const exportUserData = async () => {
  try {
    const profile = await db.profile.toArray();
    const programs = await db.programs.toArray();
    const logs = await db.logs.toArray();

    const backupData = JSON.stringify({ profile, programs, logs }, null, 2);
    const fileName = `logbook_backup_${new Date().toISOString().split('T')[0]}.json`;

    if (Capacitor.isNativePlatform()) {
      const result = await Filesystem.writeFile({
        path: fileName,
        data: backupData,
        directory: Directory.Cache,
        encoding: Encoding.UTF8
      });
      await Share.share({
        title: 'Sauvegarde Logbook Prime',
        text: 'Voici ma sauvegarde.',
        url: result.uri,
        dialogTitle: 'Exporter vers...'
      });
    } else {
      // Fallback navigateur (tests web / PWA) : téléchargement direct du fichier.
      const blob = new Blob([backupData], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      a.click();
      URL.revokeObjectURL(url);
    }
  } catch (error) {
    console.error('Erreur export:', error);
    alert("L'export a échoué. Réessaie ou consulte la console pour plus de détails.");
  }
};

export const importUserData = async (fileContent: string) => {
  try {
    const data = JSON.parse(fileContent);
    await db.transaction('rw', db.profile, db.programs, db.logs, async () => {
      if (data.profile?.length) await db.profile.bulkPut(data.profile);
      if (data.programs?.length) await db.programs.bulkPut(data.programs);
      if (data.logs?.length) await db.logs.bulkPut(data.logs);
    });
    return true;
  } catch (error) {
    console.error('Fichier invalide:', error);
    return false;
  }
};
