import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import SongEditDialog from './SongEditDialog';

const updateMock = vi.fn(async () => ({}));
const postMock = vi.fn(async () => ({}));

vi.mock('@/lib/shared/kliv-database.js', () => ({ default: { update: (...a: unknown[]) => updateMock(...a) } }));
vi.mock('@/lib/shared/kliv-functions.js', () => ({ default: { post: (...a: unknown[]) => postMock(...a) } }));
vi.mock('@/lib/shared/kliv-content.js', () => ({ content: { uploadFile: vi.fn(async () => ({ path: '/content/covers/new.png' })) } }));

const liveTrack = {
  _row_id: 101,
  title: 'Banjara Nights',
  singer: 'Ade Original',
  producer: '',
  lyricist: 'Kavi Ji',
  composer: 'Anu',
  status: 'live',
  cover_art: '/content/covers/old.png',
};

const rejectedTrack = {
  _row_id: 102,
  title: 'Old Song',
  singer: 'Ade Original',
  status: 'rejected',
  rejection_reason: 'Audio quality kam hai',
};

describe('SongEditDialog — full song edit', () => {
  beforeEach(() => { updateMock.mockClear(); postMock.mockClear(); });

  // @kliv-spec-derived — user intent: "artist apne kisi bhi LIVE song ka
  // poora detail khud edit kar sake" — LIVE song par bhi dialog khulna
  // chahiye, saare fields milne chahiye, aur save par status na badle.
  it('LIVE song ka poora edit khulta hai — saare fields + cover art', async () => {
    const onSaved = vi.fn();
    render(<SongEditDialog track={liveTrack as never} open onClose={() => undefined} onSaved={onSaved} />);

    const title = screen.getByTestId('edit-title') as HTMLInputElement;
    expect(title.value).toBe('Banjara Nights');
    expect(screen.getByTestId('edit-singer')).toBeTruthy();
    expect(screen.getByTestId('edit-producer')).toBeTruthy();
    expect(screen.getByTestId('edit-lyricist')).toBeTruthy();
    expect(screen.getByTestId('edit-arranger')).toBeTruthy();
    expect(screen.getByTestId('edit-album_name')).toBeTruthy();
    expect(screen.getByTestId('edit-mood')).toBeTruthy();
    expect(screen.getByTestId('edit-song_link')).toBeTruthy();
    expect(screen.getByTestId('edit-cover-input')).toBeTruthy();

    fireEvent.change(screen.getByTestId('edit-producer'), { target: { value: 'RB Beats' } });
    fireEvent.click(screen.getByTestId('resubmit-submit'));

    await waitFor(() => expect(updateMock).toHaveBeenCalledTimes(1));
    const [, , patch] = updateMock.mock.calls[0] as unknown as [string, unknown, Record<string, unknown>];
    expect(patch.producer).toBe('RB Beats');
    expect(patch.lyricist).toBe('Kavi Ji');
    // LIVE song ka edit status nahi badalta — sirf details save hoti hain
    expect(patch.status).toBeUndefined();
    await waitFor(() => expect(onSaved).toHaveBeenCalledWith(101, patch));
  });

  // @kliv-spec-derived — rejected song edit karne par wapas review me jaye
  it('REJECTED song par save karne par resubmit hota hai — status pending', async () => {
    render(<SongEditDialog track={rejectedTrack as never} open onClose={() => undefined} />);
    fireEvent.click(screen.getByTestId('resubmit-submit'));
    await waitFor(() => expect(updateMock).toHaveBeenCalledTimes(1));
    const [, , patch] = updateMock.mock.calls[0] as unknown as [string, unknown, Record<string, unknown>];
    expect(patch.status).toBe('pending');
    expect(patch.rejection_reason).toBe('');
  });

  // code-consistent — title/singer khaali to save nahi hota
  it('title khaali ho to db.update call nahi hota', async () => {
    render(<SongEditDialog track={{ _row_id: 1, title: 'X', singer: 'Y' } as never} open onClose={() => undefined} />);
    fireEvent.change(screen.getByTestId('edit-title'), { target: { value: '' } });
    fireEvent.click(screen.getByTestId('resubmit-submit'));
    await new Promise((r) => setTimeout(r, 150));
    expect(updateMock).not.toHaveBeenCalled();
  });
});
