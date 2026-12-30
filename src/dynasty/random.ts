/**
 * A random house, for the Random button: the quickest way in for a newcomer. Three generations,
 * a law drawn by lot, and now and then a reason for someone to be left out, so the line is
 * worth a look. Small enough to fit in a link.
 */
import { cleanTree, defaultExclusions, firstSex, lawsInOrder, onlySex, type Law, type Person, type Tree, type Union } from './model';
import { lineOfSuccession } from './succession';

const HOUSES = ['Aldermark', 'Brenwick', 'Castellan', 'Dravenholt', 'Esterling', 'Farrowmere', 'Galdric', 'Hollenbeck', 'Ivarsen', 'Kestrelmoor', 'Lorimar', 'Morvane', 'Norrowby', 'Ostrander', 'Penhallow', 'Quillon', 'Ravensward', 'Solvang', 'Tarnhelm', 'Ulverscroft', 'Valemont', 'Westmarch'];
const REALMS = ['Kingdom', 'Principality', 'Grand Duchy', 'Duchy', 'County'];
const LANDS = ['Arvelund', 'Belmora', 'Corvanne', 'Dunmarrow', 'Eskerfell', 'Halvergate', 'Istria Nova', 'Karsholm', 'Lothmere', 'Marrowdale', 'Neverin', 'Orlesse', 'Pellandre', 'Rivermark', 'Sundhaven', 'Thessaly Vale'];
const MEN = ['Aldric', 'Bastien', 'Casimir', 'Dorian', 'Edmund', 'Florian', 'Gareth', 'Henrik', 'Isidor', 'Joram', 'Kaspar', 'Leander', 'Magnus', 'Nikolai', 'Osvald', 'Percival', 'Roland', 'Stefan', 'Tobias', 'Ulric', 'Viktor', 'Wendel'];
const WOMEN = ['Adela', 'Brigid', 'Cecily', 'Dagmar', 'Elspeth', 'Freya', 'Gisela', 'Helena', 'Ingrid', 'Johanna', 'Katarin', 'Leonie', 'Mathilde', 'Nerys', 'Odette', 'Petra', 'Rosalind', 'Sabine', 'Theodora', 'Ursula', 'Vivienne', 'Wilhelmina'];

/** A random house states everyone's sex: the laws that tell sons from daughters need it. */
type Known = 'm' | 'f';

/** The titles of a realm: the ruler, the ruler's consort, and their children. */
const TITLES: Record<string, { m: [string, string]; f: [string, string] }> = {
  Kingdom: { m: ['King', 'Prince'], f: ['Queen', 'Princess'] },
  Principality: { m: ['Prince', 'Prince'], f: ['Princess', 'Princess'] },
  'Grand Duchy': { m: ['Grand Duke', 'Prince'], f: ['Grand Duchess', 'Princess'] },
  Duchy: { m: ['Duke', 'Lord'], f: ['Duchess', 'Lady'] },
  County: { m: ['Count', 'Lord'], f: ['Countess', 'Lady'] },
};

/**
 * A random house.
 * @param random a source of numbers from 0 up to 1; Math.random unless a test wants the same house twice
 */
export function randomTree(random: () => number = Math.random): Tree {
  // A house with an empty throne or no heir is a dull first look: roll again, a few times at most.
  let tree = roll(random);
  for (let tries = 0; tries < 12 && (tree.reigning === undefined || lineOfSuccession(tree).line.length < 2); tries++) tree = roll(random);
  return tree;
}

