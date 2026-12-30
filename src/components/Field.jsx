import { useId, useState } from 'react'
import Icon from './Icon'

function Label({ htmlFor, children, required }) {
  return (
    <label className="field__label" htmlFor={htmlFor}>
      {children}
      {required && <span className="field__req"> *</span>}
    </label>
  )
}

/** Text input. Pass `type="password"` to get the show/hide toggle. */
export function TextField({ label, required, hint, error, className = '', type = 'text', prefix, ...rest }) {
  const id = useId()
  const [reveal, setReveal] = useState(false)
  const isPassword = type === 'password'
  return (
    <div className={`field ${className}`}>
      {label && (
        <Label htmlFor={id} required={required}>
          {label}
        </Label>
      )}
      <div className={`field__control${error ? ' is-error' : ''}`}>
        {prefix && <span className="field__prefix">{prefix}</span>}
        <input id={id} type={isPassword && reveal ? 'text' : type} {...rest} />
        {isPassword && (
          <button type="button" className="field__toggle" onClick={() => setReveal((v) => !v)} aria-label={reveal ? 'Hide password' : 'Show password'}>
            <Icon name={reveal ? 'eye' : 'eye-off'} size={18} />
          </button>
        )}
      </div>
      {error ? <p className="field__error">{error}</p> : hint ? <p className="field__hint">{hint}</p> : null}
    </div>
  )
}

export function TextArea({ label, required, hint, error, className = '', ...rest }) {
  const id = useId()
  return (
    <div className={`field ${className}`}>
      {label && (
        <Label htmlFor={id} required={required}>
          {label}
        </Label>
      )}
      <div className={`field__control${error ? ' is-error' : ''}`}>
        <textarea id={id} rows={2} {...rest} />
      </div>
      {error ? <p className="field__error">{error}</p> : hint ? <p className="field__hint">{hint}</p> : null}
    </div>
  )
}

/** Native <select> styled to match the design's dropdowns. */
export function SelectField({ label, required, error, placeholder, options = [], className = '', ...rest }) {
  const id = useId()
  return (
    <div className={`field ${className}`}>
      {label && (
        <Label htmlFor={id} required={required}>
          {label}
        </Label>
      )}
      <div className={`field__control field__control--select${error ? ' is-error' : ''}`}>
        <select id={id} {...rest}>
          <option value="">{placeholder}</option>
          {options.map((o) => {
            const opt = typeof o === 'string' ? { value: o, label: o } : o
            return (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            )
          })}
        </select>
        <Icon name="arrow-ios-downward" size={18} className="field__chevron" />
      </div>
      {error && <p className="field__error">{error}</p>}
    </div>
  )
}

export function Checkbox({ children, ...rest }) {
  return (
    <label className="checkbox">
      <input type="checkbox" {...rest} />
      <span className="checkbox__box" aria-hidden="true">
        <Icon name="checkmark" size={14} />
      </span>
      <span className="checkbox__label">{children}</span>
    </label>
  )
}

