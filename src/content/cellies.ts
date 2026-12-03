import type { CellieCar, CellieFailing, CellieItem, CellieWho, Paperwork } from '../engine/types';

/**
 * The cellie deck. Nobody chooses a cellie: each one is dealt from parts and run as an NPC.
 * - who he is: what you see when he walks in
 * - what he has going: dealt face down; only Staff reads it
 * - his failings: drawn from the same list as yours, and each one can land on you
 * - his paperwork and his car: the burden is on whoever just arrived
 *
 * `owns`: he owns his own when Staff rolls a d6 >= that number ("owns his own on 3-6" = 3). 7 means never.
 * The odds below are game numbers, not DOC figures.
 */
export const CELLIE_WHO: CellieWho[] = [
  { id: 'older', front: 'Older, quiet.' },
  { id: 'young', front: 'Young. Nineteen, maybe.' },
  { id: 'violator', front: 'Back on a violation. He knows how it works here.' },
  { id: 'worker', front: 'Works in the kitchen. Gone before breakfast.' },
  { id: 'talker', front: 'Never stops talking.' },
  { id: 'big', front: 'Big. Lifts twice a day.' },
  { id: 'oldhead', front: 'Twenty-two years in. Everyone knows him.', setup: { standing: 1 } },
  { id: 'student', front: 'Working on his AA. Books everywhere.', clean: true },
  { id: 'scared', front: "First time down. Doesn't sleep.", clean: true, setup: { echoes: ['fresh_fish'] } }
];

export const CELLIE_ITEMS: CellieItem[] = [
  { id: 'ink', code: '710', name: 'Ink', tell: 'Sketches all day.',
    back: 'Runs a tattoo gun (motor from a fan, ink from soot). Offers free ink; a fresh tattoo adds +1 Conspicuity if it\'s gang work.',
    owns: 3, drugs: false, cut: { commissary: 2, flag: 'fresh_ink', log: 'He pays you for keeping the door, and puts fresh ink on your forearm. It takes a couple of weeks to heal.' } },
  { id: 'brewer', code: '670', name: 'Brewer', tell: 'Always has fruit from chow.',
    back: 'Brews pruno under the bunk. Cuts you in for 1 store a month.',
    owns: 4, drugs: false, cut: { monthly: { label: 'Pruno cut', commissary: 1 }, log: 'He cuts you in: +1 store a month.' } },
  { id: 'pills', code: '669', name: 'Pills', tell: 'Sleeps a lot. Gets mail every week.',
    back: 'Holds pills that come in through the mail. Leans on you to eat it with a debt he creates.',
    owns: 6, drugs: true, cut: { commissary: 3, debt: 'your cellie', log: 'He fronts you store early.' } },
  { id: 'phone', code: '882', name: 'Phone', tell: 'Always on the bunk with his back to the door.',
    back: 'Keeps a cell phone. Nobody asks how it got in: phones come through a staff door, which is why the institution treats one like a weapon. Lets you use it once.',
    owns: 5, drugs: false, cut: { flag: 'used_phone', log: 'You use the phone once. Someone picks up.', newTie: { id: 'picked_up', who: 'the person who picked up', to: 'the person who picked up', role: 'friend', weight: 1, visits: true, efv: false, wait: 2, ifNone: true } } },
  { id: 'store', code: '714', name: 'Store man', tell: 'Commissary stacked to the ceiling.',
    back: 'Runs a store at two-for-one. Will front you anything, and will collect.',
    owns: 3, drugs: false, cut: { commissary: 4, debt: 'the store man', log: 'He fronts you 4 store at two-for-one.' } },
  { id: 'runner', code: '734', name: "Shot caller's runner", tell: 'Gone half the day. Comes back with news.',
    back: 'Carries messages and holds for his car. His car makes sure someone else eats it.',
    owns: 6, drugs: false, setup: { echoes: ['car_politics'] }, cut: { standing: 1, log: 'His car notices you kept quiet: +1 Standing.' } },
  { id: 'gambler', code: '559', name: 'Gambler', tell: 'Cards and dice, always a game going.',
    back: 'Runs a poker game in the cell. Every Gambling roll you make is in your cell (cell tag applies).',
    owns: 4, drugs: false, cut: { commissary: 2, log: 'You sit in on a hand. It pays.' } },
  { id: 'hooch', code: '667', name: 'Holding', tell: 'Talks fast, sleeps little.',
    back: 'Holds dope for himself. If you have Habit or a Possession charge, roll your Pull every month.',
    owns: 5, drugs: true, cut: { commissary: 2, log: 'He gives you a little for your silence.' } },
  { id: 'shank', code: '602', name: 'Shank', tell: 'Sleeps facing the door.',
    back: 'Keeps a weapon in the mattress. Any search that finds it is 602 Weapon, a Category A, for whoever eats it.',
    owns: 2, drugs: false, cut: { standing: 1, log: 'He nods at you. The tier notices: +1 Standing.' } }
];
/** Out of 12 draws, 3 come up with nothing going: the same share as the old deck. */
export const CELLIE_NOTHING = 3;

