"""Exercise the installed SDK through its HTTP transport with synthetic data only."""
import json
from unittest.mock import patch
import httpx2
import pytest
from fastapi.testclient import TestClient
from api import app
from test_report_integration import (
    completed_payload, FakeExternalLLM, fake_unified, fake_bipolar, fake_schizophrenia,
)


@pytest.mark.parametrize("outcome", ["ok", "disabled", "declined", "minor", "timeout", 400, 401, 403, 404, 429, 500, 503])
def test_sdk_report(outcome, monkeypatch):
    monkeypatch.setenv("GEMINI_API_KEY", "offline-credential")
    monkeypatch.setenv("GEMINI_MODEL", "gemini-3.6-flash")
    monkeypatch.setenv("LLM_PROVIDER", "none" if outcome == "disabled" else "gemini")
    data = completed_payload("Under 18") if outcome == "minor" else completed_payload()
    data["external_llm_consent"] = outcome != "declined"
    calls = []

    def respond(self, request):
        calls.append(request)
        if outcome == "timeout":
            raise httpx2.ReadTimeout("offline")
        if isinstance(outcome, int):
            error = {"code": outcome, "details": [{"reason": "API_KEY_INVALID"}] if outcome == 400 else []}
            return httpx2.Response(outcome, request=request, json={"error": error})
        body = json.loads(request.content)
        text = FakeExternalLLM().generate_json(body["systemInstruction"]["parts"][0]["text"],
                                               body["contents"][0]["parts"][0]["text"])
        return httpx2.Response(200, request=request, json={"candidates": [{
            "finishReason": "STOP", "content": {"role": "model", "parts": [{"text": text}]},
        }]})

    with patch("modules.unified.assessment.get_unified_classifier", return_value=fake_unified()), patch(
        "modules.unified.assessment.get_schizophrenia_classifier", return_value=fake_schizophrenia()), patch(
        "modules.unified.assessment.get_bipolar_classifier", return_value=fake_bipolar()), patch.object(
        httpx2.HTTPTransport, "handle_request", respond):
        response = TestClient(app).post("/api/unified/submit", json=data)
    assert response.status_code == 200
    report = response.json()["report"]
    assert report["safety"]["urgent"]
    assert "offline-credential" not in response.text
    if outcome in ("disabled", "declined", "minor"):
        assert not calls and not report["external_request_attempted"]
    else:
        assert len(calls) == 1
        assert calls[0].headers["x-goog-api-key"] == "offline-credential"
        assert "offline-credential" not in str(calls[0].url)
        assert data["text"] not in calls[0].content.decode()
        assert "phq9_responses" not in calls[0].content.decode()
    if outcome == "minor":
        assert report["status"] == "not_available" and not report["layout"]
    else:
        assert len(report["layout"]) == 7
        assert all(section["claims"] for section in report["layout"])
        expected = "external_gemini_only" if outcome == "ok" else "local_only"
        assert report["generation_mode"] == expected
        if outcome == 400:
            assert report["external_fallback_reason"] == "provider_auth_error"
