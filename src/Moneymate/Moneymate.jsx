import React, { useState, useEffect } from "react";
import axios from "axios";

export default function MoneyMate() {
  const [amount, setAmount] = useState(0);
  const [currency, setCurrency] = useState("USD");
  const [targetCurrency, setTargetCurrency] = useState("INR");
  const [convertedAmount, setConvertedAmount] = useState(0);
  const [rates, setRates] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch currency rates (base USD)
  useEffect(() => {
    const fetchRates = async () => {
      try {
        setLoading(true);
        const res = await axios.get(
          "https://api.exchangerate-api.com/v4/latest/USD"
        );
        setRates(res.data.rates || {});
        setLoading(false);
      } catch (err) {
        console.error("Error fetching rates", err);
        setError("Failed to fetch rates");
        setLoading(false);
      }
    };
    fetchRates();
  }, []);

  // Convert whenever values change
  useEffect(() => {
    if (!rates || !Object.keys(rates).length) return;
    if (rates[currency] && rates[targetCurrency]) {
      const baseToUsd = amount / rates[currency];
      const result = baseToUsd * rates[targetCurrency];
      setConvertedAmount(Number(result.toFixed(2)));
    }
  }, [amount, currency, targetCurrency, rates]);

  const changeAmount = (delta) =>
    setAmount((prev) => Number((prev + delta).toFixed(2)));

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white/80 dark:bg-gray-900/70 rounded-2xl shadow-md mt-8">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold">💰 MoneyMate</h2>
          <p className="text-sm text-gray-500 dark:text-gray-300">
            Add / Subtract quickly and convert between currencies
          </p>
        </div>
        <div className="text-sm text-gray-600 dark:text-gray-400">
          Rates source: exchangerate‑api
        </div>
      </header>

      <main className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Input + currency select */}
        <div className="space-y-3">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-200">
            Amount
          </label>
          <div className="flex items-center gap-3">
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              placeholder="Enter amount"
              className="w-full rounded-lg border border-gray-200 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-300 dark:bg-white dark:border-gray-700"
            />

            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="rounded-lg border border-gray-200 px-3 py-2 bg-white dark:bg-white dark:border-gray-700"
            >
              {Object.keys(rates).length ? (
                Object.keys(rates).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))
              ) : (
                <option value="USD">USD</option>
              )}
            </select>
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => changeAmount(10)}
              className="px-4 py-2 rounded-lg bg-green-500 hover:bg-green-600 text-white font-medium shadow"
            >
              + 10
            </button>
            <button
              onClick={() => changeAmount(-10)}
              className="px-4 py-2 rounded-lg bg-red-500 hover:bg-red-600 text-white font-medium shadow"
            >
              - 10
            </button>
            <button
              onClick={() => setAmount(0)}
              className="ml-auto px-3 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-200"
            >
              Reset
            </button>
          </div>

          <div className="text-sm text-gray-500 dark:text-white mt-2">
            Current amount:{" "}
            <span className="font-medium">
              {amount} {currency}
            </span>
          </div>
        </div>

        {/* Conversion section */}
        <div className="space-y-3">
          <label className="block text-sm font-medium text-white dark:text-gray-200">
            Convert To
          </label>

          <select
            value={targetCurrency}
            onChange={(e) => setTargetCurrency(e.target.value)}
            className="w-full rounded-lg border border-gray-200 px-3 py-2 bg-white dark:bg-gray-800 dark:border-gray-700"
          >
            {Object.keys(rates).length ? (
              Object.keys(rates).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))
            ) : (
              <option value="INR">INR</option>
            )}
          </select>

          <div className="mt-4 p-4 rounded-lg bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700">
            <div className="text-sm text-white dark:text-white">
              Converted Amount
            </div>
            <div className="mt-2 text-2xl font-semibold">
              {loading ? "..." : `${convertedAmount} ${targetCurrency}`}
            </div>
            <div className="text-xs text-white mt-1">
              {error
                ? error
                : `1 ${currency} ≈ ${
                    rates[targetCurrency] && rates[currency]
                      ? ((1 / rates[currency]) * rates[targetCurrency]).toFixed(
                          4
                        )
                      : "—"
                  } ${targetCurrency}`}
            </div>
          </div>

          <div className="flex gap-2 text-xs text-gray-500 dark:text-white">
            <div>Last updated: {loading ? "fetching..." : "live"}</div>
            <div className="ml-auto">Source: exchangerate-api.com</div>
          </div>
        </div>
      </main>

      <footer className="mt-6 text-sm text-gray-500 dark:text-white">
        Tip: use the + / - buttons for quick adjustments. Want different step
        sizes or rounding? I can add them.
      </footer>
    </div>
  );
}
