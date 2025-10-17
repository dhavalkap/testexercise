'use strict';

const displayElement = document.getElementById('display');
const calculatorElement = document.querySelector('.calculator');
const keysElement = calculatorElement.querySelector('.keys');
const clearButtonElement = keysElement.querySelector('[data-action="clear"]');

const calculatorState = {
  displayValue: '0',
  firstOperand: null,
  operator: null, // 'add' | 'subtract' | 'multiply' | 'divide'
  waitingForSecondOperand: false,
  justEvaluated: false,
};

function updateDisplay(nextValue) {
  if (typeof nextValue === 'string') {
    calculatorState.displayValue = nextValue;
  }
  displayElement.textContent = calculatorState.displayValue;
  clearButtonElement.textContent = (calculatorState.displayValue !== '0' || calculatorState.firstOperand !== null) ? 'C' : 'AC';
}

function inputDigit(digit) {
  if (calculatorState.waitingForSecondOperand) {
    calculatorState.displayValue = digit;
    calculatorState.waitingForSecondOperand = false;
  } else {
    if (calculatorState.displayValue === '0' || calculatorState.justEvaluated) {
      calculatorState.displayValue = digit;
    } else {
      calculatorState.displayValue += digit;
    }
  }
  calculatorState.justEvaluated = false;
  updateDisplay();
}

function inputDecimal() {
  if (calculatorState.waitingForSecondOperand) {
    calculatorState.displayValue = '0.';
    calculatorState.waitingForSecondOperand = false;
    updateDisplay();
    return;
  }
  if (!calculatorState.displayValue.includes('.')) {
    calculatorState.displayValue += '.';
    updateDisplay();
  }
  calculatorState.justEvaluated = false;
}

function handleOperator(nextOperator) {
  const inputValue = parseDisplayValue(calculatorState.displayValue);

  if (calculatorState.operator && calculatorState.waitingForSecondOperand) {
    calculatorState.operator = nextOperator; // allow operator change before entering 2nd operand
    return;
  }

  if (calculatorState.firstOperand === null) {
    calculatorState.firstOperand = inputValue;
  } else if (calculatorState.operator) {
    const result = performCalculation(calculatorState.firstOperand, calculatorState.operator, inputValue);
    calculatorState.displayValue = formatResult(result);
    calculatorState.firstOperand = isFiniteNumber(result) ? result : null;
    updateDisplay();
  }

  calculatorState.operator = nextOperator;
  calculatorState.waitingForSecondOperand = true;
  calculatorState.justEvaluated = false;
}

function equals() {
  if (calculatorState.operator === null || calculatorState.waitingForSecondOperand) {
    return;
  }
  const inputValue = parseDisplayValue(calculatorState.displayValue);
  const result = performCalculation(calculatorState.firstOperand, calculatorState.operator, inputValue);
  calculatorState.displayValue = formatResult(result);
  calculatorState.firstOperand = isFiniteNumber(result) ? result : null;
  calculatorState.operator = null;
  calculatorState.waitingForSecondOperand = false;
  calculatorState.justEvaluated = true;
  updateDisplay();
}

function clearAll() {
  calculatorState.displayValue = '0';
  calculatorState.firstOperand = null;
  calculatorState.operator = null;
  calculatorState.waitingForSecondOperand = false;
  calculatorState.justEvaluated = false;
  updateDisplay();
}

function deleteLast() {
  if (calculatorState.waitingForSecondOperand || calculatorState.justEvaluated) {
    return;
  }
  if (calculatorState.displayValue.length > 1) {
    calculatorState.displayValue = calculatorState.displayValue.slice(0, -1);
  } else {
    calculatorState.displayValue = '0';
  }
  updateDisplay();
}

function handlePercent() {
  const value = parseDisplayValue(calculatorState.displayValue);
  const result = value / 100;
  calculatorState.displayValue = formatResult(result);
  updateDisplay();
}

function handleNegate() {
  if (calculatorState.displayValue === '0') return;
  const value = parseDisplayValue(calculatorState.displayValue);
  const result = -value;
  calculatorState.displayValue = formatResult(result);
  updateDisplay();
}

function performCalculation(a, operator, b) {
  if (operator === 'divide' && b === 0) {
    return Infinity; // handled as error
  }
  switch (operator) {
    case 'add': return a + b;
    case 'subtract': return a - b;
    case 'multiply': return a * b;
    case 'divide': return a / b;
    default: return b;
  }
}

function parseDisplayValue(text) {
  const n = Number(text);
  return Number.isFinite(n) ? n : 0;
}

function isFiniteNumber(n) {
  return typeof n === 'number' && Number.isFinite(n);
}

function formatResult(numberValue) {
  if (!isFiniteNumber(numberValue)) {
    // Reset state on error
    calculatorState.firstOperand = null;
    calculatorState.operator = null;
    calculatorState.waitingForSecondOperand = false;
    calculatorState.justEvaluated = false;
    return 'Error';
  }

  let str = Number(numberValue).toPrecision(12);

  if (str.includes('e')) {
    str = Number(numberValue).toLocaleString('en-US', {
      useGrouping: false,
      maximumFractionDigits: 12,
    });
  } else {
    str = str.replace(/\.?0+$/, '');
  }

  return str === '' ? '0' : str;
}

function handleClick(event) {
  const button = event.target.closest('button');
  if (!button) return;

  const value = button.dataset.value;
  const action = button.dataset.action;

  if (!action) {
    inputDigit(value);
    return;
  }

  switch (action) {
    case 'decimal':
      inputDecimal();
      break;
    case 'operator':
      handleOperator(button.dataset.operator);
      break;
    case 'equals':
      equals();
      break;
    case 'clear':
      clearAll();
      break;
    case 'percent':
      handlePercent();
      break;
    case 'negate':
      handleNegate();
      break;
    default:
      break;
  }
}

function handleKeydown(event) {
  const key = event.key;

  if (/\d/.test(key)) {
    inputDigit(key);
    return;
  }
  switch (key) {
    case '.':
      inputDecimal();
      break;
    case '+':
      handleOperator('add');
      break;
    case '-':
      handleOperator('subtract');
      break;
    case '*':
    case 'x':
    case 'X':
      handleOperator('multiply');
      break;
    case '/':
    case '÷':
      handleOperator('divide');
      break;
    case 'Enter':
    case '=':
      event.preventDefault();
      equals();
      break;
    case 'Backspace':
      deleteLast();
      break;
    case 'Escape':
      clearAll();
      break;
    case '%':
      handlePercent();
      break;
    default:
      break;
  }
}

keysElement.addEventListener('click', handleClick);

document.addEventListener('keydown', handleKeydown);

// Initialize
updateDisplay('0');
