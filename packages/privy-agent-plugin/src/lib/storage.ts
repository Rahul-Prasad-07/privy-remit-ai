import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { PaymentLinkRecord, RecurringSchedule, ViewingKeyRecord } from '../types';

interface PrivyStoreSchema {
  viewingKeys: ViewingKeyRecord[];
  paymentLinks: PaymentLinkRecord[];
  schedules: RecurringSchedule[];
}

const EMPTY_STORE: PrivyStoreSchema = {
  viewingKeys: [],
  paymentLinks: [],
  schedules: [],
};

export class PrivyStorage {
  private filePath: string;

  constructor(directory = '.privy-data') {
    this.filePath = join(directory, 'store.json');
  }

  private async ensureStore(): Promise<PrivyStoreSchema> {
    const dir = this.filePath.split('/').slice(0, -1).join('/');
    await mkdir(dir, { recursive: true });
    try {
      const raw = await readFile(this.filePath, 'utf8');
      return JSON.parse(raw) as PrivyStoreSchema;
    } catch {
      await writeFile(this.filePath, JSON.stringify(EMPTY_STORE, null, 2), 'utf8');
      return { ...EMPTY_STORE };
    }
  }

  private async persist(store: PrivyStoreSchema): Promise<void> {
    await writeFile(this.filePath, JSON.stringify(store, null, 2), 'utf8');
  }

  async saveViewingKey(record: ViewingKeyRecord): Promise<void> {
    const store = await this.ensureStore();
    store.viewingKeys.push(record);
    await this.persist(store);
  }

  async listViewingKeys(): Promise<ViewingKeyRecord[]> {
    const store = await this.ensureStore();
    return store.viewingKeys;
  }

  async savePaymentLink(record: PaymentLinkRecord): Promise<void> {
    const store = await this.ensureStore();
    store.paymentLinks.push(record);
    await this.persist(store);
  }

  async listPaymentLinks(): Promise<PaymentLinkRecord[]> {
    const store = await this.ensureStore();
    return store.paymentLinks;
  }

  async markPaymentLinkClaimed(linkId: string): Promise<void> {
    const store = await this.ensureStore();
    const found = store.paymentLinks.find((paymentLink) => paymentLink.linkId === linkId);
    if (!found) {
      throw new Error('Payment link not found');
    }
    found.status = 'claimed';
    found.claimedAt = new Date().toISOString();
    await this.persist(store);
  }

  async saveSchedule(schedule: RecurringSchedule): Promise<void> {
    const store = await this.ensureStore();
    store.schedules.push(schedule);
    await this.persist(store);
  }

  async listSchedules(): Promise<RecurringSchedule[]> {
    const store = await this.ensureStore();
    return store.schedules;
  }

  async updateSchedule(scheduleId: string, mutate: (schedule: RecurringSchedule) => void): Promise<RecurringSchedule> {
    const store = await this.ensureStore();
    const schedule = store.schedules.find((item) => item.scheduleId === scheduleId);
    if (!schedule) {
      throw new Error('Schedule not found');
    }
    mutate(schedule);
    await this.persist(store);
    return schedule;
  }
}
