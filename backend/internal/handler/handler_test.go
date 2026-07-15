package handler

import (
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func doCalculate(t *testing.T, body string) (*httptest.ResponseRecorder, map[string]any) {
	t.Helper()
	req := httptest.NewRequest(http.MethodPost, "/api/v1/calculate", strings.NewReader(body))
	rec := httptest.NewRecorder()

	Calculate(rec, req)

	var parsed map[string]any
	if rec.Body.Len() > 0 {
		if err := json.Unmarshal(rec.Body.Bytes(), &parsed); err != nil {
			t.Fatalf("failed to parse response body %q: %v", rec.Body.String(), err)
		}
	}
	return rec, parsed
}

func TestCalculateHandler_Success(t *testing.T) {
	rec, body := doCalculate(t, `{"operation":"add","a":2,"b":3}`)

	if rec.Code != http.StatusOK {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusOK)
	}
	if body["result"] != 5.0 {
		t.Fatalf("result = %v, want 5", body["result"])
	}
}

func TestCalculateHandler_Sqrt_NoBRequired(t *testing.T) {
	rec, body := doCalculate(t, `{"operation":"sqrt","a":16}`)

	if rec.Code != http.StatusOK {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusOK)
	}
	if body["result"] != 4.0 {
		t.Fatalf("result = %v, want 4", body["result"])
	}
}

func TestCalculateHandler_DivideByZero(t *testing.T) {
	rec, body := doCalculate(t, `{"operation":"divide","a":10,"b":0}`)

	if rec.Code != http.StatusBadRequest {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusBadRequest)
	}
	if body["error"] == nil {
		t.Fatalf("expected an error message in response body")
	}
}

func TestCalculateHandler_MissingOperation(t *testing.T) {
	rec, _ := doCalculate(t, `{"a":1,"b":2}`)
	if rec.Code != http.StatusBadRequest {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusBadRequest)
	}
}

func TestCalculateHandler_MissingOperand(t *testing.T) {
	rec, _ := doCalculate(t, `{"operation":"add","a":1}`)
	if rec.Code != http.StatusBadRequest {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusBadRequest)
	}
}

func TestCalculateHandler_InvalidJSON(t *testing.T) {
	rec, _ := doCalculate(t, `{not valid json`)
	if rec.Code != http.StatusBadRequest {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusBadRequest)
	}
}

func TestCalculateHandler_UnknownOperation(t *testing.T) {
	rec, _ := doCalculate(t, `{"operation":"modulo","a":1,"b":2}`)
	if rec.Code != http.StatusUnprocessableEntity {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusUnprocessableEntity)
	}
}

func TestCalculateHandler_WrongMethod(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/api/v1/calculate", nil)
	rec := httptest.NewRecorder()

	Calculate(rec, req)

	if rec.Code != http.StatusMethodNotAllowed {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusMethodNotAllowed)
	}
}

func TestHealthHandler(t *testing.T) {
	req := httptest.NewRequest(http.MethodGet, "/health", nil)
	rec := httptest.NewRecorder()

	Health(rec, req)

	if rec.Code != http.StatusOK {
		t.Fatalf("status = %d, want %d", rec.Code, http.StatusOK)
	}
}
