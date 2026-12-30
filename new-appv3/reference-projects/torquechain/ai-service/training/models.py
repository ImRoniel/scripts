from functools import lru_cache

import numpy as np
from sklearn.ensemble import IsolationForest

from preprocessing.synthetic import SEED, features, fixtures


@lru_cache(maxsize=1)
def demonstration_model():
    frame, runs, _labels = fixtures()
    groups = sorted(runs["group_id"].unique())
    train_groups = set(groups[:30])
    train_runs = runs[runs["group_id"].isin(train_groups)]["run_id"]
    training = frame[frame["run_id"].isin(train_runs)]
    values = features(training)
    model = IsolationForest(random_state=SEED, contamination=0.05, n_estimators=100).fit(values)
    median = float(np.median(values))
    deviation = max(float(np.median(np.abs(values - median))), 1e-9)
    return model, median, deviation


def metadata():
    return {"model_version": "synthetic-iforest-1", "feature_version": "torque-residual-1", "dataset_version": "demo-1",
            "seed": SEED, "training_source": "SIMULATED", "production_validated": False,
            "limitations": ["Controlled synthetic demonstration only", "Not mechanical diagnosis", "No original-document truth guarantee", "No model quality claim for real vehicles"]}
