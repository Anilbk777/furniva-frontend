import { useCallback, useEffect, useRef, useState } from 'react'
import type { PointerEvent as ReactPointerEvent } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

import { IconButton } from 'src/components/ui/IconButton'
import { Modal, ModalContent } from 'src/components/ui/Modal'
import { cn } from 'src/lib/cn'

export interface LightboxImage {
  src: string
  alt: string
}

export interface ImageLightboxProps {
  images: LightboxImage[]
  open: boolean
  index: number
  onIndexChange: (index: number) => void
  onOpenChange: (open: boolean) => void
  title: string
  closeLabel: string
  previousLabel: string
  nextLabel: string
  counterLabel?: string
}

const swipeThreshold = 60

export function ImageLightbox({
  images,
  open,
  index,
  onIndexChange,
  onOpenChange,
  title,
  closeLabel,
  previousLabel,
  nextLabel,
  counterLabel,
}: ImageLightboxProps) {
  const [dragOffset, setDragOffset] = useState(0)
  const dragStart = useRef<number | null>(null)
  const dragOffsetRef = useRef(0)
  const total = images.length
  const safeIndex = total === 0 ? 0 : Math.min(Math.max(index, 0), total - 1)
  const current = images[safeIndex]
  const canNavigate = total > 1

  const resetDrag = useCallback(() => {
    dragStart.current = null
    dragOffsetRef.current = 0
    setDragOffset(0)
  }, [])

  const goTo = useCallback(
    (next: number) => {
      if (total === 0) return
      resetDrag()
      onIndexChange(((next % total) + total) % total)
    },
    [onIndexChange, resetDrag, total],
  )

  useEffect(() => {
    if (!open || !canNavigate) return

    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        goTo(safeIndex - 1)
      } else if (event.key === 'ArrowRight') {
        event.preventDefault()
        goTo(safeIndex + 1)
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [canNavigate, goTo, open, safeIndex])

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>): void {
    if (!canNavigate) return
    if (event.pointerType === 'mouse' && event.button !== 0) return
    if ((event.target as HTMLElement).closest('button')) return

    dragStart.current = event.clientX
    dragOffsetRef.current = 0
    setDragOffset(0)
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>): void {
    if (dragStart.current === null) return

    const offset = event.clientX - dragStart.current
    dragOffsetRef.current = offset
    setDragOffset(offset)
  }

  function handlePointerEnd(): void {
    if (dragStart.current === null) return

    const offset = dragOffsetRef.current
    resetDrag()

    if (offset <= -swipeThreshold) {
      goTo(safeIndex + 1)
    } else if (offset >= swipeThreshold) {
      goTo(safeIndex - 1)
    }
  }

  return (
    <Modal
      open={open}
      onOpenChange={(next) => {
        resetDrag()
        onOpenChange(next)
      }}
    >
      <ModalContent
        title={title}
        closeLabel={closeLabel}
        className="sm:w-[min(64rem,calc(100vw-2rem))]"
      >
        {current ? (
          <div className="flex flex-col gap-3">
            <div
              className="relative flex min-h-[40vh] touch-pan-y items-center justify-center overflow-hidden rounded-sm bg-charcoal-950 select-none"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerEnd}
              onPointerCancel={handlePointerEnd}
            >
              <img
                key={current.src}
                src={current.src}
                alt={current.alt}
                draggable={false}
                className={cn(
                  'max-h-[65dvh] w-auto max-w-full object-contain',
                  dragOffset === 0 && 'transition-transform duration-150',
                )}
                style={{ transform: `translateX(${dragOffset}px)` }}
              />
              {canNavigate ? (
                <>
                  <IconButton
                    label={previousLabel}
                    variant="secondary"
                    onClick={() => goTo(safeIndex - 1)}
                    className="absolute left-2 top-1/2 -translate-y-1/2"
                  >
                    <ChevronLeft aria-hidden="true" className="size-5" />
                  </IconButton>
                  <IconButton
                    label={nextLabel}
                    variant="secondary"
                    onClick={() => goTo(safeIndex + 1)}
                    className="absolute right-2 top-1/2 -translate-y-1/2"
                  >
                    <ChevronRight aria-hidden="true" className="size-5" />
                  </IconButton>
                </>
              ) : null}
            </div>
            {counterLabel ? (
              <p className="text-center font-ui text-xs text-charcoal-500">
                {counterLabel}
              </p>
            ) : null}
          </div>
        ) : null}
      </ModalContent>
    </Modal>
  )
}
