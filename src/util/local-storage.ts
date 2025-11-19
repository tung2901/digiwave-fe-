class LocalStorageHelper {
  private isBrowser(): boolean {
    return (
      typeof window !== "undefined" &&
      typeof window.localStorage !== "undefined"
    );
  }

  setItem<T>(key: string, value: T): void {
    try {
      if (!this.isBrowser()) return;
      const serializedValue = JSON.stringify(value);
      localStorage.setItem(key, serializedValue);
    } catch (error) {
      console.error(`Error saving to localStorage: ${error}`);
    }
  }

  getItem<T>(key: string): T | null {
    try {
      if (!this.isBrowser()) return null;
      const serializedValue = localStorage.getItem(key);
      if (serializedValue === null) {
        return null;
      }
      return JSON.parse(serializedValue) as T;
    } catch (error) {
      console.error(`Error fetching from localStorage: ${error}`);
      return null;
    }
  }

  removeItem(key: string): void {
    try {
      if (!this.isBrowser()) return;
      localStorage.removeItem(key);
    } catch (error) {
      console.error(`Error removing from localStorage: ${error}`);
    }
  }
}

export const localStorageHelper = new LocalStorageHelper();
