import React from 'react'
import './Calculator.scss'

const Calculator = () => {
  return (
    <div className='calculator'>
      <div className='display'>
        <p id="display">0</p>
        <p id="result-display">0</p>
      </div>
      <div className='buttons'>
        <button class="number-key">7</button>
        <button class="number-key">8</button>
        <button class="number-key">9</button>
        <button class="key">/</button>
        <button class="number-key">4</button>
        <button class="number-key">5</button>
        <button class="number-key">6</button>
        <button class="key">*</button>
        <button class="number-key">1</button>
        <button class="number-key">2</button>
        <button class="number-key">3</button>
        <button class="key">-</button>
        <button class="key">.</button>
        <button class="number-key">0</button>
        <button class="key">=</button>
        <button class="key">+</ button>
      </div>
    </div>
  )
}

export default Calculator