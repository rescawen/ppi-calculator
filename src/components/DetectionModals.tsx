import { borderClasses } from "../utils/utils"
import Modal from "./Modal"

type DialogProps = { onClose: () => void }

function GotItButton({ onClose }: DialogProps) {
  return (
    <button
      type="button"
      className={`${borderClasses} cursor-pointer bg-gray-200 px-1 hover:text-gray-500`}
      onClick={onClose}
    >
      Got it
    </button>
  )
}

export function PermissionModal({
  isWaiting,
  onSkip,
  onConfirm,
  onClose,
}: DialogProps & { isWaiting: boolean; onSkip: () => void; onConfirm: () => void }) {
  return (
    <Modal
      title="Display Identification Permission"
      onClose={onClose}
      dismissible={!isWaiting}
      footer={
        <>
          <button
            type="button"
            className={`${borderClasses} cursor-pointer bg-gray-100 px-2 py-1 text-xs hover:bg-gray-200 disabled:opacity-50`}
            onClick={onSkip}
            disabled={isWaiting}
          >
            Detect without Permission
          </button>
          <button
            type="button"
            className={`${borderClasses} cursor-pointer bg-blue-600 px-3 py-1 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50`}
            onClick={onConfirm}
            disabled={isWaiting}
          >
            {isWaiting ? "Waiting for browser..." : "Allow in Browser & Detect"}
          </button>
        </>
      }
    >
      <div className="rounded border border-blue-200 bg-blue-50 p-3 text-blue-950">
        <div className="text-sm font-semibold text-blue-900">
          Why does your browser ask to &ldquo;Manage windows on all your displays&rdquo;?
        </div>
        <p className="mt-1 leading-relaxed">
          Web browsers bundle monitor hardware queries (EDID model names) under the{" "}
          <strong>Window Management API</strong>. Even though the browser uses that generic system label, this
          calculator only queries your monitor&rsquo;s identity to calculate its physical diagonal size and PPI.
        </p>
      </div>

      <div>
        <span className="text-sm font-bold text-gray-900">What we query:</span>
        <ul className="mt-1 list-inside list-disc space-y-1 pl-1">
          <li>
            <strong>Monitor model name (EDID):</strong> e.g., <em>&ldquo;LG UltraFine&rdquo;</em>,{" "}
            <em>&ldquo;Dell UltraSharp&rdquo;</em>. This identifies your exact diagonal (e.g. 23.7″ vs 27″ for 4K).
          </li>
          <li>
            <strong>Screen type:</strong> Distinguishes whether your screen is an internal laptop display or an external
            desktop monitor.
          </li>
        </ul>
      </div>

      <div className="border-t border-gray-200 pt-2">
        <span className="font-bold text-gray-900">What we never do:</span>
        <ul className="mt-1 list-inside list-disc space-y-1 pl-1 text-gray-600">
          <li>We never open, move, resize, or manage any of your windows.</li>
          <li>We never access window contents, browsing history, or personal data.</li>
        </ul>
      </div>

      {isWaiting && (
        <div className="flex animate-pulse items-center gap-2 rounded border border-amber-300 bg-amber-50 p-3 text-amber-900">
          <span className="text-base">⏳</span>
          <div>
            <strong>Waiting for browser prompt...</strong>
            <div className="text-[11px] text-amber-800">
              Please click <strong>&ldquo;Allow&rdquo;</strong> in the browser prompt near your address bar above.
            </div>
          </div>
        </div>
      )}
    </Modal>
  )
}

