
import { useState } from 'react'
import {
  Calculator as CalculatorIcon,
  Percent,
  TrendingUp,
  Tag,
  Delete,
  RotateCcw,
} from 'lucide-react'
import { playCalculatorMoneySound } from '../services/interactionFeedback'
import './Calculator.css'

type CalculatorMode = 'standard' | 'percentage' | 'profit' | 'discount'

const keypad = [
  'AC', '±', '%', '÷',
  '7', '8', '9', '×',
  '4', '5', '6', '−',
  '1', '2', '3', '+',
  '⌫', '0', '.', '=',
]

function evaluateExpression(expression: string): number {
  const tokens = expression.match(/\d*\.?\d+|[+\-*/%]/g) ?? []
  let position = 0

  if (!tokens.length || tokens.join('') !== expression.replace(/\s/g, '')) {
    throw new Error('Invalid calculation')
  }

  function factor(): number {
    const token = tokens[position]

    if (token === '+' || token === '-') {
      position++
      const value = factor()
      return token === '-' ? -value : value
    }

    if (!token || !/^\d*\.?\d+$/.test(token)) {
      throw new Error('Invalid number')
    }

    position++
    let value = Number(token)

    while (tokens[position] === '%') {
      value /= 100
      position++
    }

    return value
  }

  function term(): number {
    let value = factor()

    while (tokens[position] === '*' || tokens[position] === '/') {
      const operator = tokens[position++]
      const next = factor()

      if (operator === '/' && next === 0) {
        throw new Error('Cannot divide by zero')
      }

      value = operator === '*' ? value * next : value / next
    }

    return value
  }

  function expressionValue(): number {
    let value = term()

    while (tokens[position] === '+' || tokens[position] === '-') {
      const operator = tokens[position++]
      const next = term()
      value = operator === '+' ? value + next : value - next
    }

    return value
  }

  const result = expressionValue()

  if (position !== tokens.length || !Number.isFinite(result)) {
    throw new Error('Invalid calculation')
  }

  return result
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat('en-ZA', {
    maximumFractionDigits: 8,
  }).format(value)
}

