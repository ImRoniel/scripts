import json
from pathlib import Path

import numpy as np
from sklearn.metrics import classification_report, confusion_matrix

from preprocessing.synthetic import features, fixtures
from training.models import demonstration_model, metadata


def evaluate():
    frame, runs, labels = fixtures()
    groups = sorted(runs["group_id"].unique())
    splits = {"train": groups[:30], "validation": groups[30:40], "test": groups[40:]}
    assert not set(splits["train"]) & set(splits["test"])
    assert not set(splits["validation"]) & set(splits["test"])
    test_runs = runs[runs["group_id"].isin(splits["test"])]["run_id"]
    held_out = frame[frame["run_id"].isin(test_runs)]
    truth = held_out.merge(labels, on=["run_id", "rpm"], validate="one_to_one")["is_anomaly"]
    model, median, deviation = demonstration_model()
    values = features(held_out)
    predictions = {"isolation_forest": (model.predict(values) == -1).astype(int), "mad": (np.abs(values[:, 0]-median)/(1.4826*deviation) > 3.5).astype(int)}
    return {**metadata(), "split_groups": splits, "thresholds": {"isolation_contamination": 0.05, "mad": 3.5},
            "threshold_protocol": "Fixed demonstration thresholds before held-out evaluation; tune on validation only in research",
            "results": {name: {"classification": classification_report(truth, predicted, output_dict=True, zero_division=0),
                               "confusion_matrix": confusion_matrix(truth, predicted).tolist()} for name, predicted in predictions.items()}}


if __name__ == "__main__":
    result = evaluate()
    destination = Path(__file__).resolve().parent / "synthetic-results.json"
    destination.write_text(json.dumps(result, indent=2) + "\n")
    print(json.dumps(result, indent=2))