export function DisablePermissionModal({ onClose }: DialogProps) {
  return (
    <Modal title="How to Disable Display Permission" onClose={onClose} footer={<GotItButton onClose={onClose} />}>
      <div className="rounded border border-amber-200 bg-amber-50 p-3 text-amber-950">
        <div className="text-sm font-semibold text-amber-900">
          Why can&rsquo;t websites disable this directly with code?
        </div>
        <p className="mt-1 leading-relaxed">
          Web browser security intentionally prevents web pages from revoking or clearing their own permissions via
          JavaScript. Only you can revoke permissions using your browser&rsquo;s address bar controls.
        </p>
      </div>

      <div>
        <span className="text-sm font-bold text-gray-900">To disable or reset this permission in Chrome:</span>
        <ol className="mt-2 list-inside list-decimal space-y-2 pl-1 leading-relaxed">
          <li>
            In your browser&rsquo;s address bar at the top, click the <strong>Page Controls / Tune icon</strong> (🎛️ or
            lock icon) to the left of the URL.
          </li>
          <li>
            Find <strong>&ldquo;Manage windows on all your displays&rdquo;</strong> in the menu.
          </li>
          <li>
            Click the toggle to turn it <strong>Off</strong> (or click <strong>&ldquo;Reset permissions&rdquo;</strong>
            ).
          </li>
        </ol>
      </div>

      <div className="rounded border border-gray-200 bg-gray-50 p-2 text-gray-600">
        <p>
          <em>Live sync:</em> This page actively listens for permission changes. As soon as you toggle it off in your
          address bar, this page will update automatically!
        </p>
      </div>
    </Modal>
  )
}

export function DetectionInfoModal({ onClose }: DialogProps) {
  return (
    <Modal title="How Screen Auto-Detection Works" onClose={onClose} footer={<GotItButton onClose={onClose} />}>
      <div>
        <h3 className="font-semibold text-black">1. Physical Resolution & Zoom Normalization</h3>
        <p>
          Browsers report screen sizes in CSS pixels, while{" "}
          <code className="rounded bg-gray-100 px-1">devicePixelRatio</code> combines both your OS display scaling
          (Retina/HiDPI) and browser page zoom (Ctrl +/-). The calculator reconciles these values against standard
          display grids (1×, 1.25×, 1.5×, 2×) to prevent browser zoom from distorting your detected resolution.
        </p>
      </div>

      <div>
        <h3 className="font-semibold text-black">2. Monitor Model Identification (Window Management API)</h3>
        <p>
          Standard web pages cannot query a ruler for physical screen inches. When permitted, the browser reads your
          monitor's system display name from OS/EDID settings (e.g. <em>LG UltraFine</em>, <em>Dell UltraSharp</em>) to
          identify the exact physical diagonal (e.g. 23.7″ 4K vs 27″ 4K).
        </p>
        <p className="mt-1 rounded border border-gray-200 bg-gray-50 p-2 text-xs text-gray-600">
          <strong>Why does Chrome ask to &ldquo;Manage windows on all your displays&rdquo;?</strong> The browser groups
          monitor model queries under the Window Management permission umbrella. We only read your monitor&rsquo;s
          display label and internal/external status; we never manage, open, or move your windows.
        </p>
      </div>

      <div>
        <h3 className="font-semibold text-black">3. Unique Hardware Signatures</h3>
        <p>
          Bespoke panels—such as Apple Silicon notched Liquid Retina displays (14.2″ MacBook Pro at 3024×1964, 16.2″ at
          3456×2234, 13.6″ at 2560×1664)—have globally unique aspect ratios and are identified with 100% precision.
        </p>
      </div>

      <div>
        <h3 className="font-semibold text-black">4. Ambiguity Guarding (e.g. 2560×1600)</h3>
        <p>
          Ambiguous resolutions that exist across both laptops and external monitors are guarded: built-in displays
          resolve to 13.3″ (MacBook), external monitors resolve to 30″, and unconfirmed setups offer interactive
          candidate suggestions.
        </p>
      </div>

      <div>
        <h3 className="font-semibold text-black">5. Device Catalog & 96 PPI Baseline</h3>
        <p>
          Other displays are matched against our curated device catalog. Novel or unlisted resolutions fall back to the
          standard 96 PPI baseline estimate.
        </p>
      </div>
    </Modal>
  )
}
