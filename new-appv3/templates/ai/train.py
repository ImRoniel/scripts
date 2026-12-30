import json
from pathlib import Path

import joblib

from training.models import demonstration_model, metadata
from training.demonstrations import additional_demonstrations


def main():
    destination = Path(__file__).resolve().parents[1] / "models"
    destination.mkdir(exist_ok=True)
    model, median, deviation = demonstration_model()
    joblib.dump(model, destination / "synthetic-isolation-forest.joblib")
    (destination / "metadata.json").write_text(json.dumps({**metadata(), "median": median, "mad": deviation}, indent=2) + "\n")
    configuration = json.loads((destination.parent / "workspace.json").read_text())
    (destination / "demonstrations.json").write_text(json.dumps(additional_demonstrations(configuration["demonstrations"]), indent=2) + "\n")
    print("Saved trusted local synthetic demonstration; no production accuracy claim.")


if __name__ == "__main__":
    main()
