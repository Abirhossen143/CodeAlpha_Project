const display = document.querySelector("#display");
const expression = document.querySelector("#expression");
const keypad = document.querySelector(".keypad");
const themeToggle = document.querySelector("[data-theme-toggle]");

let currentInput = "0";
let storedValue = null;
let pendingOperator = null;
let shouldStartNewInput = false;
let hasError = false;

function formatNumber(value) {
  if (!Number.isFinite(value)) {
    hasError = true;
    return "Error";
  }

  const rounded = Number(value.toPrecision(12));
  return String(Object.is(rounded, -0) ? 0 : rounded);
}

function render() {
  display.textContent = currentInput;
  keypad.querySelectorAll("[data-operator]").forEach((button) => {
    button.classList.toggle(
      "is-selected",
      button.dataset.operator === pendingOperator && !shouldStartNewInput,
    );
  });
}

function clear() {
  currentInput = "0";
  storedValue = null;
  pendingOperator = null;
  shouldStartNewInput = false;
  hasError = false;
  expression.textContent = "";
  render();
}

function enterDigit(digit) {
  if (hasError || shouldStartNewInput) {
    currentInput = digit;
    shouldStartNewInput = false;
    hasError = false;
  } else if (currentInput === "0") {
    currentInput = digit;
  } else if (currentInput.replace("-", "").length < 12) {
    currentInput += digit;
  }
  render();
}

function enterDecimal() {
  if (hasError || shouldStartNewInput) {
    currentInput = "0.";
    shouldStartNewInput = false;
    hasError = false;
  } else if (!currentInput.includes(".")) {
    currentInput += ".";
  }
  render();
}

function calculate(left, right, operator) {
  switch (operator) {
    case "+":
      return left + right;
    case "-":
      return left - right;
    case "*":
      return left * right;
    case "/":
      return right === 0 ? NaN : left / right;
    default:
      return right;
  }
}

function chooseOperator(operator) {
  if (hasError) return;

  const inputValue = Number(currentInput);
  if (pendingOperator && !shouldStartNewInput) {
    const result = calculate(storedValue, inputValue, pendingOperator);
    currentInput = formatNumber(result);
    if (hasError) {
      expression.textContent = "";
      render();
      return;
    }
    storedValue = Number(currentInput);
  } else {
    storedValue = inputValue;
  }

  pendingOperator = operator;
  shouldStartNewInput = true;
  expression.textContent = `${currentInput} ${operatorSymbol(operator)}`;
  render();
}

function equals() {
  if (!pendingOperator || storedValue === null || hasError) return;

  const left = storedValue;
  const right = Number(currentInput);
  const operator = pendingOperator;
  const result = calculate(left, right, operator);

  currentInput = formatNumber(result);
  expression.textContent = `${formatNumber(left)} ${operatorSymbol(operator)} ${formatNumber(right)} =`;
  storedValue = null;
  pendingOperator = null;
  shouldStartNewInput = true;
  render();
}

function operatorSymbol(operator) {
  return { "/": "÷", "*": "×", "-": "−", "+": "+" }[operator];
}

function performAction(action) {
  switch (action) {
    case "clear":
      clear();
      break;
    case "decimal":
      enterDecimal();
      break;
    case "equals":
      equals();
      break;
    case "sign":
      if (!hasError && Number(currentInput) !== 0) {
        currentInput = currentInput.startsWith("-") ? currentInput.slice(1) : `-${currentInput}`;
        render();
      }
      break;
    case "percent":
      if (!hasError) {
        currentInput = formatNumber(Number(currentInput) / 100);
        shouldStartNewInput = false;
        render();
      }
      break;
    case "backspace":
      if (!hasError) {
        if (shouldStartNewInput) shouldStartNewInput = false;
        currentInput = currentInput.length > 1 ? currentInput.slice(0, -1) : "0";
        if (currentInput === "-") currentInput = "0";
        render();
      }
      break;
  }
}

keypad.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.dataset.digit !== undefined) {
    enterDigit(button.dataset.digit);
  } else if (button.dataset.operator) {
    chooseOperator(button.dataset.operator);
  } else if (button.dataset.action) {
    performAction(button.dataset.action);
  }
});

themeToggle.addEventListener("click", () => {
  const isLight = document.documentElement.dataset.theme !== "light";
  document.documentElement.dataset.theme = isLight ? "light" : "dark";
  themeToggle.textContent = isLight ? "☾" : "☼";
  themeToggle.setAttribute("aria-label", `Switch to ${isLight ? "dark" : "light"} mode`);
  themeToggle.title = `Switch to ${isLight ? "dark" : "light"} mode`;
});

document.addEventListener("keydown", (event) => {
  if (/^\d$/.test(event.key)) {
    enterDigit(event.key);
  } else if (event.key === ".") {
    enterDecimal();
  } else if (["+", "-", "*", "/"].includes(event.key)) {
    chooseOperator(event.key);
  } else if (event.key === "Enter" || event.key === "=") {
    event.preventDefault();
    equals();
  } else if (event.key === "Backspace") {
    performAction("backspace");
  } else if (event.key === "Escape") {
    clear();
  } else if (event.key === "%") {
    performAction("percent");
  }
});
