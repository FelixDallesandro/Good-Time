import { describe, expect, it } from 'vitest';
import { CELLIE_ITEMS, CELLIE_WHO } from '../src/engine/content';
import { beginSentence, cellieMonth, cellieOf, cellieWeekCard, choose, continueResult, draftPick, newGame } from '../src/engine/engine';
import { careful } from '../src/engine/autoplay';
import type { Game } from '../src/engine/types';

function hub(seed: number): Game {
  let s = newGame('harlan', seed);
  s = draftPick(s, { chargeId: 'burglary', backgroundId: 'b2', outsideId: 'mother', name: 'T' });
  s = beginSentence(s);
  for (let i = 0; i < 40 && s.phase !== 'hub'; i++) {
    if (s.phase === 'card') s = choose(s, careful(s));
    else if (s.phase === 'result') s = continueResult(s);
    else break;
  }
  return s;
}

/** Put a man with a paperwork problem on your bunk, with his week up. */
function withProblem(seed: number, paperwork: 'sex_offense' | 'cooperated' | 'missing'): Game {
  const s = structuredClone(hub(seed));
  s.cellie = { who: 'older', item: '', failings: [], paperwork, car: 'none', since: s.m, movedIn: true, known: [], pending: 'paperwork' };
  s.cur = { card: cellieWeekCard(s), source: 'prompt' };
  s.phase = 'card';
  return s;
}

describe('the cellie deck', () => {
  it('deals cellies from parts, and the clean ones never hold anything', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const s = hub(seed);
      const ce = s.cellie!;
      expect(CELLIE_WHO.some((w) => w.id === ce.who)).toBe(true);
      expect(ce.item === '' || CELLIE_ITEMS.some((i) => i.id === ce.item)).toBe(true);
      expect(ce.failings.length).toBeLessThanOrEqual(2);
      if (CELLIE_WHO.find((w) => w.id === ce.who)!.clean) expect(ce.item).toBe('');
      expect(cellieOf(s).drugs).toBe(!!CELLIE_ITEMS.find((i) => i.id === ce.item)?.drugs || ce.failings.includes('habit'));
    }
  });

  it('telling him to check in: he goes quietly, or it turns into a fight, about evenly', () => {
    let quiet = 0;
    let fights = 0;
    for (let seed = 1; seed <= 80; seed++) {
      const after = choose(withProblem(seed, 'cooperated'), 'checkin');
      if (after.lines.join(' ').includes('You have a new cellie')) quiet++;
      else {
        fights++;
        expect(after.queue[0].id).toBe('cellie_fights');
        expect(after.queue[0].choices!.map((c) => c.id)).toEqual(['fight', 'ride']);
      }
    }
    expect(quiet).toBeGreaterThan(20);
    expect(fights).toBeGreaterThan(20);
  });

  it('with bad paperwork, charging him rent keeps him on the bunk, and a share goes to your car or your people', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const s = withProblem(seed, 'sex_offense');
      const after = choose(s, 'rent');
      expect(after.cellie!.rent).toBeDefined();
      expect(after.commissary - s.commissary).toBeLessThan(3); // never the whole of it
      expect(after.lines.join(' ')).toMatch(/take/);
    }
  });

  it('leaving bad paperwork on your bunk is the worst of it: Standing, and always a Mission', () => {
    let missions = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const s = withProblem(seed, 'cooperated');
      s.standing = 3;
      const after = choose(s, 'ride');
      expect(after.cellie!.condoned).toBe(true);
      expect(after.standing).toBeLessThan(s.standing);
      if (after.yardDeck.filter((id) => id === 'mission').length > s.yardDeck.filter((id) => id === 'mission').length) missions++;
    }
    expect(missions).toBe(40);
  });

  it('fighting him, or fighting him and taking his store: he is gone and someone new is on the bunk', () => {
    for (const how of ['fight', 'both']) {
      const s = withProblem(9, 'missing');
      const after = choose(s, how);
      expect(after.cellie!.movedIn).toBe(true);
      expect(after.lines.join(' ')).toMatch(/You have a new cellie/);
    }
  });

  it('a man who will not leave when told: leaving it turns your car on you', () => {
    const s = structuredClone(hub(11));
    s.cellie = { who: 'older', item: '', failings: [], paperwork: 'clean', car: 'other', since: s.m, movedIn: true, known: [], pending: 'car' };
    s.cur = { card: cellieWeekCard(s), source: 'prompt' };
    s.phase = 'card';
    s.standing = 3;
    expect(s.cur.card.choices!.map((c) => c.id)).toContain('fight');
    const after = choose(s, 'ride');
    expect(after.standing).toBeLessThan(s.standing);
    expect(after.yardDeck.filter((id) => id === 'mission').length).toBeGreaterThan(s.yardDeck.filter((id) => id === 'mission').length);
  });

  it('taking a man who is not your car to your car always costs Standing; sometimes they give you a pass', () => {
    let pass = 0;
    let back = 0;
    for (let seed = 1; seed <= 60; seed++) {
      const s = structuredClone(hub(seed));
      if (s.char!.failings.includes('trust_no_one')) continue; // Trust No One never goes to the car
      s.cellie = { who: 'older', item: '', failings: [], paperwork: 'clean', car: 'other', since: s.m, movedIn: true, known: [], pending: 'car' };
      s.cur = { card: cellieWeekCard(s), source: 'prompt' };
      s.phase = 'card';
      s.standing = 3;
      const after = choose(s, 'car');
      expect(after.lines[0]).toBe('Standing -1 (now 2)'); // the next cellie may bring his own Standing in
      if (after.queue[0]?.id === 'cellie_fights') back++;
      else pass++;
    }
    expect(pass).toBeGreaterThan(15);
    expect(back).toBeGreaterThan(15);
  });

  it('rent is every month, until the month he cannot pay: then he checks in or gets clipped', () => {
    let gone = 0;
    for (let seed = 1; seed <= 30; seed++) {
      const s = structuredClone(choose(withProblem(seed, 'missing'), 'rent'));
      for (let m = 0; m < 12 && s.cellie!.rent; m++) {
        s.m += 1;
        const before = s.commissary;
        cellieMonth(s);
        if (s.cellie!.rent) expect(s.commissary).toBeGreaterThanOrEqual(before);
        else expect(s.lines.join(' ')).toMatch(/checks in|clipped/);
      }
      if (!s.cellie!.rent) gone++;
    }
    expect(gone).toBeGreaterThan(10);
  });
});
