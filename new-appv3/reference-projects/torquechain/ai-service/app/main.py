import os
import secrets

import numpy as np
import pandas as pd
from dotenv import load_dotenv
from fastapi import Depends, FastAPI, Header, HTTPException
from sklearn.linear_model import LinearRegression

from app.schemas import Dataset, TrendRequest
from preprocessing.synthetic import features
from training.models import demonstration_model, metadata

load_dotenv()
app = FastAPI(title="Synthetic performance analysis foundation")


def internal(x_internal_token: str = Header(default="")):
    expected = os.getenv("AI_INTERNAL_TOKEN", "")
    if os.getenv("NODE_ENV") == "production" and len(expected) < 32:
        raise HTTPException(503, "Internal service token is not configured")
    if expected and not secrets.compare_digest(expected, x_internal_token):
        raise HTTPException(401, "Internal service authentication required")


@app.get("/health")
def health():
    return {"status": "ok", "mode": "synthetic-demonstration"}


@app.get("/ready")
def ready():
    return {"status": "ready"}


@app.get("/internal/model-info", dependencies=[Depends(internal)])
def model_info():
    return metadata()


@app.post("/internal/validate", dependencies=[Depends(internal)])
def validate(data: Dataset):
    return {"status": "VALID", "rows": len(data.measurements), "runs": len({row.run_id for row in data.measurements}),
            "data_source": data.data_source, "dataset_version": data.dataset_version}


@app.post("/internal/analyze", dependencies=[Depends(internal)])
def analyze(data: Dataset):
    if len(data.measurements) < 10:
        return {"status": "INSUFFICIENT_DATA", "minimum_rows": 10, **metadata()}
    frame = pd.DataFrame([row.model_dump() for row in data.measurements])
    values = features(frame)
    model, median, deviation = demonstration_model()
    scores = model.decision_function(values)
    flags = model.predict(values) == -1
    mad = np.abs(values[:, 0] - median) / (1.4826 * deviation)
    return {"status": "DEMONSTRATION", "data_source": data.data_source, **metadata(),
            "scores": scores.tolist(), "anomalies": flags.tolist(), "mad_scores": mad.tolist(),
            "mad_flags": (mad > 3.5).tolist(), "flagged_rpm": frame.loc[flags, "rpm"].tolist()}


@app.post("/internal/trends", dependencies=[Depends(internal)])
def trends(data: TrendRequest):
    if len(data.sessions) < 3 or len({row.session for row in data.sessions}) < 3:
        return {"status": "INSUFFICIENT_DATA", "minimum_sessions": 3, **metadata()}
    inputs = np.array([row.session for row in data.sessions]).reshape(-1, 1)
    values = np.array([row.peak_horsepower for row in data.sessions])
    model = LinearRegression().fit(inputs, values)
    return {"status": "DEMONSTRATION", "slope_per_session": float(model.coef_[0]),
            "fitted_session_values": model.predict(inputs).tolist(), "interpretation": "Within supplied eligible sessions only; not a future horsepower forecast", **metadata()}
