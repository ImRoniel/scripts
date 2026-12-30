from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator


class Measurement(BaseModel):
    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)
    run_id: str = Field(min_length=1, max_length=80)
    configuration_id: str = Field(min_length=1, max_length=80)
    rpm: float = Field(ge=500, le=20000)
    torque_nm: float = Field(ge=0, le=5000)
    horsepower: float = Field(ge=0, le=5000)


class Dataset(BaseModel):
    model_config = ConfigDict(extra="forbid")
    data_source: Literal["SIMULATED", "SAMPLE", "PUBLIC", "PRIVATE"]
    dataset_version: str = "demo-1"
    measurement_basis: Literal["wheel", "engine"] = "engine"
    correction_standard: str = "synthetic"
    measurements: list[Measurement] = Field(min_length=1, max_length=10000)

    @model_validator(mode="after")
    def unique_samples(self):
        keys = [(row.run_id, row.rpm) for row in self.measurements]
        if len(keys) != len(set(keys)):
            raise ValueError("Duplicate RPM within a run")
        configurations = {}
        for row in self.measurements:
            if row.run_id in configurations and configurations[row.run_id] != row.configuration_id:
                raise ValueError("A run must belong to exactly one configuration")
            configurations[row.run_id] = row.configuration_id
        return self


class SessionSummary(BaseModel):
    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)
    session: int = Field(ge=0)
    peak_horsepower: float = Field(gt=0, le=5000)


class TrendRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    measurement_basis: Literal["wheel", "engine"]
    sessions: list[SessionSummary] = Field(max_length=1000)
