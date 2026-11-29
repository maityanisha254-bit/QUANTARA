
from fastapi import APIRouter, HTTPException, Query

from app.services.market_data import get_stock_history

router = APIRouter()


@router.get("/health")
def health():
    return {
        "status": "healthy",
        "project": "QUANTARA"
    }


@router.get("/market/history/{symbol}")
def stock_history(
    symbol: str,
    period: str = Query(default="6mo", pattern="^(1mo|3mo|6mo|1y|2y|5y)$")
):
    try:
        data = get_stock_history(symbol, period)

        return {
            "symbol": symbol.upper(),
            "period": period,
            "source": "Yahoo Finance",
            "data_type": "historical_daily",
            "count": len(data),
            "history": data
        }

    except ValueError as error:
        raise HTTPException(status_code=404, detail=str(error))

    except Exception as error:
        raise HTTPException(
            status_code=502,
            detail=f"Market data provider error: {str(error)}"
        )
