// Package handler adapts HTTP requests/responses to the calculator
// domain package. It owns JSON decoding/encoding, input validation, and
// mapping domain errors to HTTP status codes — it does not contain any
// arithmetic itself.
package handler

import (
	"encoding/json"
	"errors"
	"net/http"

	"github.com/AylinGul01/CalculatorApp/backend/internal/calculator"
)

// calculateRequest is the expected JSON body for POST /api/v1/calculate. B is a pointer so we can tell "omitted" apart from "explicitly 0",
// which matters for the unary Sqrt operation.
type calculateRequest struct {
	Operation string   `json:"operation"`
	A         *float64 `json:"a"`
	B         *float64 `json:"b"`
}

type calculateResponse struct {
	Result float64 `json:"result"`
}

type errorResponse struct {
	Error string `json:"error"`
}

// unaryOperations no need for second operand b.
var unaryOperations = map[calculator.Operation]bool{
	calculator.Sqrt: true,
}

// Calculate handles POST /api/v1/calculate.
func Calculate(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeError(w, http.StatusMethodNotAllowed, "method not allowed, use POST")
		return
	}

	var req calculateRequest
	decoder := json.NewDecoder(r.Body)
	decoder.DisallowUnknownFields()
	if err := decoder.Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid JSON body: "+err.Error())
		return
	}

	if req.Operation == "" {
		writeError(w, http.StatusBadRequest, "\"operation\" is required")
		return
	}
	op := calculator.Operation(req.Operation)

	if req.A == nil {
		writeError(w, http.StatusBadRequest, "\"a\" is required")
		return
	}

	var b float64
	if !unaryOperations[op] {
		if req.B == nil {
			writeError(w, http.StatusBadRequest, "\"b\" is required for this operation")
			return
		}
		b = *req.B
	}

	result, err := calculator.Calculate(op, *req.A, b)
	if err != nil {
		status := http.StatusBadRequest
		if errors.Is(err, calculator.ErrUnknownOperation) {
			status = http.StatusUnprocessableEntity
		}
		writeError(w, status, err.Error())
		return
	}

	writeJSON(w, http.StatusOK, calculateResponse{Result: result})
}

// Health handles GET /health for liveness/readiness checks.
func Health(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
}

func writeJSON(w http.ResponseWriter, status int, body any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(body)
}

func writeError(w http.ResponseWriter, status int, message string) {
	writeJSON(w, status, errorResponse{Error: message})
}
