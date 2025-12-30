/**
 * Narzędzie do przechowywania obrazów w IndexedDB
 * IndexedDB ma znacznie większy limit niż localStorage (setki MB vs 5-10MB)
 */

const DB_NAME = 'TaleViewerImages';
const DB_VERSION = 1;
const STORE_NAME = 'images';

interface ImageData {
    path: string;
    base64: string;
    timestamp: number;
}

let dbInstance: IDBDatabase | null = null;

/**
 * Otwórz połączenie z IndexedDB
 */
function openDB(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
        if (dbInstance) {
            resolve(dbInstance);
            return;
        }

        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onerror = () => {
            reject(new Error('Nie można otworzyć IndexedDB'));
        };

        request.onsuccess = () => {
            dbInstance = request.result;
            resolve(dbInstance);
        };

        request.onupgradeneeded = (event) => {
            const db = (event.target as IDBOpenDBRequest).result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                const objectStore = db.createObjectStore(STORE_NAME, { keyPath: 'path' });
                objectStore.createIndex('timestamp', 'timestamp', { unique: false });
            }
        };
    });
}

/**
 * Zapisz obrazy do IndexedDB
 */
export async function saveImages(images: Record<string, string>): Promise<void> {
    try {
        const db = await openDB();
        const transaction = db.transaction([STORE_NAME], 'readwrite');
        const store = transaction.objectStore(STORE_NAME);

        const timestamp = Date.now();

        // Zapisz wszystkie obrazy
        const promises = Object.entries(images).map(([path, base64]) => {
            const imageData: ImageData = {
                path,
                base64,
                timestamp,
            };
            return store.put(imageData);
        });

        await Promise.all(promises);
        console.log(`✅ Zapisano ${Object.keys(images).length} obrazów do IndexedDB`);
    } catch (err) {
        console.error('Błąd podczas zapisywania obrazów do IndexedDB:', err);
        throw err;
    }
}

/**
 * Wczytaj obrazy z IndexedDB i zwróć jako base64 data URLs (trwałe, działają po odświeżeniu)
 */
export async function loadImages(): Promise<Record<string, string>> {
    try {
        const db = await openDB();
        const transaction = db.transaction([STORE_NAME], 'readonly');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.getAll();

        return new Promise((resolve, reject) => {
            request.onsuccess = () => {
                const images: ImageData[] = request.result;
                const imageUrls: Record<string, string> = {};

                // Zwróć bezpośrednio base64 data URLs (są trwałe i działają po odświeżeniu)
                for (const imageData of images) {
                    try {
                        // Base64 data URL jest już w formacie gotowym do użycia
                        imageUrls[imageData.path] = imageData.base64;
                    } catch (err) {
                        console.warn(`Nie można przywrócić obrazu ${imageData.path}:`, err);
                    }
                }

                console.log(`✅ Wczytano ${Object.keys(imageUrls).length} obrazów z IndexedDB`);
                resolve(imageUrls);
            };

            request.onerror = () => {
                reject(new Error('Nie można wczytać obrazów z IndexedDB'));
            };
        });
    } catch (err) {
        console.error('Błąd podczas wczytywania obrazów z IndexedDB:', err);
        return {};
    }
}

/**
 * Usuń stare obrazy (starsze niż określona liczba dni)
 */
export async function cleanupOldImages(daysToKeep: number = 30): Promise<void> {
    try {
        const db = await openDB();
        const transaction = db.transaction([STORE_NAME], 'readwrite');
        const store = transaction.objectStore(STORE_NAME);
        const index = store.index('timestamp');
        const cutoffTime = Date.now() - (daysToKeep * 24 * 60 * 60 * 1000);

        const request = index.openCursor(IDBKeyRange.upperBound(cutoffTime));

        return new Promise((resolve, reject) => {
            let deletedCount = 0;

            request.onsuccess = (event) => {
                const cursor = (event.target as IDBRequest<IDBCursorWithValue>).result;
                if (cursor) {
                    cursor.delete();
                    deletedCount++;
                    cursor.continue();
                } else {
                    if (deletedCount > 0) {
                        console.log(`✅ Usunięto ${deletedCount} starych obrazów z IndexedDB`);
                    }
                    resolve();
                }
            };

            request.onerror = () => {
                reject(new Error('Błąd podczas czyszczenia starych obrazów'));
            };
        });
    } catch (err) {
        console.error('Błąd podczas czyszczenia starych obrazów:', err);
    }
}

/**
 * Pobierz rozmiar wszystkich obrazów w IndexedDB (w MB)
 */
export async function getImagesSize(): Promise<number> {
    try {
        const db = await openDB();
        const transaction = db.transaction([STORE_NAME], 'readonly');
        const store = transaction.objectStore(STORE_NAME);
        const request = store.getAll();

        return new Promise((resolve, reject) => {
            request.onsuccess = () => {
                const images: ImageData[] = request.result;
                let totalSize = 0;

                for (const image of images) {
                    // Oszacuj rozmiar base64 (base64 jest ~33% większe niż binarny)
                    totalSize += image.base64.length;
                }

                const sizeInMB = totalSize / (1024 * 1024);
                resolve(sizeInMB);
            };

            request.onerror = () => {
                reject(new Error('Nie można pobrać rozmiaru obrazów'));
            };
        });
    } catch (err) {
        console.error('Błąd podczas pobierania rozmiaru obrazów:', err);
        return 0;
    }
}

