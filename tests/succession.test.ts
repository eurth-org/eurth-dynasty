import { describe, expect, it } from 'vitest';
import { examples, halvard, ilvane, lesnia, makeTree, maravel, person, rothmere, tamar, union, varenko } from '../src/dynasty/examples';
import { cleanTree, firstSex, indexTree, lawNames, lawOf, lawParts, laws, lawsInOrder, onlySex, orders, preferences, type Tree } from '../src/dynasty/model';
import { claimText, defaultFounder, lineOfSuccession, ofTheBlood, placeOf, reasonText, underLaw } from '../src/dynasty/succession';

/** The line as a list of ids, first in line first. */
const line = (tree: Tree): string[] => lineOfSuccession(tree).line.map((entry) => entry.id);
const excluded = (tree: Tree): Record<string, string> =>
  Object.fromEntries(lineOfSuccession(tree).excluded.map((entry) => [entry.id, entry.through ? `${entry.why} via ${entry.through}` : entry.why]));

describe('the first five laws, on the House of Varenko', () => {
  it('absolute primogeniture: eldest child first, then that child’s line', () => {
    expect(line(varenko('absolute'))).toEqual(['ilsa', 'maelin', 'teo', 'vanko', 'aris', 'kosti', 'dobra', 'milan', 'radan', 'luka', 'neda']);
  });

  it('male-preference: sons and their lines before daughters and theirs', () => {
    expect(line(varenko('male-preference'))).toEqual(['vanko', 'aris', 'kosti', 'ilsa', 'teo', 'maelin', 'radan', 'luka', 'neda', 'dobra', 'milan']);
  });

  it('agnatic: men in the male line only', () => {
    const tree = varenko('agnatic');
    expect(line(tree)).toEqual(['vanko', 'aris', 'kosti', 'radan', 'luka']);
    expect(excluded(tree)).toEqual({
      ilsa: 'female',
      maelin: 'female',
      teo: 'female via ilsa',
      dobra: 'female',
      milan: 'female via dobra',
      neda: 'female',
    });
  });

  it('agnatic seniority: the older generation first, brothers before sons', () => {
    expect(line(varenko('seniority'))).toEqual(['radan', 'vanko', 'kosti', 'luka', 'aris']);
  });

  it('elective: the picks, in the order they were made', () => {
    const result = lineOfSuccession(varenko('elective'));
    expect(result.line.map((entry) => entry.id)).toEqual(['kosti', 'radan', 'ilsa']);
    expect(result.candidates).toContain('ressa');
    expect(result.candidates).not.toContain('teomir2');
    expect(result.candidates).not.toContain('teomir1');
  });

  it('names the heir and numbers the places from one', () => {
    const result = lineOfSuccession(varenko());
    expect(result.heir).toBe('ilsa');
    expect(result.founder).toBe('teomir1');
    expect(result.reigning).toBe('teomir2');
    expect(result.line.map((entry) => entry.place)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
    expect(placeOf(result, 'vanko')).toBe(4);
    expect(placeOf(result, 'ressa')).toBeUndefined();
  });

  it('says how each claim arises', () => {
    const tree = varenko();
    const result = lineOfSuccession(tree);
    expect(claimText(tree, result.line[0]!)).toBe('daughter of King Teomir II');
    expect(claimText(tree, result.line[1]!)).toBe('daughter of Princess Ilsa');
    expect(claimText(tree, result.line[3]!)).toBe('son of King Teomir II');
  });

  it('leaves those who married in out of the reckoning altogether', () => {
    const tree = varenko();
    const result = lineOfSuccession(tree);
    expect(result.excluded).toEqual([]);
    expect(ofTheBlood(tree, result, 'ressa')).toBe(false);
    expect(ofTheBlood(tree, result, 'aris')).toBe(true);
  });
});

describe('the laws that put daughters first, on the House of Ilvane', () => {
  it('absolute primogeniture, to compare: in order of birth', () => {
    expect(line(ilvane('absolute'))).toEqual(['enna', 'isaure', 'bevan', 'joren', 'nessa', 'tamsin', 'liora', 'aveline', 'rhys', 'corwin', 'odette', 'meriel']);
  });

  it('female-preference: daughters and their lines before sons and theirs', () => {
    const tree = ilvane('female-preference');
    expect(line(tree)).toEqual(['enna', 'isaure', 'bevan', 'tamsin', 'joren', 'nessa', 'liora', 'aveline', 'rhys', 'meriel', 'corwin', 'odette']);
    expect(excluded(tree)).toEqual({});
  });

  it('matrilineal: women in the female line only', () => {
    const tree = ilvane('enatic');
    expect(line(tree)).toEqual(['enna', 'isaure', 'tamsin', 'liora', 'aveline', 'meriel']);
    expect(excluded(tree)).toEqual({
      bevan: 'male',
      joren: 'male',
      nessa: 'male via joren',
      rhys: 'male',
      corwin: 'male',
      odette: 'male via corwin',
    });
  });

  it('gives the reasons in words, in a mirror of the agnatic ones', () => {
    const tree = ilvane('enatic');
    const reasons = Object.fromEntries(lineOfSuccession(tree).excluded.map((entry) => [entry.id, reasonText(tree, entry)]));
    expect(reasons.joren).toBe('the law passes over men');
    expect(reasons.nessa).toBe('descends through a man, Prince Joren');
  });

  it('is the mirror of the male-line laws: swap every sex and the same people stand in the same places', () => {
    const mirrored = (tree: Tree): Tree => cleanTree({ ...tree, people: tree.people.map((p) => ({ ...p, sex: p.sex === 'm' ? 'f' : p.sex === 'f' ? 'm' : 'x' })) });
    const pairs = [
      ['male-preference', 'female-preference'],
      ['agnatic', 'enatic'],
      ['seniority', 'enatic-seniority'],
      ['male-preference-seniority', 'female-preference-seniority'],
    ] as const;
    for (const house of [varenko(), ilvane(), rothmere(), tamar(), maravel()]) {
      for (const [male, female] of pairs) {
        expect(line(mirrored({ ...house, law: female })), `${house.house}, ${female}`).toEqual(line({ ...house, law: male }));
        expect(line(mirrored({ ...house, law: male })), `${house.house}, ${male}`).toEqual(line({ ...house, law: female }));
      }
    }
  });

  it('a house founded by a man has no line at all under the laws of the female line', () => {
    const tree = varenko('enatic');
    expect(line(tree)).toEqual([]);
    expect(lineOfSuccession(tree).excluded.every((entry) => entry.why === 'male')).toBe(true);
  });
});

describe('seniority, beyond the male line', () => {
  it('absolute seniority: a generation at a time, in order of birth and of branch', () => {
    expect(line(varenko('absolute-seniority'))).toEqual(['dobra', 'radan', 'ilsa', 'vanko', 'kosti', 'milan', 'luka', 'neda', 'maelin', 'teo', 'aris']);
    expect(line(ilvane('absolute-seniority'))).toEqual(['liora', 'corwin', 'meriel', 'enna', 'joren', 'tamsin', 'aveline', 'rhys', 'odette', 'isaure', 'bevan', 'nessa']);
  });

  it('male-preference seniority: within each generation, the men first', () => {
    const tree = varenko('male-preference-seniority');
    expect(line(tree)).toEqual(['radan', 'dobra', 'vanko', 'kosti', 'luka', 'milan', 'ilsa', 'neda', 'aris', 'teo', 'maelin']);
    expect(excluded(tree)).toEqual({});
  });

  it('female-preference seniority: within each generation, the women first', () => {
    expect(line(ilvane('female-preference-seniority'))).toEqual(['liora', 'meriel', 'corwin', 'enna', 'tamsin', 'aveline', 'odette', 'joren', 'rhys', 'isaure', 'nessa', 'bevan']);
  });

  it('matrilineal seniority: women in the female line, sisters before daughters', () => {
    const tree = ilvane('enatic-seniority');
    expect(line(tree)).toEqual(['liora', 'meriel', 'enna', 'tamsin', 'aveline', 'isaure']);
    expect(Object.keys(excluded(tree)).sort()).toEqual(['bevan', 'corwin', 'joren', 'nessa', 'odette', 'rhys']);
  });

  it('never puts a younger generation before an older one, and holds the same people as primogeniture does', () => {
    for (const house of [varenko(), ilvane(), tamar(), rothmere(), halvard()]) {
      for (const law of lawsInOrder.filter((l) => lawParts[l].order === 'seniority')) {
        const result = lineOfSuccession({ ...house, law });
        const generations = result.line.map((entry) => entry.generation);
        expect(generations, `${house.house}, ${law}`).toEqual([...generations].sort((a, b) => a - b));
        const same = lawOf('primogeniture', lawParts[law].preference);
        expect([...result.line.map((entry) => entry.id)].sort(), `${house.house}, ${law}`).toEqual(line({ ...house, law: same }).sort());
      }
    }
  });
});

describe('a law is two choices', () => {
  it('every law has its two parts, and the two parts give the law back', () => {
    for (const law of laws) expect(lawOf(lawParts[law].order, lawParts[law].preference), law).toBe(law);
    for (const order of orders) for (const preference of preferences) expect(laws, `${order}, ${preference}`).toContain(lawOf(order, preference));
    expect(lawOf('elective', 'female-line')).toBe('elective');
    expect(lawOf('seniority', 'male-line')).toBe('seniority');
    expect(lawOf('primogeniture', 'female-line')).toBe('enatic');
  });

  it('shows every law once, and names each differently', () => {
    expect([...lawsInOrder].sort()).toEqual([...laws].sort());
    expect(new Set(laws.map((law) => lawNames[law])).size).toBe(laws.length);
  });

  it('keeps the numbers that links made before the new laws carry', () => {
    expect(laws.slice(0, 5)).toEqual(['absolute', 'male-preference', 'agnatic', 'seniority', 'elective']);
  });

  it('knows which laws tell sons from daughters', () => {
    expect(laws.filter((law) => onlySex(law) === 'm')).toEqual(['agnatic', 'seniority']);
    expect(laws.filter((law) => onlySex(law) === 'f')).toEqual(['enatic', 'enatic-seniority']);
    expect(laws.filter((law) => firstSex(law) === undefined)).toEqual(['absolute', 'elective', 'absolute-seniority']);
  });
});

describe('the dead and the reigning', () => {
  it('passes over the dead, but their children keep their place', () => {
    const tree = varenko();
    tree.people.find((p) => p.id === 'ilsa')!.died = '2022';
    expect(line(tree).slice(0, 4)).toEqual(['maelin', 'teo', 'vanko', 'aris']);
  });

  it('counts a person as dead with no date, too', () => {
    const tree = varenko();
    tree.people.find((p) => p.id === 'vanko')!.dead = true;
    expect(line(tree)).not.toContain('vanko');
    expect(line(tree)).toContain('aris');
  });

  it('never puts the reigning person in their own line', () => {
    for (const law of laws) expect(line(varenko(law))).not.toContain('teomir2');
  });

  it('puts a living founder first when nobody reigns', () => {
    const tree = makeTree({
      house: 'House of Test',
      people: [person('a', '', 'Ada', 'f', '1950'), person('b', '', 'Bea', 'f', '1975', { parent: 'a' })],
    });
    expect(line(tree)).toEqual(['a', 'b']);
  });
});

describe('the exclusions, on the House of Halvard', () => {
  it('with every exclusion on, only the unblemished remain', () => {
    const tree = halvard();
    expect(line(tree)).toEqual(['ylva', 'runa']);
    expect(excluded(tree)).toEqual({
      bram: 'illegitimate',
      signe: 'renounced',
      arvid: 'renounced via signe',
      halden: 'married-out',
      jory: 'born-out',
      edvin: 'adopted',
    });
  });

  it('illegitimacy off: the eldest son, born outside marriage, is the heir', () => {
    expect(line(halvard({ illegitimate: false }))).toEqual(['bram', 'ylva', 'runa']);
  });

  it('renunciation off: the renounced daughter and her son return', () => {
    expect(line(halvard({ renounced: false }))).toEqual(['signe', 'arvid', 'ylva', 'runa']);
  });

  it('marrying out off: the son and the child of his marriage return', () => {
    expect(line(halvard({ out: false }))).toEqual(['halden', 'jory', 'ylva', 'runa']);
  });

  it('adoption off: the adopted son takes his place by age', () => {
    expect(line(halvard({ adopted: false }))).toEqual(['ylva', 'runa', 'edvin']);
  });

  it('every exclusion off: everyone, in birth order', () => {
    expect(line(halvard({ illegitimate: false, renounced: false, out: false, adopted: false }))).toEqual([
      'bram',
      'signe',
      'arvid',
      'halden',
      'jory',
      'ylva',
      'runa',
      'edvin',
    ]);
  });

  it('a renunciation for oneself leaves the children in', () => {
    const tree = halvard();
    tree.people.find((p) => p.id === 'signe')!.renounced = 'self';
    expect(line(tree)).toEqual(['arvid', 'ylva', 'runa']);
  });

  it('a marriage out costs the children of that marriage their place, not the others', () => {
    const tree = halvard();
    tree.people.push(person('first', 'Lady', 'Idun', 'f', '1982'), person('elder', 'Lord', 'Stig', 'm', '2004', { union: 'h0' }));
    tree.unions.push(union('h0', 'halden', 'first', '2003', { ended: '2006' }));
    const cleaned = cleanTree(tree);
    expect(line(cleaned)).toEqual(['stig', 'ylva', 'runa'].map((id) => (id === 'stig' ? 'elder' : id)));
    expect(excluded(cleaned).jory).toBe('born-out');
  });

  it('gives each reason in words', () => {
    const tree = halvard();
    const result = lineOfSuccession(tree);
    const words = Object.fromEntries(result.excluded.map((entry) => [entry.id, reasonText(tree, entry)]));
    expect(words).toEqual({
      bram: 'born outside marriage',
      signe: 'renounced their place',
      arvid: 'descends from Lady Signe, who renounced for the whole line',
      halden: 'married out of the house',
      jory: 'born of a marriage the house does not recognise',
      edvin: 'adopted, not born to the house',
    });
  });

  it('an abdicated monarch has no place, but their children do', () => {
    const tree = varenko();
    const old = tree.people.find((p) => p.id === 'teomir2')!;
    old.abdicated = true;
    tree.reigning = 'ilsa';
    expect(line(tree).slice(0, 5)).toEqual(['maelin', 'teo', 'vanko', 'aris', 'kosti']);
    expect(excluded(tree).teomir2).toBe('abdicated');
  });
});

describe('the other example houses', () => {
  it('Maravel matches the Calderwyn example profile', () => {
    expect(line(maravel())).toEqual(['edric', 'liane', 'tobin', 'alaric']);
  });

  it('Rothmere: only daughters, so the crown goes to the brother’s sons', () => {
    const tree = rothmere();
    expect(line(tree)).toEqual(['ruprecht', 'konradin', 'matthias']);
    expect(excluded(tree)).toMatchObject({ clara: 'female', august: 'female via clara', sophie: 'female', wilhelmina: 'female' });
    expect(underLaw(tree, 'absolute').line.map((entry) => entry.id)).toEqual(['clara', 'august', 'sophie', 'ruprecht', 'konradin', 'matthias', 'wilhelmina']);
  });

  it('Tamar: brothers, then the next generation in order of line, then the next', () => {
    const tree = tamar();
    expect(line(tree)).toEqual(['rafiq', 'yusuf', 'karim', 'nadir', 'tariq', 'omar', 'zayd']);
    expect(underLaw(tree, 'agnatic').line.map((entry) => entry.id)).toEqual(['karim', 'zayd', 'nadir', 'rafiq', 'tariq', 'yusuf', 'omar']);
  });

  it('Lesnia: the Diet’s order, with the hetman first', () => {
    expect(line(lesnia())).toEqual(['jarek', 'wit', 'kasimir']);
  });

  it('every example has a heir and a reigning person who is alive', () => {
    for (const example of examples) {
      const result = lineOfSuccession(example.tree);
      const index = indexTree(example.tree);
      expect(result.heir, example.id).toBeDefined();
      expect(index.person.get(result.reigning!)?.died, example.id).toBeUndefined();
      expect(example.blurb.length, example.id).toBeGreaterThan(20);
    }
  });
});

describe('elective rules', () => {
  it('ignores picks who have died, reign, or gave up the throne', () => {
    const tree = lesnia();
    tree.picks = ['stanek', 'bogdan', 'wit', 'nobody', 'wit'];
    expect(line(cleanTree(tree))).toEqual(['wit']);
  });

  it('keeps out the renounced only while that rule is on', () => {
    const tree = lesnia();
    tree.people.find((p) => p.id === 'wit')!.renounced = 'self';
    expect(line(tree)).toEqual(['jarek', 'kasimir']);
    expect(excluded(tree)).toEqual({ wit: 'renounced' });
    tree.exclude.renounced = false;
    expect(line(tree)).toEqual(['jarek', 'wit', 'kasimir']);
  });
});

describe('sex not stated', () => {
  const tree = (law: Tree['law']) =>
    makeTree({
      house: 'House of Test',
      law,
      reigning: 'a',
      people: [
        person('a', '', 'Ansel', 'm', '1950'),
        person('b', '', 'Blake', 'x', '1975', { parent: 'a' }),
        person('c', '', 'Corin', 'm', '1978', { parent: 'a' }),
        person('d', '', 'Dale', 'm', '2000', { parent: 'b' }),
      ],
    });

  it('makes no difference under absolute primogeniture', () => {
    expect(line(tree('absolute'))).toEqual(['b', 'd', 'c']);
  });

  it('counts as not a son under male-preference', () => {
    expect(line(tree('male-preference'))).toEqual(['c', 'b', 'd']);
  });

  it('shuts the person and their line out under the agnatic laws, and says why', () => {
    const t = tree('agnatic');
    expect(line(t)).toEqual(['c']);
    expect(excluded(t)).toEqual({ b: 'sex-unknown', d: 'sex-unknown via b' });
    expect(reasonText(t, lineOfSuccession(t).excluded[0]!)).toBe('sex not stated, and this law needs it');
  });

  it('counts as not a daughter under female-preference, and shuts the line out under the laws of the female line', () => {
    const queens = (law: Tree['law']) =>
      makeTree({
        house: 'House of Test',
        law,
        reigning: 'a',
        people: [
          person('a', '', 'Anselma', 'f', '1950'),
          person('b', '', 'Blake', 'x', '1975', { parent: 'a' }),
          person('c', '', 'Corinna', 'f', '1978', { parent: 'a' }),
          person('d', '', 'Dalia', 'f', '2000', { parent: 'b' }),
        ],
      });
    expect(line(queens('female-preference'))).toEqual(['c', 'b', 'd']);
    expect(line(queens('enatic'))).toEqual(['c']);
    expect(excluded(queens('enatic'))).toEqual({ b: 'sex-unknown', d: 'sex-unknown via b' });
    expect(line(queens('enatic-seniority'))).toEqual(['c']);
  });
});

describe('tangled trees', () => {
  it('gives a child of two cousins one place, the first they come to', () => {
    const tree = makeTree({
      house: 'House of Test',
      reigning: 'a',
      people: [
        person('a', '', 'Ada', 'f', '1920'),
        person('b', '', 'Bert', 'm', '1945', { parent: 'a' }),
        person('c', '', 'Cora', 'f', '1948', { parent: 'a' }),
        person('d', '', 'Dan', 'm', '1970', { parent: 'b' }),
        person('e', '', 'Eve', 'f', '1972', { parent: 'c' }),
        person('f', '', 'Finn', 'm', '1995', { union: 'u1' }),
      ],
      unions: [union('u1', 'd', 'e', '1994')],
    });
    expect(line(tree)).toEqual(['b', 'd', 'f', 'c', 'e']);
  });

  it('finds the open path when the first path to someone is cut', () => {
    // Under an agnatic law Finn has no claim through his mother, who is of the elder line,
    // but he has one through his father.
    const tree = makeTree({
      house: 'House of Test',
      law: 'agnatic',
      reigning: 'a',
      people: [
        person('a', '', 'Abel', 'm', '1920'),
        person('b', '', 'Bert', 'm', '1945', { parent: 'a', died: '2000' }),
        person('c', '', 'Carl', 'm', '1948', { parent: 'a' }),
        person('d', '', 'Dora', 'f', '1970', { parent: 'b' }),
        person('e', '', 'Egon', 'm', '1972', { parent: 'c' }),
        person('f', '', 'Finn', 'm', '1995', { union: 'u1' }),
      ],
      unions: [union('u1', 'd', 'e', '1994')],
    });
    expect(line(tree)).toEqual(['c', 'e', 'f']);
    expect(excluded(tree)).toEqual({ d: 'female' });
  });

  it('ends, and gives an answer, when someone is their own ancestor', () => {
    const tree = makeTree({
      house: 'House of Loop',
      reigning: 'a',
      founder: 'a',
      people: [person('a', '', 'Ouro', 'm', '1900', { parent: 'c' }), person('b', '', 'Boros', 'm', '1930', { parent: 'a' }), person('c', '', 'Cycle', 'f', '1960', { parent: 'b' })],
    });
    for (const law of laws) expect(() => lineOfSuccession({ ...tree, law })).not.toThrow();
    expect(line(tree)).toEqual(['b', 'c']);
  });

  it('copes with an empty tree and with a tree of strangers', () => {
    expect(lineOfSuccession(cleanTree({})).line).toEqual([]);
    expect(lineOfSuccession(cleanTree(null)).heir).toBeUndefined();
    const strangers = makeTree({ house: '', people: [person('a', '', 'A', 'x'), person('b', '', 'B', 'x')] });
    expect(line(strangers)).toEqual(['a']);
  });
});

describe('the founder, when not set', () => {
  it('is the reigning person’s most distant ancestor', () => {
    const tree = varenko();
    delete tree.founder;
    expect(defaultFounder(tree)).toBe('teomir1');
    expect(lineOfSuccession(tree).founder).toBe('teomir1');
  });

  it('prefers the ancestor who reigned, and a man under the agnatic laws', () => {
    const tree = varenko('agnatic');
    delete tree.founder;
    tree.people.find((p) => p.id === 'teomir1')!.reignFrom = undefined;
    delete tree.people.find((p) => p.id === 'teomir1')!.reignFrom;
    expect(defaultFounder(tree)).toBe('teomir1');
    expect(defaultFounder({ ...tree, law: 'absolute' })).toBe('teomir1');
  });

  it('prefers a woman under the laws of the female line', () => {
    // Neither of the old couple reigned in this telling, so only the law can choose between them.
    const tree = ilvane('enatic');
    delete tree.founder;
    delete tree.people.find((p) => p.id === 'oriel')!.reignFrom;
    delete tree.people.find((p) => p.id === 'oriel')!.reignTo;
    const dain = tree.people.findIndex((p) => p.id === 'dain');
    const oriel = tree.people.findIndex((p) => p.id === 'oriel');
    // Put the consort first, so that being added first would otherwise make him the founder.
    [tree.people[dain], tree.people[oriel]] = [tree.people[oriel]!, tree.people[dain]!];
    expect(defaultFounder({ ...tree, law: 'absolute' })).toBe('dain');
    expect(defaultFounder(tree)).toBe('oriel');
    expect(defaultFounder({ ...tree, law: 'enatic-seniority' })).toBe('oriel');
  });

  it('is the reigning person when they have no parents in the tree', () => {
    const tree = halvard();
    delete tree.founder;
    expect(defaultFounder(tree)).toBe('osric');
  });

  it('is the head of the largest family when nobody reigns', () => {
    const tree = varenko();
    delete tree.founder;
    delete tree.reigning;
    expect(['teomir1', 'halina']).toContain(defaultFounder(tree));
  });
});