function Calculator() {
  const [mode, setMode] = useState<CalculatorMode>('standard')
  const [expression, setExpression] = useState('0')
  const [result, setResult] = useState<string | null>(null)
  const [hasCalculated, setHasCalculated] = useState(false)

  const [percentageAmount, setPercentageAmount] = useState('')
  const [percentageRate, setPercentageRate] = useState('')

  const [costPrice, setCostPrice] = useState('')
  const [sellingPrice, setSellingPrice] = useState('')

  const [discountPrice, setDiscountPrice] = useState('')
  const [discountRate, setDiscountRate] = useState('')

  function resetCalculator() {
    setExpression('0')
    setResult(null)
    setHasCalculated(false)
  }

  function handleKey(key: string) {
    if (key === 'AC') {
      resetCalculator()
      return
    }

    if (key === '⌫') {
      setExpression((current) =>
        current.length <= 1 ? '0' : current.slice(0, -1),
      )
      setResult(null)
      setHasCalculated(false)
      return
    }

    if (key === '=') {
      try {
        const answer = evaluateExpression(expression)
        setResult(formatNumber(answer))
        setExpression(String(answer))
        setHasCalculated(true)
        playCalculatorMoneySound()
      } catch {
        setResult('Error')
      }
      return
    }

    if (key === '±') {
      setExpression((current) =>
        current.startsWith('-') ? current.slice(1) : `-${current}`,
      )
      setResult(null)
      return
    }

    const value =
      key === '×' ? '*' :
      key === '÷' ? '/' :
      key === '−' ? '-' : key

    if (hasCalculated && /[0-9.]/.test(value)) {
      setExpression(value === '.' ? '0.' : value)
      setResult(null)
      setHasCalculated(false)
      return
    }

    if (hasCalculated) {
      setHasCalculated(false)
    }

    setExpression((current) => {
      if (current === '0' && /[0-9]/.test(value)) {
        return value
      }

      if (value === '.') {
        const lastNumber = current.split(/[+\-*/%]/).pop() ?? ''

        if (lastNumber.includes('.')) return current
      }

      if (/[+\-*/]/.test(value)) {
        if (/[+\-*/]$/.test(current)) {
          return current.slice(0, -1) + value
        }
      }

      return current + value
    })

    setResult(null)
  }

  function calculatePercentage() {
    const amount = Number(percentageAmount)
    const rate = Number(percentageRate)

    if (!percentageAmount || !percentageRate) return

    setResult(formatNumber((amount * rate) / 100))
  }

  function calculateProfit() {
    const cost = Number(costPrice)
    const selling = Number(sellingPrice)

    if (!costPrice || !sellingPrice) return

    setResult(formatNumber(selling - cost))
  }

  function calculateDiscount() {
    const price = Number(discountPrice)
    const rate = Number(discountRate)

    if (!discountPrice || !discountRate) return

    setResult(formatNumber(price - (price * rate) / 100))
  }

  function renderResult(value: string | null) {
    if (value === null) return null

    return (
      <div className="calculator-result">
        <span>RESULT</span>
        <strong>R {value}</strong>
      </div>
    )
  }

  return (
    <section className="calculator-page">
      <div className="calculator-header">
        <div>
          <p className="calculator-eyebrow">VELOURA WORKSPACE</p>
          <h1>Calculator</h1>
          <p>Simple calculations for your everyday business.</p>
        </div>

        <div className="calculator-header-icon">
          <CalculatorIcon size={25} />
        </div>
      </div>

      <div className="calculator-tabs">
        <button
          className={mode === 'standard' ? 'active' : ''}
          onClick={() => { setMode('standard'); resetCalculator() }}
        >
          <CalculatorIcon size={17} />
          Standard
        </button>

        <button
          className={mode === 'percentage' ? 'active' : ''}
          onClick={() => { setMode('percentage'); setResult(null) }}
        >
          <Percent size={17} />
          Percentage
        </button>

        <button
          className={mode === 'profit' ? 'active' : ''}
          onClick={() => { setMode('profit'); setResult(null) }}
        >
          <TrendingUp size={17} />
          Profit
        </button>

        <button
          className={mode === 'discount' ? 'active' : ''}
          onClick={() => { setMode('discount'); setResult(null) }}
        >
          <Tag size={17} />
          Discount
        </button>
      </div>

      {mode === 'standard' && (
        <div className="calculator-standard">
          <div className="calculator-display">
            <div className="calculator-display-label">
              CALCULATION
            </div>

            <div className="calculator-expression">
              {expression.replace(/\*/g, '×').replace(/\//g, '÷').replace(/-/g, '−')}
            </div>

            {result !== null && (
              <div className="calculator-answer">
                {result}
              </div>
            )}
          </div>

          <div className="calculator-keypad">
            {keypad.map((key) => (
              <button
                key={key}
                type="button"
                data-feedback={key === '=' ? 'none' : undefined}
                className={[
                  'calculator-key',
                  ['÷', '×', '−', '+', '%'].includes(key) ? 'operator' : '',
                  key === 'AC' || key === '⌫' ? 'utility' : '',
                  key === '=' ? 'equals' : '',
                ].join(' ')}
                onClick={() => handleKey(key)}
                aria-label={key === '⌫' ? 'Backspace' : key}
              >
                {key === '⌫' ? <Delete size={21} /> : key}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="calculator-reset"
            onClick={resetCalculator}
          >
            <RotateCcw size={15} />
            Reset calculator
          </button>
        </div>
      )}

      {mode === 'percentage' && (
        <div className="calculator-tool-card">
          <div className="calculator-tool-heading">
            <Percent size={23} />
            <div>
              <h2>Percentage calculator</h2>
              <p>Find a percentage of any amount.</p>
            </div>
          </div>

          <label>
            Amount (R)
            <input
              type="number"
              min="0"
              placeholder="e.g. 1000"
              value={percentageAmount}
              onChange={(event) => { setPercentageAmount(event.target.value); setResult(null) }}
            />
          </label>

          <label>
            Percentage (%)
            <input
              type="number"
              min="0"
              placeholder="e.g. 15"
              value={percentageRate}
              onChange={(event) => { setPercentageRate(event.target.value); setResult(null) }}
            />
          </label>

          <button
            className="calculator-action-button"
            onClick={calculatePercentage}
            disabled={!percentageAmount || !percentageRate}
          >
            Calculate percentage
          </button>

          {renderResult(result)}
        </div>
      )}

      {mode === 'profit' && (
        <div className="calculator-tool-card">
          <div className="calculator-tool-heading">
            <TrendingUp size={23} />
            <div>
              <h2>Profit calculator</h2>
              <p>Find your profit and profit margin.</p>
            </div>
          </div>

          <label>
            Cost price (R)
            <input
              type="number"
              min="0"
              placeholder="e.g. 300"
              value={costPrice}
              onChange={(event) => { setCostPrice(event.target.value); setResult(null) }}
            />
          </label>

          <label>
            Selling price (R)
            <input
              type="number"
              min="0"
              placeholder="e.g. 500"
              value={sellingPrice}
              onChange={(event) => { setSellingPrice(event.target.value); setResult(null) }}
            />
          </label>

          <button
            className="calculator-action-button"
            onClick={calculateProfit}
            disabled={!costPrice || !sellingPrice}
          >
            Calculate profit
          </button>

          {renderResult(result)}

          {result !== null && Number(sellingPrice) !== 0 && (
            <div className="calculator-secondary-result">
              Profit margin: {formatNumber(
                ((Number(sellingPrice) - Number(costPrice)) /
                  Number(sellingPrice)) * 100,
              )}%
            </div>
          )}
        </div>
      )}

      {mode === 'discount' && (
        <div className="calculator-tool-card">
          <div className="calculator-tool-heading">
            <Tag size={23} />
            <div>
              <h2>Discount calculator</h2>
              <p>Find the final price after a discount.</p>
            </div>
          </div>

          <label>
            Original price (R)
            <input
              type="number"
              min="0"
              placeholder="e.g. 800"
              value={discountPrice}
              onChange={(event) => { setDiscountPrice(event.target.value); setResult(null) }}
            />
          </label>

          <label>
            Discount (%)
            <input
              type="number"
              min="0"
              max="100"
              placeholder="e.g. 20"
              value={discountRate}
              onChange={(event) => { setDiscountRate(event.target.value); setResult(null) }}
            />
          </label>

          <button
            className="calculator-action-button"
            onClick={calculateDiscount}
            disabled={
              !discountPrice ||
              !discountRate ||
              Number(discountRate) > 100 ||
              Number(discountRate) < 0
            }
          >
            Calculate discount
          </button>

          {renderResult(result)}

          {result !== null && (
            <div className="calculator-secondary-result">
              You save: R {formatNumber(
                Number(discountPrice) - Number(result.replace(/,/g, '')),
              )}
            </div>
          )}
        </div>
      )}
    </section>
  )
}

export default Calculator
