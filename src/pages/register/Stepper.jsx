import { STEPS } from './options'

export default function Stepper({ current }) {
  return (
    <ol className="stepper" aria-label="Registration progress">
      {STEPS.map((label, i) => {
        const n = i + 1
        const state = n < current ? 'done' : n === current ? 'current' : 'todo'
        return (
          <li key={label} className={`stepper__item is-${state}`} aria-current={state === 'current' ? 'step' : undefined}>
            <span className="stepper__bar" />
            <span className="stepper__label">
              {n}. {label}
            </span>
          </li>
        )
      })}
    </ol>
  )
}
