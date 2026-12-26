// Builds the poster in this folder and seals the blocks in ./chain.json
// Change any text below, then: npm install && npm run build
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import opentype from 'opentype.js'

const OUT = new URL('./', import.meta.url)
mkdirSync(new URL('', OUT), { recursive: true })

// ---------- content ----------
const BLOCKS = [
  { title: 'Jawad', text: 'Web3 full-stack engineer. I build the UI, wire it to the smart contracts, and write the MERN backend when it needs one.' },
  { title: 'JONI', link: 'https://joni.ai/', tags: ['UI', 'Integration', 'MERN backend'], text: 'A personal AI platform that runs a team of agents. I built the UI, wired in email, calling and a multi-chain wallet, and worked on the MERN backend.' },
  { title: 'Rain Trade', link: 'https://www.rain.trade/', tags: ['UI', 'Integration', 'MERN backend'], text: 'A permissionless prediction market on Arbitrum. I built the UI, live market data, trading flows and wallet integration, plus MERN backend work.' },
  { title: 'Gems', link: 'https://gems.vip/', tags: ['UI', 'Integration', 'MERN backend'], text: 'A crypto launchpad for early-stage token sales. I built the UI, connected wallets, contracts and staking, and worked on the MERN backend.' },
  { title: 'tomi', link: 'https://tomi.com/', tags: ['UI', 'Integration'], text: 'Payments inside a chat. I built the chat and wallet UI and integrated payments.' },
  { title: 'DOP', link: 'https://dop.org/', tags: ['UI', 'Integration'], text: 'Private, verifiable on-chain payments. I built the UI and integrated the protocol into it.' },
  { title: 'One dev, small-team pace', text: 'I run coding agents (Claude Code, Cursor) for cross-repo architecture, debugging and rapid iteration.' },
  { title: 'The stack', text: 'AI tooling: Claude Code, Cursor, agentic multi-repo workflows | Frontend: React.js, Next.js, Redux, Material UI | Web3: Ethers.js, Web3.js, Wagmi, RainbowKit, smart contract integration | Backend: Node.js, Express.js, MongoDB, REST APIs, JWT | Languages: JavaScript, TypeScript, C++' },
]
const PENDING = { title: 'Next block is open', text: 'Open to Web3 and MERN stack collaborations, and freelance work.' }

// ---------- mining ----------
const DIFFICULTY = '00000'
const seal = b => createHash('sha256').update(JSON.stringify([b.index, b.title, b.text, b.link, b.prev, b.nonce])).digest('hex')
let prev = '0'.repeat(64)
const chain = BLOCKS.map((c, index) => {
  const b = { index, title: c.title, text: c.text, link: c.link ?? null, prev, nonce: 0, hash: '' }
  while (!(b.hash = seal(b)).startsWith(DIFFICULTY)) b.nonce++
  prev = b.hash
  return b
})
writeFileSync(new URL('chain.json', OUT), JSON.stringify(chain, null, 2) + '\n')

// ---------- type (outlined, so it looks the same everywhere) ----------
const font = p => { const b = readFileSync(new URL(`node_modules/@fontsource/${p}`, import.meta.url)); return opentype.parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)) }
const F = {
  big: font('dela-gothic-one/files/dela-gothic-one-latin-400-normal.woff'),
  body: font('schibsted-grotesk/files/schibsted-grotesk-latin-500-normal.woff'),
  bold: font('schibsted-grotesk/files/schibsted-grotesk-latin-600-normal.woff'),
  mono: font('dm-mono/files/dm-mono-latin-500-normal.woff'),
}
const width = (s, f, size) => F[f].getAdvanceWidth(s, size)
const T = (s, x, y, size, f = 'body', fill = INK, anchor = 'start') => {
  const w = width(s, f, size)
  const x0 = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x
  return `<path fill="${fill}" d="${F[f].getPath(s, x0, y, size).toPathData(1)}"/>`
}
const wrap = (s, max, size, f = 'body') => s.split(' ').reduce((L, w) => {
  const t = L.length ? `${L.at(-1)} ${w}` : w
  if (L.length && width(t, f, size) <= max) L[L.length - 1] = t; else L.push(w)
  return L
}, [])
const para = (s, x, y, max, size, lead, fill) => { const L = wrap(s, max, size); return { svg: L.map((l, i) => T(l, x, y + i * lead, size, 'body', fill)).join(''), end: y + (L.length - 1) * lead } }

