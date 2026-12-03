import { Fragment, useState, type ReactNode } from 'react';
import { GLOSSARY, type Gloss } from '../content/glossary';

/**
 * Words explained where they appear. Any glossary term in a line of game text is underlined: hover for the meaning,
 * or tap to open it right there in the sentence. Only the first time a term shows up in a block is marked, so a
 * paragraph doesn't turn into a wall of underlines.
 *
 * Which phrases count as the term is curated below, not guessed: "car" is the people you run with in "your car" or
 * "the car might not", but not in "a child in the car". A term with no entry here is matched by its own name.
 */
export const MATCH: Record<string, { phrases: string[]; cased?: boolean; notAfter?: string[] }> = {
  Car: { phrases: ['car', 'cars', "car's", 'Car Politics'], notAfter: ['in the ', 'patrol ', 'the stolen ', 'drove the ', 'get the '] },
  'Shot caller': { phrases: ['shot caller', 'shot callers'] },
  'Put in work': { phrases: ['put in work', 'putting in work'] },
  'Green light': { phrases: ['green light', 'green-lit'] },
  Mission: { phrases: ['Mission', 'Missions'], cased: true },
  'Check in': { phrases: ['check in', 'checked in'] },
  Kite: { phrases: ['kite', 'kites'] },
  Cellie: { phrases: ['cellie', 'cellies'] },
  Tier: { phrases: ['tier', 'tiers'] },
  Dayroom: { phrases: ['dayroom'] },
  Bubble: { phrases: ['the bubble'] },
  Chow: { phrases: ['chow', 'chow hall'] },
  Count: { phrases: ['at count', 'for count', 'count clears', "count doesn't clear", 'standing count', 'recount'] },
  Yard: { phrases: ['the yard', 'on the yard'] },
  Mainline: { phrases: ['mainline', 'general population'] },
  Store: { phrases: ['store'] },
  'Store man': { phrases: ['store man'] },
  'Two-for-one': { phrases: ['two-for-one'] },
  Spread: { phrases: ['spread'], cased: true },
  Hustle: { phrases: ['hustle', 'hustles'], cased: true },
  Pruno: { phrases: ['pruno', 'hooch'] },
  Shank: { phrases: ['shank'] },
  Fish: { phrases: ['fresh fish', 'first-timer'] },
  'Old head': { phrases: ['old head'] },
  'Jailhouse lawyer': { phrases: ['jailhouse lawyer'] },
  Rat: { phrases: ['rat', 'rat jacket', 'snitch', 'snitch jacket'] },
  Paperwork: { phrases: ['paperwork'] },
  'J&S': { phrases: ['J&S'], cased: true },
  'Chain bus': { phrases: ['chain bus', 'on the chain'] },
  Shakedown: { phrases: ['shakedown'] },
  'Mean mug': { phrases: ['mean mug', 'staring you down'] },
  'Lay low': { phrases: ['lay low', 'laying low'] },
  'C/O': { phrases: ['C/O'], cased: true },
  DOC: { phrases: ['DOC'], cased: true },
  'DOC number': { phrases: ['DOC number'], cased: true },
  Reception: { phrases: ['reception'] },
  Classification: { phrases: ['classification', 'classified'] },
  'Initial Custody Designation': { phrases: ['Initial Custody Designation', 'ICD'] },
  'Custody score': { phrases: ['custody score', 'custody review score', 'custody points'] },
  'Custody levels': { phrases: ['Close custody', 'Medium custody', 'Minimum custody', 'custody level', 'MI3', 'Close', 'Medium', 'Minimum'], cased: true },
  'Plan Change Review': { phrases: ['Plan Change Review'] },
  'Earned release': { phrases: ['earned release', 'good time', 'good conduct time', 'earned release date'] },
  Infraction: { phrases: ['infraction', 'infractions', 'write-up', 'write-ups', 'written up'] },
  'Serious infraction': { phrases: ['serious infraction', 'serious infractions', 'serious violation', 'serious violations'] },
  'Behavior Observation Entry': { phrases: ['Behavior Observation Entry'] },
  'Disciplinary hearing': { phrases: ['disciplinary hearing', 'hearing'] },
  'Category A, B, C, D': { phrases: ['Category A', 'Category B', 'Category C', 'Category D'] },
  Sanction: { phrases: ['sanction', 'sanctions'] },
  'Loss of privileges': { phrases: ['loss of privileges', 'on the sheet', 'sanction sheet'] },
  '658': { phrases: ['658'] },
  'Confinement to cell': { phrases: ['confinement to cell', 'confined to cell'] },
  'Administrative segregation': { phrases: ['administrative segregation', 'ad seg', 'seg', 'segregation'] },
  'Protective custody': { phrases: ['protective custody'] },
  Escape: { phrases: ['walk off', 'walked off', 'escape history', 'Escaping'] },
  'Security threat group': { phrases: ['security threat group', 'validated', 'validation'] },
  Debrief: { phrases: ['debrief', 'debriefing'] },
  Contraband: { phrases: ['contraband'] },
  'Cell tag': { phrases: ['cell tag'] },
  UA: { phrases: ['UA', 'urinalysis'], cased: true },
  'K-9': { phrases: ['K-9'] },
  Grievance: { phrases: ['grievance', 'grievances'] },
  'Visiting list': { phrases: ['visiting list', 'visitor approval'] },
  'No-contact visit': { phrases: ['no-contact visit'] },
  'Extended family visit': { phrases: ['extended family visit', 'extended family visits', 'EFV', 'the trailer'] },
  'Strip search': { phrases: ['strip search', 'strip out'] },
  Tablet: { phrases: ['tablet', 'tablets', 'kiosk'] },
  'Legal mail': { phrases: ['legal mail'] },
  'Plea deal': { phrases: ['plea deal', 'plea'] },
  'Offender score': { phrases: ['offender score'] },
  'Washington ONE': { phrases: ['Washington ONE'], cased: true },
  'Community custody': { phrases: ['community custody'] },
  'Graduated reentry': { phrases: ['Graduated Reentry', 'reentry center'] },
  GED: { phrases: ['GED'], cased: true },
  'Persistent prison misbehavior': { phrases: ['Persistent Prison Misbehavior'] },
  'The Eyes': { phrases: ['the Eyes', 'Eyes'], cased: true },
  'Blue dice': { phrases: ['blue die', 'blue dice'] },
  'White dice': { phrases: ['white die', 'white dice'] },
  Standing: { phrases: ['Standing'], cased: true },
  Support: { phrases: ['Support'], cased: true },
  Conspicuity: { phrases: ['Conspicuity'] },
  'Discretionary rule': { phrases: ['discretionary rule', 'discretionary rules'] },
  'The Pull': { phrases: ['the Pull', 'Pull'], cased: true },
  Proven: { phrases: ['Proven'], cased: true },
  Rumor: { phrases: ['rumor', 'rumors'] },
  'Good-time boxes': { phrases: ['good-time box', 'good-time boxes'] },
  Routine: { phrases: ['Routine'], cased: true },
  'Yard card': { phrases: ['Yard card', 'Test card', 'Test cards', 'Politics card', 'Politics cards'], cased: true },
  'Debt and leverage': { phrases: ['leverage', 'debt string', 'leverage string'] },
  'Count Time': { phrases: ['Count Time'], cased: true }
};

