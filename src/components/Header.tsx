import { useEffect, useState } from "react"
import { DetectionInfoModal, DisablePermissionModal, PermissionModal } from "./DetectionModals"
import { borderClasses } from "../utils/utils"
import { Dispatch } from "react"
import { Action, DisplayDataState } from "../reducers/displayDataReducer"
import {
  detectCurrentDisplay,
  getWindowManagementPermissionState,
  subscribeToPermissionChange,
  WindowManagementPermissionState,
} from "../utils/displayDetector"

interface HeaderProps {
  dispatch: Dispatch<Action>
  defaultDisplayData: DisplayDataState
  onAddToCompare?: () => void
}

export default function Header({ dispatch, defaultDisplayData, onAddToCompare }: HeaderProps) {
  const [copySuccess, setCopySuccess] = useState<boolean>(false)
  const [isDetecting, setIsDetecting] = useState<boolean>(false)
  const [showInfoModal, setShowInfoModal] = useState<boolean>(false)
  const [showPermissionModal, setShowPermissionModal] = useState<boolean>(false)
  const [showDisableModal, setShowDisableModal] = useState<boolean>(false)
  const [isWaitingForBrowserPermission, setIsWaitingForBrowserPermission] = useState<boolean>(false)
  const [permissionState, setPermissionState] = useState<WindowManagementPermissionState>("unsupported")

  const buttonClasses = `${borderClasses} px-1 bg-gray-200 cursor-pointer hover:text-gray-500`

  useEffect(() => {
    getWindowManagementPermissionState().then(setPermissionState)
    let unsubscribe: (() => void) | null = null
    subscribeToPermissionChange((newState) => {
      setPermissionState(newState)
    }).then((unsub) => {
      unsubscribe = unsub
    })
    return () => {
      if (unsubscribe) unsubscribe()
    }
  }, [])

  const runDetection = async (requestPermission: boolean) => {
    setIsDetecting(true)
    try {
      const detected = await detectCurrentDisplay({ requestPermission })
      const updatedState = await getWindowManagementPermissionState()
      setPermissionState(updatedState)
      if (detected) {
        dispatch({
          type: "SET_ALL",
          payload: {
            resolution: { horizontal: detected.horizontal, vertical: detected.vertical },
            diagonal: detected.diagonal,
          },
        })
      }
    } finally {
      setIsDetecting(false)
    }
  }

  const handleDetectScreen = async () => {
    const permState = await getWindowManagementPermissionState()
    setPermissionState(permState)
    if (permState === "prompt") {
      setShowPermissionModal(true)
      return
    }
    const shouldRequest =
      permState === "granted" ||
      (typeof window !== "undefined" && "getScreenDetails" in window && permState !== "denied")
    await runDetection(shouldRequest)
  }

  const handleConfirmPermission = async () => {
    setIsWaitingForBrowserPermission(true)
    try {
      await runDetection(true)
      setShowPermissionModal(false)
    } finally {
      setIsWaitingForBrowserPermission(false)
    }
  }

  const handleSkipPermission = async () => {
    setShowPermissionModal(false)
    await runDetection(false)
  }

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopySuccess(true)
      setTimeout(() => setCopySuccess(false), 2000) // Reset success message after 2 seconds
    } catch (err) {
      console.error("Failed to copy URL:", err)
    }
  }

  return (
    <>
      <div className="mx-2 mt-1 flex flex-wrap items-center gap-1">
        <h1 className="font-bold">PPI Calculator</h1>
        <button
          className={buttonClasses}
          onClick={handleDetectScreen}
          title="Detect current display resolution and size"
        >
          {isDetecting ? "Detecting..." : "Detect Screen"}
        </button>
        {permissionState === "granted" && (
          <button
            type="button"
            className={`${buttonClasses} text-gray-700`}
            onClick={() => setShowDisableModal(true)}
            title="How to disable 'Manage windows on all your displays' permission"
          >
            Disable Permission
          </button>
        )}
        <button
          type="button"
          className={`${buttonClasses} px-1.5 font-bold text-gray-700`}
          onClick={() => setShowInfoModal(true)}
          title="How screen auto-detection works"
          aria-label="How screen auto-detection works"
        >
          ?
        </button>
        <button
          className={buttonClasses}
          onClick={() => {
            dispatch({
              type: "SET_ALL",
              payload: { resolution: defaultDisplayData.resolution, diagonal: defaultDisplayData.diagonal },
            })
          }}
        >
          Reset
        </button>
        <button
          type="button"
          className={`${buttonClasses} disabled:cursor-default disabled:opacity-50`}
          onClick={onAddToCompare}
          disabled={!onAddToCompare}
          title="Add the current values to the comparison table"
        >
          Compare
        </button>
        <button
          type="button"
          title="Copy a link to this calculation"
          className={`${buttonClasses} flex items-center gap-1`}
          onClick={copyToClipboard}
        >
          {copySuccess ? (
            <>
              Copied!
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                <path d="M13 15l2 2 4-4" strokeWidth="2"></path>
              </svg>
            </>
          ) : (
            <>
              Copy
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
              </svg>
            </>
          )}
        </button>
      </div>

      {showPermissionModal && (
        <PermissionModal
          isWaiting={isWaitingForBrowserPermission}
          onSkip={handleSkipPermission}
          onConfirm={handleConfirmPermission}
          onClose={() => setShowPermissionModal(false)}
        />
      )}
      {showDisableModal && <DisablePermissionModal onClose={() => setShowDisableModal(false)} />}
      {showInfoModal && <DetectionInfoModal onClose={() => setShowInfoModal(false)} />}
    </>
  )
}