// ---------- colour + solids ----------
const INK = '#17130F', CREAM = '#FFF1DC', ORANGE = '#FF9B21', PINK = '#FF6B9A', TEAL = '#1FC7A6', COBALT = '#3049F5', YELLOW = '#FFD23F', HOT = '#FF2E6E'
const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('')
const solid = (x, y, w, h, d, c, sw = 4) => `<g stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"><path fill="${mix(c, '#FFFFFF', .5)}" d="M${x} ${y}l${d} ${-d}h${w}l${-d} ${d}z"/><path fill="${mix(c, INK, .32)}" d="M${x + w} ${y}l${d} ${-d}v${h}l${-d} ${d}z"/><path fill="${c}" d="M${x} ${y}h${w}v${h}h${-w}z"/></g>`
const eyes = (x, y, s, { delay = 0, look = .06, fill = INK } = {}) => {
  const w = s * .11, h = s * .24, cy = y + s * .32, cx = x + s * (.5 + look)
  return `<g class="blink" style="animation-delay:${-delay}s" fill="${fill}"><rect x="${cx - s * .2}" y="${cy}" width="${w}" height="${h}" rx="${w / 2}"/><rect x="${cx + s * .09}" y="${cy}" width="${w}" height="${h}" rx="${w / 2}"/></g>`
}
const guy = (x, y, s, c, o = {}) => solid(x, y, s, s, s * .28, c, o.sw ?? 4) + eyes(x, y, s, o)
const cable = (d, delay = 0) => `<g fill="none"><path d="${d}" stroke="${INK}" stroke-width="22"/><path d="${d}" stroke="${CREAM}" stroke-width="13"/><path class="pulse" style="animation-delay:${-delay}s" pathLength="100" d="${d}" stroke="${HOT}" stroke-width="13"/></g>`

