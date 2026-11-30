import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { GameView } from '../src/ui/App';
import { chooseCourt, classify, draftPick, newGame } from '../src/engine/engine';

const noop = () => {};
const drafted = (seed: number) => draftPick(newGame('harlan', seed), { chargeId: 'burglary', backgroundId: 'b5', outsideId: 'mother', name: 'T' });

describe('sentencing', () => {
  it('shows the deal as a set number and trial as a range', () => {
    const g = drafted(1);
    const html = renderToString(<GameView g={g} act={noop} countTime={noop} canRewind={false} onQuit={noop} onCards={noop} onAgain={noop} />).replace(/<!-- -->/g, '');
    expect(html).toMatch(/Take the deal: \d+ months</);
    expect(html).toMatch(/Go to trial: \d+\+? to \d+ months/);
    expect(html).not.toContain('not yet set'); // the deal is chosen by default, and its number is set
  });
  it('after trial, the judge usually gives the top, sometimes less, and rarely the bottom, always inside the range', () => {
    const seen: Record<string, number> = {};
    for (let seed = 1; seed <= 600; seed++) {
      const s = classify(chooseCourt(drafted(seed), 'trial'));
      const c = s.court!;
      expect(c.base).toBeGreaterThanOrEqual(c.range.low);
      expect(c.base).toBeLessThanOrEqual(c.range.high);
      expect(s.intake!.sentencing).toMatch(/Convicted at trial/);
      seen[String(c.judge)] = (seen[String(c.judge)] ?? 0) + 1;
    }
    expect(seen['1']).toBeGreaterThan(300);
    expect(seen['0']).toBeGreaterThan(0);
    expect(seen['0']).toBeLessThan(seen['0.5']);
    expect(seen['0.5']).toBeLessThan(seen['1']);
  });
  it('sentences a deal at the agreed number, except that rarely the judge goes above it, never below', () => {
    let above = 0;
    const n = 2000;
    for (let seed = 1; seed <= n; seed++) {
      const g = chooseCourt(drafted(seed), 'deal');
      const s = classify(g);
      expect(s.court!.months).toBeGreaterThanOrEqual(g.court!.months);
      expect(s.court!.base).toBeLessThanOrEqual(s.court!.range.high);
      if (s.court!.months > g.court!.months) {
        above++;
        expect(s.intake!.sentencing).toMatch(/isn't bound by the deal, and rejects it/);
      } else expect(s.intake!.sentencing).toMatch(/accepts the deal/);
    }
    expect(above).toBeGreaterThan(0);
    expect(above / n).toBeLessThan(0.05);
  });
});

describe('turning down an offer, on screen', () => {
  it('changes the deal number the screen shows whenever the note says it changed', async () => {
    const { refuseOffer } = await import('../src/engine/engine');
    const shown = (g: ReturnType<typeof drafted>) =>
      Number(renderToString(<GameView g={g} act={noop} countTime={noop} canRewind={false} onQuit={noop} onCards={noop} onAgain={noop} />)
        .replace(/<!-- -->/g, '').match(/Take the deal: (\d+) months/)?.[1]);
    let moved = 0;
    for (let seed = 1; seed <= 120; seed++) {
      const g = drafted(seed);
      const r = refuseOffer(g);
      if (r.court!.offer === 'withdrawn') continue;
      const html = renderToString(<GameView g={r} act={noop} countTime={noop} canRewind={false} onQuit={noop} onCards={noop} onAgain={noop} />).replace(/<!-- -->/g, '');
      if (r.court!.offer === 'better') { expect(shown(r)).toBeLessThan(shown(g)); expect(html).toMatch(/down to/); moved++; }
      if (r.court!.offer === 'worse') { expect(shown(r)).toBeGreaterThan(shown(g)); expect(html).toMatch(/up to \d+ months\./); moved++; }
      if (r.court!.offer === 'same') expect(shown(r)).toBe(shown(g));
    }
    expect(moved).toBeGreaterThan(0);
  });
});
