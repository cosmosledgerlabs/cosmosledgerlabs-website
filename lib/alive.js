/* lib/alive.js (added 2026-12-14)
   The "alive" layer: interactive touches on every page, started once in
   pages/_app.js next to the scroll animation (lib/techReveal.js).

   On computers (a mouse or trackpad):
     • cards tilt towards the pointer in 3D, a soft light follows the
       pointer inside them and a light runs round their border
     • buttons are magnetic: they lean towards the pointer when it comes
       near, and spring back when it leaves
     • a faint circuit grid lights up around the pointer, across the page
   Everywhere (phones too):
     • a ring of light ripples out wherever you click or tap
     • tapping a card lights it up where you touched it
     • cards on screen take turns giving a short pulse of light, so the
       page never sits completely still
     • step numbers (01, 02 …) count up in code when they come into view
     • HOW WE WORK: a light travels along the five steps and lights each
       one in turn while the section is on screen
     • the contact buttons glow one after another, like a wave

   Light on the page: all movement is done by the browser's own animation
   (CSS); the script only sets a few numbers when the pointer moves.
   Nothing happens with "reduce motion" turned on, and the admin pages are
   left alone (NO_TECH in pages/_app.js). Styles: styles/globals.css,
   search for ALIVE LAYER. */

const CARDS = [
  '[class*="Sections_card__"]', '[class*="Sections_wfBox"]', '[class*="Sections_secBox__"]',
  '[class*="Sections_steelCard"]', '[class*="Sections_secAudit__"]',
  '[class*="Services_processCard"]', '[class*="Services_steelCard"]',
  '[class*="Flow_howCard__"]', '[class*="Pay_detailCard"]', '[class*="Pay_orderCard"]', '[class*="Pay_totalCard"]',
  '[class*="Legal_card__"]', '.steel-card',
].join(',')

const BUTTONS = [
  '[class*="Hero_bp__"]', '[class*="Hero_bs__"]',
  '.channelBtn', '.btn-primary', '.btn-secondary', '[class*="_btn__"]', '[class*="Btn__"]', '[class*="_cta"]',
].join(',')

const NUMS = '[class*="Sections_wfNum"], [class*="Sections_secNum"]'
const FLOW = '[class*="Sections_wfGrid"]'
const CODE = '0123456789ABCDEF#$%<>'

