import { Check, Copy } from 'lucide-react'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

import { Button } from '@/components/ui/button'

interface CopyButtonProps {
  label: string
  /** Shown on narrow screens instead of the label. */
  shortLabel?: string
  isDisabled?: boolean
  getText: () => string
}

/** Copies a text. Where the browser does not allow it, the text is shown instead. */
export function CopyButton({ label, shortLabel, isDisabled, getText }: CopyButtonProps) {
  const [isCopied, setIsCopied] = useState(false)
  const [blockedText, setBlockedText] = useState<string | null>(null)

  useEffect(() => {
    if (!isCopied) return
    const timer = setTimeout(() => setIsCopied(false), 1800)
    return () => clearTimeout(timer)
  }, [isCopied])

  const copy = async () => {
    const text = getText()
    try {
      await navigator.clipboard.writeText(text)
      setIsCopied(true)
    } catch {
      // Phones that open the page over plain HTTP have no clipboard.
      setBlockedText(text)
    }
  }

  return (
    <>
      <Button
        variant="secondary"
        className="h-11 px-3"
        disabled={isDisabled}
        onClick={() => void copy()}
      >
        {isCopied ? <Check aria-hidden /> : <Copy aria-hidden />}
        <span>
          {isCopied ? (
            'คัดลอกแล้ว'
          ) : shortLabel ? (
            <>
              <span className="sm:hidden">{shortLabel}</span>
              <span className="max-sm:hidden">{label}</span>
            </>
          ) : (
            label
          )}
        </span>
      </Button>
      <span role="status" className="sr-only">
        {isCopied && 'คัดลอกแล้ว'}
      </span>
      {blockedText !== null &&
        createPortal(
          <div
            lang="th"
            className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-2xl flex-col gap-3 rounded-xl panel-royal p-4"
          >
            <p className="text-sm">เบราว์เซอร์นี้คัดลอกให้ไม่ได้ เลือกข้อความแล้วคัดลอกเอง</p>
            <textarea
              readOnly
              autoFocus
              aria-label="ข้อความที่จะคัดลอก"
              value={blockedText}
              className="h-48 rounded-lg border border-input bg-background p-3 font-mono text-xs"
              onFocus={({ target }) => target.select()}
            />
            <Button className="h-11" onClick={() => setBlockedText(null)}>
              ปิด
            </Button>
          </div>,
          document.body,
        )}
    </>
  )
}
