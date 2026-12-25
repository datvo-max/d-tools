'use client';

import type { Nd30DocumentDraft, Nd30DocSystem, Nd30DocType, Nd30PageSettings } from './specs';

const DB_NAME = 'd-tools-van-ban';
const DB_VERSION = 1;
const STORE_STATE = 'state';
const STORE_SAVED = 'saved-documents';

export interface PersistedDraftBundle {
  activeSystem: Nd30DocSystem;
  activeDocType: Nd30DocType;
  settings: Nd30PageSettings;
  drafts: Record<string, Nd30DocumentDraft>;
  textCheckerInput: string;
  updatedAt: number;
}

export interface SavedDocumentSnapshot {
  id: string;
  label: string;
  docSystem: Nd30DocSystem;
  docType: Nd30DocType;
  draft: Nd30DocumentDraft;
  settings: Nd30PageSettings;
  savedAt: number;
}

export function draftKey(system: Nd30DocSystem, docType: Nd30DocType): string {
  return `${system}:${docType}`;
}

function openDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const request = window.indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_STATE)) {
          db.createObjectStore(STORE_STATE);
        }
        if (!db.objectStoreNames.contains(STORE_SAVED)) {
          const store = db.createObjectStore(STORE_SAVED, { keyPath: 'id' });
          store.createIndex('savedAt', 'savedAt', { unique: false });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
      request.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function loadPersistedBundle(): Promise<PersistedDraftBundle | null> {
  const db = await openDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_STATE, 'readonly');
      const req = tx.objectStore(STORE_STATE).get('workspace');
      req.onsuccess = () => resolve((req.result as PersistedDraftBundle | undefined) ?? null);
      req.onerror = () => resolve(null);
      tx.oncomplete = () => db.close();
    } catch {
      db.close();
      resolve(null);
    }
  });
}

export async function savePersistedBundle(bundle: PersistedDraftBundle): Promise<boolean> {
  const db = await openDb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_STATE, 'readwrite');
      tx.objectStore(STORE_STATE).put(bundle, 'workspace');
      tx.oncomplete = () => {
        db.close();
        resolve(true);
      };
      tx.onerror = () => {
        db.close();
        resolve(false);
      };
    } catch {
      db.close();
      resolve(false);
    }
  });
}

export async function listSavedSnapshots(): Promise<SavedDocumentSnapshot[]> {
  const db = await openDb();
  if (!db) return [];
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_SAVED, 'readonly');
      const req = tx.objectStore(STORE_SAVED).getAll();
      req.onsuccess = () => {
        const items = (req.result as SavedDocumentSnapshot[] | undefined) ?? [];
        items.sort((a, b) => b.savedAt - a.savedAt);
        resolve(items);
      };
      req.onerror = () => resolve([]);
      tx.oncomplete = () => db.close();
    } catch {
      db.close();
      resolve([]);
    }
  });
}

export async function saveSnapshot(snapshot: SavedDocumentSnapshot): Promise<boolean> {
  const db = await openDb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_SAVED, 'readwrite');
      tx.objectStore(STORE_SAVED).put(snapshot);
      tx.oncomplete = () => {
        db.close();
        resolve(true);
      };
      tx.onerror = () => {
        db.close();
        resolve(false);
      };
    } catch {
      db.close();
      resolve(false);
    }
  });
}

export async function deleteSnapshot(id: string): Promise<boolean> {
  const db = await openDb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_SAVED, 'readwrite');
      tx.objectStore(STORE_SAVED).delete(id);
      tx.oncomplete = () => {
        db.close();
        resolve(true);
      };
      tx.onerror = () => {
        db.close();
        resolve(false);
      };
    } catch {
      db.close();
      resolve(false);
    }
  });
}
