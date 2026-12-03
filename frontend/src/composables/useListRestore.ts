const STORAGE_KEY = 'showcase:last-list-state';

export interface SavedListState {
  fullPath: string;
  scrollY: number;
}

let inMemoryState: SavedListState | null = null;
let shouldRestoreNextHomeMount = false;

export function saveListPosition(fullPath: string, scrollY: number): void {
  const data: SavedListState = { fullPath, scrollY };
  inMemoryState = data;
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // 忽略隐私模式等存储受限场景
  }
}

export function readSavedListState(): SavedListState | null {
  if (inMemoryState) return inMemoryState;
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedListState>;
    if (typeof parsed.fullPath === 'string' && typeof parsed.scrollY === 'number') {
      inMemoryState = { fullPath: parsed.fullPath, scrollY: parsed.scrollY };
      return inMemoryState;
    }
  } catch {
    // 忽略解析异常
  }
  return null;
}

export function markRestoreOnNextHome(): void {
  shouldRestoreNextHomeMount = true;
}

export function consumePendingScrollY(currentFullPath: string): number | null {
  if (!shouldRestoreNextHomeMount) return null;
  shouldRestoreNextHomeMount = false;
  const saved = readSavedListState();
  if (!saved || saved.fullPath !== currentFullPath) return null;
  return saved.scrollY;
}
