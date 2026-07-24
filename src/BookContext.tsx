import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'

export type FlipOptions = {
  duration?: number
}

type FlipFn = (to: number, options?: FlipOptions) => Promise<void>

type BookContextValue = {
  currentLeaf: number
  isAnimating: boolean
  isOpen: boolean
  totalLeaves: number
  flipNext: () => void
  flipPrev: () => void
  closeBook: () => void
  registerLeaf: (index: number, flip: FlipFn) => void
}

const BookContext = createContext<BookContextValue | null>(null)

export function BookProvider({
  totalLeaves,
  children,
}: {
  totalLeaves: number
  children: ReactNode
}) {
  const [currentLeaf, setCurrentLeaf] = useState(0)
  const [isAnimating, setAnimating] = useState(false)
  const [isOpen, setIsOpen] = useState(false)

  const flippers = useRef(new Map<number, FlipFn>())
  const leafRef = useRef(0)
  const animRef = useRef(false)

  const registerLeaf = useCallback((index: number, flip: FlipFn) => {
    flippers.current.set(index, flip)
  }, [])

  const flipNext = useCallback(() => {
    if (animRef.current) return
    const leaf = leafRef.current

    // At the end, "next" closes the book
    if (leaf >= totalLeaves) {
      // inline close without depending on closeBook identity
      animRef.current = true
      setAnimating(true)
      void (async () => {
        while (leafRef.current > 0) {
          const target = leafRef.current - 1
          const flip = flippers.current.get(target)
          if (flip) await flip(0, { duration: 0.28 })
          leafRef.current = target
          setCurrentLeaf(target)
        }
        leafRef.current = 0
        setCurrentLeaf(0)
        setIsOpen(false)
        animRef.current = false
        setAnimating(false)
      })()
      return
    }

    const flip = flippers.current.get(leaf)
    if (!flip) return

    animRef.current = true
    setAnimating(true)
    setIsOpen(true)

    void flip(Math.PI)
      .then(() => {
        leafRef.current = leaf + 1
        setCurrentLeaf(leaf + 1)
      })
      .finally(() => {
        animRef.current = false
        setAnimating(false)
      })
  }, [totalLeaves])

  const flipPrev = useCallback(() => {
    if (animRef.current) return
    const leaf = leafRef.current
    if (leaf <= 0) {
      setIsOpen(false)
      return
    }

    const target = leaf - 1
    const flip = flippers.current.get(target)
    if (!flip) return

    animRef.current = true
    setAnimating(true)

    void flip(0)
      .then(() => {
        leafRef.current = target
        setCurrentLeaf(target)
        if (target === 0) setIsOpen(false)
      })
      .finally(() => {
        animRef.current = false
        setAnimating(false)
      })
  }, [])

  const closeBook = useCallback(() => {
    if (animRef.current) return
    if (leafRef.current <= 0) {
      setIsOpen(false)
      return
    }

    const run = async () => {
      animRef.current = true
      setAnimating(true)

      while (leafRef.current > 0) {
        const target = leafRef.current - 1
        const flip = flippers.current.get(target)
        if (flip) {
          try {
            await flip(0, { duration: 0.28 })
          } catch {
            // keep closing
          }
        }
        leafRef.current = target
        setCurrentLeaf(target)
      }

      leafRef.current = 0
      setCurrentLeaf(0)
      setIsOpen(false)
      animRef.current = false
      setAnimating(false)
    }

    void run()
  }, [])

  const value = useMemo(
    () => ({
      currentLeaf,
      isAnimating,
      isOpen,
      totalLeaves,
      flipNext,
      flipPrev,
      closeBook,
      registerLeaf,
    }),
    [
      currentLeaf,
      isAnimating,
      isOpen,
      totalLeaves,
      flipNext,
      flipPrev,
      closeBook,
      registerLeaf,
    ],
  )

  return <BookContext.Provider value={value}>{children}</BookContext.Provider>
}

export function useBook() {
  const ctx = useContext(BookContext)
  if (!ctx) throw new Error('useBook must be used within BookProvider')
  return ctx
}