function roll(random: () => number): Tree {
  const pick = <T>(list: readonly T[]): T => list[Math.floor(random() * list.length)]!;
  const between = (low: number, high: number): number => low + Math.floor(random() * (high - low + 1));
  const chance = (odds: number): boolean => random() < odds;

  const rank = pick(REALMS);
  const titles = TITLES[rank]!;
  const used = new Set<string>();
  const name = (sex: Known): string => {
    const list = sex === 'm' ? MEN : WOMEN;
    for (let tries = 0; tries < 40; tries++) {
      const candidate = pick(list);
      if (!used.has(candidate)) {
        used.add(candidate);
        return candidate;
      }
    }
    return pick(list);
  };
  const sex = (): Known => (chance(0.5) ? 'm' : 'f');
  const other = (of: Known): Known => (of === 'm' ? 'f' : 'm');

  const people: Person[] = [];
  const unions: Union[] = [];
  const add = (person: Omit<Person, 'id'>): string => {
    const id = `p${people.length + 1}`;
    people.push({ id, ...person });
    return id;
  };
  const wed = (a: string, b: string, married: number, out = false): string => {
    const id = `u${unions.length + 1}`;
    unions.push({ id, a, b, married: String(married), ...(out ? { out: true } : {}) });
    return id;
  };

  // The founders: both dead, so their eldest eligible child reigns.
  const founded = between(1900, 1940);
  const founderSex = sex();
  const founder = add({ name: `${name(founderSex)} I`, title: titles[founderSex][0], sex: founderSex, born: String(founded), died: String(founded + between(55, 80)), reignFrom: String(founded + between(22, 35)) });
  people[0]!.reignTo = people[0]!.died!;
  const consort = add({ name: name(other(founderSex)), title: titles[other(founderSex)][0], sex: other(founderSex), born: String(founded + between(-4, 6)), dead: true });
  const firstUnion = wed(founder, consort, founded + between(20, 26));

  // Their children, two to four, a few years apart; most marry and have children of their own.
  let year = founded + between(24, 30);
  const children: string[] = [];
  let flaw = chance(0.6);
  for (let i = 0, n = between(2, 4); i < n; i++) {
    const s = sex();
    const child = add({ name: name(s), title: titles[s][1], sex: s, born: String(year), union: firstUnion });
    children.push(child);
    const born = year;
    year += between(2, 5);
    if (!chance(0.75)) continue;
    // Now and then a marriage the house won't recognise, or a renunciation: something to find in the line.
    const out = flaw && i > 0 && chance(0.3);
    if (out) flaw = false;
    const spouse = add({ name: name(other(s)), ...(out ? {} : { title: other(s) === 'm' ? 'Lord' : 'Lady' }), sex: other(s), born: String(born + between(-3, 4)) });
    const marriage = wed(child, spouse, born + between(22, 30), out);
    let grandYear = born + between(24, 32);
    for (let j = 0, m = between(0, 3); j < m; j++) {
      const gs = sex();
      const adopted = flaw && chance(0.08);
      if (adopted) flaw = false;
      add({ name: name(gs), title: titles[gs][1], sex: gs, born: String(grandYear), union: marriage, ...(adopted ? { adopted: true } : {}) });
      grandYear += between(2, 4);
    }
  }
  if (flaw && children.length > 2 && chance(0.5)) people.find((p) => p.id === children[1])!.renounced = 'line';

  // Whoever is first in line of the founders' children reigns, under the law drawn.
  const law: Law = pick(lawsInOrder.filter((l) => l !== 'elective'));
  const first = firstSex(law);
  const only = onlySex(law);
  const sexOf = (id: string) => people.find((p) => p.id === id)!.sex;
  const inOrder = first === undefined ? children : [...children.filter((id) => sexOf(id) === first), ...children.filter((id) => sexOf(id) !== first)];
  const reigning = inOrder.find((id) => {
    const p = people.find((q) => q.id === id)!;
    return !p.renounced && !unions.some((u) => u.out && (u.a === id || u.b === id)) && (only === undefined || p.sex === only);
  });
  if (reigning) {
    const monarch = people.find((p) => p.id === reigning)!;
    monarch.title = titles[monarch.sex === 'f' ? 'f' : 'm'][0];
    monarch.name = `${monarch.name} ${pick(['II', 'III', 'IV', 'V'])}`;
    monarch.reignFrom = people[0]!.died!;
    const spouseOf = unions.find((u) => u.a === reigning);
    if (spouseOf) {
      const spouse = people.find((p) => p.id === spouseOf.b)!;
      spouse.title = titles[spouse.sex === 'f' ? 'f' : 'm'][0];
    }
  }

  return cleanTree({
    house: `House of ${pick(HOUSES)}`,
    realm: `${rank} of ${pick(LANDS)}`,
    law,
    exclude: defaultExclusions(),
    reigning,
    founder,
    picks: [],
    people,
    unions,
  });
}
