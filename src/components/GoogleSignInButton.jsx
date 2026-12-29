import { useEffect, useRef } from 'react'

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim() || ''
const GSI_SRC = 'https://accounts.google.com/gsi/client'

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.82-.07-1.64-.22-2.43H12v4.6h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.55-5.17 3.55-8.79z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.94-2.94l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.26A7.2 7.2 0 0 1 4.9 12c0-.78.14-1.55.38-2.26v-3.1H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.36l4-3.1z"
      />
      <path
        fill="#EA4335"
        d="M12 4.79c1.76 0 3.34.6 4.59 1.79l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.64l4 3.1C6.23 6.9 8.88 4.79 12 4.79z"
      />
    </svg>
  )
}

function loadGsiScript() {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.id) {
      resolve()
      return
    }
    const existing = document.querySelector(`script[src="${GSI_SRC}"]`)
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true })
      existing.addEventListener('error', () => reject(new Error('Failed to load Google Sign-In')), { once: true })
      return
    }
    const script = document.createElement('script')
    script.src = GSI_SRC
    script.async = true
    script.defer = true
    script.onload = () => resolve()
    script.onerror = () => reject(new Error('Failed to load Google Sign-In'))
    document.head.appendChild(script)
  })
}

export default function GoogleSignInButton({ onCredential, onError, disabled = false }) {
  const hostRef = useRef(null)
  const cbRef = useRef({ onCredential, onError })

  useEffect(() => {
    cbRef.current = { onCredential, onError }
  }, [onCredential, onError])

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || !hostRef.current) return undefined
    let cancelled = false

    loadGsiScript()
      .then(() => {
        if (cancelled || !hostRef.current || !window.google?.accounts?.id) return
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: (response) => {
            if (response?.credential) {
              cbRef.current.onCredential?.(response.credential)
            } else {
              cbRef.current.onError?.('Google did not return a sign-in token.')
            }
          },
        })
        hostRef.current.innerHTML = ''
        window.google.accounts.id.renderButton(hostRef.current, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          text: 'continue_with',
          shape: 'rectangular',
          width: Math.min(360, hostRef.current.offsetWidth || 340),
        })
      })
      .catch((err) => {
        if (!cancelled) cbRef.current.onError?.(err.message)
      })

    return () => {
      cancelled = true
    }
  }, [])

  if (GOOGLE_CLIENT_ID) {
    return <div ref={hostRef} className="google-slot" aria-label="Continue with Google" />
  }

  return (
    <button
      type="button"
      className="google-btn"
      disabled={disabled}
      onClick={() =>
        onError?.(
          'Google Sign-In needs VITE_GOOGLE_CLIENT_ID (frontend .env) and GOOGLE_CLIENT_ID (backend .env).',
        )
      }
    >
      <GoogleIcon />
      <span>Continue with Google</span>
    </button>
  )
}
