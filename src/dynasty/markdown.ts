/**
 * A house as Markdown, for a post on the Eurth forum or any wiki that takes it: who reigns, the
 * line of succession as a table, who is left out, and the link that brings the tree back.
 * Whatever a person typed goes through markdownText first, so a name can't turn into markup.
 */
import { markdownTable, markdownText } from '@eurth/style';
import { rulesText, summarise } from './describe';
import { displayName, indexTree, lawHints, lawNames, yearOf, type Person, type Tree, type TreeIndex } from './model';
import { claimText, lineOfSuccession, reasonText, type Succession } from './succession';

const born = (person: Person | undefined): string => {
  if (!person) return '';
  const from = yearOf(person.born);
  const to = yearOf(person.died);
  return from && to ? `${from}–${to}` : from || (to ? `died ${to}` : '');
};

/**
 * @param tree a clean tree (see cleanTree)
 * @param link the link that opens this tree again; left out when the tree is too big for one
 */
export function toMarkdown(tree: Tree, link?: string, succession: Succession = lineOfSuccession(tree), index: TreeIndex = indexTree(tree)): string {
  const name = (id: string | undefined): string => markdownText(displayName(id === undefined ? undefined : index.person.get(id)));
  const out: string[] = [`# ${markdownText(tree.house || 'A dynasty')}`, '', summarise(tree, succession, index, markdownText), ''];

  out.push(`**Succession law:** ${lawNames[tree.law]}. ${lawHints[tree.law]}`);
  const rules = rulesText(tree);
  if (rules) out.push('', rules);
  out.push('', `**Reigning:** ${succession.reigning === undefined ? 'nobody; the throne stands empty' : name(succession.reigning)}`);
  out.push(`**${tree.law === 'elective' ? 'First choice' : 'Heir'}:** ${succession.heir === undefined ? 'none' : name(succession.heir)}`);

  out.push('', '## Line of succession', '');
  if (succession.line.length) {
    out.push(
      markdownTable(
        ['Place', 'Name', 'Born', tree.law === 'elective' ? 'Standing' : 'Claim'],
        succession.line.map((place) => [place.place, displayName(index.person.get(place.id)), born(index.person.get(place.id)), claimText(tree, place, index)]),
      ),
    );
  } else {
    out.push(tree.law === 'elective' ? 'Nobody has been chosen yet.' : 'There is no heir: nobody living has a place in the line.');
  }

  if (succession.excluded.length) {
    out.push('', '## Left out', '');
    for (const entry of succession.excluded) out.push(`- ${name(entry.id)}: ${markdownText(reasonText(tree, entry, index))}`);
  }

  out.push('', '## The house', '');
  out.push(
    markdownTable(
      ['Name', 'Born', 'Parents', 'Married to'],
      tree.people.map((person) => [
        displayName(person),
        born(person),
        index
          .parents(person.id)
          .map((id) => displayName(index.person.get(id)))
          .join(' and '),
        index
          .unions(person.id)
          .map((u) => displayName(index.person.get(index.partner(u, person.id))))
          .join(', '),
      ]),
    ),
  );

  if (link) out.push('', `[Open this family tree in Dynasty](${link})`);
  return `${out.join('\n')}\n`;
}
