/* lib/techReveal.js (added 2026-12-12)
   Scroll animation for every page (started once in pages/_app.js).

   As you scroll down any page, headings, paragraphs, lists, tables,
   pictures and cards switch on like machinery the first time they come
   into view (2026-12-13, robotic version):
     • headings decode in Matrix style — random code characters settle
       into the real words — then keep a light running along their base
     • cards and boxes open like shutters from the centre, with a brief
       cyan flash on their border
     • text blocks and pictures print in from the top, one after another

   What is already on screen when a page opens (the introduction) is left
   still. Parts of the site with their own animation are left alone: the
   navigation, the footer, the home-page hero, anything already using
   .fade-up (home-page sections) or data-reveal (Services page), and
   anything inside an element marked data-no-tx.

   Nothing is hidden without JavaScript, and nothing at all happens with
   "reduce motion" turned on. The styles are in styles/globals.css
   (search for TECH REVEAL). */

const PICK = [
  'h2', 'h3', 'p', 'ul', 'ol', 'table', 'form', 'figure', 'img', 'video', 'iframe', 'pre', 'blockquote',
  '.steel-card', '.sec-tag', '.sec-title', '.sec-body',
  '[class*="card" i]', '[class*="box" i]', '[class*="step" i]', '[class*="panel" i]', '[class*="item" i]', '[class*="tile" i]',
].join(',')

const SKIP = 'header, nav, footer, #top, .fade-up, [data-reveal], [data-no-tx], [data-promo-bar], canvas, svg'

const CODE = 'アイウエオカキクケコサシスセソ0123456789ABCDEF#$%<>'

/* random characters that settle, left to right, into the real heading */
function decode(el) {
  if (el.childNodes.length !== 1 || el.firstChild.nodeType !== 3) return false
  const node = el.firstChild
  const final = node.data
  if (!final.trim() || final.length > 90) return false
  const t0 = performance.now()
  const dur = Math.min(1100, 380 + final.length * 22)
  const step = () => {
    if (el.firstChild !== node) return
    const u = Math.min(1, (performance.now() - t0) / dur)
    const keep = Math.floor(final.length * u)
    let s = final.slice(0, keep)
    for (let i = keep; i < final.length; i++) s += final[i] === ' ' ? ' ' : CODE[Math.floor(Math.random() * CODE.length)]
    node.data = u < 1 ? s : final
    if (u < 1) requestAnimationFrame(step)
  }
  requestAnimationFrame(step)
  return true
}

const isCardLike = (el) => /card|box|step|panel|tile/i.test(el.className && typeof el.className === 'string' ? el.className : '')

export function setupTechReveal() {
  if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') return () => {}
  try { if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {} } catch (e) { return () => {} }

  const main = document.querySelector('main') || document.body
  const vh = window.innerHeight

  /* the outermost matching elements only, so a card comes in as one piece */
  const all = Array.from(main.querySelectorAll(PICK))
  const chosen = []
  const chosenSet = new Set()
  for (const el of all) {
    if (el.closest(SKIP)) continue
    if (el.classList.contains('tx-done')) continue
    let p = el.parentElement
    let inside = false
    while (p && p !== main) { if (chosenSet.has(p)) { inside = true; break } p = p.parentElement }
    if (inside) continue
    const r = el.getBoundingClientRect()
    if (!r.width || !r.height) continue
    /* the introduction (on screen when the page opens) stays still */
    if (r.top < vh * 0.9 && r.bottom > 0) { el.classList.add('tx-done'); continue }
    chosen.push(el)
    chosenSet.add(el)
  }

  const io = new IntersectionObserver((entries) => {
    let k = 0
    entries.forEach((en) => {
      if (!en.isIntersecting) return
      const el = en.target
      io.unobserve(el)
      el.style.setProperty('--tx-d', Math.min(k, 6) * 70 + 'ms')
      k += 1
      el.classList.remove('tx-wait')
      if (el.classList.contains('tx-h') && decode(el)) el.classList.add('tx-dec')
      el.classList.add('tx-in')
      const done = () => { el.classList.remove('tx-in'); el.classList.add('tx-done'); el.style.removeProperty('--tx-d') }
      el.addEventListener('animationend', done, { once: true })
      setTimeout(done, 2500)
    })
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' })

  chosen.forEach((el) => {
    const tag = el.tagName
    el.classList.add('tx-wait', tag === 'H2' || tag === 'H3' || el.classList.contains('sec-title') ? 'tx-h' : isCardLike(el) || el.classList.contains('steel-card') ? 'tx-card' : 'tx-up')
    io.observe(el)
  })

  /* safety: never leave anything hidden */
  const safety = setTimeout(() => {
    document.querySelectorAll('.tx-wait').forEach((el) => { el.classList.remove('tx-wait'); el.classList.add('tx-done') })
  }, 90000)

  return () => {
    io.disconnect()
    clearTimeout(safety)
    document.querySelectorAll('.tx-wait').forEach((el) => { el.classList.remove('tx-wait'); el.classList.add('tx-done') })
  }
}
