import { useCalculator } from "../hooks/useCalculator";
import { Display } from "./Display";
import { Keypad } from "./Keypad";

export function Calculator() {
  const {
    display,
    error,
    isLoading,
    inputDigit,
    inputDecimal,
    toggleSign,
    clear,
    chooseOperation,
    equals,
    sqrt,
    percent,
  } = useCalculator();

  return (
    <div className="calculator">
      <Display value={display} error={error} isLoading={isLoading} />
      <Keypad
        onDigit={inputDigit}
        onDecimal={inputDecimal}
        onOperator={(op) => void chooseOperation(op)}
        onEquals={() => void equals()}
        onClear={clear}
        onToggleSign={toggleSign}
        onSqrt={() => void sqrt()}
        onPercent={() => void percent()}
        disabled={isLoading}
      />
    </div>
  );
}
