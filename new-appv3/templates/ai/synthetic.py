import numpy as np
import pandas as pd

SEED = 42


def baseline(rpm):
    return 245 - 0.000008 * (np.asarray(rpm) - 4200) ** 2


def fixtures(groups=50):
    random = np.random.default_rng(SEED)
    rows = []
    labels = []
    runs = []
    for group in range(groups):
        group_id = f"family-{group:03}"
        offset = random.normal(0, 2)
        for repeat in range(2):
            run_id = f"run-{group:03}-{repeat}"
            runs.append({"run_id": run_id, "group_id": group_id, "vehicle_id": f"synthetic-{group:03}",
                         "configuration_id": group_id, "data_source": "SIMULATED", "measurement_basis": "engine",
                         "correction_standard": "synthetic", "test_conditions": "controlled seed 42", "dataset_version": "demo-1"})
            for index, rpm in enumerate(np.linspace(1500, 6500, 30)):
                anomaly = repeat == 1 and index in [10, 11, 20]
                torque = float(baseline(rpm) + offset + random.normal(0, 2))
                if anomaly:
                    torque *= 0.7
                rows.append({"run_id": run_id, "configuration_id": group_id, "rpm": float(rpm),
                             "torque_nm": torque, "horsepower": torque * float(rpm) / 7127})
                labels.append({"run_id": run_id, "rpm": float(rpm), "is_anomaly": int(anomaly)})
    return pd.DataFrame(rows), pd.DataFrame(runs), pd.DataFrame(labels)


def features(frame):
    residual = frame["torque_nm"].to_numpy() - baseline(frame["rpm"].to_numpy())
    return residual.reshape(-1, 1)