const CSS = `.blink{animation:blink 4.6s infinite;transform-box:fill-box;transform-origin:center}@keyframes blink{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.1)}}
.pulse{stroke-dasharray:9 200;stroke-dashoffset:9;animation:pulse 2.6s linear infinite}@keyframes pulse{to{stroke-dashoffset:-100}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}`
const page = (name, W, H, bg, body, css = '', shape = '') => {
  const back = shape || `<path fill="${bg}" d="M0 0h${W}v${H}h${-W}z"/>`
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><style>${css}${CSS}</style>${back}${body}</svg>`
  writeFileSync(new URL(`${name}.svg`, OUT), svg.replace(/(\d+\.\d{2})\d+/g, '$1'))
}
const stamp = (b, x, y, fill = INK) => T(`BLOCK ${b.index}`, x, y, 19, 'big', fill) + T(`${b.hash.slice(0, 14)}…`, x + width(`BLOCK ${b.index}`, 'big', 19) + 14, y - 1, 19, 'mono', fill)

// ---------- block 0: the name, built from cubes ----------
{
  const L = {
    J: ['...X', '...X', '...X', '...X', 'X..X', 'X..X', '.XX.'],
    A: ['.XX.', 'X..X', 'X..X', 'XXXX', 'X..X', 'X..X', 'X..X'],
    W: ['X...X', 'X...X', 'X...X', 'X.X.X', 'X.X.X', 'XX.XX', 'X...X'],
    D: ['XXX.', 'X..X', 'X..X', 'X..X', 'X..X', 'X..X', 'XXX.'],
  }
  const s = 28, x0 = 44, y0 = 158, d = 10
  let col = 0, cells = []
  for (const ch of 'JAWAD') { L[ch].forEach((row, r) => [...row].forEach((v, c) => v === 'X' && cells.push([col + c, r]))); col += L[ch][0].length + 1 }
  cells.sort((a, b) => b[1] - a[1] || a[0] - b[0])
  const cubes = cells.map(([c, r]) => `<g transform="translate(${x0 + c * s} ${y0 + r * s})"><g class="drop" style="animation-delay:${(c * .035 + (6 - r) * .11).toFixed(2)}s"><g class="wave" style="animation-delay:${(2.6 + c * .06).toFixed(2)}s"><use href="#c"/></g></g></g>`).join('')
  const hopper = `<g class="hop">${guy(x0 + s + 1, y0 + 4 * s - 1, 2 * s - 3, PINK, { sw: 3, look: .1 })}</g>`
  const p = para('I build the UI, wire it to the smart contracts, and write the MERN backend when it needs one.', 44, 462, 580, 25, 33)
  page('0-genesis', 800, 530, ORANGE,
    `<defs><g id="c">${solid(0, 0, s, s, d, CREAM, 2.5)}</g></defs>` +
    stamp(chain[0], 44, 50) + T('Hi, I’m', 42, 122, 46, 'big') +
    cable('M700 340V530') + hopper + cubes + T('Web3 full-stack engineer', 42, 420, 38, 'big') + p.svg,
    `.drop{animation:drop .6s cubic-bezier(.3,0,.5,1) backwards}@keyframes drop{0%{transform:translateY(-420px)}70%{transform:translateY(0)}84%{transform:translateY(-9px)}100%{transform:translateY(0)}}
.wave{animation:wave 5s ease-in-out infinite}@keyframes wave{0%,14%,100%{transform:translateY(0)}7%{transform:translateY(-12px)}}
.hop{animation:hop 5s 1.6s infinite}@keyframes hop{0%,46%,70%,100%{transform:translateY(0);animation-timing-function:cubic-bezier(.2,.7,.4,1)}56%{transform:translateY(-92px);animation-timing-function:cubic-bezier(.6,0,.8,.3)}66%{transform:translateY(0)}68%{transform:translateY(-8px)}}`,
    `<path fill="${ORANGE}" d="M0 530V20Q0 0 20 0H780Q800 0 800 20V530z"/>`)
}

// ---------- blocks 1-5: selected work ----------
const tag = (t, x, y) => { const w = width(t, 'bold', 18) + 22; return { w, svg: solid(x, y, w, 30, 7, t.startsWith('MERN') ? YELLOW : CREAM, 3) + T(t, x + w / 2, y + 21, 18, 'bold', INK, 'middle') } }
const project = (i, name, bg, fg, side, scene, css, size = 72) => {
  const b = chain[i], x = side === 'left' ? 44 : 424
  let tx = x, tags = ''
  for (const t of BLOCKS[i].tags) { const g = tag(t, tx, 158); tags += g.svg; tx += g.w + 15 }
  const p = para(b.text, x, 224, 346, 23, 29, fg)
  const host = new URL(b.link).host.replace('www.', ''), ly = p.end + 41, w = width(host, 'bold', 24)
  const link = T(host, x, ly, 24, 'bold', fg) + `<path fill="none" stroke="${fg}" stroke-width="3" d="M${x} ${ly + 8}h${w}M${x + w + 12} ${ly - 1}l13 -13m-11 0h11v11"/>`
  page(name, 800, 470, bg, `<g transform="translate(0 24)">${scene}</g>` + stamp(b, x, 50, fg) + T(b.title, x - 3, 130, size, 'big', fg) + tags + p.svg + link, css)
}
const exit = (x1, y1, x2) => { const k = x2 < x1 ? -1 : 1; return `M${x1} ${y1}V369Q${x1} 404 ${x1 + 35 * k} 404H${x2 - 35 * k}Q${x2} 404 ${x2} 439V450` }

{ // JONI: one hub, a crew of agents
  const agents = [[452, 122, YELLOW, 'mail'], [452, 262, TEAL, 'call'], [712, 140, ORANGE, 'wallet'], [712, 268, COBALT, 'skill']]
  const icon = { // drawn centred on 0,0
    mail: `<path d="M-19 -13h38v26h-38z"/><path fill="none" d="M-19 -12L0 4L19 -12"/>`,
    call: `<path d="M-11 -19h22v36h-22z"/><path fill="none" d="M-3 10h6"/>`,
    wallet: `<path d="M-19 -13h38v26h-38z"/><path fill="${HOT}" d="M7 -5h12v10h-12z"/>`,
    skill: `<path fill="${YELLOW}" d="M0 -19L5 -5L19 0L5 5L0 19L-5 5L-19 0L-5 -5z"/>`,
  }
  const wires = agents.map(([x, y], i) => `<path class="talk" style="animation-delay:${-i * .3}s" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round" d="M598 206L${x + 24} ${y + 22}"/>`).join('')
  const crew = agents.map(([x, y, c, k], i) => `<g class="bob" style="animation-delay:${-i * .55}s">${guy(x, y, 46, c, { delay: i * 1.1, look: x < 600 ? .1 : -.1, fill: c === COBALT ? CREAM : INK })}<g transform="translate(${x + 29} ${y - 36})" fill="${CREAM}" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">${icon[k]}</g></g>`).join('')
  project(1, '1-joni', PINK, INK, 'left',
    cable('M700 -30V24Q700 59 665 59H637Q602 59 602 94V150') + cable(exit(592, 240, 180), 1.3) + wires + guy(545, 160, 94, CREAM, { look: .02, delay: 2 }) + crew,
    `.talk{stroke-dasharray:1 13;animation:talk .9s linear infinite}@keyframes talk{to{stroke-dashoffset:-28}}.bob{animation:bob 2.4s ease-in-out infinite}@keyframes bob{50%{transform:translateY(-9px)}}`)
}
// two half-width blocks that share a row
const half = (i, name, bg, fg, scene, css) => {
  const b = chain[i], x = 36
  let tx = x, tags = ''
  for (const t of BLOCKS[i].tags) { const g = tag(t, tx, 140); tags += g.svg; tx += g.w + 15 }
  const p = para(b.text, x, 205, i === 5 ? 332 : 296, 22, 28, fg)
  const host = new URL(b.link).host, ly = p.end + 40, w = width(host, 'bold', 23)
  const link = T(host, x, ly, 23, 'bold', fg) + `<path fill="none" stroke="${fg}" stroke-width="3" d="M${x} ${ly + 8}h${w}M${x + w + 12} ${ly - 1}l13 -13m-11 0h11v11"/>`
  page(name, 400, 540, bg, scene + stamp(b, x, 46, fg) + T(b.title, x - 3, 116, 62, 'big', fg) + tags + p.svg + link, css)
}
{ // tomi: a chat that pays
  const bub = (x, y, w, s, tail, cls) => `<g class="${cls}" style="transform-origin:${tail}px ${y + 58}px"><path fill="${CREAM}" stroke="${INK}" stroke-width="4" stroke-linejoin="round" d="M${x + 11} ${y}h${w - 22}q11 0 11 11v20q0 11 -11 11H${tail + 11}l-11 14l-7 -14H${x + 11}q-11 0 -11 -11v-20q0 -11 11 -11z"/>${T(s, x + w / 2, y + 27, 17, 'bold', INK, 'middle')}</g>`
  const wire = d => `<path d="${d}" stroke="${INK}" stroke-width="16"/><path d="${d}" stroke="${CREAM}" stroke-width="8"/>`
  const coin = `<g class="coin"><circle cx="235" cy="455" r="17" fill="${YELLOW}" stroke="${INK}" stroke-width="4"/><circle cx="235" cy="455" r="8" fill="none" stroke="${INK}" stroke-width="3"/></g>`
  half(4, '2-tomi', TEAL, INK,
    wire('M80 455H352') + cable('M360 -10V475Q360 510 395 510H410') + coin +
    guy(36, 424, 62, YELLOW, { look: .12 }) + `<g class="nod">${guy(222, 424, 62, PINK, { look: -.12, delay: 1.7 })}</g>` +
    bub(24, 346, 162, 'Lunch was on me', 72, 'b1') + bub(196, 346, 138, 'Paid you back', 254, 'b2'),
    `.b1{animation:b1 6s infinite}@keyframes b1{0%,8%,100%{transform:scale(1)}4%{transform:scale(1.06)}}
.b2{animation:b2 6s infinite}@keyframes b2{0%,14%{transform:scale(0)}19%{transform:scale(1.06)}22%,96%{transform:scale(1)}100%{transform:scale(0)}}
.coin{transform:translateX(-70px);animation:coin 6s infinite}@keyframes coin{0%,26%{transform:translateX(15px)}50%,100%{transform:translateX(-168px)}}
.nod{animation:nod 6s infinite}@keyframes nod{0%,20%,30%,100%{transform:translateY(0)}25%{transform:translateY(-10px)}}`)
}
{ // DOP: amounts hidden, still verified
  const rows = ['1,204.00', '86.50', '420.00'].map((a, i) => {
    const y = 383 + i * 37, bw = [48, 36, 54][i]
    return `<path fill="${mix(CREAM, INK, .22)}" d="M52 ${y - 11}h${bw}v10h${-bw}z"/>${T(a, 204, y, 17, 'mono', INK, 'end')}<path class="hide" style="animation-delay:${i * .22}s;transform-origin:118px 0" fill="${INK}" d="M118 ${y - 18}h90v24h-90z"/><g class="ok" style="animation-delay:${i * .22}s;transform-origin:229px ${y - 6}px"><circle cx="229" cy="${y - 6}" r="12" fill="${TEAL}"/><path fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" d="M223 ${y - 6}l5 5l8 -9"/></g>`
  }).join('')
  half(5, '3-dop', INK, CREAM,
    cable('M-10 510H305Q340 510 340 535V550', 1.3) + `<path d="M140 474V506" stroke="${CREAM}" stroke-width="13"/>` + solid(36, 352, 212, 126, 14, CREAM) + rows +
    `<g class="shuf">${solid(290, 416, 62, 62, 17, PINK)}<path fill="${INK}" d="M299 433h44v15h-44z"/></g>`,
    `.hide{animation:hide 7s infinite}@keyframes hide{0%,10%{transform:scaleX(0)}18%,94%{transform:scaleX(1)}100%{transform:scaleX(0)}}
.ok{animation:ok 7s infinite}@keyframes ok{0%,24%{transform:scale(0)}28%{transform:scale(1.25)}31%,94%{transform:scale(1)}100%{transform:scale(0)}}
.shuf{animation:shuf 3.5s ease-in-out infinite}@keyframes shuf{50%{transform:translateX(5px)}}`)
}
{ // Rain Trade: the market is two glasses in the rain
  const glass = (x, label, cls, id) => `<clipPath id="${id}"><path d="M${x} 178h76v146h-76z"/></clipPath><g clip-path="url(#${id})"><g class="${cls}"><path fill="#8FD8FF" d="M${x} 246h76v160h-76z"/><path fill="#D6F1FF" d="M${x} 246h76v7h-76z"/></g></g><path fill="none" stroke="${CREAM}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round" d="M${x} 176v150h76v-150"/>${T(label, x + 38, 358, 24, 'big', CREAM, 'middle')}`
  const drops = [[34, 0], [54, .5], [76, .25], [286, .1], [306, .62], [326, .36], [372, .75]].map(([x, t]) => `<path class="rain" style="animation-delay:${-t}s" d="M${x} -30v22"/>`).join('') +
    [[122, .15], [148, .55], [212, .35], [238, .7]].map(([x, t]) => `<path class="rain2" style="animation-delay:${-t}s" d="M${x} -30v22"/>`).join('')
  const seg = [[-78, -39, YELLOW], [-39, 0, HOT], [0, 39, YELLOW], [39, 78, HOT]].map(([a, b, c]) => { const q = v => `${180 + v * (Math.abs(v) > 50 ? .9 : 1)} ${Math.abs(v) > 50 ? 112 : 128}`; return `<path fill="${c}" d="M180 104Q${q(a)} ${180 + a} 170Q${180 + (a + b) / 2} 153 ${180 + b} 170Q${q(b)} 180 104z"/>` }).join('')
  project(2, '4-rain-trade', COBALT, CREAM, 'right',
    `<g stroke="#8FD8FF" stroke-width="5" stroke-linecap="round">${drops}</g>` + glass(18, 'YES', 'yes', 'g1') + glass(266, 'NO', 'no', 'g2') +
    cable('M180 -30V106') + cable(exit(180, 320, 740), 1.3) +
    guy(140, 256, 70, ORANGE, { look: -.02 }) + `<path d="M180 112V246" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><g stroke="${INK}" stroke-width="4" stroke-linejoin="round">${seg}</g>`,
    `.rain{animation:rain .85s linear infinite}@keyframes rain{to{transform:translateY(300px)}}.rain2{animation:rain2 .85s linear infinite}@keyframes rain2{45%,100%{transform:translateY(150px);opacity:1}46%,100%{opacity:0}}
.yes{animation:lvl 7s ease-in-out infinite}.no{transform:translateY(34px);animation:lvl 7s -3.5s ease-in-out infinite}@keyframes lvl{0%,100%{transform:translateY(-34px)}50%{transform:translateY(38px)}}`, 54)
}

