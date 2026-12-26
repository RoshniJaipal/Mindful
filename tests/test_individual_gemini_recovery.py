"""Offline tests using the real narrative validator and synthetic HTTP responses."""
from io import BytesIO
import json
from urllib.error import HTTPError
from unittest.mock import patch

import pytest

from modules.individual_reporting import build_individual_model_report
from modules import reporting
from mh_report.generation.full_report import SECTION_TITLES


@pytest.mark.parametrize("module,category", [
    ("academic_anxiety", "Mild Anxiety"),
    ("bipolar", "Bipolar Type 1"),
    ("schizophrenia_text", "general_community"),
])
def test_recover_rejected_draft_but_do_not_retry_transport(module, category, monkeypatch):
    monkeypatch.setenv("LLM_PROVIDER", "gemini")
    monkeypatch.setenv("GEMINI_API_KEY", "offline-test")
    is_text = module == "schizophrenia_text"

    def submit():
        return build_individual_model_report(
            module, category, age_group="18–24", external_llm_consent=True,
            submitted_text="I cannot sleep." if is_text else None,
        )

    sections = [{"title": title, "claims": []} for title in SECTION_TITLES]
    sections[2 if is_text else 0]["claims"].append({
        "text": "You described sleep difficulties." if is_text else "The experimental category has limitations.",
        "assessment_result": True, "context_fields": [], "passages": [],
    })
    with patch("mh_report.generation.llm.GoogleGenAIReportClient._request", side_effect=[
        "{}", json.dumps({"sections": sections}),
    ]) as send:
        report = submit()
        assert send.call_count == 2
        assert all(call.kwargs["timeout"] <= 45 for call in send.call_args_list)
        assert report["generation_mode"] == "local_with_external_ai_narrative"
        assert report["narrative_provider"] == "gemini"
        assert report["category"] == category

    for failure, expected in [
        (TimeoutError(), "connection"),
        (HTTPError("https://example.invalid", 429, "quota", {}, BytesIO(b"{}")), "quota"),
    ]:
        with patch("mh_report.generation.llm.GoogleGenAIReportClient._request", side_effect=failure) as send:
            report = submit()
            send.assert_called_once()
            assert report["generation_mode"] == "local_only"
            assert report["external_request_attempted"]
            assert report["external_fallback_reason"] == expected
            assert report["category"] == category
