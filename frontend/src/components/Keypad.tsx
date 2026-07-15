import type { BinaryOperator } from "../hooks/useCalculator";

interface KeypadProps {
  onDigit: (digit: string) => void;
  onDecimal: () => void;
  onOperator: (op: BinaryOperator) => void;
  onEquals: () => void;
  onClear: () => void;
  onToggleSign: () => void;
  onSqrt: () => void;
  onPercent: () => void;
  disabled: boolean;
}

const operatorLabels: Record<BinaryOperator, string> = {
  add: "+",
  subtract: "\u2212",
  multiply: "\u00D7",
  divide: "\u00F7",
  power: "x^y",
};

export function Keypad({
  onDigit,
  onDecimal,
  onOperator,
  onEquals,
  onClear,
  onToggleSign,
  onSqrt,
  onPercent,
  disabled,
}: KeypadProps) {
  const digitButton = (d: string) => (
    <button key={d} className="key key--digit" onClick={() => onDigit(d)} disabled={disabled}>
      {d}
    </button>
  );

  return (
    <div className="keypad" role="group" aria-label="Calculator keypad">
      <button className="key key--function" onClick={onClear} disabled={disabled}>
        AC
      </button>
      <button className="key key--function" onClick={onToggleSign} disabled={disabled}>
        +/&#8722;
      </button>
      <button className="key key--function" onClick={onPercent} disabled={disabled}>
        %
      </button>
      <button className="key key--operator" onClick={() => onOperator("divide")} disabled={disabled}>
        {operatorLabels.divide}
      </button>

      {digitButton("7")}
      {digitButton("8")}
      {digitButton("9")}
      <button className="key key--operator" onClick={() => onOperator("multiply")} disabled={disabled}>
        {operatorLabels.multiply}
      </button>

      {digitButton("4")}
      {digitButton("5")}
      {digitButton("6")}
      <button className="key key--operator" onClick={() => onOperator("subtract")} disabled={disabled}>
        {operatorLabels.subtract}
      </button>

      {digitButton("1")}
      {digitButton("2")}
      {digitButton("3")}
      <button className="key key--operator" onClick={() => onOperator("add")} disabled={disabled}>
        {operatorLabels.add}
      </button>

      <button className="key key--function" onClick={onSqrt} disabled={disabled}>
        &#8730;
      </button>
      {digitButton("0")}
      <button className="key key--digit" onClick={onDecimal} disabled={disabled}>
        .
      </button>
      <button className="key key--equals" onClick={onEquals} disabled={disabled}>
        =
      </button>

      <button
        className="key key--operator key--wide"
        onClick={() => onOperator("power")}
        disabled={disabled}
      >
        {operatorLabels.power}
      </button>
    </div>
  );
}
