import { useEffect, useId, useRef, type ReactNode } from "react"
import { borderClasses } from "../utils/utils"

type ModalProps = {
  title: string
  onClose: () => void
  /** When false, Escape, the backdrop and the close button are inert. */
  dismissible?: boolean
  footer: ReactNode
  children: ReactNode
}

/** Native modal dialog: the browser provides the focus trap, inert background and focus restoration. */
export default function Modal({ title, onClose, dismissible = true, footer, children }: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    dialog.showModal()
    return () => dialog.close()
  }, [])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || !dismissible) return
    const handleBackdropClick = (event: MouseEvent) => {
      if (event.target === dialog) onClose()
    }
    dialog.addEventListener("click", handleBackdropClick)
    return () => dialog.removeEventListener("click", handleBackdropClick)
  }, [dismissible, onClose])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className={`m-auto w-[calc(100%-2rem)] max-w-lg bg-white p-0 shadow-2xl backdrop:bg-black/50 ${borderClasses}`}
      onCancel={(event) => {
        event.preventDefault()
        if (dismissible) onClose()
      }}
    >
      <div className="p-5">
        <div className="flex items-center justify-between border-b border-gray-300 pb-2">
          <h2 id={titleId} className="text-base font-bold">
            {title}
          </h2>
          <button
            type="button"
            className="cursor-pointer px-1 text-xl font-bold text-gray-500 hover:text-black disabled:opacity-50"
            onClick={onClose}
            disabled={!dismissible}
            aria-label="Close"
          >
            &times;
          </button>
        </div>
        <div className="mt-3 max-h-[65vh] space-y-3 overflow-y-auto pr-1 text-sm text-gray-700">{children}</div>
        <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-gray-200 pt-3">{footer}</div>
      </div>
    </dialog>
  )
}