{ // Gems: a launchpad, taken literally
  const X = 606, gem = `<g stroke="${INK}" stroke-width="4" stroke-linejoin="round"><path fill="${TEAL}" d="M${X - 52} 212L${X - 30} 184H${X + 30}L${X + 52} 212L${X} 280z"/><path fill="${mix(TEAL, '#FFFFFF', .6)}" d="M${X - 52} 212L${X - 30} 184L${X - 18} 212zM${X - 18} 212L${X} 184L${X + 18} 212z"/><path fill="${mix(TEAL, INK, .28)}" d="M${X + 18} 212H${X + 52}L${X} 280z"/><path fill="none" d="M${X - 52} 212H${X + 52}M${X - 18} 212L${X} 280L${X + 18} 212L${X + 30} 184"/></g>`
  const flame = `<g class="flame"><path fill="${HOT}" stroke="${INK}" stroke-width="4" stroke-linejoin="round" d="M${X - 20} 262Q${X - 26} 300 ${X} 330Q${X + 26} 300 ${X + 20} 262L${X} 284z"/><path fill="${YELLOW}" d="M${X - 8} 284Q${X - 9} 300 ${X} 312Q${X + 9} 300 ${X + 8} 284L${X} 291z"/></g>`
  const lights = [0, 1, 2].map(k => `<circle class="lamp l${k}" cx="${X - 34 + k * 28}" cy="321" r="7" fill="${HOT}" stroke="${INK}" stroke-width="3"/>`).join('')
  project(3, '5-gems', ORANGE, INK, 'left',
    cable('M740 -30V286Q740 321 705 321H660') + cable(exit(600, 330, 360), 1.3) +
    solid(528, 302, 144, 38, 24, CREAM) + lights + `<g class="fly">${flame}${gem}</g>` +
    `<g class="gasp">${guy(440, 282, 58, PINK, { look: .12 })}</g>`,
    `.fly{animation:fly 5s infinite}@keyframes fly{0%,30%{transform:translate(0,0)}32%,36%{transform:translate(-2px,0)}34%,38%{transform:translate(2px,-3px);animation-timing-function:cubic-bezier(.6,0,.9,.5)}56%{transform:translate(0,-420px);animation-timing-function:step-end}68%{transform:translate(0,-420px);animation-timing-function:cubic-bezier(.3,.6,.5,1)}82%,100%{transform:translate(0,0)}}
.flame{opacity:0;animation:flame 5s infinite}@keyframes flame{0%,31%{opacity:0}32%,56%{opacity:1}57%,100%{opacity:0}}
.lamp{animation:lamp 5s infinite}.l1{animation-delay:.4s}.l2{animation-delay:.8s}@keyframes lamp{0%,6%{fill:${CREAM}}7%,50%{fill:${HOT}}51%,100%{fill:${CREAM}}}
.gasp{animation:gasp 5s infinite}@keyframes gasp{0%,36%,60%,100%{transform:translateY(0)}42%,54%{transform:translateY(-16px)}48%{transform:translateY(0)}}`)
}

