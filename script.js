class Calculator {
    constructor(previousOperandTextElement, currentOperandTextElement) {
        this.previousOperandTextElement = previousOperandTextElement;
        this.currentOperandTextElement = currentOperandTextElement;
        this.clear();
    }

    clear() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = undefined;
    }

    delete() {
        if (this.currentOperand === '0') return;
        this.currentOperand = this.currentOperand.toString().slice(0, -1);
        if (this.currentOperand === '') this.currentOperand = '0';
    }

    appendNumber(number) {
        if (number === '.' && this.currentOperand.includes('.')) return;
        
        // Prevent typing multiple zeros initially, or replace single '0' with typed number
        if (this.currentOperand === '0' && number !== '.') {
            this.currentOperand = number.toString();
        } else {
            // Limit characters
            if (this.currentOperand.replace(/[^0-9]/g,"").length < 9) {
                this.currentOperand = this.currentOperand.toString() + number.toString();
            }
        }
    }

    chooseOperation(operation) {
        if (this.currentOperand === '' && this.previousOperand === '') return;
        if (this.currentOperand === '') {
            this.operation = operation;
            return;
        }
        if (this.previousOperand !== '') {
            this.compute();
        }
        this.operation = operation;
        this.previousOperand = this.currentOperand;
        this.currentOperand = '';
    }

    compute() {
        let computation;
        const prev = parseFloat(this.previousOperand.replace(/,/g, ''));
        const current = parseFloat(this.currentOperand.replace(/,/g, ''));
        
        if (isNaN(prev) || isNaN(current)) return;
        
        switch (this.operation) {
            case '+':
                computation = prev + current;
                break;
            case '−':
            case '-':
                computation = prev - current;
                break;
            case '×':
            case '*':
                computation = prev * current;
                break;
            case '÷':
            case '/':
                if (current === 0) {
                    computation = 'Error';
                } else {
                    computation = prev / current;
                }
                break;
            default:
                return;
        }

        if (computation !== 'Error') {
             // Avoid js floating point issues e.g. 0.1 + 0.2
             computation = parseFloat(computation.toFixed(10));
             // convert to string and restrict length to not break UI
             let compStr = computation.toString();
             if (compStr.length > 10) {
                 computation = computation.toExponential(4);
             }
        }

        this.currentOperand = computation.toString();
        this.operation = undefined;
        this.previousOperand = '';
    }

    toggleSign() {
        if (this.currentOperand === '0' || this.currentOperand === 'Error') return;
        if (this.currentOperand.startsWith('-')) {
            this.currentOperand = this.currentOperand.slice(1);
        } else {
            this.currentOperand = '-' + this.currentOperand;
        }
    }

    percent() {
        if (this.currentOperand === 'Error') return;
        const current = parseFloat(this.currentOperand);
        if (isNaN(current)) return;
        this.currentOperand = (current / 100).toString();
    }

    getDisplayNumber(number) {
        if (number === 'Error') return number;
        if (number === '') return '';
        if (number.includes('e')) return number; // scientific notation

        const stringNumber = number.toString();
        const integerDigits = parseFloat(stringNumber.split('.')[0]);
        const decimalDigits = stringNumber.split('.')[1];
        
        let integerDisplay;
        if (isNaN(integerDigits)) {
            integerDisplay = '';
        } else {
            integerDisplay = integerDigits.toLocaleString('en', { maximumFractionDigits: 0 });
        }
        
        // Handle negative zero properly
        if (stringNumber.startsWith('-') && integerDigits === 0) {
            integerDisplay = '-0';
        }

        if (decimalDigits != null) {
            return `${integerDisplay}.${decimalDigits}`;
        } else {
            return integerDisplay;
        }
    }

    updateDisplay() {
        // Dynamic Font Sizing for long numbers
        const currentLength = this.currentOperand.length;
        if (currentLength > 8) {
             this.currentOperandTextElement.style.fontSize = 'clamp(2.5rem, 6vw, 4rem)';
        } else if (currentLength > 6) {
             this.currentOperandTextElement.style.fontSize = 'clamp(3.5rem, 9vw, 6rem)';
        } else {
             this.currentOperandTextElement.style.fontSize = 'clamp(5rem, 12vw, 8rem)';
        }

        this.currentOperandTextElement.innerText = this.getDisplayNumber(this.currentOperand);
        
        if (this.operation != null) {
            this.previousOperandTextElement.innerText = 
                `${this.getDisplayNumber(this.previousOperand)} ${this.operation}`;
        } else {
            this.previousOperandTextElement.innerText = '';
        }
        
        // Update AC to C if we have current input
        const acBtn = document.querySelector('[data-action="clear"]');
        if (acBtn) {
            if (this.currentOperand !== '0' || this.previousOperand !== '') {
                acBtn.innerText = 'C';
            } else {
                acBtn.innerText = 'AC';
            }
        }
    }
}

