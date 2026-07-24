export const PAGE_COUNT = 19

export const PAGE_URLS = Array.from(
  { length: PAGE_COUNT },
  (_, i) => `/pages/page-${String(i + 1).padStart(2, '0')}.jpg`,
)

/** Last PDF page is the physical back cover, not a flip leaf */
export const BACK_COVER_PAGE = PAGE_COUNT
/** Pages that turn as leaves (front cover through last interior) */
export const FLIP_PAGE_COUNT = PAGE_COUNT - 1

/** Landscape letter aspect from the PDF (792 × 612) */
export const PAGE_ASPECT = 792 / 612
export const PAGE_HEIGHT = 2.15
export const PAGE_WIDTH = PAGE_HEIGHT * PAGE_ASPECT

/**
 * Keep sheet thickness thinner than STACK_GAP so pages never interpenetrate.
 * That was the main cause of wrong “z-index” on early spreads.
 */
export const PAGE_THICKNESS = 0.0005
export const COVER_THICKNESS = 0.0012
export const STACK_GAP = 0.004

/** Number of physical leaves (front+back faces) from flip pages only */
export const LEAF_COUNT = Math.ceil(FLIP_PAGE_COUNT / 2)

export function leafFrontPage(leafIndex: number): number {
  return leafIndex * 2
}

export function leafBackPage(leafIndex: number): number | null {
  const page = leafIndex * 2 + 1
  return page < FLIP_PAGE_COUNT ? page : null
}

/** 1-based page with the “shortest history of the universe” essay */
export const HISTORY_PAGE = 16

export function isHistorySpread(pages: number[]): boolean {
  return pages.includes(HISTORY_PAGE)
}

/** Visible 1-based page numbers for the current open spread */
export function visiblePages(currentLeaf: number, isOpen: boolean): number[] {
  if (!isOpen || currentLeaf === 0) return [1]
  if (currentLeaf >= LEAF_COUNT) return [BACK_COVER_PAGE]
  const left = currentLeaf * 2
  const right = currentLeaf * 2 + 1
  if (right > FLIP_PAGE_COUNT) return [left]
  return [left, right]
}
