import type { Settings } from '../settings/settings';
import { db, openDatabase } from './database';

export async function readSettings(): Promise<Settings | undefined> {
  await openDatabase();
  return (await db.settings.get('settings'))?.value;
}

export async function writeSettings(value: Settings): Promise<void> {
  await openDatabase();
  await db.settings.put({ id: 'settings', value });
}
