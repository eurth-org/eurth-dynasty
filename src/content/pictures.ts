/**
 * Small families that show one idea each, for the glossary's pictures. Each is a real tree, so
 * the picture is whatever the tool would draw for it: if the engine changes, the pictures do.
 */
import { makeTree, person, union } from '../dynasty/examples';
import type { Tree } from '../dynasty/model';

const old = (extra = {}) => person('old', 'King', 'Aldo I', 'm', '1920', { died: '1990', reignFrom: '1950', reignTo: '1990', ...extra });
const king = (extra = {}) => person('king', 'King', 'Aldo II', 'm', '1950', { reignFrom: '1990', ...extra });
const ada = (extra = {}) => person('ada', 'Princess', 'Ada', 'f', '1975', { parent: 'king', ...extra });
const ben = (extra = {}) => person('ben', 'Prince', 'Ben', 'm', '1978', { parent: 'king', ...extra });
const bram = (extra = {}) => person('bram', 'Prince', 'Bram', 'm', '1953', { parent: 'old', ...extra });
const oldQueen = (extra = {}) => person('oldQueen', 'Queen', 'Una I', 'f', '1920', { died: '1990', reignFrom: '1950', reignTo: '1990', ...extra });
const queen = (extra = {}) => person('queen', 'Queen', 'Una II', 'f', '1950', { reignFrom: '1990', ...extra });
const cal = (extra = {}) => person('cal', 'Prince', 'Cal', 'm', '1972', { parent: 'queen', ...extra });
const house = { house: 'House of Example', realm: 'Kingdom of Somewhere' };

/** The glossary's pictures, by the id of the term each one shows. */
export const pictures: Record<string, Tree> = {
  'absolute-primogeniture': makeTree({ ...house, law: 'absolute', reigning: 'king', people: [king(), ada(), ben()] }),
  'male-preference-primogeniture': makeTree({ ...house, law: 'male-preference', reigning: 'king', people: [king(), ada(), ben()] }),
  'agnatic-primogeniture': makeTree({ ...house, law: 'agnatic', reigning: 'king', founder: 'old', people: [old(), king({ parent: 'old' }), bram(), ada()] }),
  'agnatic-seniority': makeTree({ ...house, law: 'seniority', reigning: 'king', founder: 'old', people: [old(), king({ parent: 'old' }), bram(), ben()] }),
  'female-preference-primogeniture': makeTree({ ...house, law: 'female-preference', reigning: 'queen', people: [queen(), cal(), ada({ parent: 'queen' })] }),
  'matrilineal-primogeniture': makeTree({
    ...house,
    law: 'enatic',
    reigning: 'queen',
    founder: 'oldQueen',
    people: [oldQueen(), queen({ parent: 'oldQueen' }), person('bram', 'Prince', 'Bram', 'm', '1953', { parent: 'oldQueen' }), cal(), ada({ parent: 'queen' })],
  }),
  seniority: makeTree({
    ...house,
    law: 'absolute-seniority',
    reigning: 'king',
    founder: 'old',
    people: [old(), king({ parent: 'old' }), person('cora', 'Princess', 'Cora', 'f', '1953', { parent: 'old' }), ada()],
  }),
  representation: makeTree({
    ...house,
    reigning: 'king',
    people: [king(), person('cai', 'Prince', 'Cai', 'm', '1974', { parent: 'king', died: '2010' }), ben(), person('dee', 'Princess', 'Dee', 'f', '2000', { parent: 'cai' })],
  }),
  'cadet-branch': makeTree({
    ...house,
    reigning: 'king',
    founder: 'old',
    people: [old(), king({ parent: 'old' }), bram(), ada(), person('eli', 'Lord', 'Eli', 'm', '1980', { parent: 'bram' })],
  }),
  'heir-presumptive': makeTree({ ...house, reigning: 'king', founder: 'old', people: [old(), king({ parent: 'old' }), bram()] }),
  consort: makeTree({
    ...house,
    reigning: 'queen',
    people: [person('queen', 'Queen', 'Una', 'f', '1950', { reignFrom: '1990' }), person('otto', 'Prince', 'Otto', 'm', '1948'), person('ada', 'Princess', 'Ada', 'f', '1975', { union: 'u' })],
    unions: [union('u', 'queen', 'otto', '1972')],
  }),
  abdication: makeTree({
    ...house,
    reigning: 'una',
    founder: 'old',
    people: [
      person('old', 'Queen', 'Ottilie', 'f', '1930', { reignFrom: '1960', reignTo: '2010', abdicated: true }),
      person('una', 'Queen', 'Una', 'f', '1955', { parent: 'old', reignFrom: '2010' }),
      person('ada', 'Princess', 'Ada', 'f', '1980', { parent: 'una' }),
    ],
  }),
  renunciation: makeTree({
    ...house,
    reigning: 'king',
    people: [king(), ada({ renounced: 'line' }), ben(), person('fay', 'Lady', 'Fay', 'f', '2000', { parent: 'ada' })],
  }),
  'morganatic-marriage': makeTree({
    ...house,
    reigning: 'king',
    people: [king(), ada(), ben(), person('mara', '', 'Mara', 'f', '1980'), person('jory', '', 'Jory', 'm', '2005', { union: 'u' })],
    unions: [union('u', 'ben', 'mara', '2003', { out: true })],
  }),
  legitimacy: makeTree({
    ...house,
    reigning: 'king',
    people: [king(), person('queen', 'Queen', 'Elin', 'f', '1952'), person('bas', 'Lord', 'Bas', 'm', '1972', { parent: 'king', illegitimate: true }), person('ada', 'Princess', 'Ada', 'f', '1975', { union: 'u' })],
    unions: [union('u', 'king', 'queen', '1974')],
  }),
  adoption: makeTree({ ...house, reigning: 'king', people: [king(), person('ed', 'Lord', 'Edvin', 'm', '1972', { parent: 'king', adopted: true }), ada()] }),
  'elective-monarchy': makeTree({
    ...house,
    law: 'elective',
    reigning: 'king',
    picks: ['wit', 'ben', 'ada'],
    people: [king(), ada(), ben(), person('wit', 'Hetman', 'Wit', 'm', '1960')],
  }),
};
