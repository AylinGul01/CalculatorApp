// Package calculator contains the pure arithmetic domain logic for the
// application. It has no knowledge of HTTP, JSON, or transport concerns,
// which keeps it trivial to unit test and reusable from any front door
// (REST handler, CLI, gRPC, etc).
package calculator

import (
	"errors"
	"math"
)

// Sentinel errors returned by the operations below. Handlers translate
// these into appropriate HTTP status codes and messages.
var (
	ErrDivideByZero      = errors.New("division by zero")
	ErrNegativeSqrt      = errors.New("cannot take square root of a negative number")
	ErrUnknownOperation  = errors.New("unknown operation")
	ErrOperandOutOfRange = errors.New("operand produces a non-finite result")
)

// Operation identifies which arithmetic operation to perform.
type Operation string

const (
	Add        Operation = "add"
	Subtract   Operation = "subtract"
	Multiply   Operation = "multiply"
	Divide     Operation = "divide"
	Power      Operation = "power"
	Sqrt       Operation = "sqrt"
	Percentage Operation = "percentage"
)

// Calculate dispatches to the correct operation. b is ignored for the
// unary Sqrt operation.
func Calculate(op Operation, a, b float64) (float64, error) {
	var result float64
	var err error

	switch op {
	case Add:
		result = a + b
	case Subtract:
		result = a - b
	case Multiply:
		result = a * b
	case Divide:
		result, err = divide(a, b)
	case Power:
		result, err = power(a, b)
	case Sqrt:
		result, err = sqrt(a)
	case Percentage:
		// "a percent of b" — e.g. Percentage(20, 50) => 10 (20% of 50).
		result = (a / 100) * b
	default:
		return 0, ErrUnknownOperation
	}

	if err != nil {
		return 0, err
	}

	if math.IsInf(result, 0) || math.IsNaN(result) {
		return 0, ErrOperandOutOfRange
	}

	return result, nil
}

func divide(a, b float64) (float64, error) {
	if b == 0 {
		return 0, ErrDivideByZero
	}
	return a / b, nil
}

func power(base, exponent float64) (float64, error) {
	result := math.Pow(base, exponent)
	if math.IsNaN(result) {
		// e.g. negative base with a fractional exponent
		return 0, ErrOperandOutOfRange
	}
	return result, nil
}

func sqrt(a float64) (float64, error) {
	if a < 0 {
		return 0, ErrNegativeSqrt
	}
	return math.Sqrt(a), nil
}
