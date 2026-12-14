import { describe, it, expect } from 'vitest';
import { splitSingerNames, deriveArtistsFromTracks, missingRosterArtists } from './roster';

// @kliv-spec-derived — user intent: "artist lable dashboard main artist roaster
// main artist automatic add ho jo song main singer ka name dala hain o artist
// name automatic add ho artist roaster"
describe('roster auto-add helpers', () => {
  it('simple singer naam seedha list me aata hai', () => {
    expect(splitSingerNames('Kumar Sanu')).toEqual(['Kumar Sanu']);
  });

  it('"A, B & C" teeno naam alag-alag nikalte hain', () => {
    expect(splitSingerNames('Asha Bhosle, Kishore Kumar & Lata Mangeshkar')).toEqual([
      'Asha Bhosle', 'Kishore Kumar', 'Lata Mangeshkar',
    ]);
  });

  it('(feat. X) wale featuring artist bhi roster me aate hain', () => {
    const names = splitSingerNames('Alka Yagnik (feat. Udit Narayan)');
    expect(names).toContain('Alka Yagnik');
    expect(names).toContain('Udit Narayan');
  });

  it('tracks se unique artists bante hain — case-insensitive dedupe', () => {
    const derived = deriveArtistsFromTracks([
      { singer: 'Shreya Ghoshal', genre: 'Playback' },
      { singer: 'shreya ghoshal', genre: 'Bollywood' },
      { singer: 'Sonu Nigam', genre: '' },
    ]);
    expect(derived.map((d) => d.name).sort()).toEqual(['Shreya Ghoshal', 'Sonu Nigam']);
    expect(derived.find((d) => d.name === 'Shreya Ghoshal')?.genre).toBe('Playback');
  });

  it('jo naam roster me pehle se hai wo dobara add nahi hota', () => {
    const missing = missingRosterArtists(
      [{ name: 'Shreya Ghoshal', genre: '' }, { name: 'New Singer', genre: '' }],
      [{ artist_name: 'shreya ghoshal' }]
    );
    expect(missing).toHaveLength(1);
    expect(missing[0].name).toBe('New Singer');
  });
});
