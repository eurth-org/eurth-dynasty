import { describe, expect, it } from 'vitest';
import { varenko, halvard, lesnia } from '../src/dynasty/examples';
import { layoutTree } from '../src/dynasty/layout';
import { fitsInLink, decodeTree, encodeTree, withPlainIds } from '../src/dynasty/link';
import { toMarkdown } from '../src/dynasty/markdown';
import { cleanTree, indexTree, isDead } from '../src/dynasty/model';
import { randomTree } from '../src/dynasty/random';
import { lineOfSuccession } from '../src/dynasty/succession';
import { checkTree } from '../src/dynasty/validate';

/** A repeatable source of numbers (mulberry32), so a random house can be tested. */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe('a random house', () => {
  it('is the same house for the same numbers', () => {
    expect(randomTree(seeded(7))).toEqual(randomTree(seeded(7)));
    expect(randomTree(seeded(7))).not.toEqual(randomTree(seeded(8)));
  });

  it('is always a sound tree: clean, small enough for a link, and with nothing to correct', () => {
    for (let seed = 1; seed <= 300; seed++) {
      const tree = randomTree(seeded(seed));
      expect(cleanTree(JSON.parse(JSON.stringify(tree))), `seed ${seed}`).toEqual(tree);
      expect(tree.house, `seed ${seed}`).toMatch(/^House of \w+/);
      expect(tree.realm, `seed ${seed}`).toMatch(/ of /);
      expect(tree.people.length, `seed ${seed}`).toBeGreaterThanOrEqual(4);
      expect(tree.people.length, `seed ${seed}`).toBeLessThanOrEqual(24);
      expect(fitsInLink(tree), `seed ${seed}`).toBe(true);
      expect(decodeTree(encodeTree(tree)), `seed ${seed}`).toEqual(withPlainIds(tree));
      expect(checkTree(tree).filter((note) => note.kind === 'problem'), `seed ${seed}`).toEqual([]);
      const cards = layoutTree(tree).cards;
      expect(cards, `seed ${seed}`).toHaveLength(tree.people.length);
    }
  });

  it('nearly always has someone on the throne, alive, and usually an heir', () => {
    let reigning = 0;
    let heirs = 0;
    const lawsSeen = new Set<string>();
    for (let seed = 1; seed <= 300; seed++) {
      const tree = randomTree(seeded(seed));
      const index = indexTree(tree);
      lawsSeen.add(tree.law);
      if (tree.reigning !== undefined) {
        reigning++;
        expect(isDead(index.person.get(tree.reigning)!), `seed ${seed}`).toBe(false);
        expect(lineOfSuccession(tree).line.some((place) => place.id === tree.reigning), `seed ${seed}`).toBe(false);
      }
      if (lineOfSuccession(tree).heir !== undefined) heirs++;
    }
    expect(reigning).toBeGreaterThanOrEqual(298);
    expect(heirs).toBeGreaterThanOrEqual(298);
    expect([...lawsSeen].sort()).toEqual(['absolute', 'agnatic', 'male-preference', 'seniority']);
  });

  it('gives nobody a name twice in one house', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const names = randomTree(seeded(seed)).people.map((p) => p.name.replace(/ (I|II|III|IV|V)$/, ''));
      expect(new Set(names).size, `seed ${seed}`).toBe(names.length);
    }
  });
});

describe('Markdown', () => {
  it('gives the house, the line as a table, and the link that brings it back', () => {
    const text = toMarkdown(varenko(), 'https://dynasty.eurth.org/?d=1.abc');
    expect(text.startsWith('# House of Varenko\n\nThe House of Varenko reigns over the Kingdom of Ostaril under absolute primogeniture. King Teomir II reigns; the heir is Princess Ilsa, followed by Maelin and Teo.\n')).toBe(true);
    expect(text).toContain('**Succession law:** Absolute primogeniture. The eldest child inherits, daughter or son.');
    expect(text).toContain('**Reigning:** King Teomir II\n**Heir:** Princess Ilsa\n');
    expect(text).toContain('## Line of succession\n\n| Place | Name | Born | Claim |\n| --- | --- | --- | --- |\n| 1 | Princess Ilsa | 1986 | daughter of King Teomir II |\n| 2 | Maelin | 2014 | daughter of Princess Ilsa |\n');
    expect(text).toContain('## The house\n\n| Name | Born | Parents | Married to |\n| --- | --- | --- | --- |\n| King Teomir I | 1930–1988 |  | Queen Halina |\n');
    expect(text.endsWith('\n[Open this family tree in Dynasty](https://dynasty.eurth.org/?d=1.abc)\n')).toBe(true);
    expect(text).not.toContain('## Left out');
  });

  it('lists who is left out, and copes with an elective crown and no link', () => {
    const left = toMarkdown(halvard());
    expect(left).toContain('## Left out\n\n- Lord Bram: born outside marriage\n- Lady Signe: renounced their place\n');
    expect(left).not.toContain('Open this family tree');
    const chosen = toMarkdown(lesnia());
    expect(chosen).toContain('**First choice:** Hetman Jarek Ostrow');
    expect(chosen).toContain('| Place | Name | Born | Standing |');
    expect(toMarkdown(cleanTree({}))).toContain('**Reigning:** nobody; the throne stands empty\n**Heir:** none');
  });

  it('lets nothing typed become markup', () => {
    const tree = varenko();
    tree.house = 'House of *Stars* [link](x)';
    tree.people.find((p) => p.id === 'ilsa')!.name = 'Ilsa | the _Bold_ <b>';
    const text = toMarkdown(cleanTree(tree));
    expect(text).toContain('# House of \\*Stars\\* \\[link\\]\\(x\\)');
    expect(text).toContain('Princess Ilsa \\| the \\_Bold\\_ b');
    expect(text).not.toMatch(/[^\\]\*Stars/);
  });
});
