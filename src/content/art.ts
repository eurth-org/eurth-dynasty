/**
 * A schematic as a picture for the suite's page layouts (GlossaryPage, GalleryPage), which take
 * their pictures as data: the drawing itself, and what it shows in words.
 */
import type { PageArt } from '@eurth/style/build';
import { diagramAlt, diagramSvg } from '../dynasty/diagram';
import type { Tree } from '../dynasty/model';

/**
 * @param tree a clean tree
 * @param id   unique on the page: it names the drawing's own title and description
 */
export const diagramArt = (tree: Tree, id: string): PageArt => ({ svg: diagramSvg(tree, { classes: true, idPrefix: id }), alt: diagramAlt(tree) });
