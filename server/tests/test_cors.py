"""Startup validation tests for CORS configuration on the Vantage server."""

import pytest

from app import CORS_ORIGINS_ENV_VAR, create_app

INVALID_CORS_ORIGINS_CASES = [
    pytest.param("", id="empty"),
    pytest.param("   ", id="whitespace_only"),
    pytest.param("*", id="wildcard"),
    pytest.param("http://localhost:5173,*", id="wildcard_with_valid_origin"),
    pytest.param("localhost:5173", id="missing_scheme"),
    pytest.param("ftp://localhost:5173", id="unsupported_scheme"),
    pytest.param("http://", id="missing_host"),
    pytest.param("http://localhost:5173/", id="trailing_slash"),
    pytest.param("http://localhost:5173/api", id="path_included"),
    pytest.param("http://localhost:5173?foo=bar", id="query_included"),
    pytest.param("http://localhost:5173#section", id="fragment_included"),
    pytest.param("http://localhost:5173,", id="trailing_comma"),
    pytest.param(",http://localhost:5173", id="leading_comma"),
]


def test_server_terminates_when_cors_origins_env_var_is_missing(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    """Verify server startup fails when ``CORS_ORIGINS`` is unset."""
    monkeypatch.delenv(CORS_ORIGINS_ENV_VAR, raising=False)

    with pytest.raises(ValueError):
        create_app()


@pytest.mark.parametrize("invalid_cors_origins", INVALID_CORS_ORIGINS_CASES)
def test_server_terminates_when_cors_origins_is_invalid(
    monkeypatch: pytest.MonkeyPatch,
    invalid_cors_origins: str,
) -> None:
    """Verify server startup fails when ``CORS_ORIGINS`` is malformed."""
    monkeypatch.setenv(CORS_ORIGINS_ENV_VAR, invalid_cors_origins)

    with pytest.raises(ValueError):
        create_app()
