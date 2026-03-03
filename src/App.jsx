import { useState } from "react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from "recharts";

const SHARES = 35.5; // million shares outstanding
const PRODUCTION_BOEPD = 5000; // 2026 estimated avg (exiting 2025 at 6,000+)
const ANNUAL_BOE = PRODUCTION_BOEPD * 365;
const ROYALTY_RATE = 0.20;
const OPEX_PER_BOE = 7.20;
const GA_ANNUAL = 5.8; // $M
const DA_ANNUAL = 18.0; // $M (scaled with production)
const INTEREST_ANNUAL = 2.5; // $M
const TAX_RATE = 0.21;
const GAS_NGL_NET = 6.4; // $/BOE net of royalties (relatively fixed)

function calcScenario(wti) {
  const netRevPerBOE = wti * 0.56 + GAS_NGL_NET;
  const netbackPerBOE = Math.max(netRevPerBOE - OPEX_PER_BOE, 0);
  const ebitda = (netbackPerBOE * ANNUAL_BOE) / 1e6 - GA_ANNUAL;
  const ebit = ebitda - DA_ANNUAL;
  const pretax = ebit - INTEREST_ANNUAL;
  const netIncome = pretax > 0 ? pretax * (1 - TAX_RATE) : pretax;
  const eps = netIncome / SHARES;

  // EV/EBITDA multiple varies with oil price environment
  let evEbitdaMultiple;
  if (wti <= 50) evEbitdaMultiple = 4.5;
  else if (wti <= 60) evEbitdaMultiple = 5.5;
  else if (wti <= 70) evEbitdaMultiple = 7.0;
  else if (wti <= 80) evEbitdaMultiple = 8.0;
  else evEbitdaMultiple = 9.0;

  const netDebt = 28.9; // $M
  const ev = Math.max(ebitda, 0) * evEbitdaMultiple;
  const impliedMktCap = ev - netDebt;
  const impliedPrice = Math.max(impliedMktCap / SHARES, 0);

  // P/E based price as cross-check
  let peMultiple;
  if (wti <= 50) peMultiple = 5;
  else if (wti <= 60) peMultiple = 6;
  else if (wti <= 70) peMultiple = 8;
  else if (wti <= 80) peMultiple = 10;
  else peMultiple = 12;

  const impliedPricePE = eps > 0 ? eps * peMultiple : 0;
  const blendedPrice = (impliedPrice * 0.6 + impliedPricePE * 0.4);

  return {
    wti,
    netRevPerBOE: +netRevPerBOE.toFixed(2),
    netbackPerBOE: +netbackPerBOE.toFixed(2),
    ebitda: +ebitda.toFixed(1),
    netIncome: +netIncome.toFixed(1),
    eps: +eps.toFixed(2),
    impliedPrice: +blendedPrice.toFixed(2),
    ebitdaMargin: +(ebitda / ((netRevPerBOE * ANNUAL_BOE) / 1e6) * 100).toFixed(1),
    evEbitdaMultiple,
    peMultiple,
    freeCashFlow: +(ebitda - 25).toFixed(1), // est. maintenance + growth capex
  };
}

const SCENARIOS = [
  { wti: 50, label: "Bear 🐻", color: "#ef4444", desc: "OPEC surge / demand shock" },
  { wti: 60, label: "Stressed 😟", color: "#f97316", desc: "Oversupply / weak macro" },
  { wti: 70, label: "Base 📊", color: "#eab308", desc: "Company's own assumption" },
  { wti: 80, label: "Bull 🟢", color: "#22c55e", desc: "Balanced market" },
  { wti: 90, label: "Super Bull 🚀", color: "#3b82f6", desc: "Tight supply / geopolitical risk" },
];

const tableData = SCENARIOS.map(s => ({ ...s, ...calcScenario(s.wti) }));

const chartData = Array.from({ length: 41 }, (_, i) => {
  const wti = 40 + i * 1.5;
  const s = calcScenario(wti);
  return { wti: +wti.toFixed(1), ebitda: s.ebitda, netIncome: s.netIncome, impliedPrice: s.impliedPrice };
});

const CURRENT_PRICE = 3.94;
const CURRENT_WTI = 68; // approximate

