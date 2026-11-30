
import pandas as pd
import numpy as np
import joblib

from pathlib import Path

from sklearn.linear_model import LinearRegression, LogisticRegression
from sklearn.ensemble import RandomForestRegressor
from sklearn.model_selection import TimeSeriesSplit
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline

from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
    confusion_matrix,
    mean_absolute_error,
    mean_squared_error,
    r2_score,
)


# All target columns must be excluded from model features.
TARGET_COLUMNS = [
    "target_next_close",
    "target_next_return",
    "target_next_day_up",
    "target_5d_return",
]


# ============================================================
# 1. CHRONOLOGICAL DATA SPLITTING
# ============================================================

def split_ml_dataset(
    data: list[dict],
    target_column: str,
    test_size: float = 0.2,
    purge_days: int = 5,
):
    """Split time-series data chronologically."""

    if not data:
        raise ValueError("ML dataset is empty.")

    if target_column not in TARGET_COLUMNS:
        raise ValueError(f"Invalid target column: {target_column}")

    if not 0 < test_size < 1:
        raise ValueError("test_size must be between 0 and 1.")

    df = pd.DataFrame(data)
    df = df.sort_values("date").reset_index(drop=True)

    if target_column not in df.columns:
        raise ValueError(f"Missing target column: {target_column}")

    feature_columns = [
        column
        for column in df.columns
        if column not in ["date"] + TARGET_COLUMNS
    ]

    X = df[feature_columns].apply(pd.to_numeric, errors="coerce")
    y = pd.to_numeric(df[target_column], errors="coerce")

    valid_rows = X.notna().all(axis=1) & y.notna()

    X = X.loc[valid_rows].reset_index(drop=True)
    y = y.loc[valid_rows].reset_index(drop=True)
    dates = df.loc[valid_rows, "date"].reset_index(drop=True)

    split_index = int(len(X) * (1 - test_size))
    train_end = split_index - purge_days

    if train_end <= 0 or split_index >= len(X):
        raise ValueError("Not enough valid records for this split.")

    X_train = X.iloc[:train_end]
    X_test = X.iloc[split_index:]

    y_train = y.iloc[:train_end]
    y_test = y.iloc[split_index:]

    return {
        "X_train": X_train,
        "X_test": X_test,
        "y_train": y_train,
        "y_test": y_test,
        "train_dates": dates.iloc[:train_end],
        "test_dates": dates.iloc[split_index:],
        "feature_columns": feature_columns,
    }


# ============================================================
# 2. LINEAR REGRESSION - NEXT-DAY CLOSING PRICE
# ============================================================

def train_linear_regression(data: list[dict]):
    """Train and evaluate a next-day closing-price model."""

    result = split_ml_dataset(
        data=data,
        target_column="target_next_close",
        test_size=0.2,
        purge_days=5,
    )

    X_train = result["X_train"]
    X_test = result["X_test"]
    y_train = result["y_train"]
    y_test = result["y_test"]

    model = LinearRegression()
    model.fit(X_train, y_train)

    predictions = model.predict(X_test)

    mae = mean_absolute_error(y_test, predictions)
    rmse = np.sqrt(mean_squared_error(y_test, predictions))
    r2 = r2_score(y_test, predictions)

    model_directory = Path(__file__).resolve().parents[2] / "models"
    model_directory.mkdir(parents=True, exist_ok=True)

    model_path = model_directory / "linear_regression_reliance.joblib"

    joblib.dump(
        {
            "model": model,
            "feature_columns": result["feature_columns"],
            "target": "target_next_close",
        },
        model_path,
    )

    print(f"Model saved successfully: {model_path}")

    return {
        "model": model,
        "predictions": predictions.tolist(),
        "actual_values": y_test.tolist(),
        "metrics": {
            "mae": round(float(mae), 4),
            "rmse": round(float(rmse), 4),
            "r2": round(float(r2), 4),
        },
        "train_size": len(X_train),
        "test_size": len(X_test),
        "feature_columns": result["feature_columns"],
        "test_dates": result["test_dates"].tolist(),
        "model_path": str(model_path),
    }


# ============================================================
# 3. NAIVE BASELINE - NEXT-DAY CLOSING PRICE
# ============================================================

def evaluate_naive_baseline(data: list[dict]):
    """Compare against a naive previous-close forecasting strategy."""

    result = split_ml_dataset(
        data=data,
        target_column="target_next_close",
        test_size=0.2,
        purge_days=5,
    )

    predictions = result["X_test"]["close"]
    actual = result["y_test"]

    mae = mean_absolute_error(actual, predictions)
    rmse = np.sqrt(mean_squared_error(actual, predictions))
    r2 = r2_score(actual, predictions)

    return {
        "mae": round(float(mae), 4),
        "rmse": round(float(rmse), 4),
        "r2": round(float(r2), 4),
    }


