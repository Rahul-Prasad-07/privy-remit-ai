import { createHash, randomBytes } from 'node:crypto';

export function generateId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${randomBytes(4).toString('hex')}`;
}

export function hashValue(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}

export function addFrequency(from: Date, frequency: 'weekly' | 'biweekly' | 'monthly'): Date {
  const date = new Date(from);
  if (frequency === 'weekly') {
    date.setDate(date.getDate() + 7);
    return date;
  }
  if (frequency === 'biweekly') {
    date.setDate(date.getDate() + 14);
    return date;
  }
  date.setMonth(date.getMonth() + 1);
  return date;
}

export function encodeUrlPayload(payload: unknown): string {
  return Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
}

export function decodeUrlPayload<T>(payload: string): T {
  return JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as T;
}
