import { describe, it, expect } from 'vitest';
import { dedupeSongs, festivalPlaylistKey, festivalMood, fmtSongTime } from './festivalPlaylist';

// @kliv-spec-derived — user intent: "jo festival chal raha hain us festival
// related bollywood song chale all song playlist" — playlist helpers
describe('festivalPlaylist helpers', () => {
  const song = (title: string, artist: string) => ({
    id: title.length, title, artist, album: 'Album', artwork: 'a.jpg', preview: 'p.m4a', genre: 'Bollywood', durationMs: 30000,
  });

  it('same gaana + same artist do baar aaye to playlist me ek hi baar hota hai', () => {
    const list = dedupeSongs([song('Tum Hi Ho', 'Arijit Singh'), song('tum hi ho', 'arijit singh'), song('Sun Raha Hai', 'Arijit Singh')]);
    expect(list).toHaveLength(2);
  });

  it('festival naam se clean cache key banta hai', () => {
    expect(festivalPlaylistKey('Ganesh Chaturthi')).toBe('ganeshchaturthi');
    expect(festivalPlaylistKey(' Diwali ')).toBe('diwali');
  });

  it('major festival ka mood tagline milta hai, unknown par generic', () => {
    expect(festivalMood('Diwali')).toContain('Diwali');
    expect(festivalMood('Some Random Day')).toContain('Festival');
  });

  it('song time mm:ss format me aata hai', () => {
    expect(fmtSongTime(0)).toBe('0:00');
    expect(fmtSongTime(65000)).toBe('1:05');
  });
});
