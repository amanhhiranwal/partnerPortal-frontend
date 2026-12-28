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
