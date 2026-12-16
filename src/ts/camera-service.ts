import type { GalleryCapture, PageMode } from './models';

/**
 * Watermarked Vehicle Camera & Persistent IndexedDB Gallery Service.
 * Zero-login local storage so everyday drivers keep timestamped GPS proof
 * of where they parked in an unfamiliar Nagpur side lane.
 */
export class CameraGalleryService {
  private static readonly DB_NAME = 'ChakkaJaamGalleryDB';
  private static readonly STORE_NAME = 'vehicle_photos';
  private static readonly DB_VERSION = 1;

  public static async openDatabase(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.DB_NAME, this.DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(this.STORE_NAME)) {
          const store = db.createObjectStore(this.STORE_NAME, { keyPath: 'id' });
          store.createIndex('pageMode', 'pageMode', { unique: false });
          store.createIndex('capturedAtIso', 'capturedAtIso', { unique: false });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  public static async saveCapture(capture: GalleryCapture): Promise<void> {
    const db = await this.openDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(this.STORE_NAME, 'readwrite');
      tx.objectStore(this.STORE_NAME).put(capture);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  public static async listCaptures(pageMode?: PageMode): Promise<GalleryCapture[]> {
    const db = await this.openDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(this.STORE_NAME, 'readonly');
      const req = tx.objectStore(this.STORE_NAME).getAll();
      req.onsuccess = () => {
        const items = (req.result as GalleryCapture[]).filter(
          (item) => !pageMode || item.pageMode === pageMode
        );
        items.sort((a, b) => b.capturedAtIso.localeCompare(a.capturedAtIso));
        resolve(items);
      };
      req.onerror = () => reject(req.error);
    });
  }

  public static async deleteCapture(id: string): Promise<void> {
    const db = await this.openDatabase();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(this.STORE_NAME, 'readwrite');
      tx.objectStore(this.STORE_NAME).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }
}
