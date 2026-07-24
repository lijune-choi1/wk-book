import { useEffect, useMemo, useState } from 'react'
import { useBook } from '../BookContext'
import {
  LEAF_COUNT,
  PAGE_COUNT,
  isHistorySpread,
  visiblePages,
} from '../bookConfig'
import { textForPages } from '../pageTexts'
import './Overlay.css'

export function Overlay() {
  const {
    currentLeaf,
    isAnimating,
    isOpen,
    flipNext,
    flipPrev,
    closeBook,
  } = useBook()
  const [showText, setShowText] = useState(false)

  const pages = useMemo(
    () => visiblePages(currentLeaf, isOpen),
    [currentLeaf, isOpen],
  )
  const history = isHistorySpread(pages)
  const blob = useMemo(() => textForPages(pages), [pages])
  const canRead = isOpen && Boolean(blob)
  const canClose = isOpen || currentLeaf > 0

  useEffect(() => {
    // Auto-pull transcript on the history-of-the-universe spread
    setShowText(history)
  }, [currentLeaf, isOpen, history])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault()
        flipNext()
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        flipPrev()
      } else if (e.key === 'Escape') {
        e.preventDefault()
        if (showText) {
          setShowText(false)
          return
        }
        closeBook()
      } else if ((e.key === 't' || e.key === 'T') && isOpen) {
        e.preventDefault()
        setShowText((v) => !v)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [flipNext, flipPrev, closeBook, showText, isOpen])

  const pageLabel = (() => {
    if (!isOpen || currentLeaf === 0) return 'Cover'
    if (currentLeaf >= LEAF_COUNT) return 'Back cover'
    if (pages.length === 1) return `${pages[0]} / ${PAGE_COUNT}`
    return `${pages[0]}–${pages[1]} / ${PAGE_COUNT}`
  })()

  return (
    <div className={history ? 'overlay is-history' : 'overlay'}>
      <header className="overlay__top">
        <div className="overlay__brand">
          <span className="overlay__name">Li June Choi</span>
          <span className="overlay__meta">
            Creative Residency · Design Portfolio
          </span>
        </div>
        <div className="overlay__top-right">
          {canClose && (
            <button
              type="button"
              className="overlay__close"
              onClick={() => closeBook()}
              disabled={isAnimating}
            >
              Close book
            </button>
          )}
          <div className="overlay__mark" aria-hidden>
            W+K
          </div>
        </div>
      </header>

      {canRead && (
        <div className="overlay__center">
          {!showText ? (
            <button
              type="button"
              className="overlay__text-toggle"
              onClick={() => setShowText(true)}
            >
              Read text
            </button>
          ) : (
            <div
              className={history ? 'overlay__blob is-history' : 'overlay__blob'}
              key={pages.join('-')}
            >
              <button
                type="button"
                className="overlay__blob-close"
                onClick={() => setShowText(false)}
                aria-label="Hide text"
              >
                ×
              </button>
              <p>{blob}</p>
            </div>
          )}
        </div>
      )}

      <div className="overlay__hint">
        {!isOpen ? (
          <p>Drag to orbit · Click book or → to open</p>
        ) : history ? (
          <p>History of the universe · text opens with the cosmos</p>
        ) : currentLeaf >= LEAF_COUNT ? (
          <p>End · Click ✕ / Close book / Esc to close</p>
        ) : (
          <p>Drag to orbit · ← → pages · Esc closes</p>
        )}
      </div>

      <footer className="overlay__bottom">
        <div className="overlay__controls">
          <button
            type="button"
            className="overlay__btn"
            onClick={() => flipPrev()}
            disabled={isAnimating || (!isOpen && currentLeaf === 0)}
            aria-label="Previous page"
          >
            ←
          </button>
          <span className="overlay__page">{pageLabel}</span>
          <button
            type="button"
            className="overlay__btn"
            onClick={() => flipNext()}
            disabled={isAnimating}
            aria-label={
              currentLeaf >= LEAF_COUNT ? 'Close book' : 'Next page'
            }
          >
            {currentLeaf >= LEAF_COUNT ? '✕' : '→'}
          </button>
        </div>

        <div className="overlay__contact">
          <a href="mailto:lijcdesign001@gmail.com">lijcdesign001@gmail.com</a>
          <a
            href="https://lijune.cargo.site"
            target="_blank"
            rel="noreferrer"
          >
            lijune.cargo.site
          </a>
        </div>
      </footer>
    </div>
  )
}
