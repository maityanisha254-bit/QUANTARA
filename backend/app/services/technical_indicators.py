
import pandas as pd
from ta.momentum import RSIIndicator
from ta.trend import SMAIndicator, EMAIndicator, MACD
from ta.volatility import BollingerBands


def calculate_indicators(data: list[dict]) -> list[dict]:
    """
    Calculate technical indicators from historical OHLCV data.

    Input: Historical stock records.
    Output: Historical records with technical indicators.
    """

    if not data:
        raise ValueError("Stock history is empty.")

    df = pd.DataFrame(data)

    required_columns = ["date", "open", "high", "low", "close", "volume"]

    missing = [
        column for column in required_columns
        if column not in df.columns
    ]

    if missing:
        raise ValueError(f"Missing required columns: {missing}")

    df["close"] = pd.to_numeric(df["close"], errors="coerce")
    df["high"] = pd.to_numeric(df["high"], errors="coerce")
    df["low"] = pd.to_numeric(df["low"], errors="coerce")

    df = df.dropna(subset=["close", "high", "low"]).copy()

    if len(df) < 26:
        raise ValueError("At least 26 trading records are required.")

    # 1. Simple Moving Average
    df["sma_20"] = SMAIndicator(
        close=df["close"],
        window=20
    ).sma_indicator()

    # 2. Exponential Moving Average
    df["ema_20"] = EMAIndicator(
        close=df["close"],
        window=20
    ).ema_indicator()

    # 3. Relative Strength Index
    df["rsi_14"] = RSIIndicator(
        close=df["close"],
        window=14
    ).rsi()

    # 4. Moving Average Convergence Divergence
    macd = MACD(close=df["close"])

    df["macd"] = macd.macd()
    df["macd_signal"] = macd.macd_signal()
    df["macd_histogram"] = macd.macd_diff()

    # 5. Bollinger Bands
    bollinger = BollingerBands(
        close=df["close"],
        window=20,
        window_dev=2
    )

    df["bb_upper"] = bollinger.bollinger_hband()
    df["bb_middle"] = bollinger.bollinger_mavg()
    df["bb_lower"] = bollinger.bollinger_lband()

    # Convert NaN values to None for JSON compatibility
    df = df.astype(object).where(pd.notna(df), None)

    return df.to_dict(orient="records")