const fmt = (v, prefix = "$", suffix = "") =>
  v < 0 ? `-${prefix}${Math.abs(v).toFixed(v > -10 ? 1 : 0)}${suffix}` : `${prefix}${v.toFixed(v >= 10 ? 1 : 2)}${suffix}`;

export default function App() {
  const [activeTab, setActiveTab] = useState("table");
  const [slider, setSlider] = useState(70);
  const live = calcScenario(slider);
  const upside = ((live.impliedPrice - CURRENT_PRICE) / CURRENT_PRICE * 100).toFixed(0);

  return (
    <div style={{ fontFamily: "'Segoe UI', sans-serif", background: "#0f172a", minHeight: "100vh", color: "#e2e8f0", padding: "24px" }}>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
          <div style={{ background: "#1e40af", borderRadius: 8, padding: "8px 14px", fontSize: 13, fontWeight: 700, letterSpacing: 1 }}>KGEI</div>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: "#f8fafc" }}>WTI Price Scenario Analysis</h1>
        </div>
        <div style={{ display: "flex", gap: 20, fontSize: 13, color: "#94a3b8" }}>
          <span>Current Price: <strong style={{ color: "#fbbf24" }}>${CURRENT_PRICE}</strong></span>
          <span>Production Base: <strong style={{ color: "#fbbf24" }}>~5,000 BOEPD</strong></span>
          <span>Opex: <strong style={{ color: "#fbbf24" }}>$7.20/BOE</strong></span>
          <span>Royalties: <strong style={{ color: "#fbbf24" }}>20%</strong></span>
          <span>Shares: <strong style={{ color: "#fbbf24" }}>35.5M</strong></span>
        </div>
      </div>

      {/* Live Slider */}
      <div style={{ background: "#1e293b", borderRadius: 12, padding: 20, marginBottom: 24, border: "1px solid #334155" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <div style={{ fontSize: 15, fontWeight: 600, color: "#cbd5e1" }}>🛢️ Live WTI Calculator</div>
          <div style={{ fontSize: 28, fontWeight: 800, color: slider >= 70 ? "#22c55e" : slider >= 60 ? "#f97316" : "#ef4444" }}>
            WTI ${slider}/bbl
          </div>
        </div>
        <input
          type="range" min={40} max={100} value={slider}
          onChange={e => setSlider(+e.target.value)}
          style={{ width: "100%", accentColor: "#3b82f6", marginBottom: 16, cursor: "pointer" }}
        />
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12 }}>
          {[
            { label: "Netback/BOE", val: `$${live.netbackPerBOE}`, sub: "After royalties & opex" },
            { label: "Adj. EBITDA", val: `$${live.ebitda}M`, sub: "Annual estimate" },
            { label: "Net Income", val: `$${live.netIncome}M`, sub: live.netIncome < 0 ? "⚠️ Loss" : "Annual" },
            { label: "EPS", val: live.eps >= 0 ? `$${live.eps}` : `$(${Math.abs(live.eps)})`, sub: "Per share" },
            { label: "Implied Price", val: live.impliedPrice > 0 ? `$${live.impliedPrice}` : "N/A", sub: `${upside > 0 ? "+" : ""}${upside}% vs today` },
          ].map(({ label, val, sub }) => (
            <div key={label} style={{ background: "#0f172a", borderRadius: 8, padding: "12px 14px", textAlign: "center" }}>
              <div style={{ fontSize: 11, color: "#64748b", marginBottom: 4 }}>{label}</div>
              <div style={{ fontSize: 18, fontWeight: 700, color: live.netIncome < 0 ? "#ef4444" : "#f8fafc" }}>{val}</div>
              <div style={{ fontSize: 10, color: "#475569" }}>{sub}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 4, marginBottom: 20 }}>
        {[["table", "📋 Scenario Table"], ["ebitda", "📊 EBITDA Chart"], ["price", "💰 Implied Price Chart"]].map(([id, label]) => (
          <button key={id} onClick={() => setActiveTab(id)} style={{
            padding: "8px 18px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 13, fontWeight: 600,
            background: activeTab === id ? "#3b82f6" : "#1e293b", color: activeTab === id ? "#fff" : "#94a3b8",
            transition: "all 0.2s"
          }}>
            {label}
          </button>
        ))}
      </div>

      {/* Scenario Table */}
      {activeTab === "table" && (
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ background: "#1e293b" }}>
                {["Scenario", "WTI", "Netback/BOE", "Rev Net (Annual)", "Adj. EBITDA", "FCF*", "Net Income", "EPS", "EV/EBITDA", "Implied Price", "Upside / (Down)"].map(h => (
                  <th key={h} style={{ padding: "10px 12px", textAlign: h === "Scenario" ? "left" : "right", color: "#64748b", fontWeight: 600, borderBottom: "1px solid #334155" }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tableData.map((s, i) => {
                const annualNetRev = ((s.netRevPerBOE + OPEX_PER_BOE) * ANNUAL_BOE / 1e6).toFixed(1);
                const pu = ((s.impliedPrice - CURRENT_PRICE) / CURRENT_PRICE * 100).toFixed(0);
                const isBase = s.wti === 70;
                return (
                  <tr key={i} style={{ background: isBase ? "#172554" : i % 2 === 0 ? "#0f172a" : "#111827", borderLeft: isBase ? "3px solid #3b82f6" : "3px solid transparent" }}>
                    <td style={{ padding: "12px", fontWeight: 700 }}>
                      <div style={{ color: s.color }}>{s.label}</div>
                      <div style={{ fontSize: 10, color: "#475569" }}>{s.desc}</div>
                    </td>
                    <td style={{ padding: "12px", textAlign: "right", fontWeight: 700, color: s.color }}>${s.wti}</td>
                    <td style={{ padding: "12px", textAlign: "right", color: "#e2e8f0" }}>${s.netbackPerBOE}</td>
                    <td style={{ padding: "12px", textAlign: "right", color: "#e2e8f0" }}>${annualNetRev}M</td>
                    <td style={{ padding: "12px", textAlign: "right", color: s.ebitda > 0 ? "#4ade80" : "#f87171", fontWeight: 600 }}>${s.ebitda}M</td>
                    <td style={{ padding: "12px", textAlign: "right", color: s.freeCashFlow > 0 ? "#4ade80" : "#f87171" }}>
                      {s.freeCashFlow > 0 ? `$${s.freeCashFlow}M` : `$(${Math.abs(s.freeCashFlow)}M)`}
                    </td>
                    <td style={{ padding: "12px", textAlign: "right", color: s.netIncome > 0 ? "#e2e8f0" : "#f87171" }}>
                      {s.netIncome > 0 ? `$${s.netIncome}M` : `$(${Math.abs(s.netIncome)}M)`}
                    </td>
                    <td style={{ padding: "12px", textAlign: "right", color: s.eps >= 0 ? "#e2e8f0" : "#f87171" }}>
                      {s.eps >= 0 ? `$${s.eps}` : `$(${Math.abs(s.eps).toFixed(2)})`}
                    </td>
                    <td style={{ padding: "12px", textAlign: "right", color: "#94a3b8" }}>{s.evEbitdaMultiple}x</td>
                    <td style={{ padding: "12px", textAlign: "right", fontWeight: 700, color: s.impliedPrice > CURRENT_PRICE ? "#4ade80" : "#f87171" }}>
                      {s.impliedPrice > 0 ? `$${s.impliedPrice}` : "N/A"}
                    </td>
                    <td style={{ padding: "12px", textAlign: "right", fontWeight: 700, color: +pu > 0 ? "#4ade80" : "#f87171" }}>
                      {+pu > 0 ? "+" : ""}{pu}%
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div style={{ marginTop: 12, fontSize: 11, color: "#475569", padding: "0 4px" }}>
            * FCF = Adj. EBITDA minus estimated $25M annual capex (maintenance + moderate growth drilling) &nbsp;|&nbsp;
            Implied price = 60% EV/EBITDA method + 40% P/E method &nbsp;|&nbsp; Net debt assumed $28.9M &nbsp;|&nbsp;
            Production base 5,000 BOEPD (conservative; company exiting 2025 at 6,000+ BOEPD)
          </div>
        </div>
      )}

      {/* EBITDA Chart */}
      {activeTab === "ebitda" && (
        <div style={{ background: "#1e293b", borderRadius: 12, padding: 20 }}>
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 16, color: "#cbd5e1" }}>
            Adj. EBITDA & Net Income vs. WTI Price (Annual, $M)
          </div>
          <ResponsiveContainer width="100%" height={360}>
            <LineChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="wti" stroke="#475569" tickFormatter={v => `$${v}`} label={{ value: "WTI $/bbl", position: "insideBottom", offset: -2, fill: "#64748b", fontSize: 12 }} />
              <YAxis stroke="#475569" tickFormatter={v => `$${v}M`} />
              <Tooltip formatter={(v, n) => [`$${v.toFixed(1)}M`, n]} labelFormatter={v => `WTI: $${v}/bbl`} contentStyle={{ background: "#0f172a", border: "1px solid #334155", borderRadius: 8 }} />
              <Legend wrapperStyle={{ paddingTop: 12 }} />
              <ReferenceLine x={CURRENT_WTI} stroke="#fbbf24" strokeDasharray="4 4" label={{ value: "Current ~$68", fill: "#fbbf24", fontSize: 11 }} />
              <ReferenceLine y={0} stroke="#ef4444" strokeWidth={1} />
              <Line type="monotone" dataKey="ebitda" name="Adj. EBITDA" stroke="#22c55e" strokeWidth={2.5} dot={false} />
              <Line type="monotone" dataKey="netIncome" name="Net Income" stroke="#3b82f6" strokeWidth={2.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Implied Price Chart */}
      {activeTab === "price" && (
        <div style={{ background: "#1e293b", borderRadius: 12, padding: 20 }}>
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 16, color: "#cbd5e1" }}>
            Implied Stock Price vs. WTI (Blended EV/EBITDA + P/E Method)
          </div>
          <ResponsiveContainer width="100%" height={360}>
            <LineChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="wti" stroke="#475569" tickFormatter={v => `$${v}`} label={{ value: "WTI $/bbl", position: "insideBottom", offset: -2, fill: "#64748b", fontSize: 12 }} />
              <YAxis stroke="#475569" tickFormatter={v => `$${v}`} />
              <Tooltip formatter={(v) => [`$${v.toFixed(2)}`, "Implied KGEI Price"]} labelFormatter={v => `WTI: $${v}/bbl`} contentStyle={{ background: "#0f172a", border: "1px solid #334155", borderRadius: 8 }} />
              <ReferenceLine y={CURRENT_PRICE} stroke="#fbbf24" strokeDasharray="4 4" label={{ value: `Current $${CURRENT_PRICE}`, fill: "#fbbf24", fontSize: 11, position: "right" }} />
              <ReferenceLine x={CURRENT_WTI} stroke="#94a3b8" strokeDasharray="4 4" label={{ value: "~$68 today", fill: "#94a3b8", fontSize: 11 }} />
              <Line type="monotone" dataKey="impliedPrice" name="Implied KGEI Price" stroke="#a78bfa" strokeWidth={2.5} dot={false} />
            </LineChart>
          </ResponsiveContainer>
          <div style={{ marginTop: 12, padding: 12, background: "#0f172a", borderRadius: 8, fontSize: 12, color: "#64748b" }}>
            ⚠️ The current WTI (~$68) suggests an implied value around $6-8 — meaningfully above today's stock price of $3.94. 
            This gap likely reflects the governance/activist discount and illiquidity premium baked in by the market.
          </div>
        </div>
      )}

      {/* Key Assumptions */}
      <div style={{ marginTop: 24, background: "#1e293b", borderRadius: 12, padding: 16, border: "1px solid #334155", fontSize: 12, color: "#64748b" }}>
        <div style={{ fontWeight: 700, color: "#94a3b8", marginBottom: 8 }}>📎 Model Assumptions</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
          {[
            "Production: 5,000 BOEPD avg (conservative; company at 6,000+ exiting 2025)",
            "Oil mix: ~70% oil, 30% gas/NGL | Gas/NGL net contribution: ~$6.40/BOE fixed",
            "Revenue formula: (WTI × 70% oil%) × 80% net of royalties + gas/NGL",
            "Operating costs: $7.20/BOE (2025 actuals: $7.07-$7.37/BOE)",
            "G&A: $5.8M/yr | D&A: $18M/yr | Interest: $2.5M/yr | Tax: 21%",
            "Net debt: $28.9M | Shares: 35.5M | EV/EBITDA multiples vary by oil environment",
          ].map(a => <div key={a} style={{ padding: "6px 8px", background: "#0f172a", borderRadius: 6 }}>{a}</div>)}
        </div>
      </div>
    </div>
  );
}
