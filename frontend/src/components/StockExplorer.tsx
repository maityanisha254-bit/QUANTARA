
import { useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

type StockRecord = {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
};

type HistoryResponse = {
  symbol: string;
  period: string;
  source: string;
  data_type: string;
  count: number;
  history: StockRecord[];
};

export default function StockExplorer() {
  const [symbol, setSymbol] = useState("RELIANCE");
  const [period, setPeriod] = useState("6mo");
  const [result, setResult] = useState<HistoryResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function searchStock() {
    if (!symbol.trim()) {
      setError("Please enter a stock symbol.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch(
        `http://127.0.0.1:8000/api/market/history/${encodeURIComponent(
          symbol.trim()
        )}?period=${period}`
      );

      if (!response.ok) {
        const message = await response.json();
        throw new Error(message.detail || "Unable to fetch stock data.");
      }

      const data: HistoryResponse = await response.json();
      setResult(data);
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

  const latest = result?.history[result.history.length - 1];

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
      <h2>Stock Explorer</h2>
      <p style={{ color: "#9999ad" }}>
        Explore historical NSE stock prices.
      </p>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "12px",
          marginBottom: "20px",
        }}
      >
        <input
          value={symbol}
          onChange={(e) => setSymbol(e.target.value.toUpperCase())}
          onKeyDown={(e) => {
            if (e.key === "Enter") searchStock();
          }}
          placeholder="Enter symbol, e.g. RELIANCE"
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
            background: "#9275ff",
            color: "white",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          {loading ? "Loading..." : "Analyse Stock"}
        </button>
      </div>

      {error && (
        <p style={{ color: "#ff7777" }}>{error}</p>
      )}

      {result && latest && (
        <>
          <div style={{ marginBottom: "20px" }}>
            <h3>{result.symbol}</h3>
            <h1 style={{ fontSize: "32px", margin: "8px 0" }}>
              ₹{latest.close.toLocaleString("en-IN", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </h1>
            <p style={{ color: "#9999ad" }}>
              Latest available historical close · {latest.date}
            </p>
          </div>

          <div style={{ width: "100%", height: "320px" }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={result.history}>
                <CartesianGrid
                  stroke="#303044"
                  strokeDasharray="3 3"
                />
                <XAxis
                  dataKey="date"
                  stroke="#9999ad"
                  tick={{ fontSize: 11 }}
                  minTickGap={35}
                />
                <YAxis
                  stroke="#9999ad"
                  domain={["auto", "auto"]}
                  tick={{ fontSize: 11 }}
                  width={65}
                />
                <Tooltip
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
                  stroke="#a78bfa"
                  strokeWidth={2}
                  dot={false}
                  name="Closing Price"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <p style={{ color: "#9999ad", fontSize: "12px" }}>
            Source: {result.source} · Historical daily data ·
            {result.count} records
          </p>
        </>
      )}

      {!result && !loading && !error && (
        <p style={{ color: "#9999ad" }}>
          Search a stock to view its historical price chart.
        </p>
      )}
    </section>
  );
}