/** The failings that make sense run for someone else, and land on you when they show. */
export const CELLIE_FAILINGS: CellieFailing[] = [
  { id: 'habit', name: 'Habit', learned: 'he uses' },
  { id: 'in_debt', name: 'In Debt', learned: 'he owes the store man' },
  { id: 'informant', name: 'Informant', learned: 'he talks to staff' },
  { id: 'short_fuse', name: 'Short Fuse', learned: 'he has a short fuse' },
  { id: 'loose_mouth', name: 'Loose Mouth', learned: 'he talks on the tier' },
  { id: 'known_to_staff', name: 'Known to Staff', learned: 'staff watch him' },
  { id: 'sticky_fingers', name: 'Sticky Fingers', learned: 'he takes what is not his' }
];
/** d6: 1 none, 2-5 one, 6 two. */
export const cellieFailingCount = (r: number) => (r === 1 ? 0 : r === 6 ? 2 : 1);

/** What his J&S shows. Most are clean. Game odds. */
export const PAPERWORK_ODDS: { id: Paperwork; p: number }[] = [
  { id: 'sex_offense', p: 0.07 },
  { id: 'cooperated', p: 0.07 },
  { id: 'missing', p: 0.06 },
  { id: 'clean', p: 0.8 }
];
export const CAR_ODDS: { id: CellieCar; p: number }[] = [
  { id: 'yours', p: 0.4 },
  { id: 'other', p: 0.4 },
  { id: 'none', p: 0.2 }
];
/** When he is not your car and you are affiliated, most men find somewhere else inside the week on their own. */
export const CAR_MOVES_ON_HIS_OWN = 2 / 3;

/** Each month a failing has this chance to show (game odds). */
export const CELLIE_FAILING_ODDS = { informant: 0.08, sticky_fingers: 0.15, loose_mouth: 0.1, short_fuse: 0.12, habit: 0.3, in_debt: 0.3 };

/**
 * Bad paperwork (a skin beef, or he told). The tier expects you to check him in. Doing nothing reads as condoning
 * him, and that is the worst of it. All of these are game odds.
 */
export const BAD_PAPERWORK = {
  /** Not your car, and you take it to your car: they send someone on him and give you a pass this often; otherwise they send you back. */
  carGivesPass: 0.5,
  /** Told to check in, he goes quietly this often; otherwise he fights (the user: equally likely). */
  checksInQuietly: 0.5,
  /** Sometimes a car takes care of it inside the week and sends a Mission on him. */
  carHandles: 0.25,
  /** Each month you charge him, he pays this much store. */
  rent: 3,
  /** Each month, the chance he cannot pay: then he checks in or gets clipped (even odds). */
  rentMissed: 0.15,
  /** In a car, you keep this much of the rent; the rest goes to your car. */
  carKeep: 2,
  /** Not in a car: the men you run with want a cut (you keep carKeep), or take it directly (you keep 0). */
  groupTakesAll: 0.5,
  /** You left it: each month, the chance a car takes care of him for you. */
  monthlyHit: 0.25
};

/** Who you run with when you are in no car: what the yard sees when it looks at you. */
export const GROUP_BY_ETHNICITY: Record<string, string> = {
  White: 'the whites',
  Native: 'the Natives',
  Black: 'the Blacks',
  Latino: 'the Mexicans'
};
