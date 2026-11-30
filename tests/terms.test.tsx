import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';
import { T } from '../src/ui/Terms';
import { FACILITIES } from '../src/content/facilities';

const html = (s: string) => renderToString(<p><T>{s}</T></p>).replace(/<!-- -->/g, '');
const linked = (s: string) => [...html(s).matchAll(/class="term"[^>]*>([^<]+)</g)].map((m) => m[1]);

describe('words explained where they appear', () => {
  it('explains the facility line at reception', () => {
    const harlan = FACILITIES.find((f) => f.id === 'harlan')!;
    expect(linked(harlan.front)).toEqual(['Medium custody', 'cars']);
  });
  it('knows a car on the yard from a car on the road', () => {
    expect(linked('Your car calls everyone out.')).toEqual(['car']);
    expect(linked('He will understand. The car might not.')).toEqual(['car']);
    expect(linked('a child in the car on a DUI')).toEqual([]);
    expect(linked('a block with a patrol car on every corner')).toEqual([]);
  });
  it('marks each term once per block, the longer phrase first', () => {
    expect(linked('The store man sells store. More store.')).toEqual(['store man', 'store']);
    expect(linked('A kite, and another kite.')).toEqual(['kite']);
    expect(linked('Your DOC number is on everything DOC issues.')).toEqual(['DOC number', 'DOC']);
  });
  it('carries the meaning as a tooltip, and leaves plain text alone', () => {
    expect(html('Pin a rumor to him.')).toMatch(/title="Rumor: /);
    expect(html('Nothing happens.')).toBe('<p>Nothing happens.</p>');
  });
});

describe('the term list', () => {
  it('only names words the glossary defines', async () => {
    const { MATCH } = await import('../src/ui/Terms');
    const { GLOSSARY } = await import('../src/content/glossary');
    const known = new Set(GLOSSARY.map((g) => g.term));
    expect(Object.keys(MATCH).filter((k) => !known.has(k))).toEqual([]);
  });
});
