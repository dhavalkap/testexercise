(function() {
  'use strict';

  const displayEl = document.getElementById('display');
  const historyEl = document.getElementById('history');
  const keysEl = document.getElementById('keys');

  const state = {
    current: '0',
    previous: null,
    operator: null,
    justEvaluated: false,
  };

  function updateDisplay() {
    displayEl.value = state.current;
    const historyText = [state.previous, state.operator]
      .filter(Boolean)
      .join(' ');
    historyEl.textContent = historyText;
  }

  function inputDigit(digit) {
    if (state.justEvaluated) {
      state.current = digit;
      state.justEvaluated = false;
      updateDisplay();
      return;
    }
    if (state.current === '0') {
      state.current = digit;
    } else {
      state.current += digit;
    }
    updateDisplay();
  }

  function inputDot() {
    if (state.justEvaluated) {
      state.current = '0.';
      state.justEvaluated = false;
      updateDisplay();
      return;
    }
    if (!state.current.includes('.')) {
      state.current += '.';
      updateDisplay();
    }
  }

  function setOperator(op) {
    if (state.operator && !state.justEvaluated) {
      // Chain operations: compute previous op first
      evaluate();
    }
    state.previous = state.current;
    state.operator = op;
    state.current = '0';
    state.justEvaluated = false;
    updateDisplay();
  }

  function clearAll() {
    state.current = '0';
    state.previous = null;
    state.operator = null;
    state.justEvaluated = false;
    updateDisplay();
  }

  function toggleSign() {
    if (state.current === '0') return;
    if (state.current.startsWith('-')) {
      state.current = state.current.slice(1);
    } else {
      state.current = '-' + state.current;
    }
    updateDisplay();
  }

  function percent() {
    const value = parseFloat(state.current);
    if (Number.isFinite(value)) {
      state.current = String(value / 100);
      updateDisplay();
    }
  }

  function evaluate() {
    if (state.operator == null || state.previous == null) {
      return;
    }
    const a = parseFloat(state.previous);
    const b = parseFloat(state.current);
    let result = 0;
    switch (state.operator) {
      case '+': result = a + b; break;
      case '-': result = a - b; break;
      case '*': result = a * b; break;
      case '/': result = b === 0 ? NaN : a / b; break;
      default: return;
    }
    state.current = String(Number.isFinite(result) ? roundToMaxDigits(result) : 'Error');
    state.previous = null;
    state.operator = null;
    state.justEvaluated = true;
    updateDisplay();
  }

  function roundToMaxDigits(value) {
    // Avoid floating point artifacts like 0.3000000004
    return parseFloat(Number(value).toPrecision(12));
  }

  keysEl.addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (!button) return;

    const { digit } = button.dataset;
    const action = button.dataset.action;

    if (digit) {
      inputDigit(digit);
      return;
    }
    if (action === 'dot') { inputDot(); return; }
    if (action === 'clear') { clearAll(); return; }
    if (action === 'sign') { toggleSign(); return; }
    if (action === 'percent') { percent(); return; }
    if (action === 'equals') { evaluate(); return; }
    if (action === 'op') { setOperator(button.dataset.op); return; }
  });

  window.addEventListener('keydown', (e) => {
    const key = e.key;
    if (/^[0-9]$/.test(key)) { inputDigit(key); return; }
    if (key === '.') { inputDot(); return; }
    if (key === 'Escape') { clearAll(); return; }
    if (key === 'Enter' || key === '=') { e.preventDefault(); evaluate(); return; }
    if (['+', '-', '*', '/'].includes(key)) { setOperator(key); return; }
    if (key === '%') { percent(); return; }
  });

  updateDisplay();
})();
