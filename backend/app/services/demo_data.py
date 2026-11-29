def get_demo_market_summary():
    return {
        "market": "NSE",
        "advances": 1421,
        "declines": 987,
        "unchanged": 112,
        "tracked_symbols": 5,
    }


def get_demo_stocks():
    # Static examples for interface development only. These are not current quotes.
    return [
        {"symbol": "RELIANCE", "name": "Reliance Industries", "price": 0, "change_pct": 0.0},
        {"symbol": "TCS", "name": "Tata Consultancy Services", "price": 0, "change_pct": 0.0},
        {"symbol": "HDFCBANK", "name": "HDFC Bank", "price": 0, "change_pct": 0.0},
        {"symbol": "INFY", "name": "Infosys", "price": 0, "change_pct": 0.0},
        {"symbol": "ICICIBANK", "name": "ICICI Bank", "price": 0, "change_pct": 0.0},
    ]