# ============================================================
# 4. RANDOM FOREST - NEXT-DAY CLOSING PRICE
# ============================================================

def train_random_forest(data: list[dict]):
    """Train a Random Forest closing-price model."""

    result = split_ml_dataset(
        data=data,
        target_column="target_next_close",
        test_size=0.2,
        purge_days=5,
    )

    X_train = result["X_train"]
    X_test = result["X_test"]
    y_train = result["y_train"]
    y_test = result["y_test"]

    model = RandomForestRegressor(
        n_estimators=200,
        max_depth=5,
        min_samples_split=5,
        min_samples_leaf=3,
        random_state=42,
        n_jobs=-1,
    )

    model.fit(X_train, y_train)

    predictions = model.predict(X_test)

    mae = mean_absolute_error(y_test, predictions)
    rmse = np.sqrt(mean_squared_error(y_test, predictions))
    r2 = r2_score(y_test, predictions)

    model_directory = Path(__file__).resolve().parents[2] / "models"
    model_directory.mkdir(parents=True, exist_ok=True)

    model_path = model_directory / "random_forest_reliance.joblib"

    joblib.dump(
        {
            "model": model,
            "feature_columns": result["feature_columns"],
            "target": "target_next_close",
        },
        model_path,
    )

    return {
        "model": model,
        "predictions": predictions.tolist(),
        "actual_values": y_test.tolist(),
        "metrics": {
            "mae": round(float(mae), 4),
            "rmse": round(float(rmse), 4),
            "r2": round(float(r2), 4),
        },
        "train_size": len(X_train),
        "test_size": len(X_test),
        "model_path": str(model_path),
    }


# ============================================================
# 5. WALK-FORWARD VALIDATION - CLOSING PRICE
# ============================================================

def evaluate_walk_forward(data: list[dict]):
    """Evaluate regression models across five chronological folds."""

    df = pd.DataFrame(data)

    if df.empty:
        raise ValueError("ML dataset is empty.")

    df = df.sort_values("date").reset_index(drop=True)

    feature_columns = [
        column
        for column in df.columns
        if column not in ["date"] + TARGET_COLUMNS
    ]

    X = df[feature_columns].apply(pd.to_numeric, errors="coerce")
    y = pd.to_numeric(df["target_next_close"], errors="coerce")

    valid_rows = X.notna().all(axis=1) & y.notna()

    X = X.loc[valid_rows].reset_index(drop=True)
    y = y.loc[valid_rows].reset_index(drop=True)

    splitter = TimeSeriesSplit(
        n_splits=5,
        test_size=120,
        gap=5,
    )

    actual_all = []
    naive_all = []
    linear_all = []
    forest_all = []

    fold_results = []

    for fold, (train_idx, test_idx) in enumerate(
        splitter.split(X), start=1
    ):

        X_train = X.iloc[train_idx]
        X_test = X.iloc[test_idx]

        y_train = y.iloc[train_idx]
        y_test = y.iloc[test_idx]

        linear_model = LinearRegression()
        linear_model.fit(X_train, y_train)

        linear_predictions = linear_model.predict(X_test)

        forest_model = RandomForestRegressor(
            n_estimators=200,
            max_depth=5,
            min_samples_split=5,
            min_samples_leaf=3,
            random_state=42,
            n_jobs=-1,
        )

        forest_model.fit(X_train, y_train)

        forest_predictions = forest_model.predict(X_test)

        naive_predictions = X_test["close"].to_numpy()

        actual_all.extend(y_test.tolist())
        naive_all.extend(naive_predictions.tolist())
        linear_all.extend(linear_predictions.tolist())
        forest_all.extend(forest_predictions.tolist())

        naive_mae = mean_absolute_error(y_test, naive_predictions)
        linear_mae = mean_absolute_error(y_test, linear_predictions)
        forest_mae = mean_absolute_error(y_test, forest_predictions)

        fold_results.append({
            "fold": fold,
            "train_size": len(train_idx),
            "test_size": len(test_idx),
            "naive_mae": round(float(naive_mae), 4),
            "linear_mae": round(float(linear_mae), 4),
            "forest_mae": round(float(forest_mae), 4),
            "linear_beats_naive": bool(linear_mae < naive_mae),
        })

    def calculate_metrics(actual, predicted):
        return {
            "mae": round(float(mean_absolute_error(actual, predicted)), 4),
            "rmse": round(
                float(np.sqrt(mean_squared_error(actual, predicted))), 4
            ),
            "r2": round(float(r2_score(actual, predicted)), 4),
        }

    return {
        "naive": calculate_metrics(actual_all, naive_all),
        "linear_regression": calculate_metrics(actual_all, linear_all),
        "random_forest": calculate_metrics(actual_all, forest_all),
        "folds": fold_results,
    }


