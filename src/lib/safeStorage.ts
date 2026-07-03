class SafeStorage implements Storage {
  private memoryStore: Record<string, string> = {};
  private realStorage: Storage | null = null;

  constructor(type: "localStorage" | "sessionStorage") {
    try {
      if (typeof window !== "undefined" && window[type]) {
        const storage = window[type];
        const testKey = "__storage_test__";
        storage.setItem(testKey, testKey);
        storage.removeItem(testKey);
        this.realStorage = storage;
      }
    } catch (e) {
      console.warn(`[SafeStorage] ${type} is blocked or unavailable. Falling back to in-memory storage.`, e);
    }
  }

  get length(): number {
    if (this.realStorage) {
      try {
        return this.realStorage.length;
      } catch (e) {}
    }
    return Object.keys(this.memoryStore).length;
  }

  clear(): void {
    if (this.realStorage) {
      try {
        this.realStorage.clear();
        return;
      } catch (e) {}
    }
    this.memoryStore = {};
  }

  getItem(key: string): string | null {
    if (this.realStorage) {
      try {
        return this.realStorage.getItem(key);
      } catch (e) {}
    }
    return this.memoryStore[key] !== undefined ? this.memoryStore[key] : null;
  }

  key(index: number): string | null {
    if (this.realStorage) {
      try {
        return this.realStorage.key(index);
      } catch (e) {}
    }
    const keys = Object.keys(this.memoryStore);
    return keys[index] !== undefined ? keys[index] : null;
  }

  removeItem(key: string): void {
    if (this.realStorage) {
      try {
        this.realStorage.removeItem(key);
        return;
      } catch (e) {}
    }
    delete this.memoryStore[key];
  }

  setItem(key: string, value: string): void {
    if (this.realStorage) {
      try {
        this.realStorage.setItem(key, value);
        return;
      } catch (e) {}
    }
    this.memoryStore[key] = String(value);
  }
}

export const safeLocalStorage = new SafeStorage("localStorage");
export const safeSessionStorage = new SafeStorage("sessionStorage");
