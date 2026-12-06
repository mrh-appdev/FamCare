/**
 * StorageService - Pure W3C IndexedDB Storage implementation
 * Zero commercial libraries, zero proprietary dependencies.
 */

const DB_NAME = 'FamCareStandardsDB';
const DB_VERSION = 1;

export class StorageService {
  static openDB() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        if (!db.objectStoreNames.contains('members')) {
          db.createObjectStore('members', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('tasks')) {
          db.createObjectStore('tasks', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('logs')) {
          db.createObjectStore('logs', { keyPath: 'id', autoIncrement: true });
        }
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'key' });
        }
      };

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  static async getMembers() {
    const db = await this.openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('members', 'readonly');
      const store = tx.objectStore('members');
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  static async saveMember(member) {
    const db = await this.openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('members', 'readwrite');
      const store = tx.objectStore('members');
      const req = store.put(member);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  static async getTasks() {
    const db = await this.openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('tasks', 'readonly');
      const store = tx.objectStore('tasks');
      const req = store.getAll();
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  static async saveTask(task) {
    const db = await this.openDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction('tasks', 'readwrite');
      const store = tx.objectStore('tasks');
      const req = store.put(task);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  static async exportJSON(currentDate) {
    const members = await this.getMembers();
    const tasks = await this.getTasks();
    const payload = {
      app: 'FamCare-Standards',
      version: '5.0.0',
      exportedAt: new Date().toISOString(),
      currentDate,
      members,
      tasks
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `FamCare-Backup-${currentDate}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }
}
