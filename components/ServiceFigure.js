/* components/ServiceFigure.js (added 2026-12-11)
   The picture of each service on the Services page, shown as a live
   "console window" in the same style as the Service Areas page:

     • top bar   — three lights, an address that types itself out
                   (starvelle://services/…) and the service number
     • screen    — the animated service picture (components/ServiceScene.js),
                   revealed by a scan wipe the first time it scrolls into
                   view, with a slow scan line and a light sweep over it.
                   On computers it tilts in 3D towards the mouse.
     • bottom    — the service's items scrolling past

   Animations run only while the picture is on screen. Visitors who have
   "reduce motion" turned on see the plain picture with no movement. */

import { useEffect, useRef, useState } from 'react'
import ServiceScene, { hasScene } from './ServiceScene'
import styles from './ServiceFigure.module.css'

export default function ServiceFigure({ n, path, label, src, width, height, alt, items = [] }) {
  const ref = useRef(null)
  const [seen, setSeen] = useState(false)
  const [visible, setVisible] = useState(false)
  const [armed, setArmed] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    if (typeof IntersectionObserver === 'undefined') { setSeen(true); setVisible(true); return undefined }
    /* the cover over the picture is only used once JavaScript is running,
       so the picture can never stay hidden */
    setArmed(true)
    const io = new IntersectionObserver((entries) => {
      const on = entries[0].isIntersecting
      setVisible(on)
      if (on) setSeen(true)
    }, { threshold: 0.2 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  /* 3D tilt towards the mouse (computers only, not with reduce motion) */
  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    let ok = false
    try {
      ok = window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
        !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    } catch (e) {}
    if (!ok) return undefined
    let raf = 0
    const move = (e) => {
      const r = el.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width - 0.5
      const y = (e.clientY - r.top) / r.height - 0.5
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        el.style.setProperty('--ry', (x * 8).toFixed(2) + 'deg')
        el.style.setProperty('--rx', (-y * 6).toFixed(2) + 'deg')
        el.style.setProperty('--mx', ((x + 0.5) * 100).toFixed(1) + '%')
        el.style.setProperty('--my', ((y + 0.5) * 100).toFixed(1) + '%')
      })
    }
    const leave = () => {
      cancelAnimationFrame(raf)
      el.style.setProperty('--ry', '0deg')
      el.style.setProperty('--rx', '0deg')
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(raf)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
    }
  }, [])

  const tick = (copy) => items.map((it, i) => (
    <span key={copy + i}><b>{n}.{i + 1}</b> {String(it).toUpperCase()} <i>●</i></span>
  ))

  return (
    <div className={styles.stage}>
      <figure
        ref={ref}
        className={styles.fig}
        data-armed={armed ? '1' : undefined}
        data-seen={seen ? '1' : undefined}
        data-visible={visible ? '1' : undefined}
      >
        <div className={styles.bar} aria-hidden="true">
          <span className={styles.lights}><i /><i /><i /></span>
          <span className={styles.path}>
            {seen ? <span className={styles.typed} style={{ '--n': path.length }}>{path}</span> : null}
          </span>
          <span className={styles.stat}><i />{label}</span>
        </div>

        <div className={styles.screen}>
          {/* 2026-12-11: the picture itself is animated (components/ServiceScene.js);
              the still picture is used only for a service without a scene */}
          {hasScene(n)
            ? <ServiceScene n={n} active={visible} label={alt} />
            : <img src={src} width={width} height={height} alt={alt} loading="lazy" decoding="async" />}
          <span className={styles.scan} aria-hidden="true" />
          <span className={styles.shine} aria-hidden="true" />
          <span className={styles.spot} aria-hidden="true" />
          <span className={styles.wipe} aria-hidden="true" />
        </div>

        {items.length ? (
          <div className={styles.foot} aria-hidden="true">
            <div className={styles.tk}>{tick('a')}{tick('b')}</div>
          </div>
        ) : null}
      </figure>
    </div>
  )
}
