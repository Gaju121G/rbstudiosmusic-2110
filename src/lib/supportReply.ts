// Support Services helpers — ticket status badge + reply result message
// (unit tests: src/lib/supportReply.test.ts)

/** Ticket status badge — answered = studio ne jawab de diya. */
export function supportStatusMeta(status?: string): { label: string; cls: string; id: string } {
  switch ((status || 'open').toLowerCase()) {
    case 'answered':
      return { label: 'Answered', cls: 'bg-blue-500/20 text-blue-300', id: 'answered' };
    case 'resolved':
      return { label: 'Resolved', cls: 'bg-green-500/20 text-green-400', id: 'resolved' };
    case 'open':
    case 'pending':
    default:
      return { label: 'Open', cls: 'bg-yellow-500/20 text-yellow-400', id: 'open' };
  }
}

/** Tickets filter — admin view filter tabs. */
export function filterTickets<
  T extends { status?: string },
>(tickets: T[], filter: 'all' | 'open' | 'answered' | 'resolved'): T[] {
  if (filter === 'all') return tickets;
  if (filter === 'open') return tickets.filter((t) => (t.status || 'open') === 'open' || (t.status || 'open') === 'pending');
  return tickets.filter((t) => (t.status || 'open').toLowerCase() === filter);
}

/** Admin reply bhejne ke baad summary message — email gaya aur nahin, WhatsApp gaya ki nahin. */
export function replyResultMessage(emailSent: boolean, emailChannel?: string, waSent?: boolean): string {
  const parts: string[] = [];
  if (emailSent) {
    parts.push(`Email ${emailChannel || 'platform'} se bhej diya`);
  } else {
    parts.push('Email bech nahi mili');
  }
  if (waSent) {
    parts.push('WhatsApp bhi gaya');
  }
  return parts.join(' · ');
}

/** Naye ticket ke baad artist ko dikhne wala message — auto-reply email gaya ya nahi. */
export function ticketSubmitToast(autoReplySent: boolean, email: string): string {
  return autoReplySent
    ? `Confirmation email ${email || 'aapke email'} par bhej di gayi — jawab 24 ghante me aayega.`
    : 'We will respond within 24 hours.';
}
