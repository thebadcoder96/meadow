import { eq } from 'drizzle-orm';
import { db } from './client';
import { settings } from './schema';

export async function readSetting(key: string): Promise<string | undefined> {
  const rows = await db.select().from(settings).where(eq(settings.key, key)).limit(1);
  return rows[0]?.value;
}

export async function writeSetting(key: string, value: string): Promise<void> {
  const existing = await readSetting(key);
  if (existing === undefined) {
    await db.insert(settings).values({ key, value });
  } else {
    await db.update(settings).set({ value }).where(eq(settings.key, key));
  }
}