# ============================================================
# 6. LINEAR REGRESSION - NEXT-DAY RETURN PREDICTION
# ============================================================

def train_return_regression(data: list[dict]):
    """Train Linear Regression to predict next-day stock returns."""

    result = split_ml_dataset(
        data=data,
        target_column="target_next_return",
        test_size=0.2,
        purge_days=5,
    )

    X_train = result["X_train"]
    X_test = result["X_test"]

    y_train = result["y_train"]
    y_test = result["y_test"]

    model = LinearRegression()
    model.fit(X_train, y_train)

    predictions = model.predict(X_test)

    baseline_predictions = np.zeros(len(y_test))

    metrics = {
        "mae": round(
            float(mean_absolute_error(y_test, predictions)), 6
        ),
        "rmse": round(
            float(np.sqrt(mean_squared_error(y_test, predictions))), 6
        ),
        "r2": round(float(r2_score(y_test, predictions)), 4),
    }

    baseline_metrics = {
        "mae": round(
            float(mean_absolute_error(y_test, baseline_predictions)), 6
        ),
        "rmse": round(
            float(np.sqrt(mean_squared_error(y_test, baseline_predictions))), 6
        ),
        "r2": round(
            float(r2_score(y_test, baseline_predictions)), 4
        ),
    }

    model_directory = Path(__file__).resolve().parents[2] / "models"
    model_directory.mkdir(parents=True, exist_ok=True)

    model_path = (
        model_directory / "linear_regression_return_reliance.joblib"
    )

    joblib.dump(
        {
            "model": model,
            "feature_columns": result["feature_columns"],
            "target": "target_next_return",
        },
        model_path,
    )

    print(f"Return model saved successfully: {model_path}")

    return {
        "metrics": metrics,
        "baseline_metrics": baseline_metrics,
        "predictions": predictions.tolist(),
        "actual_values": y_test.tolist(),
        "train_size": len(X_train),
        "test_size": len(X_test),
        "model_path": str(model_path),
    }


# ============================================================
# 7. WALK-FORWARD VALIDATION - NEXT-DAY RETURNS
# ============================================================

def evaluate_return_walk_forward(data: list[dict]):
    """Evaluate return regression against a zero-return baseline."""

    df = pd.DataFrame(data)

    if df.empty:
        raise ValueError("ML dataset is empty.")

    df = df.sort_values("date").reset_index(drop=True)

    feature_columns = [
        column
        for column in df.columns
        if column not in ["date"] + TARGET_COLUMNS
    ]

    X = df[feature_columns].apply(pd.to_numeric, errors="coerce")
    y = pd.to_numeric(df["target_next_return"], errors="coerce")

    valid_rows = X.notna().all(axis=1) & y.notna()

    X = X.loc[valid_rows].reset_index(drop=True)
    y = y.loc[valid_rows].reset_index(drop=True)

    if len(X) < 605:
        raise ValueError(
            "Not enough records for five folds with 120 test records "
            "and a five-record purge gap."
        )

    splitter = TimeSeriesSplit(
        n_splits=5,
        test_size=120,
        gap=5,
    )

    actual_all = []
    linear_all = []
    baseline_all = []

    fold_results = []

    for fold, (train_idx, test_idx) in enumerate(
        splitter.split(X), start=1
    ):

        X_train = X.iloc[train_idx]
        X_test = X.iloc[test_idx]

        y_train = y.iloc[train_idx]
        y_test = y.iloc[test_idx]

        model = LinearRegression()
        model.fit(X_train, y_train)

        linear_predictions = model.predict(X_test)

        baseline_predictions = np.zeros(len(y_test))

        linear_mae = mean_absolute_error(y_test, linear_predictions)
        baseline_mae = mean_absolute_error(y_test, baseline_predictions)

        linear_rmse = np.sqrt(
            mean_squared_error(y_test, linear_predictions)
        )

        baseline_rmse = np.sqrt(
            mean_squared_error(y_test, baseline_predictions)
        )

        actual_all.extend(y_test.tolist())
        linear_all.extend(linear_predictions.tolist())
        baseline_all.extend(baseline_predictions.tolist())

        fold_results.append({
            "fold": fold,
            "train_size": len(train_idx),
            "test_size": len(test_idx),
            "linear_mae": round(float(linear_mae), 6),
            "baseline_mae": round(float(baseline_mae), 6),
            "linear_rmse": round(float(linear_rmse), 6),
            "baseline_rmse": round(float(baseline_rmse), 6),
            "linear_beats_baseline": bool(
                linear_mae < baseline_mae
            ),
        })

    def calculate_metrics(actual, predicted):
        return {
            "mae": round(
                float(mean_absolute_error(actual, predicted)), 6
            ),
            "rmse": round(
                float(np.sqrt(mean_squared_error(actual, predicted))), 6
            ),
            "r2": round(float(r2_score(actual, predicted)), 4),
        }

    linear_metrics = calculate_metrics(actual_all, linear_all)
    baseline_metrics = calculate_metrics(actual_all, baseline_all)

    folds_won = sum(
        fold["linear_beats_baseline"]
        for fold in fold_results
    )

    return {
        "linear_regression": linear_metrics,
        "zero_return_baseline": baseline_metrics,
        "folds_won": folds_won,
        "total_folds": len(fold_results),
        "folds": fold_results,
    }


