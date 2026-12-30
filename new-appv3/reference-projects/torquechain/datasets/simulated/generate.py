import csv
import random
from pathlib import Path

destination = Path(__file__).resolve().parent
random_source = random.Random(42)
measurements = []
runs = []
labels = []
for group in range(50):
    for repeat in range(2):
        run_id = f"run-{group:03}-{repeat}"
        configuration = f"configuration-{group:03}"
        runs.append([run_id, f"synthetic-vehicle-{group:03}", configuration, f"family-{group:03}", "SIMULATED", "engine", "synthetic", "controlled seed 42", "demo-1"])
        for index in range(30):
            rpm = 1500 + index * 150
            abnormal = repeat == 1 and index in [10, 11, 20]
            torque = (245 - 0.000008 * (rpm - 4200) ** 2 + random_source.gauss(0, 2)) * (0.7 if abnormal else 1)
            measurements.append([run_id, configuration, rpm, torque, torque * rpm / 7127])
            labels.append([run_id, rpm, int(abnormal)])
for filename, header, rows in [
    ("dyno_measurements.csv", ["run_id", "configuration_id", "rpm", "torque_nm", "horsepower"], measurements),
    ("dyno_runs.csv", ["run_id", "vehicle_id", "configuration_id", "group_id", "data_source", "measurement_basis", "correction_standard", "test_conditions", "dataset_version"], runs),
    ("anomaly_labels.csv", ["run_id", "rpm", "is_anomaly"], labels),
]:
    with (destination / filename).open("w", newline="") as output:
        writer = csv.writer(output)
        writer.writerow(header)
        writer.writerows(rows)
print("Generated controlled synthetic fixtures; keep labels outside model inputs.")