function CountryFlag({ iso }) {
  const props = {
    className: 'phone-field__flag',
    width: 18,
    height: 12,
    viewBox: '0 0 18 12',
    'aria-hidden': true,
  }
  switch (iso) {
    case 'IN':
      return (
        <svg {...props}>
          <rect width="18" height="4" fill="#FF9933" />
          <rect y="4" width="18" height="4" fill="#FFFFFF" />
          <rect y="8" width="18" height="4" fill="#138808" />
          <circle cx="9" cy="6" r="1.4" fill="none" stroke="#000080" strokeWidth="0.6" />
          <circle cx="9" cy="6" r="0.35" fill="#000080" />
        </svg>
      )
    case 'AE':
      return (
        <svg {...props}>
          <rect width="18" height="4" fill="#00732F" />
          <rect y="4" width="18" height="4" fill="#FFFFFF" />
          <rect y="8" width="18" height="4" fill="#000000" />
          <rect width="4.5" height="12" fill="#FF0000" />
        </svg>
      )
    case 'US':
      return (
        <svg {...props}>
          <rect width="18" height="12" fill="#FFFFFF" />
          <rect width="18" height="1.7" fill="#B22234" />
          <rect y="3.4" width="18" height="1.7" fill="#B22234" />
          <rect y="6.8" width="18" height="1.7" fill="#B22234" />
          <rect y="10.2" width="18" height="1.8" fill="#B22234" />
          <rect width="7.5" height="6.8" fill="#3C3B6E" />
        </svg>
      )
    case 'GB':
      return (
        <svg {...props}>
          <rect width="18" height="12" fill="#012169" />
          <path d="M0 0L18 12M18 0L0 12" stroke="#FFFFFF" strokeWidth="2.4" />
          <path d="M0 0L18 12M18 0L0 12" stroke="#C8102E" strokeWidth="1.2" />
          <path d="M9 0V12M0 6H18" stroke="#FFFFFF" strokeWidth="3.6" />
          <path d="M9 0V12M0 6H18" stroke="#C8102E" strokeWidth="2" />
        </svg>
      )
    case 'SG':
      return (
        <svg {...props}>
          <rect width="18" height="6" fill="#EF3340" />
          <rect y="6" width="18" height="6" fill="#FFFFFF" />
          <circle cx="4.5" cy="3" r="1.8" fill="#FFFFFF" />
          <circle cx="5.2" cy="3" r="1.5" fill="#EF3340" />
        </svg>
      )
    case 'SA':
      return (
        <svg {...props}>
          <rect width="18" height="12" fill="#006C35" />
          <rect x="4" y="4.2" width="10" height="1.6" rx="0.5" fill="#FFFFFF" />
          <rect x="5" y="7.2" width="8" height="1" rx="0.5" fill="#FFFFFF" />
        </svg>
      )
    case 'QA':
      return (
        <svg {...props}>
          <rect width="18" height="12" fill="#8A1538" />
          <polygon points="0,0 5.5,0 7,1.5 5.5,3 7,4.5 5.5,6 7,7.5 5.5,9 7,10.5 5.5,12 0,12" fill="#FFFFFF" />
        </svg>
      )
    case 'OM':
      return (
        <svg {...props}>
          <rect width="18" height="4" fill="#FFFFFF" />
          <rect y="4" width="18" height="4" fill="#DB161B" />
          <rect y="8" width="18" height="4" fill="#008000" />
          <rect width="5" height="12" fill="#DB161B" />
        </svg>
      )
    case 'NP':
      return (
        <svg {...props}>
          <rect width="18" height="12" fill="#FFFFFF" />
          <polygon points="3,0.8 11.5,5.5 6.8,5.5 12.2,11.2 3,11.2" fill="#DC143C" stroke="#003893" strokeWidth="0.9" />
        </svg>
      )
    case 'BD':
      return (
        <svg {...props}>
          <rect width="18" height="12" fill="#006A4E" />
          <circle cx="8" cy="6" r="3" fill="#F42A41" />
        </svg>
      )
    case 'LK':
      return (
        <svg {...props}>
          <rect width="18" height="12" fill="#FFBE29" />
          <rect x="1.2" y="1.2" width="2.4" height="9.6" fill="#00534E" />
          <rect x="3.6" y="1.2" width="2.4" height="9.6" fill="#EB7400" />
          <rect x="6.6" y="1.2" width="10.2" height="9.6" fill="#8D153A" />
        </svg>
      )
    case 'AU':
      return (
        <svg {...props}>
          <rect width="18" height="12" fill="#00008B" />
          <rect width="8" height="6" fill="#012169" />
          <path d="M4 0V6M0 3H8" stroke="#FFFFFF" strokeWidth="1.8" />
          <path d="M4 0V6M0 3H8" stroke="#C8102E" strokeWidth="1" />
          <circle cx="13" cy="3.5" r="0.7" fill="#FFFFFF" />
          <circle cx="14.6" cy="5.5" r="0.6" fill="#FFFFFF" />
          <circle cx="12.2" cy="7.2" r="0.6" fill="#FFFFFF" />
          <circle cx="13.5" cy="9.2" r="0.7" fill="#FFFFFF" />
        </svg>
      )
    case 'DE':
      return (
        <svg {...props}>
          <rect width="18" height="4" fill="#000000" />
          <rect y="4" width="18" height="4" fill="#DD0000" />
          <rect y="8" width="18" height="4" fill="#FFCE00" />
        </svg>
      )
    default:
      return null
  }
}

/** Separate country dial-code dropdown + phone input matching Figma. */
export function PhoneField({
  label,
  required,
  hint,
  error,
  className = '',
  countryCode = '+91',
  onCountryCodeChange,
  countryOptions = [],
  placeholder,
  ...rest
}) {
  const id = useId()
  const selected = countryOptions.find((c) => c.dialCode === countryCode) || countryOptions[0]
  return (
    <div className={`field ${className}`}>
      {label && (
        <Label htmlFor={id} required={required}>
          {label}
        </Label>
      )}
      <div className="phone-field">
        <div className={`phone-field__code${error ? ' is-error' : ''}`}>
          <select
            className="phone-field__select"
            aria-label="Country dial code"
            value={countryCode}
            onChange={(e) => onCountryCodeChange?.(e.target.value)}
          >
            {countryOptions.map((c) => (
              <option key={c.iso} value={c.dialCode}>
                {c.iso} — {c.name} ({c.dialCode})
              </option>
            ))}
          </select>
          <span className="phone-field__display" aria-hidden="true">
            {selected && <CountryFlag iso={selected.iso} />}
            <span>{selected ? selected.dialCode : countryCode}</span>
          </span>
          <Icon name="arrow-ios-downward" size={14} className="phone-field__chevron" />
        </div>
        <div className={`field__control phone-field__input${error ? ' is-error' : ''}`}>
          <input id={id} type="tel" inputMode="tel" placeholder={placeholder || selected?.placeholder || '98765 43210'} {...rest} />
        </div>
      </div>
      {error ? <p className="field__error">{error}</p> : hint ? <p className="field__hint">{hint}</p> : null}
    </div>
  )
}

/** Drag-and-drop style upload box (stores the chosen File name only). */
export function UploadField({ label, required, hint, className = '', onChange, value }) {
  const id = useId()
  return (
    <div className={`field ${className}`}>
      {label && (
        <Label htmlFor={id} required={required}>
          {label}
        </Label>
      )}
      <label className="upload" htmlFor={id}>
        <Icon name="cloud-upload" size={20} />
        <span className="upload__title">{value ? value : 'Click to upload or drag & drop'}</span>
        {hint && <span className="upload__hint">{hint}</span>}
        <input id={id} type="file" className="sr-only" onChange={(e) => onChange?.(e.target.files?.[0] ?? null)} />
      </label>
    </div>
  )
}
