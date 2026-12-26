"""Depression-only Gemini response contract and fallback checks."""
import json
from unittest.mock import patch
import httpx2
import pytest
from fastapi.testclient import TestClient
from api import app
from test_report_integration import completed_payload

@pytest.mark.parametrize("outcome", ["success", "quota", "invalid"])
def test_depression_report(outcome, monkeypatch):
    monkeypatch.setenv("LLM_PROVIDER", "gemini")
    monkeypatch.setenv("GEMINI_API_KEY", "offline-test")
    data = completed_payload()
    payload = {key: data[key] for key in ("phq9_responses", "gad7_responses", "context_answers")}
    payload["external_llm_consent"] = True
    calls = []
    def respond(self, request):
        body = json.loads(request.content)
        prompt = json.loads(body["contents"][0]["parts"][0]["text"])
        calls.append(prompt)
        assert len(prompt["fixed_screening_output"]["questionnaire_results"]) == 2
        if outcome == "quota":
            return httpx2.Response(429, request=request, json={"error": {"code": 429}})
        sections = [{"title": section["title"], "claims": []} for section in prompt["sections"]]
        if outcome == "success":
            sections[0]["claims"] = [{"text": "Your questionnaire results have limitations.",
                "assessment_result": True, "context_fields": [], "passages": []}]
        text = json.dumps({"sections": sections})
        return httpx2.Response(200, request=request, json={"candidates": [{
            "finishReason": "STOP", "content": {"role": "model", "parts": [{"text": text}]}}]})
    with patch.object(httpx2.HTTPTransport, "handle_request", respond):
        response = TestClient(app).post("/api/depression/submit", json=payload)
    assert response.status_code == 200
    result = response.json()
    assert calls
    assert result["report_markdown"]
    assert result["report"]["generation_mode"] == (
        "local_with_external_ai_narrative" if outcome == "success" else "local_only")
    if outcome == "success":
        assert result["report"]["narrative_provider"] == "gemini"
    else:
        assert result["report"].get("external_fallback_reason")
