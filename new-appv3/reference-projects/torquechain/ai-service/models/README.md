# Trusted local artifacts

`python -m training.train` writes synthetic demonstration models and metadata here. Never load uploaded pickle/joblib files. The demonstration API trains its deterministic fixture model in memory and does not accept artifact paths. Production models need independently evaluated, approved artifacts and an explicit deployment process.
