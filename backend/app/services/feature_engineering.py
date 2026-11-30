
import pandas as pd

from app.services.technical_indicators import calculate_indicators


def prepare_ml_dataset(data: list[dict]) -> list[dict]:
    """
    Transform historical stock data into an ML-ready dataset.

    Features:
    - Technical indicators
    - Daily returns
    - Price momentum
    - Volatility
    - Volume changes

    Targets:
    - Next trading day's closing price
    - Next trading day's direction
    - Five-trading-day future return
    """

    if not data:
        raise ValueError("Historical stock data is empty.")

    # 1. Calculate technical indicators
    indicator_data = calculate_indicators(data)

    df = pd.DataFrame(indicator_data)

    # 2. Convert numerical columns
    numeric_columns = [
        "open", "high", "low", "close", "volume",
        "sma_20", "ema_20", "rsi_14",
        "macd", "macd_signal", "macd_histogram",
        "bb_upper", "bb_middle", "bb_lower"
    ]

    for column in numeric_columns:
        df[column] = pd.to_numeric(
            df[column],
            errors="coerce"
        )

    df = df.sort_values("date").reset_index(drop=True)

    # 3. Price-based features
    df["daily_return"] = df["close"].pct_change()

    df["intraday_range"] = (
        (df["high"] - df["low"]) / df["close"]
    )

    df["open_close_return"] = (
        (df["close"] - df["open"]) / df["open"]
    )

    # 4. Momentum features
    df["momentum_5"] = df["close"].pct_change(5)
    df["momentum_10"] = df["close"].pct_change(10)

    # 5. Volatility features
    df["volatility_10"] = (
        df["daily_return"].rolling(window=10).std()
    )

    df["volatility_20"] = (
        df["daily_return"].rolling(window=20).std()
    )

    # 6. Volume feature
    df["volume_change"] = df["volume"].pct_change()

    # 7. Prediction targets
    # Shift by -1 means the next trading day's value.
    df["target_next_close"] = df["close"].shift(-1)
    df["target_next_return"] = (
    (df["close"].shift(-1) / df["close"]) - 1
)

    df["target_next_day_up"] = (
        df["target_next_close"] > df["close"]
    ).astype("float")

    # Shift by -5 means the fifth future trading day's close.
    df["target_5d_return"] = (
        df["close"].shift(-5) / df["close"]
    ) - 1

    # 8. Remove rows with unavailable indicators,
    # rolling calculations, or future targets.
    df = df.replace([float("inf"), float("-inf")], float("nan"))
    df = df.dropna().reset_index(drop=True)

    if df.empty:
        raise ValueError(
            "Not enough historical records to prepare the ML dataset."
        )

    # 9. Convert to JSON-compatible records
    df["date"] = df["date"].astype(str)

    return df.to_dict(orient="records")
