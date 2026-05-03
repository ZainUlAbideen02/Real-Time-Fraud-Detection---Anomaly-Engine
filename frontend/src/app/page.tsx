"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { AlertTriangle, ShieldCheck, Activity, RefreshCw } from "lucide-react";

export default function FraudDashboard() {
  const [formData, setFormData] = useState({
    scaled_amount: "",
    scaled_time: "",
    v_features: Array(28).fill(""),
  });
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>, index?: number) => {
    if (index !== undefined) {
      const newVFeatures = [...formData.v_features];
      newVFeatures[index] = e.target.value;
      setFormData({ ...formData, v_features: newVFeatures });
    } else {
      setFormData({ ...formData, [e.target.name]: e.target.value });
    }
  };

  const fillRandomData = () => {
    setFormData({
      scaled_amount: (Math.random() * 5).toFixed(2),
      scaled_time: (Math.random() * 2).toFixed(2),
      v_features: Array.from({ length: 28 }, () => (Math.random() * 2 - 1).toFixed(4)),
    });
  };

  const fillFraudData = () => {
    setFormData({
      scaled_amount: (Math.random() * 10 + 5).toFixed(2),
      scaled_time: (Math.random() * 2).toFixed(2),
      v_features: Array.from({ length: 28 }, (_, i) => {
        // Just some mock logic to make features look different for testing
        if (i === 3 || i === 10 || i === 11 || i === 13) return (Math.random() * -5 - 2).toFixed(4);
        return (Math.random() * 2 - 1).toFixed(4);
      }),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const payload = {
        scaled_amount: parseFloat(formData.scaled_amount) || 0,
        scaled_time: parseFloat(formData.scaled_time) || 0,
        v_features: formData.v_features.map((v) => parseFloat(v) || 0),
      };

      const response = await fetch("http://localhost:8000/predict", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error("Failed to get prediction from the API.");
      }

      const data = await response.json();
      setResult(data);
    } catch (err: any) {
      setError(err.message || "Could not connect to the API. Make sure it is running on port 8000.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0f1c] text-slate-200 p-6 md:p-12 font-sans selection:bg-indigo-500/30">
      <div className="max-w-6xl mx-auto space-y-8">
        <header className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-indigo-500/10 rounded-xl border border-indigo-500/20">
              <Activity className="w-6 h-6 text-indigo-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-cyan-400">
                Nexus Anomaly Engine
              </h1>
              <p className="text-sm text-slate-500">Real-Time Transaction Intelligence</p>
            </div>
          </div>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Input Form */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-slate-900/50 backdrop-blur-xl rounded-2xl border border-slate-800 p-6 md:p-8 shadow-2xl relative overflow-hidden">
              {/* Decorative gradient */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
              
              <div className="flex flex-wrap items-center justify-between mb-8 gap-4">
                <h2 className="text-xl font-semibold flex items-center gap-2">
                  <span className="w-1.5 h-6 bg-indigo-500 rounded-full inline-block"></span>
                  Transaction Parameters
                </h2>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={fillRandomData}
                    className="px-4 py-2 text-sm font-medium bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors border border-slate-700 flex items-center gap-2 cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4" /> Normal Tx
                  </button>
                  <button
                    type="button"
                    onClick={fillFraudData}
                    className="px-4 py-2 text-sm font-medium bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-lg transition-colors border border-rose-500/20 flex items-center gap-2 cursor-pointer"
                  >
                    <AlertTriangle className="w-4 h-4" /> Suspicious Tx
                  </button>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-8 relative z-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-400">Scaled Amount</label>
                    <input
                      type="number"
                      step="any"
                      name="scaled_amount"
                      value={formData.scaled_amount}
                      onChange={handleInputChange}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-700"
                      placeholder="e.g. 1.25"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-400">Scaled Time</label>
                    <input
                      type="number"
                      step="any"
                      name="scaled_time"
                      value={formData.scaled_time}
                      onChange={handleInputChange}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-700"
                      placeholder="e.g. -0.99"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-sm font-medium text-slate-400 flex justify-between">
                    <span>PCA Features (V1 - V28)</span>
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
                    {formData.v_features.map((val, i) => (
                      <div key={`v${i + 1}`}>
                        <input
                          type="number"
                          step="any"
                          value={val}
                          onChange={(e) => handleInputChange(e, i)}
                          className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-1.5 text-xs text-center focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-700"
                          placeholder={`V${i + 1}`}
                          required
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-4 rounded-xl font-semibold text-white bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-400 hover:to-cyan-400 shadow-lg shadow-indigo-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 relative overflow-hidden group cursor-pointer"
                  >
                    <span className="absolute w-0 h-0 transition-all duration-500 ease-out bg-white rounded-full group-hover:w-full group-hover:h-56 opacity-10"></span>
                    <span className="relative">
                      {loading ? "Analyzing Matrix..." : "Check Risk Profile"}
                    </span>
                  </button>
                  {error && <p className="text-rose-400 text-sm mt-4 text-center">{error}</p>}
                </div>
              </form>
            </div>
          </div>

          {/* Results Panel */}
          <div className="lg:col-span-4">
            <div className="bg-slate-900/50 backdrop-blur-xl rounded-2xl border border-slate-800 p-6 shadow-2xl h-full flex flex-col relative overflow-hidden">
              <div className="absolute top-0 left-0 w-64 h-64 bg-cyan-500/5 rounded-full blur-3xl -translate-y-1/2 -translate-x-1/2" />
              
              <h2 className="text-xl font-semibold mb-8 flex items-center gap-2">
                <span className="w-1.5 h-6 bg-cyan-500 rounded-full inline-block"></span>
                Analysis Results
              </h2>

              <div className="flex-1 flex flex-col items-center justify-center">
                {!result && !loading ? (
                  <div className="text-center space-y-4 opacity-50">
                    <Activity className="w-16 h-16 mx-auto text-slate-600" />
                    <p className="text-sm">Awaiting transaction data...</p>
                  </div>
                ) : loading ? (
                  <div className="text-center space-y-4">
                    <div className="w-16 h-16 mx-auto border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
                    <p className="text-sm text-indigo-400 animate-pulse">Running Inference...</p>
                  </div>
                ) : result ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="w-full"
                  >
                    {/* Risk Gauge */}
                    <div className="relative mb-8 pt-4">
                      <div className="w-48 h-48 mx-auto relative">
                        {/* Background Track */}
                        <svg className="w-full h-full transform -rotate-90">
                          <circle
                            cx="96"
                            cy="96"
                            r="80"
                            stroke="currentColor"
                            strokeWidth="12"
                            fill="transparent"
                            className="text-slate-800"
                            strokeDasharray="502"
                            strokeDashoffset="0"
                          />
                          {/* Value Track */}
                          <motion.circle
                            initial={{ strokeDashoffset: 502 }}
                            animate={{ strokeDashoffset: 502 - (502 * (result.confidence_score * 100)) / 100 }}
                            transition={{ duration: 1.5, ease: "easeOut" }}
                            cx="96"
                            cy="96"
                            r="80"
                            stroke="currentColor"
                            strokeWidth="12"
                            fill="transparent"
                            className={result.is_fraud ? "text-rose-500" : "text-emerald-400"}
                            strokeDasharray="502"
                            strokeLinecap="round"
                          />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className="text-4xl font-bold font-mono tracking-tighter">
                            {(result.confidence_score * 100).toFixed(1)}<span className="text-xl text-slate-500">%</span>
                          </span>
                          <span className="text-xs text-slate-400 uppercase tracking-widest mt-1">Risk</span>
                        </div>
                      </div>
                    </div>

                    <div className={`p-5 rounded-xl border ${result.is_fraud ? "bg-rose-500/10 border-rose-500/20" : "bg-emerald-500/10 border-emerald-500/20"}`}>
                      <div className="flex items-start gap-3">
                        {result.is_fraud ? (
                          <AlertTriangle className="w-6 h-6 text-rose-500 shrink-0 mt-0.5" />
                        ) : (
                          <ShieldCheck className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5" />
                        )}
                        <div>
                          <h3 className={`font-semibold text-lg ${result.is_fraud ? "text-rose-400" : "text-emerald-400"}`}>
                            {result.is_fraud ? "Fraud Detected" : "Transaction Safe"}
                          </h3>
                          <p className="text-sm mt-2 text-slate-300 leading-relaxed">
                            {result.recommendation}
                          </p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ) : null}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
