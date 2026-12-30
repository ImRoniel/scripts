from fastapi.testclient import TestClient

from app.main import app
from evaluation.evaluate import evaluate
from preprocessing.synthetic import fixtures


def payload():
    frame, _runs, _labels = fixtures(2)
    return {"data_source": "SIMULATED", "measurements": frame.to_dict("records")}


def test_contracts(monkeypatch):
    monkeypatch.delenv("AI_INTERNAL_TOKEN", raising=False)
    with TestClient(app) as client:
        assert client.get("/health").json()["status"] == "ok"
        assert client.post("/internal/validate", json=payload()).json()["status"] == "VALID"
        result = client.post("/internal/analyze", json=payload()).json()
        assert result["status"] == "DEMONSTRATION"
        assert len(result["scores"]) == len(payload()["measurements"])
        assert result["production_validated"] is False
        assert client.get("/internal/model-info").status_code == 200
        assert client.post("/internal/validate", json={}).status_code == 422
        assert client.get("/missing").status_code == 404


def test_insufficient_data_and_leakage(monkeypatch):
    monkeypatch.delenv("AI_INTERNAL_TOKEN", raising=False)
    data = payload()
    data["measurements"] = data["measurements"][:2]
    assert TestClient(app).post("/internal/analyze", json=data).json()["status"] == "INSUFFICIENT_DATA"
    data["measurements"][0]["is_anomaly"] = True
    assert TestClient(app).post("/internal/validate", json=data).status_code == 422
    result = evaluate()
    assert not set(result["split_groups"]["train"]) & set(result["split_groups"]["test"])


def test_trends_and_internal_auth(monkeypatch):
    monkeypatch.delenv("AI_INTERNAL_TOKEN", raising=False)
    client = TestClient(app)
    assert client.post("/internal/trends", json={"measurement_basis": "engine", "sessions": []}).json()["status"] == "INSUFFICIENT_DATA"
    sessions = [{"session": index, "peak_horsepower": 150 + index * 5} for index in range(3)]
    assert abs(client.post("/internal/trends", json={"measurement_basis": "engine", "sessions": sessions}).json()["slope_per_session"] - 5) < 1e-8
    monkeypatch.setenv("AI_INTERNAL_TOKEN", "test-token")
    assert client.post("/internal/validate", json=payload()).status_code == 401
