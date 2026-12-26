"""Synthetic provider and safety regressions. No live connections."""
import json
from io import BytesIO
from urllib.error import HTTPError, URLError
from unittest.mock import patch
import pytest
from fastapi.testclient import TestClient
from api import app
from modules.reporting import get_llm_configuration
from mh_report.generation.llm import GeminiClient, LLMError
from test_report_integration import completed_payload, fake_unified, fake_schizophrenia, fake_bipolar


@pytest.mark.parametrize("code,google_reason,expected", [
    (400, "API_KEY_INVALID", "provider_auth_error"), (400, "", "invalid_request"),
    (401, "", "provider_auth_error"), (403, "", "permission_denied"),
    (404, "", "model_unavailable"), (429, "", "provider_quota_error"),
    (500, "", "provider_service_error"), (503, "", "provider_service_error"),
    (0, "", "provider_unavailable"), (-1, "", "provider_timeout"),
])
def test_safe_category(code, google_reason, expected, caplog):
    body = json.dumps({"error": {"message": "private-body", "details": [{"reason": google_reason}]}})
    failure = HTTPError("https://example.invalid", code, "", {}, BytesIO(body.encode())) if code > 0 else (
        TimeoutError() if code < 0 else URLError("private-body"))
    with patch("urllib.request.urlopen", side_effect=failure) as send, pytest.raises(LLMError) as error:
        GeminiClient(model="offline-model", api_key="secret-test", max_attempts=1).generate_json("s","private-prompt")
    assert error.value.report_reason == expected
    send.assert_called_once()
    assert not any(v in caplog.text for v in ["secret-test", "private-body", "private-prompt"])


def test_no_transport_for_placeholder_or_bad_model(monkeypatch):
    monkeypatch.setenv("LLM_PROVIDER","gemini")
    for key, model, category in [("your_api_key","offline-model","provider_auth_error"),
                                 ("offline-test","../bad","model_unavailable")]:
        monkeypatch.setenv("GEMINI_API_KEY",key)
        monkeypatch.setenv("GEMINI_MODEL",model)
        with patch("urllib.request.urlopen") as send, pytest.raises(LLMError):
            assert get_llm_configuration() == {"enabled":False,"provider":"gemini","reason":category}
            GeminiClient().generate_json("s","synthetic")
        send.assert_not_called()


def test_failed_generation_has_independent_safety_per_submission(monkeypatch):
    monkeypatch.setenv("LLM_PROVIDER","gemini")
    monkeypatch.setenv("GEMINI_API_KEY","your_api_key")
    client=TestClient(app)
    with patch("modules.unified.assessment.get_unified_classifier",return_value=fake_unified()), patch(
        "modules.unified.assessment.get_schizophrenia_classifier",return_value=fake_schizophrenia()), patch(
        "modules.unified.assessment.get_bipolar_classifier",return_value=fake_bipolar()), patch(
        "urllib.request.urlopen") as send:
        for answer in [1,0,2,3,0]:
            data=completed_payload()
            data["external_llm_consent"]=True
            data["phq9_responses"][8]=answer
            r=client.post("/api/unified/submit",json=data)
            assert r.status_code == 200
            report = r.json()["report"]
            assert report["safety"]["urgent"] is (answer > 0)
            assert report["generation_mode"] == "local_only"
            assert len(report["layout"]) == 7
            assert report["external_fallback_reason"] == "provider_auth_error"
        send.assert_not_called()