interface Rule { phrase: string; gloss: Gloss; cased: boolean; notAfter: string[] }

const esc = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Every phrase, longest first, so "store man" wins over "store" and "DOC number" over "DOC". */
const RULES: Rule[] = GLOSSARY.flatMap((g) => {
  const m = MATCH[g.term];
  if (!m) return [];
  return m.phrases.map((phrase) => ({ phrase, gloss: g, cased: !!m.cased, notAfter: m.notAfter ?? [] }));
}).sort((a, b) => b.phrase.length - a.phrase.length);

const RE = new RegExp(`(?<![\\w/&-])(${RULES.map((r) => esc(r.phrase)).join('|')})(?![\\w/&-])`, 'gi');

function ruleFor(found: string, before: string): Rule | undefined {
  return RULES.find(
    (r) =>
      (r.cased ? r.phrase === found : r.phrase.toLowerCase() === found.toLowerCase()) &&
      !r.notAfter.some((n) => before.toLowerCase().endsWith(n.toLowerCase()))
  );
}

/** One explained word: underlined, a tooltip on hover, the meaning inline on tap. */
function Term({ word, gloss }: { word: string; gloss: Gloss }) {
  const [open, setOpen] = useState(false);
  const toggle = (e: { stopPropagation: () => void; preventDefault: () => void }) => {
    e.stopPropagation(); // inside a choice button, explaining a word must never make the choice
    e.preventDefault();
    setOpen((o) => !o);
  };
  return (
    <>
      <span
        className={`term${open ? ' open' : ''}`}
        title={`${gloss.term}: ${gloss.text}`}
        role="button"
        tabIndex={0}
        aria-expanded={open}
        onClick={toggle}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && toggle(e)}
      >
        {word}
      </span>
      {open && (
        <span className="termdef" onClick={toggle}>
          <b>{gloss.term}.</b> {gloss.text}
          {gloss.source && <span className="dim"> ({gloss.source})</span>}
        </span>
      )}
    </>
  );
}

/** Game text with its specialized words explained. Each term is marked once per block. */
export function T({ children }: { children: string | undefined | null }): ReactNode {
  const text = children ?? '';
  if (!text) return null;
  const out: ReactNode[] = [];
  const done = new Set<string>();
  let last = 0;
  for (const m of text.matchAll(RE)) {
    const at = m.index ?? 0;
    const rule = ruleFor(m[0], text.slice(Math.max(0, at - 12), at));
    if (!rule || done.has(rule.gloss.term)) continue;
    done.add(rule.gloss.term);
    if (at > last) out.push(text.slice(last, at));
    out.push(<Term key={at} word={m[0]} gloss={rule.gloss} />);
    last = at + m[0].length;
  }
  if (!out.length) return text;
  if (last < text.length) out.push(text.slice(last));
  return <>{out.map((x, i) => <Fragment key={i}>{x}</Fragment>)}</>;
}
