import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useLang, t } from '../lib/i18n'
import LangToggle from './LangToggle'
import styles from './Nav.module.css'

export default function Nav() {
  const [open, setOpen] = useState(false)
  const { lang, choice, setLang, L } = useLang()
  const close = () => setOpen(false)

  /* 2026-12-29: while the phone menu is open, html.menu-open hides the chat
     button (styles/globals.css) so it does not cover the language list */
  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('menu-open', open)
    return () => root.classList.remove('menu-open')
  }, [open])

  return (
    <>
      <div className={styles.lightbar}></div>
      <nav className={styles.nav}>
        <Link href="/#top" className={styles.logo} onClick={close}>COSMOS LEDGER LABS</Link>
        <button
          className={`${styles.burger} ${open ? styles.burgerOpen : ''}`}
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? (L({ en: 'Close menu', zh: '關閉選單' })) : (L({ en: 'Open menu', zh: '開啟選單' }))}
          aria-expanded={open}
        >
          <span></span><span></span><span></span>
        </button>
        <div className={`${styles.links} ${open ? styles.linksOpen : ''}`}>
          <Link href="/services" onClick={close}>{t('nav', 'services', lang)}</Link>
          <Link href="/service-areas" onClick={close}>{t('nav', 'areas', lang)}</Link>
          <Link href="/about" onClick={close}>{t('nav', 'about', lang)}</Link>
          <Link href="/flow" onClick={close}>{t('nav', 'demo', lang)}</Link>
          <Link href="/#problem" onClick={close}>{t('nav', 'problem', lang)}</Link>
          <Link href="/payment" onClick={close}>{t('nav', 'payment', lang)}</Link>
          <Link href="/#contact" onClick={close}>{t('nav', 'contact', lang)}</Link>
          <LangToggle lang={choice} setLang={setLang} onChosen={close} />
        </div>
      </nav>
    </>
  )
}
