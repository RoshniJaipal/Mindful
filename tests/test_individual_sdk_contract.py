"""Offline SDK-to-API regression for the four individual narrative routes."""
import json
from unittest.mock import patch

import httpx2
import pytest
from fastapi.testclient import TestClient

from api import app
from test_report_integration import completed_payload


@pytest.mark.parametrize("route", ["depression/submit", "anxiety/analyze", "bipolar/analyze", "schizophrenia/analyze"])
def test_individual_gemini_contract(route, monkeypatch):
    monkeypatch.setenv("LLM_PROVIDER", "gemini")
    monkeypatch.setenv("GEMINI_API_KEY", "offline-test")
    source = completed_payload()
    payload = {
        "depression/submit": {k: source[k] for k in ("phq9_responses", "gad7_responses", "context_answers")},
        "anxiety/analyze": {"responses": [0, 1, 0, 1, 0, 1, 0]},
        "bipolar/analyze": source["bipolar_answers"],
        "schizophrenia/analyze": {"text": "I cannot sleep and I am writing this synthetic example for the screening test today."},
    }[route]
    if "context_answers" not in payload:
        payload["age_group"] = source["context_answers"]["age_group"]
    payload["external_llm_consent"] = True
    contracts = []

    def respond(self, request):
        body = json.loads(request.content)
        prompt = json.loads(body["contents"][0]["parts"][0]["text"])
        spec = body["generationConfig"]["responseJsonSchema"]["properties"]["sections"]
        titles = [section["title"] for section in prompt["sections"]]
        contracts.append((spec, titles))
        sections = [{"title": title, "claims": []} for title in titles]
        text = "The experimental category has limitations."
        if route.startswith("depression"):
            text = "Your questionnaire results have limitations."
        if route.startswith("schizophrenia"):
            text = "You described sleep difficulties."
        sections[2 if route.startswith("schizophrenia") else 0]["claims"] = [
            dict(text=text, assessment_result=True, context_fields=[], passages=[])]
        return httpx2.Response(200, request=request, json={"candidates": [{
            "finishReason": "STOP", "content": {"role": "model", "parts": [
                {"text": json.dumps({"sections": sections})}]}}]})

    with patch.object(httpx2.HTTPTransport, "handle_request", respond):
        response = TestClient(app).post("/api/" + route, json=payload)
    assert response.status_code == 200
    report = response.json()["report"]
    assert report["generation_mode"] == "local_with_external_ai_narrative"
    assert report["narrative_provider"] == "gemini"
    assert len(report.get("layout") or report["sections"]) == 7
    assert len(contracts) == 1
    spec, titles = contracts[0]
    assert spec.get("minItems") == spec.get("maxItems") == 7
    assert len(titles) == 7
    assert spec["items"]["properties"]["claims"]["maxItems"] == 3

