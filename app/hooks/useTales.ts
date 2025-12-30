'use client';

import { useState, useEffect, useCallback } from 'react';
import JSZip from 'jszip';
import type { Tale, TaleData, Tag, GameMaster, IndexData } from '../types';
import { saveImages, loadImages, cleanupOldImages } from '../utils/imageStorage';

const STORAGE_KEYS = {
  TALES: 'taleViewer_allTales',
  TALES_DATA_MAP: 'taleViewer_talesDataMap',
  TAGS: 'taleViewer_allTags',
  GAME_MASTERS: 'taleViewer_allGameMasters',
  IMAGES: 'taleViewer_images', // Obrazy jako base64 w IndexedDB lub localStorage
};

export function useTales() {
  const [tales, setTales] = useState<Tale[]>([]);
  const [allTales, setAllTales] = useState<Tale[]>([]);
  const [selectedTale, setSelectedTale] = useState<Tale | null>(null);
  const [taleData, setTaleData] = useState<TaleData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [talesDataMap, setTalesDataMap] = useState<Record<string, TaleData>>({});
  const [allTags, setAllTags] = useState<Tag[]>([]);
  const [allGameMasters, setAllGameMasters] = useState<GameMaster[]>([]);
  const [imagesMap, setImagesMap] = useState<Record<string, string>>({}); // Mapa ścieżka -> base64 data URL (trwałe, działają po odświeżeniu)

  // Wczytaj dane z localStorage
  const loadFromStorage = useCallback(async () => {
    try {
      const savedTales = localStorage.getItem(STORAGE_KEYS.TALES);
      const savedTalesDataMap = localStorage.getItem(STORAGE_KEYS.TALES_DATA_MAP);
      const savedTags = localStorage.getItem(STORAGE_KEYS.TAGS);
      const savedGameMasters = localStorage.getItem(STORAGE_KEYS.GAME_MASTERS);

      let hasValidData = false;

      if (savedTales) {
        const parsedTales = JSON.parse(savedTales);
        if (Array.isArray(parsedTales) && parsedTales.length > 0) {
          setAllTales(parsedTales);
          setTales(parsedTales);
          hasValidData = true;
        }
      }

      if (savedTalesDataMap) {
        const parsedMap = JSON.parse(savedTalesDataMap);
        if (parsedMap && typeof parsedMap === 'object') {
          setTalesDataMap(parsedMap);
          hasValidData = hasValidData || Object.keys(parsedMap).length > 0;
        }
      }
      if (savedTags) {
        const parsedTags = JSON.parse(savedTags);
        if (Array.isArray(parsedTags)) {
          setAllTags(parsedTags);
        }
      }
      if (savedGameMasters) {
        const parsedGameMasters = JSON.parse(savedGameMasters);
        if (Array.isArray(parsedGameMasters)) {
          setAllGameMasters(parsedGameMasters);
        }
      }

      // Wczytaj obrazy z IndexedDB i utwórz blob URLs
      try {
        const restoredImagesMap = await loadImages();
        if (Object.keys(restoredImagesMap).length > 0) {
          setImagesMap(restoredImagesMap);
        }
      } catch (err) {
        console.warn('Błąd podczas wczytywania obrazów z IndexedDB:', err);
        // Fallback: spróbuj wczytać z localStorage (dla kompatybilności wstecznej)
        const savedImages = localStorage.getItem(STORAGE_KEYS.IMAGES);
        if (savedImages) {
          try {
            const imagesBase64: Record<string, string> = JSON.parse(savedImages);
            // Użyj bezpośrednio base64 data URLs (są trwałe)
            if (Object.keys(imagesBase64).length > 0) {
              setImagesMap(imagesBase64);
              // Migruj do IndexedDB
              await saveImages(imagesBase64);
              localStorage.removeItem(STORAGE_KEYS.IMAGES);
            }
          } catch (err) {
            console.warn('Błąd podczas wczytywania obrazów z localStorage:', err);
          }
        }
      }

      if (hasValidData) {
        setLoading(false);
        return true;
      }
    } catch (err) {
      console.warn('Błąd podczas wczytywania danych z localStorage:', err);
    }
    return false;
  }, []);

  // Zapisz dane do localStorage i IndexedDB
  const saveToStorage = useCallback(async (
    newTales: Tale[],
    newTalesDataMap: Record<string, TaleData>,
    newTags: Tag[],
    newGameMasters: GameMaster[],
    imagesBase64?: Record<string, string>
  ) => {
    try {
      localStorage.setItem(STORAGE_KEYS.TALES, JSON.stringify(newTales));
      localStorage.setItem(STORAGE_KEYS.TALES_DATA_MAP, JSON.stringify(newTalesDataMap));
      localStorage.setItem(STORAGE_KEYS.TAGS, JSON.stringify(newTags));
      localStorage.setItem(STORAGE_KEYS.GAME_MASTERS, JSON.stringify(newGameMasters));

      // Zapisz obrazy do IndexedDB (ma znacznie większy limit niż localStorage)
      if (imagesBase64 && Object.keys(imagesBase64).length > 0) {
        try {
          await saveImages(imagesBase64);
          // Opcjonalnie: wyczyść stare obrazy (starsze niż 30 dni)
          await cleanupOldImages(30);
        } catch (imageErr) {
          console.warn('Nie można zapisać obrazów do IndexedDB:', imageErr);
        }
      }
    } catch (err) {
      console.warn('Nie można zapisać danych do localStorage:', err);
    }
  }, []);

  // Wczytaj opowieści z pliku ZIP
  const loadTalesFromZip = useCallback(async (zipFileOrData: File | Uint8Array | ArrayBuffer) => {
    console.log('🔄 Rozpoczynam wczytywanie ZIP...');
    setLoading(true);
    setError(null);

    try {
      // Wczytaj dane ZIP
      let zipData: ArrayBuffer | Uint8Array;
      if (zipFileOrData instanceof File) {
        zipData = await zipFileOrData.arrayBuffer();
      } else if (zipFileOrData instanceof Uint8Array) {
        zipData = zipFileOrData;
      } else if (zipFileOrData instanceof ArrayBuffer) {
        zipData = zipFileOrData;
      } else {
        throw new Error('Nieprawidłowy format danych ZIP');
      }

      // Rozpakuj ZIP
      const zip = new JSZip();
      const zipContent = await zip.loadAsync(zipData as any);

      // Znajdź index.json
      const indexFile = zipContent.file('index.json');
      if (!indexFile) {
        setError('W pliku ZIP nie znaleziono pliku index.json');
        setLoading(false);
        return;
      }

      // Wczytaj index.json
      const indexContent = await indexFile.async('string');
      const indexData: IndexData = JSON.parse(indexContent);

      if (!indexData || !indexData.tales) {
        setError('Plik index.json jest nieprawidłowy lub uszkodzony');
        setLoading(false);
        return;
      }

      // Pobierz istniejące dane
      const existingTales = allTales || [];
      const existingTalesDataMap = talesDataMap || {};
      const existingTagsMap = new Map<number, Tag>();
      const existingGameMastersMap = new Map<number, GameMaster>();

      allTags.forEach(tag => {
        if (tag.id) existingTagsMap.set(tag.id, tag);
      });
      allGameMasters.forEach(gm => {
        if (gm.id) existingGameMastersMap.set(gm.id, gm);
      });

      const existingTalesByUuid = new Map<string, Tale>();
      existingTales.forEach(tale => {
        if (tale.uuid) existingTalesByUuid.set(tale.uuid, tale);
      });

      // Wczytaj wszystkie pliki JSON z ZIP
      const newTalesData: Tale[] = [];
      const newTalesDataMap: Record<string, TaleData> = {};
      const newTagsMap = new Map(existingTagsMap);
      const newGameMastersMap = new Map(existingGameMastersMap);

      // Wczytaj tagi i MG z index.json jeśli są dostępne
      if (indexData.allTags && Array.isArray(indexData.allTags)) {
        indexData.allTags.forEach(tag => {
          if (tag.id) {
            newTagsMap.set(tag.id, {
              id: tag.id,
              name: tag.name,
              triggerWarning: tag.triggerWarning || false,
            });
          }
        });
      }
      if (indexData.allGameMasters && Array.isArray(indexData.allGameMasters)) {
        indexData.allGameMasters.forEach(gm => {
          if (gm.id) {
            newGameMastersMap.set(gm.id, {
              id: gm.id,
              username: gm.username,
              fakeId: gm.fakeId,
            });
          }
        });
      }

      for (const taleEntry of indexData.tales || []) {
        // Sprawdź czy opowieść ma plik (isExported może nie być w index.json, więc sprawdzamy filename)
        if (taleEntry.filename && zipContent.file(taleEntry.filename)) {
          try {
            const taleFile = zipContent.file(taleEntry.filename);
            const content = await taleFile!.async('string');
            const data: TaleData = JSON.parse(content);

            if (data && data.tale) {
              const existingTale = existingTalesByUuid.get(taleEntry.uuid);

              const taleData: Tale = {
                uuid: taleEntry.uuid,
                title: taleEntry.title,
                filename: taleEntry.filename,
                currentStatus: taleEntry.currentStatus,
                isExported: true,
              };

              if (existingTale) {
                const index = existingTales.findIndex(t => t.uuid === taleEntry.uuid);
                if (index !== -1) {
                  existingTales[index] = taleData;
                }
              } else {
                newTalesData.push(taleData);
              }

              // Zapisz dane używając filename jako klucza
              newTalesDataMap[taleEntry.filename] = data;
              console.log(`Zapisano dane dla opowieści: ${taleEntry.title} (${taleEntry.filename})`);

              // Zbierz tagi
              if (data.tale.tags && Array.isArray(data.tale.tags)) {
                data.tale.tags.forEach(tag => {
                  if (tag.id) {
                    newTagsMap.set(tag.id, {
                      id: tag.id,
                      name: tag.name,
                      triggerWarning: tag.triggerWarning || false,
                    });
                  }
                });
              }

              // Zbierz MG
              if (data.tale.taleGameMasters && Array.isArray(data.tale.taleGameMasters)) {
                data.tale.taleGameMasters.forEach((gm: any) => {
                  if (gm.shardUser?.user?.id) {
                    newGameMastersMap.set(gm.shardUser.user.id, {
                      id: gm.shardUser.user.id,
                      username: gm.shardUser.user.username,
                      fakeId: gm.shardUser.fakeId,
                    });
                  }
                });
              }
            }
          } catch (err) {
            console.warn(`Nie można wczytać pliku ${taleEntry.filename}:`, err);
          }
        }
      }

      // Wczytaj obrazy z ZIP i zapisz jako base64 data URLs (trwałe, działają po odświeżeniu)
      const newImagesMap: Record<string, string> = {};
      const newImagesBase64: Record<string, string> = {}; // Do zapisu w IndexedDB
      const imageFiles = Object.keys(zipContent.files).filter(name =>
        name.startsWith('images/') && !zipContent.files[name].dir
      );

      for (const imagePath of imageFiles) {
        try {
          const imageFile = zipContent.file(imagePath);
          if (imageFile) {
            // Pobierz jako base64 i utwórz data URL (trwały, działa po odświeżeniu)
            const base64 = await imageFile.async('base64');
            const mimeType = imagePath.endsWith('.png') ? 'image/png' :
              imagePath.endsWith('.gif') ? 'image/gif' :
                'image/jpeg';
            const base64Data = `data:${mimeType};base64,${base64}`;
            newImagesBase64[imagePath] = base64Data;
            newImagesMap[imagePath] = base64Data; // Użyj bezpośrednio base64 data URL
          }
        } catch (err) {
          console.warn(`Nie można wczytać obrazu ${imagePath}:`, err);
        }
      }

      // Połącz dane
      const mergedTales = [...existingTales, ...newTalesData];
      const mergedTalesDataMap = { ...existingTalesDataMap, ...newTalesDataMap };
      const mergedImagesMap = { ...imagesMap, ...newImagesMap };

      if (mergedTales.length > 0 || Object.keys(mergedTalesDataMap).length > 0) {
        setAllTales(mergedTales);
        setTales(mergedTales);
        setTalesDataMap(mergedTalesDataMap);
        setImagesMap(mergedImagesMap);
        setAllTags(Array.from(newTagsMap.values()));
        setAllGameMasters(Array.from(newGameMastersMap.values()));

        // Zapisz obrazy jako base64 (do IndexedDB)
        await saveToStorage(
          mergedTales,
          mergedTalesDataMap,
          Array.from(newTagsMap.values()),
          Array.from(newGameMastersMap.values()),
          newImagesBase64
        );

        console.log(`✅ Wczytano ${mergedTales.length} opowieści, ${Object.keys(mergedTalesDataMap).length} plików danych i ${Object.keys(mergedImagesMap).length} obrazów`);
        console.log('Dostępne klucze w talesDataMap:', Object.keys(mergedTalesDataMap).slice(0, 5), '...');
      } else {
        setError('Nie znaleziono żadnych dostępnych opowieści w pliku ZIP');
      }
    } catch (err) {
      console.error('❌ Błąd podczas wczytywania ZIP:', err);
      setError('Błąd podczas wczytywania pliku ZIP: ' + ((err as Error).message || String(err)));
    } finally {
      setLoading(false);
      console.log('✅ Zakończono wczytywanie ZIP (loading: false)');
    }
  }, [allTales, talesDataMap, allTags, allGameMasters, imagesMap, saveToStorage]);

  // Wczytaj opowieść
  const loadTale = useCallback(async (tale: Tale) => {
    if (!tale.filename) {
      setError(`Opowieść "${tale.title}" nie jest dostępna lokalnie. Eksportuj ją, aby zobaczyć szczegóły.`);
      setSelectedTale(null);
      setTaleData(null);
      return;
    }

    setSelectedTale(tale);
    setError(null);
    setLoading(true);

    try {
      // Sprawdź w talesDataMap
      let data = talesDataMap[tale.filename];

      // Jeśli nie ma w mapie, spróbuj wczytać z localStorage
      if (!data) {
        try {
          const savedTalesDataMap = localStorage.getItem(STORAGE_KEYS.TALES_DATA_MAP);
          if (savedTalesDataMap && tale.filename) {
            const parsedMap = JSON.parse(savedTalesDataMap);
            data = parsedMap[tale.filename];
            if (data) {
              // Zaktualizuj state
              setTalesDataMap(prev => ({ ...prev, [tale.filename!]: data! }));
            }
          }
        } catch (storageErr) {
          console.warn('Błąd podczas wczytywania z localStorage:', storageErr);
        }
      }

      if (!data) {
        const availableKeys = Object.keys(talesDataMap);
        console.warn('❌ Dane nie znalezione dla opowieści:', {
          title: tale.title,
          filename: tale.filename,
          uuid: tale.uuid,
          availableKeysCount: availableKeys.length,
          availableKeys: availableKeys.slice(0, 10),
          matchingKeys: availableKeys.filter(k => k.includes(tale.uuid) || k === tale.filename),
        });
        setError(`Dane dla opowieści "${tale.title}" nie są dostępne. Spróbuj ponownie wczytać plik ZIP.`);
        setSelectedTale(null);
        setTaleData(null);
        setLoading(false);
        return;
      }

      console.log(`✅ Wczytano dane dla opowieści: ${tale.title} (${tale.filename})`);

      setTaleData(data);
    } catch (err) {
      setError(`Nie udało się wczytać opowieści: ${tale.title} - ${(err as Error).message || String(err)}`);
      setSelectedTale(null);
      setTaleData(null);
    } finally {
      setLoading(false);
    }
  }, [talesDataMap]);

  // Inicjalizacja przy starcie
  useEffect(() => {
    const initialize = async () => {
      const hasData = await loadFromStorage();
      if (!hasData) {
        setLoading(false);
      }
    };
    initialize();
  }, [loadFromStorage]);

  // Cleanup nie jest już potrzebny - używamy base64 data URLs które są trwałe

  return {
    tales,
    allTales,
    setTales,
    selectedTale,
    setSelectedTale,
    taleData,
    loading,
    error,
    setError,
    talesDataMap,
    allTags,
    allGameMasters,
    imagesMap,
    loadTalesFromZip,
    loadTale,
  };
}