// ---------- block 6: how I work ----------
{
  const b = chain[6], p = para(b.text, 44, 146, 660, 25, 33)
  const g = 322 - 11
  const crew = [YELLOW, TEAL, COBALT, ORANGE, YELLOW, TEAL].map((c, i) => `<g class="march" style="animation-delay:${(i * .11).toFixed(2)}s">${guy(478 - i * 66, g - 40, 40, c, { sw: 3.5, look: .12, delay: i * .8, fill: c === COBALT ? CREAM : INK })}</g>`).join('')
  page('6-workflow', 800, 360, CREAM,
    cable('M740 0V287Q740 322 705 322H95Q60 322 60 350V360') + stamp(b, 44, 50) + T(b.title, 42, 104, 37, 'big') + p.svg +
    `<g class="march" style="animation-delay:-.13s">${guy(556, g - 70, 70, PINK, { look: .12 })}</g>` + crew,
    `.march{animation:march .9s infinite}@keyframes march{0%,100%{transform:translateY(0);animation-timing-function:cubic-bezier(.2,.7,.4,1)}35%{transform:translateY(-13px) rotate(.01deg);animation-timing-function:cubic-bezier(.6,0,.8,.3)}65%{transform:translateY(0)}}`)
}

// ---------- block 7: the stack, stacked ----------
{
  const b = chain[7], layers = b.text.split(' | ').map(l => l.split(': '))
  const look = [[PINK, 40], [TEAL, 28], [ORANGE, 46], [CREAM, 32], [COBALT, 40]]
  const h = 78, y0 = 176, out = []
  for (let i = layers.length - 1; i >= 0; i--) {
    const [c, x] = look[i], y = y0 + i * h, fg = c === COBALT ? CREAM : INK
    const L = wrap(layers[i][1].replace('REST APIs', 'REST\u00a0APIs'), 452, 23).map(l => l.replace('\u00a0', ' ')), ty = y + h / 2 + 8 - (L.length - 1) * 14
    out.push(`<g class="squash" style="animation-delay:${(i * .05).toFixed(2)}s">${solid(x, y, 696, h, 20, c)}${T(layers[i][0], x + 22, y + h / 2 + 9, 25, 'big', fg)}${L.map((l, k) => T(l, x + 222, ty + k * 28, 23, 'body', fg)).join('')}</g>`)
  }
  page('7-stack', 800, 610, YELLOW,
    cable('M60 0V166') + cable('M400 560V610', 1.3) + out.join('') + stamp(b, 98, 50) + T(b.title, 96, 112, 50, 'big') +
    `<g class="jump">${guy(610, y0 - 10 - 64, 64, PINK, { look: -.08 })}</g>`,
    `.jump{animation:jump 2s infinite}@keyframes jump{0%,100%{transform:translateY(0);animation-timing-function:cubic-bezier(.2,.7,.4,1)}40%{transform:translateY(-68px);animation-timing-function:cubic-bezier(.6,0,.8,.3)}80%{transform:translateY(0)}}
.squash{animation:squash 2s infinite}@keyframes squash{0%,79%,100%{transform:translateY(0)}84%{transform:translateY(5px)}90%{transform:translateY(-1px)}}`)
}

