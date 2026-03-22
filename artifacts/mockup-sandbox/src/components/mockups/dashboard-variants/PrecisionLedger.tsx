import { ArrowUpRight, Radio, Lock, Zap } from "lucide-react";

const mockData = {
  totalBal: 14820.50,
  available: 4820.50,
  allocated: 9500.00,
  locked: 500.00,
  realized: 1247.30,
  unrealized: 312.80,
  activeBots: 2,
};

const { totalBal, available, allocated, locked, realized, unrealized, activeBots } = mockData;
const freeP     = (available / totalBal) * 100;
const deployedP = (allocated / totalBal) * 100;
const lockedP   = (locked    / totalBal) * 100;

const fmt = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 });

const navItems = [
  { label: "Dashboard", active: true },
  { label: "My Bots",   active: false },
  { label: "Cash Out",  active: false },
  { label: "Withdrawal History", active: false },
  { label: "Bot Access History", active: false },
  { label: "Notifications",      active: false },
  { label: "Bot Marketplace",    active: false },
  { label: "Settings",           active: false },
];

const positions = [
  { name: "Alpha Scalper",  capital: 5000,  pnl: +847.30, status: "Live"   },
  { name: "NovaGrid X",     capital: 4500,  pnl: +312.80, status: "Live"   },
  { name: "Momentum Pro",   capital: 2800,  pnl:  -87.20, status: "Paused" },
];

function RuleLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[9px] font-mono tracking-[0.28em] uppercase select-none"
      style={{ color: "rgba(255,255,255,0.18)" }}>
      {children}
    </p>
  );
}

