/**
 * A tree as a schematic, the way genealogists and constitutional lawyers draw one: a square for
 * a man, a circle for a woman, a diamond where the tree doesn't say. No names, so it stays
 * readable at the size of a card.
 *
 * - A crown: reigning.
 * - A number: the place in the line of succession; number 1, the heir, is ringed as well.
 * - A cross: alive, descended from the founder, but left out of the line.
 * - A dagger: dead.
 * - An empty shape: someone who married in, or is otherwise outside the reckoning.
 * - A dashed line leads to a child who was adopted or born outside marriage.
 *
 * Nothing is told by colour alone. The description of the tree goes with it as its title and
 * description, for those who can't see the picture.
 */
import { describeTree, withThe } from './describe';
import { layoutTree, type Layout } from './layout';
import { indexTree, isDead, lawNames, type Tree } from './model';
import { CROWN_PATH, escapeXml, linkPath, MONO, palettes, SANS, type Palette } from './render';
import { lineOfSuccession, type Succession } from './succession';

/** The side of a shape. */
export const NODE = 44;

export interface DiagramOptions {
  /** The colours of a picture that stands on its own. Night's, when neither this nor `classes` is given. */
  palette?: Palette;
  /** For a drawing inside a page: class names instead of colours (see paintClasses in render.ts). */
  classes?: boolean;
  /** Put before the ids of the title and description, when a page holds more than one drawing. */
  idPrefix?: string;
  succession?: Succession;
}

type Role = keyof Palette;
const kebab = (role: Role): string => role.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

/** The layout a schematic uses: small square cards, close together. */
export const diagramLayout = (tree: Tree): Layout => layoutTree(tree, { cardWidth: NODE, cardHeight: NODE, spouseGap: 16, siblingGap: 18, margin: 12, rowGap: 46 });

/** What a schematic is called: "The House of Varenko under absolute primogeniture, as a diagram". */
export const diagramTitle = (tree: Tree): string => `${tree.house ? `${withThe(tree.house).replace(/^the /, 'The ')}` : 'A house'} under ${lawNames[tree.law].toLowerCase()}, as a diagram`;

/** The schematic in words, for where a page names the picture itself: its title, then who is in it. */
export const diagramAlt = (tree: Tree): string => `${diagramTitle(tree)}. ${describeTree(tree, lineOfSuccession(tree), indexTree(tree))}`;

/**
 * The schematic as an SVG document.
 * @param tree a clean tree (see cleanTree)
 */
export function diagramSvg(tree: Tree, options: DiagramOptions = {}): string {
  const palette = options.palette ?? palettes.dark;
  const paint = ({ fill, stroke }: { fill?: Role; stroke?: Role }): string =>
    options.classes
      ? ` class="${[fill ? `dy-f-${kebab(fill)}` : '', stroke ? `dy-s-${kebab(stroke)}` : ''].filter(Boolean).join(' ')}"`
      : `${fill ? ` fill="${palette[fill]}"` : ''}${stroke ? ` stroke="${palette[stroke]}"` : ''}`;
  const ids = options.idPrefix ?? 'dynasty-diagram';
  const index = indexTree(tree);
  const succession = options.succession ?? lineOfSuccession(tree);
  const layout = diagramLayout(tree);
  const width = Math.max(layout.width, NODE + 24);
  const height = Math.max(layout.height, NODE + 24);
  const place = new Map(succession.line.map((entry) => [entry.id, entry.place]));
  const left = new Set(succession.excluded.map((entry) => entry.id));
  const title = diagramTitle(tree);

  /** The outline of a person: a square, a circle or a diamond, grown by `more` on every side. */
  const shape = (x: number, y: number, sex: string, more: number, attributes: string): string => {
    const cx = x + NODE / 2;
    const cy = y + NODE / 2;
    const half = NODE / 2 + more;
    if (sex === 'f') return `<circle cx="${cx}" cy="${cy}" r="${half}"${attributes}/>`;
    if (sex === 'm') return `<rect x="${cx - half}" y="${cy - half}" width="${half * 2}" height="${half * 2}" rx="${6 + more}"${attributes}/>`;
    return `<path d="M${cx} ${cy - half}L${cx + half} ${cy}L${cx} ${cy + half}L${cx - half} ${cy}Z" stroke-linejoin="round"${attributes}/>`;
  };

  const out: string[] = [];
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-labelledby="${ids}-title ${ids}-desc">`);
  out.push(`<title id="${ids}-title">${escapeXml(title)}</title>`);
  out.push(`<desc id="${ids}-desc">${escapeXml(describeTree(tree, succession, index))}</desc>`);
  if (!options.classes) out.push(`<rect width="${width}" height="${height}"${paint({ fill: 'surface' })}/>`);
  out.push('<g fill="none" stroke-width="2" stroke-linejoin="round">');
  for (const link of layout.links) out.push(`<path d="${linkPath(link.points)}"${link.dashed ? ' stroke-dasharray="5 4"' : ''}${paint({ stroke: 'lineStrong' })}/>`);
  out.push('</g>');

  for (const card of layout.cards) {
    const person = index.person.get(card.id);
    if (!person) continue;
    const { x, y } = card;
    const n = place.get(person.id);
    const reigning = succession.reigning === person.id;
    const dead = isDead(person);
    const excluded = left.has(person.id);
    // The ring: a second outline clear of the shape, so the heir reads without colour.
    if (n === 1) out.push(shape(x, y, person.sex, 5, ` fill="none" stroke-width="3"${paint({ stroke: 'accentText' })}`));
    out.push(shape(x, y, person.sex, 0, ` stroke-width="${reigning || n !== undefined ? 2.5 : 1.5}"${excluded ? ' stroke-dasharray="4 3"' : ''}${paint({ fill: 'surfaceRaised', stroke: reigning || n !== undefined ? 'ink' : 'lineStrong' })}`));
    const cx = x + NODE / 2;
    const cy = y + NODE / 2;
    if (reigning) {
      out.push(`<path transform="translate(${cx - 12} ${cy - 11}) scale(${24 / 576})" d="${CROWN_PATH}"${paint({ fill: 'crown' })}/>`);
    } else if (n !== undefined) {
      out.push(`<text x="${cx}" y="${cy + 6}" text-anchor="middle" font-family="${MONO}" font-size="17" font-weight="700"${paint({ fill: 'ink' })}>${n}</text>`);
    } else if (dead) {
      out.push(`<text x="${cx}" y="${cy + 6}" text-anchor="middle" font-family="${SANS}" font-size="18"${paint({ fill: 'inkMuted' })}>†</text>`);
    } else if (excluded) {
      out.push(`<path d="M${cx - 7} ${cy - 7}L${cx + 7} ${cy + 7}M${cx + 7} ${cy - 7}L${cx - 7} ${cy + 7}" fill="none" stroke-width="2.5" stroke-linecap="round"${paint({ stroke: 'inkMuted' })}/>`);
    }
  }
  out.push('</svg>');
  return out.join('');
}

/** How to read a schematic, in a sentence, for a caption. */
export const DIAGRAM_KEY = 'Squares are men, circles women. The crown reigns; the numbers give the order, with the heir ringed; a cross has no place; a dagger has died.';
