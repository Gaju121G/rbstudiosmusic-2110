import db from './shared/kliv-database.js';

export const commands = [];
export const studioCommands = [];
export const defaultCommands = [];
export const adminCommands = [];

export function getCommands() {
  return commands;
}

export async function mark_withdrawal_paid(id, extra = {}) {
  if (!id) return { success: false };
  await db.update('withdrawals', { _row_id: id }, { status: 'paid', ...extra });
  return { success: true };
}

export async function reject_withdrawal(id, reason = '') {
  if (!id) return { success: false };
  await db.update('withdrawals', { _row_id: id }, { status: 'rejected', reason });
  return { success: true };
}

export default commands;
