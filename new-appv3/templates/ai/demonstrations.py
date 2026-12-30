import json

import numpy as np
from sklearn.cluster import KMeans
from sklearn.datasets import make_blobs, make_classification, make_regression
from sklearn.linear_model import LinearRegression, LogisticRegression
from sklearn.metrics import accuracy_score, mean_squared_error, silhouette_score
from sklearn.model_selection import train_test_split


def additional_demonstrations(selected):
    results = {}
    if "classification" in selected:
        features, labels = make_classification(n_samples=200, n_features=6, random_state=42)
        train_features, test_features, train_labels, test_labels = train_test_split(features, labels, test_size=0.2, random_state=42, stratify=labels)
        model = LogisticRegression(random_state=42).fit(train_features, train_labels)
        results["classification"] = {"synthetic_accuracy": float(accuracy_score(test_labels, model.predict(test_features)))}
    if "regression" in selected:
        features, labels = make_regression(n_samples=200, n_features=1, noise=5, random_state=42)
        train_features, test_features, train_labels, test_labels = train_test_split(features, labels, test_size=0.2, random_state=42)
        model = LinearRegression().fit(train_features, train_labels)
        results["regression"] = {"synthetic_rmse": float(np.sqrt(mean_squared_error(test_labels, model.predict(test_features))))}
    if "clustering" in selected:
        features, _labels = make_blobs(n_samples=200, centers=3, random_state=42)
        model = KMeans(n_clusters=3, random_state=42, n_init=10).fit(features)
        results["clustering"] = {"synthetic_silhouette": float(silhouette_score(features, model.labels_))}
    return {"data_source": "SIMULATED", "seed": 42, "production_validated": False, "results": results}


if __name__ == "__main__":
    print(json.dumps(additional_demonstrations(["classification", "regression", "clustering"]), indent=2))
