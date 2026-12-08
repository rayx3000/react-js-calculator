import { useEffect, useState } from 'react'
import './Calculator.scss'

const keys = [
  { label: 'C', value: 'clear', className: 'key', ariaLabel: 'Clear', style: { color: 'red' } },
  { label: '⌫', value: 'delete', className: 'key', ariaLabel: 'Backspace', style: { color: 'red' } },
  { label: '%', value: '%', className: 'key', style: { color: 'orange' } },
  { label: '^', value: '^', className: 'key', style: { color: 'blue' } },
  { label: '7', value: '7', className: 'number-key', style: { color: 'black' } },
  { label: '8', value: '8', className: 'number-key', style: { color: 'black' } },
  { label: '9', value: '9', className: 'number-key', style: { color: 'black' } },
  { label: '/', value: '/', className: 'key', style: { color: 'black' } },
  { label: '4', value: '4', className: 'number-key', style: { color: 'black' } },
  { label: '5', value: '5', className: 'number-key', style: { color: 'black' } },
  { label: '6', value: '6', className: 'number-key', style: { color: 'black' } },
  { label: '*', value: '*', className: 'key', style: { color: 'black' } },
  { label: '1', value: '1', className: 'number-key', style: { color: 'black' } },
  { label: '2', value: '2', className: 'number-key', style: { color: 'black' } },
  { label: '3', value: '3', className: 'number-key', style: { color: 'black' } },
  { label: '-', value: '-', className: 'key', style: { color: 'black' } },
  { label: '.', value: '.', className: 'key', style: { color: 'black' } },
  { label: '0', value: '0', className: 'number-key', style: { color: 'black' } },
  { label: '=', value: 'equals', className: 'key', style: { color: 'green' } },
  { label: '+', value: '+', className: 'key', style: { color: 'black' } },
]

const calculate = (expression) => {
  const tokens = expression.match(/(?:\d+\.?\d*|\.\d+)|[+*/^%-]/g)

  if (!tokens || tokens.join('') !== expression) {
    throw new Error('Invalid expression')
  }

  let position = 0

  const parsePrimary = () => {
    const token = tokens[position]

    if (token === undefined || Number.isNaN(Number(token))) {
      throw new Error('Expected a number')
    }

    position += 1
    return Number(token)
  }

  const parseUnary = () => {
    const token = tokens[position]

    if (token === '+' || token === '-') {
      position += 1
      const value = parseUnary()
      return token === '-' ? -value : value
    }

    return parsePower()
  }

  const parsePower = () => {
    const value = parsePrimary()

    if (tokens[position] === '^') {
      position += 1
      return value ** parseUnary()
    }

    return value
  }

  const parseTerm = () => {
    let value = parseUnary()

    while (['*', '/', '%'].includes(tokens[position])) {
      const operator = tokens[position]
      position += 1
      const nextValue = parseUnary()

      if ((operator === '/' || operator === '%') && nextValue === 0) {
        throw new Error('Cannot divide by zero')
      }

      if (operator === '*') value *= nextValue
      else if (operator === '/') value /= nextValue
      else value %= nextValue
    }

    return value
  }

  const parseExpression = () => {
    let value = parseTerm()

    while (tokens[position] === '+' || tokens[position] === '-') {
      const operator = tokens[position]
      position += 1
      const nextValue = parseTerm()
      value = operator === '+' ? value + nextValue : value - nextValue
    }

    return value
  }

  const result = parseExpression()

  if (position !== tokens.length || !Number.isFinite(result)) {
    throw new Error('Invalid expression')
  }

  const roundedResult = Number(result.toPrecision(12))
  if (Object.is(roundedResult, -0)) return '0'

  return roundedResult.toLocaleString('en-US', {
    useGrouping: false,
    maximumSignificantDigits: 12,
  })
}

const preview = (expression) => {
  if (!expression) return '0'

  try {
    return calculate(expression)
  } catch (error) {
    return error.message === 'Cannot divide by zero' ? 'Error' : ''
  }
}

const Calculator = () => {
  const [expression, setExpression] = useState('')
  const [justCalculated, setJustCalculated] = useState(false)
  const [hasError, setHasError] = useState(false)

  const handleKey = (value) => {
    if (value === 'clear') {
      setExpression('')
      setJustCalculated(false)
      setHasError(false)
      return
    }

    if (value === 'delete') {
      setExpression((current) => current.slice(0, -1))
      setJustCalculated(false)
      setHasError(false)
      return
    }

    if (value === 'equals') {
      if (!expression) return

      try {
        setExpression(calculate(expression))
        setJustCalculated(true)
        setHasError(false)
      } catch {
        setHasError(true)
        setJustCalculated(false)
      }
      return
    }

    setHasError(false)

    if (/^\d$/.test(value)) {
      setExpression((current) => (justCalculated || hasError ? value : `${current}${value}`))
      setJustCalculated(false)
      return
    }

    if (value === '.') {
      setExpression((current) => {
        const base = justCalculated || hasError ? '' : current
        const currentNumber = base.split(/[+*/^%-]/).at(-1) ?? ''

        if (currentNumber.includes('.')) return base
        if (!base || /[+*/^%-]$/.test(base)) return `${base}0.`
        return `${base}.`
      })
      setJustCalculated(false)
      return
    }

    if (/^[+*/^%-]$/.test(value)) {
      setExpression((current) => {
        const base = hasError ? '' : current
        if (!base) return value === '-' ? '-' : ''

        if (/[+*/^%-]$/.test(base)) {
          if (value === '-' && !base.endsWith('-')) return `${base}${value}`
          return `${base.slice(0, -1)}${value}`
        }

        return `${base}${value}`
      })
      setJustCalculated(false)
    }
  }

  useEffect(() => {
    const onKeyDown = (event) => {
      if (/^\d$/.test(event.key) || ['.', '+', '-', '*', '/', '%', '^'].includes(event.key)) {
        event.preventDefault()
        handleKey(event.key)
      } else if (event.key === 'Enter' || event.key === '=') {
        event.preventDefault()
        handleKey('equals')
      } else if (event.key === 'Backspace') {
        event.preventDefault()
        handleKey('delete')
      } else if (event.key === 'Escape' || event.key.toLowerCase() === 'c') {
        handleKey('clear')
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  const shownExpression = expression.replaceAll('*', '×').replaceAll('/', '÷').replaceAll('-', '−')

  return (
    <section className="calculator" aria-label="Calculator">
      <div className="display" aria-live="polite" aria-atomic="true">
        <p id="display">{shownExpression || '0'}</p>
        <p id="result-display">{hasError ? 'Error' : preview(expression) || ' '}</p>
      </div>
      <div className="buttons">
        {keys.map(({ label, value, className, ariaLabel, style }) => (
          <button
            key={value}
            type="button"
            className={className}
            aria-label={ariaLabel ?? label}
            onClick={() => handleKey(value)}
            style={style}

          >
            {label}
          </button>
        ))}
      </div>
    </section>
  )
}

export default Calculator