# ============================================================
# 8. LOGISTIC REGRESSION - NEXT-DAY DIRECTION CLASSIFICATION
# ============================================================

def train_direction_classifier(data: list[dict]):
    """
    Predict whether the next trading day's closing price
    will be higher than today's closing price.

    Target:
        1 = UP
        0 = DOWN / FLAT

    Uses StandardScaler + Logistic Regression Pipeline.
    Compares against a majority-class baseline.
    """

    result = split_ml_dataset(
        data=data,
        target_column="target_next_day_up",
        test_size=0.2,
        purge_days=5,
    )

    X_train = result["X_train"]
    X_test = result["X_test"]

    y_train = result["y_train"].astype(int)
    y_test = result["y_test"].astype(int)

    # --------------------------------------------------------
    # 1. StandardScaler + Logistic Regression Pipeline
    # --------------------------------------------------------

    model = Pipeline([
        ("scaler", StandardScaler()),
        ("classifier", LogisticRegression(
            max_iter=3000,
            class_weight=None,
            random_state=42,
        )),
    ])

    # Fit scaler and classifier using training data only.
    model.fit(X_train, y_train)

    # --------------------------------------------------------
    # 2. Generate predictions
    # --------------------------------------------------------

    predictions = model.predict(X_test)

    probabilities = model.predict_proba(X_test)[:, 1]

    # --------------------------------------------------------
    # 3. Majority-class baseline
    # --------------------------------------------------------

    majority_class = int(y_train.mode().iloc[0])

    baseline_predictions = np.full(
        len(y_test),
        majority_class,
    )

    # --------------------------------------------------------
    # 4. Evaluation metrics
    # --------------------------------------------------------

    def calculate_metrics(actual, predicted, probability=None):

        metrics = {
            "accuracy": round(
                float(accuracy_score(actual, predicted)), 4
            ),
            "precision": round(
                float(precision_score(
                    actual,
                    predicted,
                    zero_division=0,
                )), 4
            ),
            "recall": round(
                float(recall_score(
                    actual,
                    predicted,
                    zero_division=0,
                )), 4
            ),
            "f1": round(
                float(f1_score(
                    actual,
                    predicted,
                    zero_division=0,
                )), 4
            ),
        }

        if probability is not None and len(np.unique(actual)) == 2:
            metrics["roc_auc"] = round(
                float(roc_auc_score(actual, probability)), 4
            )

        return metrics

    model_metrics = calculate_metrics(
        y_test,
        predictions,
        probabilities,
    )

    baseline_metrics = calculate_metrics(
        y_test,
        baseline_predictions,
    )

    # --------------------------------------------------------
    # 5. Confusion matrix
    # --------------------------------------------------------

    matrix = confusion_matrix(
        y_test,
        predictions,
        labels=[0, 1],
    )

    # --------------------------------------------------------
    # 6. Save trained model
    # --------------------------------------------------------

    model_directory = Path(__file__).resolve().parents[2] / "models"
    model_directory.mkdir(parents=True, exist_ok=True)

    model_path = (
        model_directory / "logistic_regression_direction_reliance.joblib"
    )

    joblib.dump(
        {
            "model": model,
            "feature_columns": result["feature_columns"],
            "target": "target_next_day_up",
            "classes": {
                0: "DOWN_OR_FLAT",
                1: "UP",
            },
        },
        model_path,
    )

    print(f"Direction model saved successfully: {model_path}")

    return {
        "model_metrics": model_metrics,
        "baseline_metrics": baseline_metrics,
        "confusion_matrix": matrix.tolist(),
        "majority_class": majority_class,
        "train_size": len(X_train),
        "test_size": len(X_test),
        "model_path": str(model_path),
    }
