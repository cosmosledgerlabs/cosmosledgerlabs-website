/* components/TechInterface.js (added 2026-12-13)
   Interactive interface effects on every page (added once, in
   pages/_app.js), computers and phones alike unless noted:

     • HOVER HUD (computers): pointing at a card lights its border, a soft
       light follows the mouse across it and corner brackets slide in;
       pointing at a button or link gives it a glow and a light sweep.
       It is one see-through layer drawn over the item, so no page's own
       styles are touched.
     • CURSOR RING (computers): a thin ring trails the mouse and opens up
       over anything clickable. The normal mouse pointer stays as it is.
     • INTERFACE FRAME (computers): the screen is framed like the display
       of an AI system — corner brackets, a depth scale on the left that
       slides as you scroll, live readouts on the right (time in UTC,
       how far down the page you are, signal bars, AI CORE status) and a
       system log along the bottom that lists the sections of the page as
       they are indexed. On phones only the corner brackets show.
     • PAGE TRANSITION: moving to another page plays a short digital wipe
       — scan bars sweep across and the address of the new page decodes
       in the middle — then the new page is revealed.

   Nothing here can be clicked or gets in the way of clicks. With "reduce
   motion" turned on none of it runs. Styles: styles/globals.css (search
   for TECH INTERFACE). */

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/router'

const CARD = '.steel-card, main [class*="card" i], main [class*="panel" i], main [class*="tile" i], main [class*="box" i], main figure'
const BTN = 'a, button, [role="button"], input[type="submit"]'
const CODE = 'アカサタナ01ABCDEF<>/#$%=+'