export function PrecisionLedger() {
  return (
    <div style={{ background: "#0e0e0e", minHeight: "100vh", display: "flex", fontFamily: "Inter, sans-serif", color: "#fff" }}>

      {/* ── Sidebar ───────────────────────────────────────────────── */}
      <aside style={{
        width: 228,
        flexShrink: 0,
        borderRight: "1px solid rgba(255,255,255,0.045)",
        display: "flex",
        flexDirection: "column",
        background: "linear-gradient(180deg, #111 0%, #0d0d0d 100%)",
      }}>
        {/* Brand */}
        <div style={{ padding: "20px 20px 14px", display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 10,
            background: "rgba(255,122,0,0.12)",
            border: "1px solid rgba(255,122,0,0.2)",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 0 18px rgba(255,122,0,0.12)",
          }}>
            <span style={{ color: "#FF7A00", fontWeight: 800, fontSize: 12 }}>T</span>
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15, letterSpacing: "-0.02em" }}>Tradeo</div>
            <div style={{ fontSize: 9, color: "rgba(255,255,255,0.3)", letterSpacing: "0.16em", textTransform: "uppercase", fontFamily: "monospace" }}>
              Client Portal
            </div>
          </div>
        </div>

        <div style={{ height: 1, background: "rgba(255,255,255,0.045)", margin: "0 16px 6px" }} />

        {/* Nav */}
        <nav style={{ flex: 1, padding: "8px 10px", display: "flex", flexDirection: "column", gap: 2 }}>
          {navItems.map(item => (
            <div key={item.label} style={{
              display: "flex", alignItems: "center", gap: 10,
              padding: "9px 12px", borderRadius: 10,
              background: item.active ? "rgba(255,122,0,0.08)" : "transparent",
              color: item.active ? "#FF7A00" : "rgba(255,255,255,0.38)",
              fontSize: 13.5, fontWeight: item.active ? 600 : 400,
              cursor: "pointer", position: "relative",
              borderLeft: item.active ? "2px solid rgba(255,122,0,0.6)" : "2px solid transparent",
            }}>
              {item.active && <div style={{
                position: "absolute", inset: 0, borderRadius: 10,
                background: "radial-gradient(ellipse at 15% 50%, rgba(255,122,0,0.1) 0%, transparent 70%)",
                pointerEvents: "none",
              }} />}
              <span style={{ letterSpacing: "0.01em" }}>{item.label}</span>
            </div>
          ))}
        </nav>

        {/* User */}
        <div style={{ padding: "12px 16px 10px", borderTop: "1px solid rgba(255,255,255,0.04)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
            <div style={{
              width: 32, height: 32, borderRadius: "50%",
              background: "rgba(255,122,0,0.12)",
              border: "1px solid rgba(255,122,0,0.2)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 11, fontWeight: 700, color: "#FF7A00",
            }}>YJ</div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: "rgba(255,255,255,0.88)", letterSpacing: "-0.01em" }}>Yanis Jacket</div>
              <div style={{ fontSize: 10, color: "rgba(255,255,255,0.3)" }}>manusprime100@gmail.com</div>
            </div>
          </div>
          <button style={{
            display: "flex", alignItems: "center", gap: 8,
            fontSize: 11, color: "rgba(255,255,255,0.28)", cursor: "pointer",
            background: "none", border: "none", padding: "4px 2px",
          }}>
            <span style={{ fontSize: 11 }}>↩</span> Sign Out
          </button>
        </div>

        {/* Status bar */}
        <div style={{
          padding: "8px 14px 12px",
          background: "linear-gradient(0deg, rgba(255,122,0,0.04) 0%, transparent 100%)",
          display: "flex", flexDirection: "column", gap: 5,
        }}>
          {[
            { icon: "●", label: "Session Active", value: "13:56", color: "rgba(74,222,128,0.7)" },
            { icon: "🔒", label: "Secure Channel", value: null, color: "rgba(255,255,255,0.2)" },
            { icon: "⚡", label: "Latency: 12ms",  value: "OK",   color: "rgba(74,222,128,0.4)" },
          ].map(s => (
            <div key={s.label} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ fontSize: 7, color: s.color }}>{s.icon}</span>
              <span style={{ fontSize: 9, fontFamily: "monospace", letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(255,255,255,0.22)" }}>{s.label}</span>
              {s.value && <span style={{ marginLeft: "auto", fontSize: 9, fontFamily: "monospace", color: s.color }}>{s.value}</span>}
            </div>
          ))}
        </div>
      </aside>

      {/* ── Main ──────────────────────────────────────────────────── */}
      <main style={{ flex: 1, overflowY: "auto", padding: "36px 40px" }}>

        {/* Session strip */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 36 }}>
          <Radio size={9} style={{ color: "rgba(255,122,0,0.5)" }} />
          <span style={{ fontSize: 9, fontFamily: "monospace", letterSpacing: "0.22em", textTransform: "uppercase", color: "rgba(255,255,255,0.18)" }}>
            MAR 22, 2026 · 13:56 UTC
          </span>
          <span style={{ color: "rgba(255,255,255,0.08)" }}>·</span>
          <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 9, fontFamily: "monospace", color: "rgba(255,122,0,0.5)", textTransform: "uppercase", letterSpacing: "0.18em" }}>
            <span style={{ width: 5, height: 5, borderRadius: "50%", background: "rgba(255,122,0,0.7)", display: "inline-block" }} />
            {activeBots} bots live
          </span>
        </div>

        <div style={{ display: "flex", gap: 0 }}>

          {/* Left — main content */}
          <div style={{ flex: 1, paddingRight: 36, minWidth: 0 }}>

            {/* Balance hero */}
            <div style={{ marginBottom: 28 }}>
              <RuleLabel>Net Assets</RuleLabel>
              <div style={{
                fontSize: 58, fontWeight: 700, lineHeight: 1, letterSpacing: "-0.025em",
                marginTop: 12, fontVariantNumeric: "tabular-nums",
                color: "#fff",
              }}>
                {fmt(totalBal)}
              </div>

              {/* Allocation bar — 6px, slightly more substantial */}
              <div style={{ display: "flex", height: 5, marginTop: 18, overflow: "hidden", background: "rgba(255,255,255,0.04)", gap: 1 }}>
                <div style={{ width: `${freeP}%`, background: "#FF7A00", opacity: 0.75 }} />
                <div style={{ width: `${deployedP}%`, background: "rgb(96,165,250)", opacity: 0.65 }} />
                <div style={{ width: `${lockedP}%`, background: "rgb(250,204,21)", opacity: 0.55 }} />
              </div>

              {/* Legend with percentages */}
              <div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 8 }}>
                <span style={{ fontSize: 10, fontFamily: "monospace", color: "rgba(255,255,255,0.3)" }}>
                  <span style={{ color: "rgba(255,122,0,0.6)", marginRight: 4 }}>▪</span>
                  {fmt(available)} <span style={{ color: "rgba(255,255,255,0.2)" }}>({Math.round(freeP)}%)</span> free
                </span>
                <span style={{ fontSize: 10, fontFamily: "monospace", color: "rgba(255,255,255,0.3)" }}>
                  <span style={{ color: "rgba(96,165,250,0.6)", marginRight: 4 }}>▪</span>
                  {fmt(allocated)} <span style={{ color: "rgba(255,255,255,0.2)" }}>({Math.round(deployedP)}%)</span> deployed
                </span>
                <span style={{ fontSize: 10, fontFamily: "monospace", color: "rgba(255,255,255,0.3)" }}>
                  <span style={{ color: "rgba(250,204,21,0.5)", marginRight: 4 }}>▪</span>
                  {fmt(locked)} processing
                </span>
              </div>
            </div>

            <div style={{ height: 1, background: "rgba(255,255,255,0.055)", marginBottom: 24 }} />

            {/* Positions */}
            <div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
                <RuleLabel>Positions</RuleLabel>
                <button style={{
                  display: "flex", alignItems: "center", gap: 4,
                  fontSize: 9, fontFamily: "monospace", letterSpacing: "0.15em",
                  textTransform: "uppercase", color: "rgba(255,255,255,0.2)",
                  background: "none", border: "none", cursor: "pointer",
                }}>
                  All positions <ArrowUpRight size={9} />
                </button>
              </div>

              {/* Column headers */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 100px 110px 90px 24px", gap: 16, paddingBottom: 8 }}>
                {["Strategy", "Capital", "P&L", "Status", ""].map(h => (
                  <span key={h} style={{ fontSize: 8, fontFamily: "monospace", letterSpacing: "0.22em", textTransform: "uppercase", color: "rgba(255,255,255,0.15)" }}>{h}</span>
                ))}
              </div>
              <div style={{ height: 1, background: "rgba(255,255,255,0.055)" }} />

              {positions.map((p, i) => {
                const isActive = p.status === "Live";
                const isPaused = p.status === "Paused";
                const pnlPos = p.pnl >= 0;
                return (
                  <div key={i}>
                    <div style={{
                      display: "grid", gridTemplateColumns: "1fr 100px 110px 90px 24px",
                      gap: 16, alignItems: "center", padding: "14px 8px 14px 8px",
                      margin: "0 -8px",
                    }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <div style={{
                          width: 2, height: 20, flexShrink: 0,
                          background: isActive ? "#FF7A00" : isPaused ? "rgba(250,204,21,0.5)" : "rgba(255,255,255,0.15)",
                        }} />
                        <span style={{ fontSize: 13.5, fontWeight: 600, color: "rgba(255,255,255,0.88)", letterSpacing: "-0.01em" }}>{p.name}</span>
                      </div>
                      <span style={{ fontSize: 11, fontFamily: "monospace", color: "rgba(255,255,255,0.5)", fontVariantNumeric: "tabular-nums" }}>{fmt(p.capital)}</span>
                      <span style={{ fontSize: 12, fontFamily: "monospace", fontWeight: 700, fontVariantNumeric: "tabular-nums", color: pnlPos ? "rgba(74,222,128,0.85)" : "rgba(248,113,113,0.85)" }}>
                        {pnlPos ? "+" : ""}{fmt(p.pnl)}
                      </span>
                      {/* Status pill instead of bare dot */}
                      <div style={{
                        display: "inline-flex", alignItems: "center", gap: 5,
                        padding: "3px 8px", borderRadius: 4,
                        background: isActive ? "rgba(255,122,0,0.08)" : isPaused ? "rgba(250,204,21,0.07)" : "transparent",
                        border: isActive ? "1px solid rgba(255,122,0,0.2)" : isPaused ? "1px solid rgba(250,204,21,0.15)" : "none",
                        width: "fit-content",
                      }}>
                        {isActive && <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#FF7A00", display: "inline-block" }} />}
                        <span style={{
                          fontSize: 9, fontFamily: "monospace", letterSpacing: "0.12em", textTransform: "uppercase",
                          color: isActive ? "rgba(255,122,0,0.8)" : isPaused ? "rgba(250,204,21,0.6)" : "rgba(255,255,255,0.2)",
                        }}>{p.status}</span>
                      </div>
                      <button style={{ color: "rgba(255,255,255,0.15)", background: "none", border: "none", cursor: "pointer" }}>
                        <ArrowUpRight size={11} />
                      </button>
                    </div>
                    <div style={{ height: 1, background: "rgba(255,255,255,0.045)" }} />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Divider */}
          <div style={{ width: 1, background: "rgba(255,255,255,0.055)", flexShrink: 0 }} />

          {/* Right — metrics */}
          <div style={{ width: 240, flexShrink: 0, paddingLeft: 28 }}>

            {[
              { label: "Realized P&L", value: `+${fmt(realized)}`, sub: "Closed positions", valueColor: "rgba(74,222,128,0.9)" },
              { label: "Unrealized P&L", value: `+${fmt(unrealized)}`, sub: "Open positions", valueColor: "rgba(74,222,128,0.75)" },
              { label: "Capital Deployed", value: fmt(allocated), sub: `${Math.round(deployedP)}% of portfolio`, valueColor: "rgba(255,255,255,0.7)" },
            ].map((m, i) => (
              <div key={i}>
                <div style={{ padding: "16px 0" }}>
                  <RuleLabel>{m.label}</RuleLabel>
                  <div style={{ fontSize: 20, fontFamily: "monospace", fontWeight: 700, marginTop: 6, color: m.valueColor, fontVariantNumeric: "tabular-nums", letterSpacing: "-0.01em" }}>
                    {m.value}
                  </div>
                  <div style={{ fontSize: 9, fontFamily: "monospace", color: "rgba(255,255,255,0.18)", marginTop: 3 }}>{m.sub}</div>
                </div>
                <div style={{ height: 1, background: "rgba(255,255,255,0.055)" }} />
              </div>
            ))}

            {/* Active Bots */}
            <div style={{ padding: "16px 0" }}>
              <RuleLabel>Active Bots</RuleLabel>
              <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 6 }}>
                <span style={{ fontSize: 20, fontFamily: "monospace", fontWeight: 700, color: activeBots > 0 ? "rgba(255,122,0,0.85)" : "rgba(255,255,255,0.2)" }}>
                  {activeBots}
                </span>
                <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 9, fontFamily: "monospace", color: "rgba(255,122,0,0.45)", textTransform: "uppercase", letterSpacing: "0.15em" }}>
                  <span style={{ width: 4, height: 4, borderRadius: "50%", background: "rgba(255,122,0,0.65)", display: "inline-block" }} />
                  running
                </span>
              </div>
            </div>

            <div style={{ height: 1, background: "rgba(255,255,255,0.055)" }} />

            {/* Available to Withdraw */}
            <div style={{ padding: "16px 0" }}>
              <RuleLabel>Available to Withdraw</RuleLabel>
              <div style={{ fontSize: 15, fontFamily: "monospace", fontWeight: 600, color: "rgba(255,255,255,0.6)", marginTop: 6, fontVariantNumeric: "tabular-nums" }}>
                {fmt(available)}
              </div>
              <button style={{
                marginTop: 8, fontSize: 8, fontFamily: "monospace", letterSpacing: "0.15em",
                textTransform: "uppercase", color: "rgba(255,122,0,0.45)",
                background: "none", border: "none", cursor: "pointer",
              }}>
                Withdraw →
              </button>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}
