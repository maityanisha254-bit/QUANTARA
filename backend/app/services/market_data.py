
import yfinance as yf
import pandas as pd


def get_stock_history(symbol: str, period: str = "6mo"):
    """
    Fetch historical stock data using Yahoo Finance.
    NSE symbols should use the .NS suffix.
    Example: RELIANCE.NS
    """

    ticker = symbol.upper().strip()

    if not ticker.endswith(".NS"):
        ticker += ".NS"

    stock = yf.Ticker(ticker)
    history = stock.history(period=period, interval="1d", auto_adjust=True)

    if history.empty:
        raise ValueError(f"No historical data found for {ticker}")

    history = history.reset_index()

    history["Date"] = pd.to_datetime(history["Date"]).dt.strftime("%Y-%m-%d")

    return [
        {
            "date": row["Date"],
            "open": round(float(row["Open"]), 2),
            "high": round(float(row["High"]), 2),
            "low": round(float(row["Low"]), 2),
            "close": round(float(row["Close"]), 2),
            "volume": int(row["Volume"]),
        }
        for _, row in history.iterrows()
    ]
