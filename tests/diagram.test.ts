import { describe, expect, it } from 'vitest';
import { glossary } from '../src/content/glossary';
import { pictures } from '../src/content/pictures';
import { diagramArt } from '../src/content/art';
import { DIAGRAM_KEY, diagramAlt, diagramLayout, diagramSvg, diagramTitle, NODE } from '../src/dynasty/diagram';
import { ilvane } from '../src/dynasty/examples';
import { examples, halvard, varenko } from '../src/dynasty/examples';
import { cleanTree, displayName, indexTree } from '../src/dynasty/model';
import { CROWN_PATH, paintClasses, palettes } from '../src/dynasty/render';
import { lineOfSuccession } from '../src/dynasty/succession';
import { checkTree } from '../src/dynasty/validate';

describe('the schematic', () => {
  it('is one well-formed SVG with a title and a description, in every example', () => {
    for (const example of examples) {
      const svg = diagramSvg(example.tree, { palette: palettes.light });
      expect(svg, example.id).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 \d+ \d+" width="\d+" height="\d+" role="img" aria-labelledby="dynasty-diagram-title dynasty-diagram-desc">/);
      expect(svg, example.id).toContain('<desc id="dynasty-diagram-desc">Family tree of the House of');
      expect(svg, example.id).not.toMatch(/NaN|undefined|Infinity/);
      expect(svg.endsWith('</svg>'), example.id).toBe(true);
      expect((svg.match(/<g[ >]/g) ?? []).length, example.id).toBe((svg.match(/<\/g>/g) ?? []).length);
    }
  });

  it('gives a man a square, a woman a circle, and anyone else a diamond', () => {
    const tree = cleanTree({ people: [{ id: 'a', name: 'A', sex: 'm' }, { id: 'b', name: 'B', sex: 'f' }, { id: 'c', name: 'C' }] });
    const svg = diagramSvg(tree);
    expect((svg.match(/<rect x="[\d.]+" y="[\d.]+" width="44"/g) ?? []).length).toBe(1);
    expect((svg.match(/<circle /g) ?? []).length).toBeGreaterThanOrEqual(1);
    expect(svg).toMatch(/<path d="M[\d.]+ [\d.]+L[\d.]+ [\d.]+L[\d.]+ [\d.]+L[\d.]+ [\d.]+Z"/);
  });

  it('crowns the reigning person, numbers the line and rings the heir', () => {
    const tree = varenko();
    const svg = diagramSvg(tree);
    expect(svg.split(CROWN_PATH).length - 1).toBe(1);
    const numbers = [...svg.matchAll(/font-weight="700"[^>]*>(\d+)<\/text>/g)].map((m) => Number(m[1]));
    expect(numbers.sort((a, b) => a - b)).toEqual(lineOfSuccession(tree).line.map((place) => place.place));
    // One ring, and it is a second outline: a word of its own in the picture's language.
    expect((svg.match(/stroke-width="3"/g) ?? []).length).toBe(1);
    // The dead founders carry a dagger; those who married in carry nothing.
    expect((svg.match(/>†</g) ?? []).length).toBe(2);
  });

  it('marks those left out with a cross and a dashed outline, and dashes the line to an adopted child', () => {
    const svg = diagramSvg(halvard());
    const left = lineOfSuccession(halvard()).excluded.length;
    expect((svg.match(/stroke-dasharray="4 3"/g) ?? []).length).toBe(left);
    expect((svg.match(/stroke-linecap="round"/g) ?? []).length).toBe(left);
    expect((svg.match(/stroke-dasharray="5 4"/g) ?? []).length).toBe(2);
  });

  it('stays small: a shape for each person, close together', () => {
    const layout = diagramLayout(varenko());
    expect(layout.cards.every((card) => card.width === NODE && card.height === NODE)).toBe(true);
    expect(layout.width).toBeLessThan(620);
    expect(layout.height).toBeLessThan(360);
  });

  it('sets no text smaller than 13px, and can carry class names in place of colours', () => {
    const sizes = [...diagramSvg(varenko()).matchAll(/font-size="(\d+)"/g)].map((m) => Number(m[1]));
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(13);
    const svg = diagramSvg(halvard(), { classes: true, idPrefix: 'x' });
    expect(svg).not.toMatch(/#[0-9a-f]{6}\b/i);
    expect(svg).toContain('aria-labelledby="x-title x-desc"');
    const known = new Set(paintClasses.map((c) => c.name));
    for (const name of new Set([...svg.matchAll(/class="([^"]+)"/g)].flatMap((m) => m[1]!.split(' ')))) expect(known.has(name), name).toBe(true);
  });

  it('copes with nobody, and says how to read it', () => {
    expect(diagramSvg(cleanTree({}))).toContain('<desc id="dynasty-diagram-desc">An empty family tree.</desc>');
    expect(DIAGRAM_KEY).toMatch(/^Squares are men, circles women\./);
  });
});

describe('a schematic handed to a page layout as a picture', () => {
  it('says in words what it shows: its title, then who is in it', () => {
    expect(diagramTitle(varenko('seniority'))).toBe('The House of Varenko under agnatic seniority, as a diagram');
    const alt = diagramAlt(ilvane());
    expect(alt.startsWith('The House of Ilvane under matrilineal primogeniture, as a diagram. Family tree of the House of Ilvane')).toBe(true);
    expect(alt).not.toMatch(/[<>]|undefined/);
  });

  it('is the drawing in the theme’s classes, with ids of its own and the words beside it', () => {
    const art = diagramArt(halvard(), 'example-halvard');
    if (!('svg' in art)) throw new Error('a schematic is drawn into the page, not linked');
    expect(art.svg).toContain('aria-labelledby="example-halvard-title example-halvard-desc"');
    expect(art.svg).toContain('class="dy-');
    expect(art.svg).not.toMatch(/fill="#/);
    expect(art.alt).toBe(diagramAlt(halvard()));
  });
});

describe('the glossary’s pictures', () => {
  it('each belong to a term, and each is a sound little family', () => {
    const terms = new Set(glossary.map((entry) => entry.id));
    for (const [id, tree] of Object.entries(pictures)) {
      expect(terms.has(id), id).toBe(true);
      expect(cleanTree(JSON.parse(JSON.stringify(tree))), id).toEqual(tree);
      expect(checkTree(tree).filter((note) => note.kind === 'problem'), id).toEqual([]);
      expect(tree.people.length, id).toBeLessThanOrEqual(6);
      expect(diagramLayout(tree).width, id).toBeLessThanOrEqual(280);
    }
    expect(Object.keys(pictures).length).toBeGreaterThanOrEqual(12);
  });

  it('show what their term says', () => {
    const heir = (id: string) => {
      const tree = pictures[id]!;
      const found = lineOfSuccession(tree).heir;
      return found === undefined ? undefined : displayName(indexTree(tree).person.get(found));
    };
    expect(heir('absolute-primogeniture')).toBe('Princess Ada');
    expect(heir('male-preference-primogeniture')).toBe('Prince Ben');
    expect(heir('agnatic-primogeniture')).toBe('Prince Bram');
    expect(heir('agnatic-seniority')).toBe('Prince Bram');
    expect(heir('representation')).toBe('Princess Dee');
    expect(heir('heir-presumptive')).toBe('Prince Bram');
    expect(heir('abdication')).toBe('Princess Ada');
    expect(heir('renunciation')).toBe('Prince Ben');
    expect(heir('morganatic-marriage')).toBe('Princess Ada');
    expect(heir('legitimacy')).toBe('Princess Ada');
    expect(heir('adoption')).toBe('Princess Ada');
    expect(heir('elective-monarchy')).toBe('Hetman Wit');
    expect(lineOfSuccession(pictures['cadet-branch']!).line.map((place) => place.id)).toEqual(['ada', 'bram', 'eli']);
    expect(lineOfSuccession(pictures.consort!).line.map((place) => place.id)).toEqual(['ada']);
  });
});
