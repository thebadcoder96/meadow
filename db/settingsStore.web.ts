import { readMemorySetting, writeMemorySetting } from './memoryStore';

export async function readSetting(key: string): Promise<string | undefined> {
  return readMemorySetting(key);
}

export async function writeSetting(key: string, value: string): Promise<void> {
  writeMemorySetting(key, value);
}
