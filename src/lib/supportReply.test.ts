import { describe, it, expect } from 'vitest';
import { supportStatusMeta, filterTickets, replyResultMessage, ticketSubmitToast } from './supportReply';

// @kliv-spec-derived — user intent: "admin support services ka reply de to
// automatic email artist/label ke email par jaye" — reply ke baad ticket
// 'Answered' dikhe aur summary email ke baare me saaf bataye
describe('supportStatusMeta', () => {
  it('answered ticket ko blue Answered badge deta hai', () => {
    expect(supportStatusMeta('answered').label).toBe('Answered');
    expect(supportStatusMeta('answered').id).toBe('answered');
  });

  it('open aur missing status dono ko Open maanta hai', () => {
    expect(supportStatusMeta('open').label).toBe('Open');
    expect(supportStatusMeta(undefined).label).toBe('Open');
  });
});

describe('filterTickets', () => {
  const tickets = [
    { status: 'open' },
    { status: 'pending' },
    { status: 'answered' },
    { status: 'resolved' },
    {},
  ];
  it('open filter me open + pending + bina status wale aate hain', () => {
    expect(filterTickets(tickets, 'open')).toHaveLength(3);
  });
  it('answered filter me sirf answered', () => {
    expect(filterTickets(tickets, 'answered')).toEqual([{ status: 'answered' }]);
  });
  it('all me sab', () => {
    expect(filterTickets(tickets, 'all')).toHaveLength(5);
  });
});

// @kliv-spec-derived — user intent: "ticket bhejne par turant confirmation email
// jaani chahiye" — artist ko message me saaf dikhe ki email kis par gayi
describe('ticketSubmitToast', () => {
  it('auto-reply gaya ho to email ka zikr karta hai', () => {
    const msg = ticketSubmitToast(true, 'artist@test.com');
    expect(msg).toContain('artist@test.com');
    expect(msg).toContain('Confirmation email');
    expect(msg).toContain('24');
  });

  it('email busy ho to bhi ticket submit success dikhe — 24 ghante ka vaada', () => {
    expect(ticketSubmitToast(false, '')).toBe('We will respond within 24 hours.');
  });

  it('email na mile to bhi message toot-ta nahi', () => {
    expect(ticketSubmitToast(true, '')).toContain('aapke email');
  });
});

describe('replyResultMessage', () => {
  it('email + WhatsApp dono gaye to dono batata hai', () => {
    expect(replyResultMessage(true, 'smtp', true)).toBe('Email smtp se bhej diya · WhatsApp bhi gaya');
  });
  it('email fail to saaf batata hai', () => {
    expect(replyResultMessage(false, undefined, false)).toBe('Email bech nahi mili');
  });
});