export function setupAlive() {
  if (typeof window === 'undefined') return () => {}
  try { if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {} } catch (e) { return () => {} }

  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
  const offs = []
  const on = (t, ev, fn, o) => { t.addEventListener(ev, fn, o); offs.push(() => t.removeEventListener(ev, fn, o)) }
  const timers = []
  const root = document.documentElement
  root.classList.add('al-on')

  /* ---------- cards ---------- */
  const seen = new WeakSet()
  const cards = new Set()
  let io = null

  function enhanceCard(el) {
    if (seen.has(el) || el.closest('[data-no-tx], header, nav, footer, #top')) return
    seen.add(el)
    cards.add(el)
    el.classList.add('al-card')
    if (getComputedStyle(el).position === 'static') el.classList.add('al-rel')
    const fx = document.createElement('span')
    fx.className = 'al-fx'
    fx.setAttribute('aria-hidden', 'true')
    el.appendChild(fx)
    if (el.parentElement) el.parentElement.classList.add('al-persp')
    if (io) io.observe(el)
  }

  function enhanceNums(scope) {
    scope.querySelectorAll(NUMS).forEach((el) => {
      if (seen.has(el)) return
      seen.add(el)
      if (io) io.observe(el)
    })
  }

  function enhanceFlow(scope) {
    scope.querySelectorAll(FLOW).forEach((el) => {
      if (seen.has(el)) return
      seen.add(el)
      el.classList.add('al-flow')
      const run = document.createElement('span')
      run.className = 'al-run'
      run.setAttribute('aria-hidden', 'true')
      el.appendChild(run)
      if (io) io.observe(el)
    })
  }

  function enhanceButtons(scope) {
    scope.querySelectorAll(BUTTONS).forEach((el, i) => {
      if (seen.has(el)) return
      seen.add(el)
      el.classList.add('al-mag')
      if (el.classList.contains('channelBtn')) el.style.setProperty('--al-i', String(i % 12))
    })
  }

  function scan() {
    const main = document.querySelector('main') || document.body
    main.querySelectorAll(CARDS).forEach(enhanceCard)
    enhanceNums(main)
    enhanceFlow(main)
    enhanceButtons(document)
  }

  /* numbers count up in code; the step flow runs while on screen */
  const visible = new Set()
  if (typeof IntersectionObserver !== 'undefined') {
    io = new IntersectionObserver((es) => {
      es.forEach((e) => {
        const el = e.target
        if (e.isIntersecting) visible.add(el); else visible.delete(el)
        if (e.isIntersecting && el.matches(NUMS) && !el.dataset.alDone) {
          el.dataset.alDone = '1'
          countUp(el)
        }
      })
    }, { threshold: 0.25 })
  }

  function countUp(el) {
    if (el.childNodes.length !== 1 || el.firstChild.nodeType !== 3) return
    const node = el.firstChild
    const final = node.data
    const t0 = performance.now()
    const dur = 700
    const step = () => {
      if (el.firstChild !== node) return
      const u = Math.min(1, (performance.now() - t0) / dur)
      const keep = Math.floor(final.length * u)
      let s = final.slice(0, keep)
      for (let i = keep; i < final.length; i++) s += CODE[Math.floor(Math.random() * CODE.length)]
      node.data = u < 1 ? s : final
      if (u < 1) requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }

  scan()
  let mo = null
  if (typeof MutationObserver !== 'undefined') {
    let t = 0
    mo = new MutationObserver(() => { clearTimeout(t); t = setTimeout(scan, 250) })
    mo.observe(document.body, { childList: true, subtree: true })
    offs.push(() => clearTimeout(t))
  }

  /* HOW WE WORK: light each step in turn while the section is on screen */
  let flowStep = 0
  timers.push(setInterval(() => {
    document.querySelectorAll('.al-flow').forEach((g) => {
      if (!visible.has(g) || document.hidden) return
      const boxes = [...g.children].filter((c) => c.classList.contains('al-card'))
      if (!boxes.length) return
      const k = flowStep % boxes.length
      boxes.forEach((b, i) => { if (i === k) b.setAttribute('data-al-lit', ''); else b.removeAttribute('data-al-lit') })
      g.style.setProperty('--al-k', String(k))
      g.style.setProperty('--al-n', String(boxes.length))
    })
    flowStep++
  }, 1400))

  /* a card on screen pulses now and then, so the page never sits still */
  timers.push(setInterval(() => {
    if (document.hidden) return
    const vh = window.innerHeight
    const list = [...cards].filter((c) => {
      if (!c.isConnected) return false
      const r = c.getBoundingClientRect()
      return r.bottom > 60 && r.top < vh - 60 && r.width > 0
    })
    if (!list.length) return
    const c = list[Math.floor(Math.random() * list.length)]
    c.classList.remove('al-ping')
    void c.offsetWidth
    c.classList.add('al-ping')
    setTimeout(() => c.classList.remove('al-ping'), 1300)
  }, 4200))   /* 2026-12-14: less often (was every 2.3s) */

  /* ---------- pointer ---------- */
  const glow = document.createElement('div')
  glow.className = 'al-grid'
  glow.setAttribute('aria-hidden', 'true')
  document.body.appendChild(glow)

  let active = null
  let raf = 0
  let px = 0, py = 0

  function setCard(card, x, y) {
    const r = card.getBoundingClientRect()
    const lx = x - r.left, ly = y - r.top
    card.style.setProperty('--al-x', lx.toFixed(0) + 'px')
    card.style.setProperty('--al-y', ly.toFixed(0) + 'px')
    if (fine && r.width < 760 && r.height < 520) {
      const dx = (lx / r.width - 0.5) * 2, dy = (ly / r.height - 0.5) * 2
      const ang = Math.min(1, Math.hypot(dx, dy)) * 7
      card.style.rotate = `${(-dy).toFixed(3)} ${dx.toFixed(3)} 0 ${ang.toFixed(2)}deg`
    }
  }
  function leaveCard(card) {
    card.removeAttribute('data-al-hot')
    card.style.rotate = ''
  }

  const mags = new Set()
  function frame() {
    raf = 0
    glow.style.setProperty('--al-gx', px + 'px')
    glow.style.setProperty('--al-gy', py + 'px')
    const el = document.elementFromPoint(px, py)
    const card = el && el.closest ? el.closest('.al-card') : null
    if (card !== active) {
      if (active) leaveCard(active)
      active = card
      if (card) card.setAttribute('data-al-hot', '')
    }
    if (card) setCard(card, px, py)
    /* magnetic buttons: lean towards the pointer within 70px */
    document.querySelectorAll('.al-mag').forEach((b) => {
      const r = b.getBoundingClientRect()
      if (r.bottom < -100 || r.top > window.innerHeight + 100) return
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2
      const dx = px - cx, dy = py - cy
      const reach = Math.max(r.width, r.height) / 2 + 70
      const d = Math.hypot(dx, dy)
      if (d < reach) {
        const f = (1 - d / reach) * 0.35
        b.style.translate = `${(dx * f).toFixed(1)}px ${(dy * f).toFixed(1)}px`
        mags.add(b)
      } else if (mags.has(b)) {
        b.style.translate = ''
        mags.delete(b)
      }
    })
  }

  if (fine) {
    root.classList.add('al-fine')
    on(window, 'pointermove', (e) => {
      if (e.pointerType === 'touch') return
      px = e.clientX; py = e.clientY
      glow.classList.add('al-show')
      if (!raf) raf = requestAnimationFrame(frame)
    }, { passive: true })
    on(document, 'pointerleave', () => { glow.classList.remove('al-show'); if (active) { leaveCard(active); active = null } })
    on(window, 'scroll', () => { if (!raf && glow.classList.contains('al-show')) raf = requestAnimationFrame(frame) }, { passive: true })
  }

  /* ripple on every click / tap; tapping a card lights it where touched */
  on(window, 'pointerdown', (e) => {
    const r = document.createElement('span')
    r.className = 'al-ripple'
    r.setAttribute('aria-hidden', 'true')
    r.style.left = e.clientX + 'px'
    r.style.top = e.clientY + 'px'
    document.body.appendChild(r)
    setTimeout(() => r.remove(), 800)
    if (e.pointerType === 'touch') {
      const card = e.target && e.target.closest ? e.target.closest('.al-card') : null
      if (card) {
        setCard(card, e.clientX, e.clientY)
        card.setAttribute('data-al-hot', '')
        setTimeout(() => leaveCard(card), 900)
      }
    }
  }, { passive: true })

  return () => {
    offs.forEach((f) => f())
    timers.forEach((t) => clearInterval(t))
    if (raf) cancelAnimationFrame(raf)
    if (mo) mo.disconnect()
    if (io) io.disconnect()
    glow.remove()
    mags.forEach((b) => { b.style.translate = '' })
    cards.forEach((c) => {
      c.classList.remove('al-card', 'al-rel', 'al-ping')
      c.style.rotate = ''
      const fx = c.querySelector(':scope > .al-fx')
      if (fx) fx.remove()
    })
    document.querySelectorAll('.al-run').forEach((n) => n.remove())
    document.querySelectorAll('.al-flow').forEach((n) => n.classList.remove('al-flow'))
    document.querySelectorAll('.al-mag').forEach((n) => n.classList.remove('al-mag'))
    root.classList.remove('al-on', 'al-fine')
  }
}
