/**
 * Distributor Delivery Tracking System
 * 
 * This module provides utilities for tracking delivery status and managing retries
 * across DSP distributors like Sonentra, TuneCore, DistroKid, etc.
 */

export type DeliveryStatus = 
  | 'pending'      // Not yet delivered
  | 'delivering'   // Delivery in progress
  | 'delivered'    // Successfully delivered
  | 'failed'       // Failed with error
  | 'timeout'      // Timed out (>= 2 weeks)
  | 'retrying'     // Auto-retry in progress
  | 'cancelled';   // Cancelled by admin

export type DeliveryType = 'song' | 'album' | 'ep';

export interface DeliveryRecord {
  id: string; // unique delivery ID
  song_id?: string;
  album_id?: string;
  track_id?: string;
  distributor_id: string; // 'sonentra', 'tunecore', 'distrokid'
  delivery_type: DeliveryType;
  status: DeliveryStatus;
  attempts: number;
  max_retries: number;
  last_attempt_at?: string;
  next_retry_at?: string;
  error_message?: string;
  platform_ids?: Record<string, string>; // Map of DSP -> platform ID
  created_at: string;
  updated_at: string;
}

export interface DeliveryStats {
  total: number;
  pending: number;
  delivering: number;
  delivered: number;
  failed: number;
  timeout: number;
  retrying: number;
}

/**
 * Check if a delivery should be auto-retried based on status and timing
 */
export function shouldAutoRetry(delivery: DeliveryRecord): boolean {
  const now = new Date();
  const lastAttempt = delivery.last_attempt_at ? new Date(delivery.last_attempt_at) : null;
  const createdAt = new Date(delivery.created_at);

  // Check if max retries exceeded
  if (delivery.attempts >= delivery.max_retries) {
    return false;
  }

  // Retry conditions:
  if (delivery.status === 'failed' && lastAttempt) {
    // Retry failed after 24 hours
    const hoursSinceFail = (now.getTime() - lastAttempt.getTime()) / (1000 * 60 * 60);
    return hoursSinceFail >= 24;
  }

  if (delivery.status === 'timeout' && lastAttempt) {
    // Retry timeout after 48 hours
    const hoursSinceTimeout = (now.getTime() - lastAttempt.getTime()) / (1000 * 60 * 60);
    return hoursSinceTimeout >= 48;
  }

  // Check for stale pending (>= 2 weeks)
  if (delivery.status === 'pending' || delivery.status === 'delivering') {
    const weeksSinceCreated = (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24 * 7);
    if (weeksSinceCreated >= 2) {
      return true;
    }
  }

  return false;
}

/**
 * Calculate next retry time based on exponential backoff
 */
export function calculateNextRetry(attempts: number, from?: Date): Date {
  const base = from || new Date();
  // Exponential backoff: 24h, 48h, 96h, 7 days, 14 days
  const hours = [24, 48, 96, 168, 336][Math.min(attempts, 4)];
  return new Date(base.getTime() + hours * 60 * 60 * 1000);
}

/**
 * Generate delivery ID for a record
 */
export function generateDeliveryId(
  type: DeliveryType,
  id: string,
  distributor: string
): string {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8);
  return `${type}-${id}-${distributor}-${timestamp}-${random}`;
}

/**
 * Get delivery status badge color
 */
export function getStatusColor(status: DeliveryStatus): string {
  const colors = {
    pending: 'bg-yellow-500',
    delivering: 'bg-blue-500',
    delivered: 'bg-green-500',
    failed: 'bg-red-500',
    timeout: 'bg-orange-500',
    retrying: 'bg-purple-500',
    cancelled: 'bg-gray-500'
  };
  return colors[status];
}

/**
 * Get delivery status label
 */
export function getStatusLabel(status: DeliveryStatus): string {
  const labels = {
    pending: 'Pending',
    delivering: 'Delivering',
    delivered: 'Delivered',
    failed: 'Failed',
    timeout: 'Timeout',
    retrying: 'Retrying',
    cancelled: 'Cancelled'
  };
  return labels[status];
}

/**
 * Calculate delivery statistics from records
 */
export function calculateStats(records: DeliveryRecord[]): DeliveryStats {
  return records.reduce((stats, record) => {
    stats.total++;
    if (stats[record.status as keyof DeliveryStats] !== undefined) {
      stats[record.status as keyof DeliveryStats]++;
    }
    return stats;
  }, {
    total: 0,
    pending: 0,
    delivering: 0,
    delivered: 0,
    failed: 0,
    timeout: 0,
    retrying: 0
  });
}