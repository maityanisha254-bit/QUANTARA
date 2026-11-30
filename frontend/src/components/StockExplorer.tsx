
import { useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
} from "recharts";

type StockRecord = {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
};

type IndicatorRecord = StockRecord & {
  sma_20: number | null;
  ema_20: number | null;
  rsi_14: number | null;
  macd: number | null;
  macd_signal: number | null;
  macd_histogram: number | null;
  bb_upper: number | null;
  bb_middle: number | null;
  bb_lower: number | null;
};

type HistoryResponse = {
  symbol: string;
  period: string;
  source: string;
  count: number;
  history: StockRecord[];
};

type IndicatorResponse = {
  symbol: string;
  period: string;
  source: string;
  count: number;
  indicators: IndicatorRecord[];
};

const API_URL = "http://127.0.0.1:8000";

const panelStyle: React.CSSProperties = {
  background: "#1b1b29",
  border: "1px solid #303044",
  borderRadius: "13px",
  padding: "18px",
};

const metricStyle: React.CSSProperties = {
  ...panelStyle,
  minWidth: "135px",
  flex: "1",
};

function formatPrice(value: number | null | undefined) {
  if (value == null || !Number.isFinite(value)) return "N/A";

  return `₹${value.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatNumber(value: number | null | undefined) {
  if (value == null || !Number.isFinite(value)) return "N/A";
  return value.toFixed(2);
}

export default function StockExplorer() {
  const [symbol, setSymbol] = useState("RELIANCE");
  const [period, setPeriod] = useState("6mo");

  const [result, setResult] = useState<HistoryResponse | null>(null);
  const [indicatorResult, setIndicatorResult] =
    useState<IndicatorResponse | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [indicatorError, setIndicatorError] = useState("");

  async function searchStock() {
    if (!symbol.trim()) {
      setError("Please enter a stock symbol.");
      return;
    }

    setLoading(true);
    setError("");
    setIndicatorError("");
    setResult(null);
    setIndicatorResult(null);

    const stockSymbol = symbol.trim().toUpperCase();

    try {
      // 1. Fetch historical stock data
      const historyResponse = await fetch(
        `${API_URL}/api/market/history/${encodeURIComponent(
          stockSymbol
        )}?period=${period}`
      );

      if (!historyResponse.ok) {
        const message = await historyResponse.json();
        throw new Error(
          message.detail || "Unable to fetch stock data."
        );
      }

      const historyData: HistoryResponse =
        await historyResponse.json();

      setResult(historyData);

      // 2. Fetch technical indicators separately
      try {
        const indicatorsResponse = await fetch(
          `${API_URL}/api/market/indicators/${encodeURIComponent(
            stockSymbol
          )}?period=${period}`
        );

        if (!indicatorsResponse.ok) {
          const message = await indicatorsResponse.json();
          throw new Error(
            message.detail || "Unable to calculate indicators."
          );
        }

        const indicatorsData: IndicatorResponse =
          await indicatorsResponse.json();

        setIndicatorResult(indicatorsData);
      } catch (indicatorErr) {
        setIndicatorError(
          indicatorErr instanceof Error
            ? indicatorErr.message
            : "Technical indicators are unavailable."
        );
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  const latest =
    result?.history[result.history.length - 1];

  const latestIndicators =
    indicatorResult?.indicators[
      indicatorResult.indicators.length - 1
    ];

  const rsi = latestIndicators?.rsi_14;

  const rsiStatus =
    rsi == null
      ? "Unavailable"
      : rsi >= 70
      ? "Potentially overbought"
      : rsi <= 30
      ? "Potentially oversold"
      : "Neutral range";

  const macdStatus =
    latestIndicators?.macd == null ||
    latestIndicators?.macd_signal == null
      ? "Unavailable"
      : latestIndicators.macd >
        latestIndicators.macd_signal
      ? "MACD above signal"
      : "MACD below signal";

  return (
    <section
      style={{
        background: "#15151f",
        border: "1px solid #29293a",
        borderRadius: "18px",
        padding: "24px",
        color: "#ffffff",
        marginTop: "24px",
      }}
    >
      {/* HEADER */}
      <div style={{ marginBottom: "22px" }}>
        <h2 style={{ marginBottom: "6px" }}>
          Quantitative Analysis Terminal
        </h2>

        <p style={{ color: "#9999ad", margin: 0 }}>
          Historical market data and technical intelligence.
        </p>
      </div>

      {/* SEARCH CONTROLS */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "12px",
          marginBottom: "22px",
        }}
      >
        <input
          value={symbol}
          onChange={(e) =>
            setSymbol(e.target.value.toUpperCase())
          }
          onKeyDown={(e) => {
            if (e.key === "Enter") searchStock();
          }}
          placeholder="Enter NSE symbol"
          style={{
            flex: "1",
            minWidth: "180px",
            padding: "12px",
            borderRadius: "9px",
            border: "1px solid #39394d",
            background: "#20202d",
            color: "white",
          }}
        />

        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          style={{
            padding: "12px",
            borderRadius: "9px",
            background: "#20202d",
            color: "white",
            border: "1px solid #39394d",
          }}
        >
          <option value="1mo">1 Month</option>
          <option value="3mo">3 Months</option>
          <option value="6mo">6 Months</option>
          <option value="1y">1 Year</option>
          <option value="2y">2 Years</option>
          <option value="5y">5 Years</option>
        </select>

        <button
          onClick={searchStock}
          disabled={loading}
          style={{
            padding: "12px 22px",
            borderRadius: "9px",
            border: "none",
            background: loading ? "#55516c" : "#9275ff",
            color: "white",
            fontWeight: 700,
            cursor: loading ? "not-allowed" : "pointer",
          }}
        >
          {loading ? "Analysing..." : "Analyse Stock"}
        </button>
      </div>

      {error && (
        <p style={{ color: "#ff7777" }}>{error}</p>
      )}

      {/* STOCK DATA */}
      {result && latest && (
        <>
          <div style={{ marginBottom: "22px" }}>
            <p
              style={{
                color: "#a78bfa",
                fontWeight: 700,
                marginBottom: "5px",
              }}
            >
              {result.symbol} · NSE
            </p>

            <h1
              style={{
                fontSize: "34px",
                margin: "5px 0",
              }}
            >
              {formatPrice(latest.close)}
            </h1>

            <p style={{ color: "#9999ad", margin: 0 }}>
              Latest available historical close · {latest.date}
            </p>
          </div>

          {/* PRICE CHART */}
          <div style={{ ...panelStyle, marginBottom: "20px" }}>
            <h3>Historical Price & Moving Averages</h3>

            <div style={{ height: "340px", width: "100%" }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={indicatorResult?.indicators ?? result.history}>
                  <CartesianGrid
                    stroke="#303044"
                    strokeDasharray="3 3"
                  />

                  <XAxis
                    dataKey="date"
                    stroke="#9999ad"
                    tick={{ fontSize: 10 }}
                    minTickGap={35}
                  />

                  <YAxis
                    stroke="#9999ad"
                    domain={["auto", "auto"]}
                    tick={{ fontSize: 10 }}
                    width={70}
                  />

                  <Tooltip
                    formatter={(value, name) => [
                      formatPrice(
                        typeof value === "number" ? value : null
                      ),
                      name,
                    ]}
                    contentStyle={{
                      background: "#20202d",
                      border: "1px solid #39394d",
                      borderRadius: "8px",
                      color: "white",
                    }}
                  />

                  <Line
                    type="monotone"
                    dataKey="close"
                    stroke="#ffffff"
                    strokeWidth={2}
                    dot={false}
                    name="Closing Price"
                  />

                  {indicatorResult && (
                    <>
                      <Line
                        type="monotone"
                        dataKey="sma_20"
                        stroke="#a78bfa"
                        strokeWidth={2}
                        dot={false}
                        name="SMA 20"
                      />

                      <Line
                        type="monotone"
                        dataKey="ema_20"
                        stroke="#38bdf8"
                        strokeWidth={2}
                        dot={false}
                        name="EMA 20"
                      />

                      <Line
                        type="monotone"
                        dataKey="bb_upper"
                        stroke="#f59e0b"
                        strokeWidth={1}
                        strokeDasharray="4 4"
                        dot={false}
                        name="Bollinger Upper"
                      />

                      <Line
                        type="monotone"
                        dataKey="bb_lower"
                        stroke="#f59e0b"
                        strokeWidth={1}
                        strokeDasharray="4 4"
                        dot={false}
                        name="Bollinger Lower"
                      />
                    </>
                  )}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* INDICATOR METRICS */}
          <h3>Technical Indicators</h3>

          {indicatorError && (
            <p style={{ color: "#fbbf24" }}>
              Price history loaded, but indicators are unavailable:
              {" "}{indicatorError}
            </p>
          )}

          {indicatorResult && latestIndicators && (
            <>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "12px",
                  marginBottom: "20px",
                }}
              >
                <div style={metricStyle}>
                  <p style={{ color: "#a78bfa" }}>SMA 20</p>
                  <h3>{formatPrice(latestIndicators.sma_20)}</h3>
                  <small style={{ color: "#9999ad" }}>
                    Simple Moving Average
                  </small>
                </div>

                <div style={metricStyle}>
                  <p style={{ color: "#38bdf8" }}>EMA 20</p>
                  <h3>{formatPrice(latestIndicators.ema_20)}</h3>
                  <small style={{ color: "#9999ad" }}>
                    Exponential Moving Average
                  </small>
                </div>

                <div style={metricStyle}>
                  <p style={{ color: "#f59e0b" }}>RSI 14</p>
                  <h3>{formatNumber(rsi)}</h3>
                  <small style={{ color: "#9999ad" }}>
                    {rsiStatus}
                  </small>
                </div>

                <div style={metricStyle}>
                  <p style={{ color: "#34d399" }}>MACD</p>
                  <h3>{formatNumber(latestIndicators.macd)}</h3>
                  <small style={{ color: "#9999ad" }}>
                    {macdStatus}
                  </small>
                </div>
              </div>

              {/* RSI CHART */}
              <div style={{ ...panelStyle, marginBottom: "20px" }}>
                <h3>Relative Strength Index (RSI)</h3>

                <p style={{ color: "#9999ad", fontSize: "13px" }}>
                  Momentum indicator · 14-period calculation
                </p>

                <div style={{ height: "240px" }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={indicatorResult.indicators}>
                      <CartesianGrid
                        stroke="#303044"
                        strokeDasharray="3 3"
                      />

                      <XAxis
                        dataKey="date"
                        stroke="#9999ad"
                        tick={{ fontSize: 10 }}
                        minTickGap={35}
                      />

                      <YAxis
                        domain={[0, 100]}
                        stroke="#9999ad"
                      />

                      <Tooltip
                        formatter={(value) => [
                          formatNumber(
                            typeof value === "number" ? value : null
                          ),
                          "RSI",
                        ]}
                        contentStyle={{
                          background: "#20202d",
                          border: "1px solid #39394d",
                        }}
                      />

                      <ReferenceLine
                        y={70}
                        stroke="#f87171"
                        strokeDasharray="5 5"
                      />

                      <ReferenceLine
                        y={30}
                        stroke="#34d399"
                        strokeDasharray="5 5"
                      />

                      <Line
                        type="monotone"
                        dataKey="rsi_14"
                        stroke="#f59e0b"
                        strokeWidth={2}
                        dot={false}
                        name="RSI 14"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* MACD CHART */}
              <div style={{ ...panelStyle, marginBottom: "20px" }}>
                <h3>MACD Analysis</h3>

                <p style={{ color: "#9999ad", fontSize: "13px" }}>
                  MACD · Signal Line · Histogram
                </p>

                <div style={{ height: "260px" }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={indicatorResult.indicators}>
                      <CartesianGrid
                        stroke="#303044"
                        strokeDasharray="3 3"
                      />

                      <XAxis
                        dataKey="date"
                        stroke="#9999ad"
                        tick={{ fontSize: 10 }}
                        minTickGap={35}
                      />

                      <YAxis stroke="#9999ad" />

                      <Tooltip
                        contentStyle={{
                          background: "#20202d",
                          border: "1px solid #39394d",
                        }}
                      />

                      <ReferenceLine
                        y={0}
                        stroke="#77778a"
                        strokeDasharray="4 4"
                      />

                      <Line
                        type="monotone"
                        dataKey="macd"
                        stroke="#a78bfa"
                        strokeWidth={2}
                        dot={false}
                        name="MACD"
                      />

                      <Line
                        type="monotone"
                        dataKey="macd_signal"
                        stroke="#38bdf8"
                        strokeWidth={2}
                        dot={false}
                        name="Signal Line"
                      />

                      <Line
                        type="monotone"
                        dataKey="macd_histogram"
                        stroke="#34d399"
                        strokeWidth={1.5}
                        dot={false}
                        name="MACD Histogram"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* BOLLINGER BAND VALUES */}
              <div style={{ ...panelStyle, marginBottom: "20px" }}>
                <h3>Bollinger Bands</h3>

                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "20px",
                  }}
                >
                  <div>
                    <small style={{ color: "#f59e0b" }}>Upper Band</small>
                    <h3>{formatPrice(latestIndicators.bb_upper)}</h3>
                  </div>

                  <div>
                    <small style={{ color: "#a78bfa" }}>Middle Band</small>
                    <h3>{formatPrice(latestIndicators.bb_middle)}</h3>
                  </div>

                  <div>
                    <small style={{ color: "#f59e0b" }}>Lower Band</small>
                    <h3>{formatPrice(latestIndicators.bb_lower)}</h3>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* DATA SOURCE */}
          <p style={{ color: "#9999ad", fontSize: "12px" }}>
            Source: {result.source} · Historical daily data ·
            {" "}{result.count} records
          </p>

          <p style={{ color: "#77778a", fontSize: "11px" }}>
            Technical indicators are analytical tools, not guaranteed
            trading signals. Historical performance does not guarantee
            future results. Data may be delayed or incomplete.
          </p>
        </>
      )}

      {!result && !loading && !error && (
        <p style={{ color: "#9999ad" }}>
          Search a stock to explore its market data and technical indicators.
        </p>
      )}
    </section>
  );
}
