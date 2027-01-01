// Each silhouette gets one white die-cut border behind the ink.
function print(shape: string, colour: string, drawing: string) {
  return `<path d="${shape}" stroke="#fff" stroke-width="12" fill="#fff"/><path d="${shape}" fill="${colour}"/>${drawing}`
}

const bubble = print('M18 45Q18 15 57 15T96 46Q96 77 57 77L32 92 34 74Q18 66 18 45Z', '#ffbc38',
  '<path fill="#ffe071" stroke="none" d="M22 42Q28 12 70 21 91 26 91 46Q87 67 49 67L36 79 38 68Q22 61 22 42"/><path d="M31 33q5-7 14-8" stroke="#fff" stroke-width="5"/><path d="M40 43v6m16-6v6m16-6v6" stroke-width="8"/>')
const paper = print('M26 13H72L89 30V93H26Z', '#fffdf1',
  '<path fill="#92d7ff" d="M72 13V31H89Z"/><path d="M37 33H58M37 43H72M37 53H58"/><path fill="#ff8458" d="M46 81l5-17L85 30l12 12-34 34Z"/><path fill="#ffdb56" d="M46 81l5-17 12 12Z"/><path d="M80 36l11 11M55 68l24-24" stroke-width="2.5"/><path d="M47 80l6-2-4-4Z" fill="#201e20"/>')
const computer = print('M18 19H92V74L101 87 96 94H14L9 87 18 74Z', '#ba9bff',
  '<rect x="25" y="26" width="60" height="41" rx="4" fill="#2a2440"/><path d="M45 37l-11 9 11 8m20-17 11 9-11 8M58 34l-7 23" stroke="#99f1d5" stroke-width="4"/><path d="M18 74H92M10 87h90M45 81h20"/><path d="M22 80h12m42 0h12" stroke-width="2.5"/>')
const glass = print('M55 14a31 31 0 1 1-15 58L21 94q-12 2-12-10l22-22A31 31 0 0 1 55 14Z', '#7ecfff',
  '<circle cx="56" cy="45" r="23" fill="#eefaff"/><path d="M41 45l11 10 18-21" stroke="#171a21" stroke-width="6"/><path d="M32 63l8 9-19 22q-12 2-12-10Z" fill="#ff839f"/><path d="M16 84l11-12" stroke="white" stroke-width="2"/>')
const parcel = print('M14 30L55 12 96 30V77L55 97 14 77Z', '#6ee6b3',
  '<path d="M14 30l41 19 41-19M55 49v48"/><path d="M14 31v46l41 20V49Z" fill="#42be91"/><path fill="#ffdc61" d="M32 22l42 19v17l9-4V36L41 18Z"/><path d="M23 60l17 8m-17-1 10 5" stroke-width="3"/><path d="M62 70l7 7 15-16" stroke-width="5"/>')
const robot = print('M46 19a9 9 0 1 1 18 0L60 26v6h15q14 0 14 16h8v23h-8q0 17-14 17H35q-14 0-14-17h-8V48h8q0-16 14-16h15v-6Z', '#ff8b52',
  '<rect x="26" y="36" width="58" height="47" rx="13" fill="#fff9ee"/><rect x="32" y="43" width="46" height="30" rx="10" fill="#231f32"/><path d="M46 52v9M64 52v9" stroke="#81f6c0" stroke-width="6"/><path d="M21 48v23m68 0V48"/><circle cx="55" cy="18" r="5" fill="#fadb55" stroke="none"/>')
const shield = print('M55 11Q70 22 91 24Q94 77 55 97Q16 77 19 24Q40 22 55 11Z', '#af93ff',
  '<path d="M55 21Q69 30 82 32Q82 68 55 86Q28 68 28 32Q42 29 55 21Z" fill="#f7edff"/><path d="M55 38v19m0 11v1" stroke-width="8"/>')
const bolt = print('M53 11L17 61H46L36 99 94 38H64L80 11Z', '#ffdb46',
  '<path d="M56 18L32 52h22l-5 18" stroke="white" stroke-width="4"/><path d="M80 44L56 69 67 44Z" fill="#ff9942" stroke="none"/>')
const stop = print('M37 12H73L97 36V72L73 96H37L13 72V36Z', '#ff8ea8',
  '<path d="M41 21h28l19 19v28L69 87H41L22 68V40Z" fill="#ffe7e9"/><path d="M45 41v26m20-26v26" stroke-width="10"/>')
const stack = print('M18 15H92V93H18Z', '#b69bff',
  '<path d="M18 41h74M18 67h74M32 28h19M32 54h19M32 80h19"/><path d="M77 28h.1M77 54h.1M77 80h.1" stroke="#fff" stroke-width="9"/>')
const fork = print('M48 93V65L23 43H12L30 15 48 43H36L55 59 74 43H62L80 15 98 43H87L62 65V93Z', '#8cdcff','<path d="M55 86V66M30 33l1-5M80 33l1-5" stroke="#fff"/>')
const seal = print('M55 11L66 21 83 19 87 36 99 44 93 58 97 73 81 80 75 95 59 91 44 98 34 85 17 81 18 65 10 51 20 39 22 23 40 23Z', '#65e2b4',
  '<circle cx="55" cy="55" r="30" fill="#e1fff1"/><path d="M39 54l12 12 21-24" stroke-width="7"/>')

const plates: Record<string,string> = {
  'Grok Bot':bubble, T3:paper, Build:computer, Verify:glass, Handoff:parcel,
  Dispatch:fork, Claude:robot, Codex:computer, Freeze:parcel, 'Peer review':glass, Report:paper,
  Task:bubble, Risk:shield, Model:robot, Effort:bolt, Review:glass, Inspect:glass,
  Triage:fork, Repair:computer, Recheck:seal, Finish:seal, 'Log note':paper,
  Proposal:bubble, Scope:paper, Decision:shield, Action:bolt, Record:paper,
  Hold:stop, Retry:fork, Lookup:glass, Context:paper, Queue:stack, Evidence:seal,
  Resume:bolt, Split:fork, Isolate:parcel, Capacity:stack, Run:bolt, Wait:stop, Combine:seal,
}

export function sticker(label: string) {
  const plate = plates[label]
  if (!plate) throw new Error('Missing drawing for ' + label)
  return `<svg viewBox="0 0 110 110" aria-hidden="true" fill="none" stroke="#191a20" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">${plate}</svg>`
}