const previousOperandTextElement = document.getElementById('previous-operand');
const currentOperandTextElement = document.getElementById('current-operand');
const calculator = new Calculator(previousOperandTextElement, currentOperandTextElement);

const numberButtons = document.querySelectorAll('.num');
const operationButtons = document.querySelectorAll('.op');
const clearButton = document.querySelector('[data-action="clear"]');
const toggleSignButton = document.querySelector('[data-action="toggle-sign"]');
const percentButton = document.querySelector('[data-action="percent"]');
const calculateButton = document.querySelector('[data-action="calculate"]');

numberButtons.forEach(button => {
    button.addEventListener('click', () => {
        calculator.appendNumber(button.dataset.val);
        calculator.updateDisplay();
        
        // Reset operator button highlights if any
        operationButtons.forEach(op => op.style.filter = "");
    });
});

operationButtons.forEach(button => {
    button.addEventListener('click', () => {
        if(button.dataset.action === 'operator') {
            calculator.chooseOperation(button.dataset.val);
            calculator.updateDisplay();
            
            // Visual feedback for selected operator
            operationButtons.forEach(op => op.style.filter = "");
            button.style.filter = "brightness(1.5)";
        }
    });
});

calculateButton.addEventListener('click', button => {
    calculator.compute();
    calculator.updateDisplay();
    operationButtons.forEach(op => op.style.filter = "");
});

clearButton.addEventListener('click', () => {
    if (clearButton.innerText === 'C') {
        calculator.currentOperand = '0';
        calculator.updateDisplay();
    } else {
        calculator.clear();
        calculator.updateDisplay();
    }
    operationButtons.forEach(op => op.style.filter = "");
});

toggleSignButton.addEventListener('click', () => {
    calculator.toggleSign();
    calculator.updateDisplay();
});

percentButton.addEventListener('click', () => {
    calculator.percent();
    calculator.updateDisplay();
});

// Keyboard support
document.addEventListener('keydown', function(event) {
    if((event.key >= 0 && event.key <= 9) || event.key === '.') {
        calculator.appendNumber(event.key);
        calculator.updateDisplay();
    }
    if(event.key === '=' || event.key === 'Enter') {
        event.preventDefault(); 
        calculator.compute();
        calculator.updateDisplay();
    }
    if(event.key === 'Backspace') {
        calculator.delete();
        calculator.updateDisplay();
    }
    if(event.key === 'Escape') {
        calculator.clear();
        calculator.updateDisplay();
    }
    if(event.key === '+' || event.key === '-') {
        // find matching UI button for styling
        const opStr = event.key === '-' ? '−' : event.key;
        calculator.chooseOperation(opStr);
        calculator.updateDisplay();
    }
    if(event.key === '*' || event.key === '/') {
        let op = event.key === '*' ? '×' : '÷';
        calculator.chooseOperation(op);
        calculator.updateDisplay();
    }
    if(event.key === '%') {
        calculator.percent();
        calculator.updateDisplay();
    }
});
