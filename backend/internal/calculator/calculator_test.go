package calculator

import (
	"errors"
	"math"
	"testing"
)

func TestCalculate(t *testing.T) {
	const epsilon = 1e-9

	tests := []struct {
		name    string
		op      Operation
		a, b    float64
		want    float64
		wantErr error
	}{
		{"add positive", Add, 2, 3, 5, nil},
		{"add negative", Add, -2, -3, -5, nil},
		{"add zero", Add, 0, 0, 0, nil},
		{"subtract", Subtract, 10, 4, 6, nil},
		{"subtract negative result", Subtract, 4, 10, -6, nil},
		{"multiply", Multiply, 6, 7, 42, nil},
		{"multiply by zero", Multiply, 6, 0, 0, nil},
		{"divide", Divide, 10, 2, 5, nil},
		{"divide by zero", Divide, 10, 0, 0, ErrDivideByZero},
		{"divide zero by number", Divide, 0, 5, 0, nil},
		{"power", Power, 2, 10, 1024, nil},
		{"power zero exponent", Power, 5, 0, 1, nil},
		{"power negative exponent", Power, 2, -1, 0.5, nil},
		{"power fractional exponent of negative base", Power, -8, 1.0 / 3.0, 0, ErrOperandOutOfRange},
		{"sqrt positive", Sqrt, 16, 0, 4, nil},
		{"sqrt zero", Sqrt, 0, 0, 0, nil},
		{"sqrt negative", Sqrt, -4, 0, 0, ErrNegativeSqrt},
		{"percentage", Percentage, 20, 50, 10, nil},
		{"percentage of zero", Percentage, 20, 0, 0, nil},
		{"unknown operation", Operation("modulo"), 1, 1, 0, ErrUnknownOperation},
	}

	for _, tc := range tests {
		t.Run(tc.name, func(t *testing.T) {
			got, err := Calculate(tc.op, tc.a, tc.b)

			if tc.wantErr != nil {
				if !errors.Is(err, tc.wantErr) {
					t.Fatalf("Calculate(%s, %v, %v) error = %v, want %v", tc.op, tc.a, tc.b, err, tc.wantErr)
				}
				return
			}

			if err != nil {
				t.Fatalf("Calculate(%s, %v, %v) unexpected error: %v", tc.op, tc.a, tc.b, err)
			}

			if math.Abs(got-tc.want) > epsilon {
				t.Fatalf("Calculate(%s, %v, %v) = %v, want %v", tc.op, tc.a, tc.b, got, tc.want)
			}
		})
	}
}

func TestCalculate_OverflowProducesError(t *testing.T) {
	_, err := Calculate(Power, 10, 400)
	if !errors.Is(err, ErrOperandOutOfRange) {
		t.Fatalf("expected ErrOperandOutOfRange for overflowing result, got %v", err)
	}
}