export default function TechInterface() {
  const router = useRouter()
  const hudRef = useRef(null)
  const ringRef = useRef(null)
  const dotRef = useRef(null)
  const [wipe, setWipe] = useState('off') // off | in | out
  const [wipeText, setWipeText] = useState('')
  const wipeTimer = useRef(0)

  /* hover HUD + cursor ring */
  useEffect(() => {
    let ok = false
    try {
      ok = window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    } catch (e) {}
    if (!ok) return undefined
    const hud = hudRef.current
    const ring = ringRef.current
    const dot = dotRef.current
    let target = null
    let kind = ''
    let mx = -100
    let my = -100
    let rx = -100
    let ry = -100
    let raf = 0
    let big = false

    const place = () => {
      if (!target || !hud) return
      const r = target.getBoundingClientRect()
      if (!r.width) return
      const pad = kind === 'card' ? 0 : 3
      hud.style.transform = 'translate(' + (r.left - pad) + 'px,' + (r.top - pad) + 'px)'
      hud.style.width = (r.width + pad * 2) + 'px'
      hud.style.height = (r.height + pad * 2) + 'px'
      hud.style.setProperty('--mx', (mx - r.left + pad) + 'px')
      hud.style.setProperty('--my', (my - r.top + pad) + 'px')
    }
    const loop = () => {
      raf = requestAnimationFrame(loop)
      rx += (mx - rx) * 0.22
      ry += (my - ry) * 0.22
      if (ring) ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px) scale(' + (big ? 1.7 : 1) + ')'
      if (dot) dot.style.transform = 'translate(' + mx + 'px,' + my + 'px)'
      place()
    }
    const onMove = (e) => {
      mx = e.clientX; my = e.clientY
      if (ring && ring.style.opacity !== '1') { rx = mx; ry = my; ring.style.opacity = '1'; dot.style.opacity = '1' }
      const el = e.target instanceof Element ? e.target : null
      const btn = el && el.closest(BTN)
      big = Boolean(btn)
      let next = null
      let nk = ''
      if (btn && !btn.closest('[data-no-tx]')) { next = btn; nk = 'btn' }
      else {
        /* the outermost card under the mouse that still fits on screen */
        let card = el && el.closest(CARD)
        while (card) {
          if (card.closest('header, nav, footer, [data-no-tx]')) { card = null; break }
          const r = card.getBoundingClientRect()
          if (r.width < window.innerWidth * 0.97 && r.height < window.innerHeight * 1.2) { next = card; nk = 'card' }
          card = card.parentElement ? card.parentElement.closest(CARD) : null
        }
      }
      if (next !== target) {
        target = next
        kind = nk
        if (!hud) return
        if (target) {
          const cs = window.getComputedStyle(target)
          hud.style.borderRadius = cs.borderRadius
          hud.className = 'tx-hud tx-hud-' + kind
          void hud.offsetWidth
          hud.classList.add('on')
          place()
        } else hud.classList.remove('on')
      }
    }
    const onLeave = () => {
      target = null
      if (hud) hud.classList.remove('on')
      if (ring) ring.style.opacity = '0'
      if (dot) dot.style.opacity = '0'
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  /* interface frame: clock, scroll depth, system log */
  const clockRef = useRef(null)
  const depthRef = useRef(null)
  const scaleRef = useRef(null)
  const logRef = useRef(null)
  useEffect(() => {
    let reduced = false
    try { reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches } catch (e) {}
    const pad = (n) => String(n).padStart(2, '0')
    const tick = () => {
      const d = new Date()
      if (clockRef.current) clockRef.current.textContent = pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()) + ':' + pad(d.getUTCSeconds()) + ' UTC'
    }
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      const u = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
      if (depthRef.current) depthRef.current.textContent = String(Math.round(u * 100)).padStart(3, '0') + '%'
      if (scaleRef.current) scaleRef.current.style.transform = 'translateY(' + (-(window.scrollY * 0.25) % 40) + 'px)'
    }
    /* the system log lists the headings of the page */
    let lines = []
    let li = 0
    const collect = () => {
      const hs = Array.from(document.querySelectorAll('main h1, main h2, main h3')).map((h) => (h.textContent || '').trim().toUpperCase()).filter(Boolean)
      lines = hs.length ? hs : ['COSMOS LEDGER LABS']
      li = 0
    }
    const pushLog = () => {
      const box = logRef.current
      if (!box || !lines.length) return
      const d = new Date()
      const ts = pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()) + ':' + pad(d.getUTCSeconds())
      const name = lines[li % lines.length]
      li += 1
      const verbs = ['INDEX', 'SCAN', 'VERIFY', 'RENDER', 'SYNC']
      const row = document.createElement('div')
      row.textContent = '[' + ts + '] ' + verbs[li % verbs.length] + ' // ' + (name.length > 42 ? name.slice(0, 42) + '…' : name) + ' … OK'
      box.appendChild(row)
      while (box.children.length > 3) box.removeChild(box.firstChild)
    }
    tick(); onScroll(); collect()
    const t1 = setInterval(tick, 1000)
    const t2 = reduced ? 0 : setInterval(pushLog, 1800)
    if (!reduced) pushLog()
    window.addEventListener('scroll', onScroll, { passive: true })
    const onRoute = () => setTimeout(() => { collect(); onScroll() }, 300)
    router.events.on('routeChangeComplete', onRoute)
    return () => {
      clearInterval(t1); if (t2) clearInterval(t2)
      window.removeEventListener('scroll', onScroll)
      router.events.off('routeChangeComplete', onRoute)
    }
  }, [router])

  /* page transition */
  useEffect(() => {
    let reduced = false
    try { reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches } catch (e) {}
    if (reduced) return undefined
    let started = 0
    let scr = 0
    const pathOf = (u) => String(u).split('?')[0].split('#')[0]
    const onStart = (url) => {
      if (pathOf(url) === router.asPath.split('?')[0].split('#')[0]) return
      clearTimeout(wipeTimer.current)
      clearInterval(scr)
      started = performance.now()
      const final = 'cosmos://' + (pathOf(url).replace(/^\//, '') || 'home')
      let n = 0
      scr = setInterval(() => {
        n += 1
        const keep = Math.min(final.length, n * 2)
        let s = final.slice(0, keep)
        for (let i = keep; i < final.length; i++) s += CODE[Math.floor(Math.random() * CODE.length)]
        setWipeText(s)
        if (keep >= final.length) clearInterval(scr)
      }, 30)
      setWipe('in')
    }
    const onDone = () => {
      const wait = Math.max(0, 420 - (performance.now() - started))
      clearTimeout(wipeTimer.current)
      wipeTimer.current = setTimeout(() => {
        setWipe('out')
        wipeTimer.current = setTimeout(() => setWipe('off'), 520)
      }, wait)
    }
    router.events.on('routeChangeStart', onStart)
    router.events.on('routeChangeComplete', onDone)
    router.events.on('routeChangeError', onDone)
    return () => {
      clearInterval(scr)
      router.events.off('routeChangeStart', onStart)
      router.events.off('routeChangeComplete', onDone)
      router.events.off('routeChangeError', onDone)
    }
  }, [router])

  return (
    <>
      <div className="tx-frame" aria-hidden="true">
        <i className="tx-fc tx-fc1" /><i className="tx-fc tx-fc2" /><i className="tx-fc tx-fc3" /><i className="tx-fc tx-fc4" />
        <div className="tx-rail-l">
          <span className="tx-rail-cap">DEPTH</span>
          <div className="tx-scale"><div ref={scaleRef} className="tx-scale-in" /></div>
          <span ref={depthRef} className="tx-rail-val">000%</span>
        </div>
        <div className="tx-rail-r">
          <span ref={clockRef}>00:00:00 UTC</span>
          <span>NODE // TORONTO</span>
          <span>43.65N · 79.38W</span>
          <span className="tx-sig">SIGNAL <b /><b /><b /><b /><b /></span>
          <span className="tx-core">AI CORE <i>ACTIVE</i></span>
        </div>
        <div ref={logRef} className="tx-log" />
      </div>
      <div ref={hudRef} className="tx-hud" aria-hidden="true"><i /><i /><i /><i /></div>
      <div ref={ringRef} className="tx-ring" aria-hidden="true" />
      <div ref={dotRef} className="tx-dot" aria-hidden="true" />
      {wipe !== 'off' ? (
        <div className={'tx-wipe tx-wipe-' + wipe} aria-hidden="true">
          <span className="tx-wipe-bars"><i /><i /><i /><i /><i /><i /></span>
          <span className="tx-wipe-txt">{wipeText}<b>_</b></span>
        </div>
      ) : null}
    </>
  )
}