// ---------- block 8: pending ----------
{
  const p = para(PENDING.text, 44, 186, 440, 25, 33, CREAM), x = 588, y = 178, s = 104, d = 29
  const ghost = `<g class="ants" fill="none" stroke="${CREAM}" stroke-width="4" stroke-linejoin="round"><path d="M${x} ${y}h${s}v${s}h${-s}z"/><path d="M${x} ${y}l${d} ${-d}h${s}v${s}l${-d} ${d}"/><path d="M${x + s} ${y}l${d} ${-d}"/></g>${eyes(x, y, s, { fill: CREAM, look: -.04 })}`
  const plug = `<g class="sway"><path d="M646 122v18M662 122v18" stroke="${CREAM}" stroke-width="6" stroke-linecap="round"/><path fill="${ORANGE}" stroke="${INK}" stroke-width="4" stroke-linejoin="round" d="M634 88h40v24q0 12 -12 12h-16q-12 0 -12 -12z"/></g>`
  const sparks = `<g class="spark" stroke="${YELLOW}" stroke-width="5" stroke-linecap="round"><path d="M622 132l-12 -8M686 132l12 -8M618 114l-13 2M690 114l13 2"/></g>`
  page('8-pending', 800, 320, INK,
    cable('M400 0V24Q400 59 435 59H619Q654 59 654 90') + plug + sparks + ghost +
    T('BLOCK 8', 44, 50, 19, 'big', CREAM) + T('pending', 44 + width('BLOCK 8', 'big', 19) + 14, 49, 19, 'mono', CREAM) + T(PENDING.title, 42, 136, 42, 'big', CREAM) + p.svg,
    `.ants{stroke-dasharray:12 9;animation:ants 1.2s linear infinite}@keyframes ants{to{stroke-dashoffset:-21}}.spark{animation:spark 1.7s infinite}@keyframes spark{0%,8%,16%,60%,68%{opacity:1}4%,12%,20%,56%,64%,72%,100%{opacity:0}}`)
}
// ---------- sockets: three links, one row ----------
;[['email', 'Email', ORANGE], ['linkedin', 'LinkedIn', TEAL], ['peerlist', 'Peerlist', PINK]].forEach(([n, l, c], i) => {
  const W = 267, H = 132, x = [44, 28, 12][i], w = 200, r = 20
  const shape = i === 0 ? `M0 0H${W}V${H}H${r}Q0 ${H} 0 ${H - r}z` : i === 2 ? `M0 0H${W}V${H - r}Q${W} ${H} ${W - r} ${H}H0z` : `M0 0H${W}V${H}H0z`
  page(`9-${n}`, W, H, INK, solid(x, 30, w, 64, 14, c) + T(l, x + w / 2, 72, 28, 'big', INK, 'middle'), '', `<path fill="${INK}" d="${shape}"/>`)
})
console.table(chain.map(b => ({ block: b.index, title: b.title, nonce: b.nonce, hash: b.hash.slice(0, 16) })))
