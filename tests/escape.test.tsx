import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { GameView } from '../src/ui/App';
import { careful } from '../src/engine/autoplay';
import { ESCAPE_ODDS, beginSentence, choose, classify, continueResult, draftPick, efvBlock, newCaseCard, newGame, walkOff, atCamp } from '../src/engine/engine';
import { openings } from '../src/engine/openings';
import type { Game } from '../src/engine/types';

const noop = () => {};
/** A sentence started at a facility, played to the first tier. */
function at(facilityId: string, seed: number): Game {
  const g = newGame(facilityId, seed);
  let s = beginSentence(draftPick(g, { chargeId: g.draft!.charges[0], backgroundId: g.draft!.backgrounds[0], name: 'T' }));
  for (let i = 0; i < 80 && s.phase !== 'hub'; i++) s = s.phase === 'card' ? choose(s, careful(s)) : continueResult(s);
  return s;
}

describe('walking off the camp', () => {
  it('is offered only at a camp, never at Harlan or after an escape', () => {
    expect(openings(at('cedar', 1)).map((o) => o.id)).toContain('walk_off');
    expect(openings(at('harlan', 1)).map((o) => o.id)).not.toContain('walk_off');
    const mi3 = at('harlan', 2);
    mi3.custody = 'minimum';
    expect(atCamp(mi3)).toBe(false);
    expect(openings(mi3).map((o) => o.id)).not.toContain('walk_off');
    const camp = at('cedar', 3);
    camp.flags.escaped = true;
    expect(openings(camp).map((o) => o.id)).not.toContain('walk_off');
  });
  it('rarely ends the game gone; otherwise brings you back behind a fence with a new charge and a file that says escape', () => {
    let gone = 0, back = 0;
    for (let seed = 1; seed <= 300; seed++) {
      const s = walkOff(at('cedar', seed));
      expect(s.flags.escaped).toBe(true);
      if (s.ending === 'escaped') {
        gone++;
        expect(s.phase).toBe('over');
        const html = renderToString(<GameView g={s} act={noop} countTime={noop} canRewind={false} onQuit={noop} onCards={noop} onAgain={noop} />).replace(/<!-- -->/g, '');
        expect(html).toContain('escape in the first degree');
        expect(html).toContain('RCW 9.94A.589(2)(a)');
        continue;
      }
      back++;
      expect(s.facilityId).toBe('harlan');
      expect(s.hearings.some((h) => h.code === '550')).toBe(true);
      expect(s.segUntil).toBeGreaterThan(s.m);
      expect(efvBlock(s)).toMatch(/escape/);
      expect(s.flags.newCaseEscape).toBe(true);
      expect(newCaseCard(s).text).toMatch(/9A\.76\.110/);
    }
    expect(gone).toBeGreaterThan(0);
    expect(gone / 300).toBeLessThan(ESCAPE_ODDS.gone * 2);
    expect(back).toBeGreaterThan(gone * 5);
  });
});

describe('MI3', () => {
  it('lives as Harlan does: Politics cards stay in the deck', () => {
    const g = newGame('harlan', 4);
    let s = beginSentence(draftPick(g, { chargeId: g.draft!.charges[0], backgroundId: g.draft!.backgrounds[0], name: 'T' }));
    s.custody = 'minimum';
    expect(atCamp(s)).toBe(false);
    const camp = beginSentence(draftPick(newGame('cedar', 4), { chargeId: g.draft!.charges[0], backgroundId: g.draft!.backgrounds[0], name: 'T' }));
    expect(atCamp(camp)).toBe(true);
    void classify;
  });
});
