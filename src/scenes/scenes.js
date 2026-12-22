// One drawing per story, shown in the home page list, on the story's start
// screen and in its share picture (Dec 2026).
//
// They are plain SVG strings, so the app, the static pages and the share cards
// all draw the same picture and nothing extra is downloaded. People have no
// facial features: they stand for anyone. The drawings set the scene and carry
// no information, so they are hidden from screen readers.
//
// Canvas: 240 by 180. The floor or desk starts at about y 140.

const INK = '#2b0a3d';
const SKIN = { a: '#f2b48c', b: '#8d5534', c: '#d99a6c', d: '#5f3a26' };

const wall = (c) => `<path fill="${c}" d="M0 0h240v180H0z"/>`;
const desk = (c = '#a8623d', y = 142) => `<path fill="${c}" d="M0 ${y}h240v${180 - y}H0z"/><path fill="${INK}" opacity=".14" d="M0 ${y}h240v6H0z"/>`;
const mug = (x, y, c) => `<path d="M${x + 18} ${y + 7}h5a6 6 0 0 1 0 13h-5" fill="none" stroke="${c}" stroke-width="4"/><path fill="${c}" d="M${x} ${y}h20v23a5 5 0 0 1-5 5H${x + 5}a5 5 0 0 1-5-5z"/>`;
const plant = (x, y, pot = '#ef6f53') => `<path fill="#2f8f63" d="M${x + 13} ${y}C${x - 14} ${y - 8} ${x - 10} ${y - 34} ${x - 6} ${y - 40}c16 6 20 22 19 40zM${x + 13} ${y}c-4-26 2-44 12-54 10 16 6 38-12 54zM${x + 13} ${y}c4-16 16-26 30-26-2 16-14 26-30 26z"/><path fill="${pot}" d="M${x} ${y}h28l-4 26H${x + 4}z"/>`;
const frame = (x, y, w, h, c, inside = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#fff"/><rect x="${x + 5}" y="${y + 5}" width="${w - 10}" height="${h - 10}" fill="${c}"/>${inside}`;
const laptop = (x, y, c, inside = '') => `<rect x="${x}" y="${y}" width="92" height="60" rx="6" fill="${INK}"/><rect x="${x + 6}" y="${y + 6}" width="80" height="48" rx="2" fill="${c}"/>${inside}<path fill="#cdbfd8" d="M${x - 10} ${y + 60}h112l6 8a3 3 0 0 1-3 4H${x - 13}a3 3 0 0 1-3-4z"/>`;
// Head and shoulders, from the front. hair: 'bob', 'short', 'bun' or 'curly'.
const HAIR = {
  bob: (x, y) => `M${x - 25} ${y + 22}V${y - 4}a25 25 0 0 1 50 0v26h-11V${y - 6}q-16 2-24-8-2 8-5 9v27z`,
  short: (x, y) => `M${x - 21} ${y - 2}c-4-30 46-32 42 0-6-10-14-12-22-11-8 0-15 2-20 11z`,
  bun: (x, y) => `M${x - 22} ${y}c-3-32 47-32 44 0-8-13-34-13-44 0zM${x - 11} ${y - 30}a11 11 0 1 1 22 0 11 11 0 0 1-22 0z`,
  curly: (x, y) => `M${x - 23} ${y + 2}a11 11 0 0 1 1-18 12 12 0 0 1 17-12 13 13 0 0 1 21 3 12 12 0 0 1 8 16 9 9 0 0 1-2 11c-4-13-12-16-23-15-11 0-18 4-22 15z`,
};
const person = ({ x, y, skin, hair, style, top, back = false }) => `<path fill="${top}" d="M${x - 40} ${y + 92}V${y + 58}q0-24 26-26h28q26 2 26 26v34z"/><path fill="${skin}" d="M${x - 9} ${y + 12}h18v22q-9 9-18 0z"/><path fill="${INK}" opacity=".12" d="M${x - 9} ${y + 19}h18v5q-9 7-18 0z"/><ellipse cx="${x}" cy="${y}" rx="19" ry="22" fill="${skin}"/>${back ? `<path fill="${hair}" d="M${x - 21} ${y + 8}c-6-42 48-42 42 0q-3 16-21 16t-21-16z"/>` : `<path fill="${hair}" d="${HAIR[style](x, y)}"/>`}`;

export const SCENES = {
  // Mum's voice on the phone.
  'home-voice-clone': `${wall('#ffd0dd')}${frame(20, 22, 46, 56, '#7cc6ff', '<path fill="#2f8f63" d="M25 73v-12l13-12 10 9 6-5 7 7v13z"/>')}${plant(28, 122)}${desk('#c5573f', 148)}${person({ x: 146, y: 72, skin: SKIN.a, hair: '#6b2f1e', style: 'bob', top: '#2f6fb5' })}<path fill="none" stroke="#2f6fb5" stroke-width="19" stroke-linecap="round" d="M106 146l-18-22 26-26"/><circle cx="117" cy="93" r="10" fill="${SKIN.a}"/><rect x="110" y="62" width="14" height="36" rx="4" fill="${INK}"/><path fill="none" stroke="#c22b4e" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" d="M98 66l-6 8 6 8M84 58l-9 16 9 16"/>`,

  // Packing for a trip with a chatbot's answer on screen.
  'home-ai-answer': `${wall('#bfe8d6')}${frame(150, 18, 66, 48, '#7cc6ff', '<path fill="#fff" d="M162 48l38-20-12 28-8-9z"/>')}${desk('#8c5a3c', 138)}<path d="M52 64V50h34v14" fill="none" stroke="${INK}" stroke-width="6"/><rect x="20" y="62" width="98" height="78" rx="9" fill="#ffcf3f"/><path fill="${INK}" d="M38 62h9v78h-9zM91 62h9v78h-9z"/><rect x="56" y="88" width="26" height="18" rx="3" fill="#ef6f53"/><path fill="${INK}" d="M28 140h14v7H28zM96 140h14v7H96z"/>${laptop(130, 80, '#fff', '<rect x="142" y="92" width="46" height="13" rx="6" fill="#ffd0dd"/><rect x="156" y="110" width="54" height="17" rx="7" fill="#7cc6ff"/><path stroke="#fff" stroke-width="4" d="M164 119h36"/>')}`,

  // Turned down by a system.
  'home-algorithm-said-no': `${wall('#d9ccff')}${frame(24, 20, 42, 34, '#ffcf3f')}${person({ x: 78, y: 80, skin: SKIN.b, hair: '#1d1220', style: 'short', top: '#ef6f53' })}${desk('#a8623d', 146)}${laptop(124, 78, '#fff', '<circle cx="170" cy="108" r="17" fill="#d23a3a"/><path stroke="#fff" stroke-width="6" stroke-linecap="round" d="M163 101l14 14M177 101l-14 14"/>')}${mug(20, 126, '#2f8f63')}`,

  // Cold tablets and a chatbot.
  'home-health-answer': `${wall('#b9e3f7')}<path fill="#fff" opacity=".55" d="M0 34h240v3H0zM0 74h240v3H0zM0 114h240v3H0zM58 0h3v140h-3zM118 0h3v140h-3zM178 0h3v140h-3z"/>${desk('#cdbfe0', 140)}<rect x="34" y="70" width="56" height="74" rx="9" fill="#fff"/><rect x="40" y="50" width="44" height="22" rx="4" fill="#ef6f53"/><path fill="#ffd0dd" d="M34 90h56v34H34z"/><path fill="#d23a3a" d="M57 95h10v9h9v9h-9v9H57v-9h-9v-9h9z"/><g transform="rotate(-9 128 130)"><rect x="100" y="116" width="58" height="28" rx="4" fill="#cdbfd8"/><circle cx="112" cy="125" r="5" fill="#fff"/><circle cx="129" cy="125" r="5" fill="#fff"/><circle cx="146" cy="125" r="5" fill="#8b7699"/><circle cx="112" cy="137" r="5" fill="#fff"/><circle cx="129" cy="137" r="5" fill="#8b7699"/><circle cx="146" cy="137" r="5" fill="#fff"/></g><rect x="168" y="38" width="54" height="106" rx="9" fill="${INK}"/><rect x="173" y="46" width="44" height="88" rx="3" fill="#fff"/><rect x="178" y="54" width="30" height="13" rx="5" fill="#ffd0dd"/><rect x="180" y="74" width="34" height="32" rx="6" fill="#8fdc8b"/><path fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" d="M189 90l6 6 11-13"/>`,

  // The money presenter on television.
  'home-investment-ad': `${wall('#ffc98f')}<rect x="42" y="18" width="156" height="98" rx="8" fill="${INK}"/><rect x="50" y="26" width="140" height="82" rx="3" fill="#2f6fb5"/><g transform="translate(26 21) scale(.76)">${person({ x: 78, y: 48, skin: SKIN.c, hair: '#3a1f16', style: 'bun', top: '#ef6f53' })}</g><path fill="none" stroke="#ffcf3f" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" d="M124 88l16-16 12 9 26-35"/><path fill="#ffcf3f" d="M184 36l-2 20-17-12z"/><path fill="#ffc98f" d="M42 108h156v30H42z"/><rect x="42" y="102" width="156" height="14" rx="6" fill="${INK}"/><path fill="#6b2f8f" d="M14 180v-34q0-14 16-14h180q16 0 16 14v34z"/><path fill="#532170" d="M118 134h4v46h-4z"/><path fill="${INK}" d="M58 146c-6-34 42-34 36 0zM150 146c-6-34 42-34 36 0z"/>`,

  // Four o'clock, and a brief going into a free tool.
  'f2-shadow-ai': `${wall('#a9dcf5')}<circle cx="48" cy="44" r="25" fill="#fff"/><circle cx="48" cy="44" r="25" fill="none" stroke="${INK}" stroke-width="5"/><path stroke="${INK}" stroke-width="5" stroke-linecap="round" d="M48 44V29M48 44l10 6"/>${desk('#8c5a3c', 142)}${laptop(94, 74, '#ffd0dd', '<rect x="108" y="98" width="64" height="22" rx="6" fill="#fff"/><path stroke="#cdbfd8" stroke-width="4" d="M115 109h34"/>')}<g transform="rotate(-16 62 118)"><rect x="34" y="84" width="50" height="64" rx="3" fill="#fff"/><path stroke="${INK}" stroke-width="4" d="M42 98h34M42 108h34M42 118h22"/><path fill="#d23a3a" d="M42 128h24v10H42z"/></g><path fill="none" stroke="#ef6f53" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" d="M76 66q24-26 50-8M128 42l1 18-18 2"/>${mug(205, 122, '#ffcf3f')}`,

  // A regulation that isn't in the book.
  'a1-hallucination': `${wall('#ffd0dd')}<path fill="#8c5a3c" d="M14 52h212v8H14z"/><path fill="#2f6fb5" d="M26 14h15v38H26z"/><path fill="#ffcf3f" d="M43 20h12v32H43z"/><path fill="#2f8f63" d="M57 12h17v40H57z"/><path fill="#ef6f53" d="M168 18h14v34h-14z"/><path fill="#6b2f8f" d="M184 12h17v40h-17z"/>${desk('#a8623d', 146)}<path fill="${INK}" d="M34 82q44-14 86 6 42-20 86-6v74q-44-12-86 6-42-18-86-6z"/><path fill="#fff" d="M40 78q42-12 80 8 38-20 80-8v70q-42-12-80 8-38-20-80-8z"/><path stroke="#cdbfd8" stroke-width="3" d="M120 86v70"/><path fill="none" stroke="#b9a6c6" stroke-width="4" d="M54 92q26-5 52 5M54 105q26-5 52 5M54 118q26-5 52 5M54 131q26-5 36 0"/><path fill="none" stroke="#d23a3a" stroke-width="10" stroke-linecap="round" d="M150 102q2-13 14-11t10 14q-2 8-13 10v6"/><circle cx="161" cy="136" r="6" fill="#d23a3a"/>`,

  // The contract that turned up online.
  'd2-privacy': `${wall('#c9efc0')}${frame(168, 18, 48, 40, '#ffcf3f')}${desk('#8c5a3c', 144)}<rect x="28" y="26" width="92" height="122" rx="5" fill="#fff"/><path stroke="${INK}" stroke-width="7" d="M42 46h50"/><path stroke="#b9a6c6" stroke-width="5" d="M42 62h64M42 74h64M42 86h64M42 98h42"/><circle cx="96" cy="124" r="13" fill="#d23a3a"/><path fill="#d23a3a" d="M88 132l-4 20 12-6 12 6-4-20z"/><path fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" d="M42 128q8-14 12-2t10-2 14 0"/><path d="M160 96V82a19 19 0 0 1 37-6" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><rect x="146" y="94" width="66" height="52" rx="9" fill="#ef6f53"/><circle cx="179" cy="115" r="7" fill="${INK}"/><path fill="${INK}" d="M175 117h8l3 16h-14z"/>`,

  // A shortlist where everyone looks the same.
  'e1-bias': `${wall('#ffe08a')}<rect x="16" y="14" width="208" height="104" rx="5" fill="#a8623d"/><rect x="23" y="21" width="194" height="90" fill="#e8b98a"/>${[34, 80, 126, 172].map((x) => `<rect x="${x}" y="32" width="34" height="62" rx="3" fill="#fff"/><circle cx="${x + 17}" cy="32" r="4" fill="#d23a3a"/><path fill="#2f6fb5" d="M${x + 5} 78q0-16 12-16t12 16z"/><ellipse cx="${x + 17}" cy="53" rx="7" ry="8" fill="${SKIN.a}"/><path fill="#6b2f1e" d="M${x + 9} 53c-1-13 17-13 16 0-5-5-11-5-16 0z"/><path stroke="#cdbfd8" stroke-width="3" d="M${x + 6} 86h22"/>`).join('')}${person({ x: 120, y: 116, skin: SKIN.d, hair: '#1d1220', style: 'curly', top: '#2f8f63', back: true })}`,

  // Something on a scan the AI called normal.
  'f1-automation-bias': `${wall('#9fd3ee')}<rect x="98" y="12" width="126" height="126" rx="8" fill="#fff"/><rect x="106" y="20" width="110" height="110" fill="#1f3350"/><path fill="none" stroke="#bfe6f8" stroke-width="7" stroke-linecap="round" d="M161 28v92"/><path fill="none" stroke="#bfe6f8" stroke-width="6" stroke-linecap="round" d="M153 42q-28-2-33 18M169 42q28-2 33 18M153 60q-30 0-34 20M169 60q30 0 34 20M153 78q-28 2-32 20M169 78q28 2 32 20"/><circle cx="188" cy="86" r="14" fill="none" stroke="#ffcf3f" stroke-width="6"/>${desk('#5f7f95', 156)}${person({ x: 58, y: 84, skin: SKIN.c, hair: '#1d1220', style: 'bun', top: '#fff' })}<path fill="#2f8f63" d="M46 116h24l-12 20z"/><path fill="none" stroke="${INK}" stroke-width="4" d="M42 118q-4 26 10 34M74 118q4 20-4 30"/><circle cx="53" cy="154" r="5" fill="${INK}"/>`,

  // Two matching blocks of code.
  'd3-ip': `${wall('#d9ccff')}<rect x="34" y="16" width="172" height="104" rx="8" fill="${INK}"/><rect x="42" y="24" width="75" height="88" rx="2" fill="#fff"/><rect x="123" y="24" width="75" height="88" rx="2" fill="#ffe08a"/>${[48, 129].map((x) => `<path stroke="#2f6fb5" stroke-width="5" stroke-linecap="round" d="M${x + 3} 38h30M${x + 12} 50h44"/><path stroke="#ef6f53" stroke-width="5" stroke-linecap="round" d="M${x + 12} 62h26"/><path stroke="#2f8f63" stroke-width="5" stroke-linecap="round" d="M${x + 20} 74h36M${x + 12} 86h30"/><path stroke="#2f6fb5" stroke-width="5" stroke-linecap="round" d="M${x + 3} 98h18"/>`).join('')}<path fill="${INK}" d="M108 118h24v24h-24z"/>${desk('#a8623d', 140)}<rect x="74" y="146" width="92" height="16" rx="5" fill="#fff"/><path stroke="#cdbfd8" stroke-width="3" d="M82 154h76"/>${mug(24, 120, '#ef6f53')}${plant(196, 124, '#2f6fb5')}`,

};

export const sceneSvg = (id, attrs = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 180" aria-hidden="true" focusable="false" ${attrs}>${SCENES[id]}</svg>`;
