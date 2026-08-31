// src/utils/offlineQueue.ts

export type QueuedOrder = {
  id: string;
  orderData: any;
  timestamp: number;
};

const QUEUE_STORAGE_KEY = 'actual_man_offline_orders';

export async function enqueueOrder(orderData: any): Promise<void> {
  try {
    const existing = getStoredQueue();
    const newEntry: QueuedOrder = {
      id: `queue_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      orderData,
      timestamp: Date.now(),
    };
    existing.push(newEntry);
    localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(existing));
    console.log('[OfflineQueue] Order enqueued successfully:', newEntry.id);
  } catch (error) {
    console.error('[OfflineQueue] Error enqueueing order:', error);
  }
}

export function getStoredQueue(): QueuedOrder[] {
  try {
    const raw = localStorage.getItem(QUEUE_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function processQueue(
  sendOrderFn: (orderData: any) => Promise<any>
): Promise<{ processed: number; failed: number }> {
  const queue = getStoredQueue();
  if (queue.length === 0) return { processed: 0, failed: 0 };

  const remaining: QueuedOrder[] = [];
  let processed = 0;
  let failed = 0;

  for (const item of queue) {
    try {
      await sendOrderFn(item.orderData);
      processed++;
    } catch (e) {
      console.warn('[OfflineQueue] Retrying item failed, keeping in queue:', item.id);
      remaining.push(item);
      failed++;
    }
  }

  localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(remaining));
  return { processed, failed };
}
