// The only file that reads or writes progress in localStorage. A backend would sit beside it.
import { createEmptyProgress, isValidProgress, SCHEMA_VERSION } from './schema.js';

export const STORAGE_KEY = 'korean-handbook-progress';
const DEVICE_KEY = 'korean-handbook-device';
const UNREADABLE_KEY = `${STORAGE_KEY}-unreadable`;

export const parseProgress = (text) => {
  const data = JSON.parse(text);
  if (data?.version > SCHEMA_VERSION) {
    throw new RangeError('This progress was saved by a newer version of the handbook.');
  }
  if (!isValidProgress(data)) {
    throw new TypeError('This is not a valid progress file.');
  }
  return data;
};

// `canSave` is false when saving would destroy data that this version cannot read.
export const loadProgress = () => {
  let stored = null;
  try {
    stored = window.localStorage.getItem(STORAGE_KEY);
    return { data: stored ? parseProgress(stored) : createEmptyProgress(), canSave: true };
  } catch (error) {
    console.error('Unable to load progress from local storage.', error);
    let canSave = false;
    if (stored && !(error instanceof RangeError)) {
      try {
        // Keep a copy of the damaged data before anything overwrites it.
        window.localStorage.setItem(UNREADABLE_KEY, stored);
        canSave = true;
      } catch (backupError) {
        console.error('Unable to back up unreadable progress.', backupError);
      }
    }
    return { data: createEmptyProgress(), canSave };
  }
};

export const saveProgress = (data) => {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error('Unable to save progress to local storage.', error);
    return false;
  }
};

export const getDeviceId = () => {
  const create = () => `d-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  try {
    const stored = window.localStorage.getItem(DEVICE_KEY);
    if (stored) {
      return stored;
    }
    const id = create();
    window.localStorage.setItem(DEVICE_KEY, id);
    return id;
  } catch (error) {
    console.error('Unable to store a device id.', error);
    return create();
  }
};
