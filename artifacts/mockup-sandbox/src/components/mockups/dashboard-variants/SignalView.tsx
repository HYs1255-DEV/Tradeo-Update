import { ArrowUpRight, Radio, TrendingUp } from "lucide-react";

const mockData = {
  totalBal: 14820.50,
  available: 4820.50,
  allocated: 9500.00,
  locked: 500.00,
  realized: 1247.30,
  unrealized: 312.80,
  activeBots: 2,
  weekReturn: +4.23,
};

const { totalBal, available, allocated, locked, realized, unrealized, activeBots, weekReturn } = mockData;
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
  { name: "Alpha Scalper",  capital: 5000,  pnl: +847.30, status: "Live",   pair: "BTC/USDT" },
  { name: "NovaGrid X",     capital: 4500,  pnl: +312.80, status: "Live",   pair: "ETH/USDT" },
  { name: "Momentum Pro",   capital: 2800,  pnl:  -87.20, status: "Paused", pair: "SOL/USDT" },
];

function RuleLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[9px] font-mono tracking-[0.28em] uppercase select-none"
      style={{ color: "rgba(255,255,255,0.18)" }}>
      {children}
    </p>
  );
}

function Divider() {
  return <div style={{ height: 1, background: "rgba(255,255,255,0.05)" }} />;
}

export function SignalView() {
  return (
    <div style={{ background: "#0e0e0e", minHeight: "100vh", display: "flex", fontFamily: "Inter, sans-serif", color: "#fff" }}>

      {/* ── Sidebar ───────────────────────────────────────────────── */}
      <aside style={{
        width: 228,
        flexShrink: 0,
        borderRight: "1px solid rgba(255,255,255,0.04)",
        display: "flex",
        flexDirection: "column",
        background: "#0c0c0c",
      }}>
        {/* Brand */}
        <div style={{ padding: "20px 18px 14px", display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 10,
            background: "rgba(255,122,0,0.12)",
            border: "1px solid rgba(255,122,0,0.22)",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 0 18px rgba(255,122,0,0.14)",
          }}>
            <span style={{ color: "#FF7A00", fontWeight: 800, fontSize: 13 }}>T</span>
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 15, letterSpacing: "-0.02em" }}>Tradeo</div>
            <div style={{ fontSize: 9, color: "rgba(255,255,255,0.28)", letterSpacing: "0.16em", textTransform: "uppercase", fontFamily: "monospace" }}>
              Client Portal
            </div>
          </div>
        </div>
        <Divider />

        {/* Nav */}
        <nav style={{ flex: 1, padding: "10px 10px", display: "flex", flexDirection: "column", gap: 1 }}>
          {navItems.map(item => (
            <div key={item.label} style={{
              display: "flex", alignItems: "center", gap: 10,
              padding: "9px 12px", borderRadius: 10,
              background: item.active ? "rgba(255,122,0,0.07)" : "transparent",
              color: item.active ? "#FF7A00" : "rgba(255,255,255,0.35)",
              fontSize: 13.5, fontWeight: item.active ? 600 : 400,
              cursor: "pointer", position: "relative",
            }}>
              {item.active && (
                <>
                  <div style={{
                    position: "absolute", left: 0, top: 4, bottom: 4, width: 2,
                    background: "#FF7A00", borderRadius: "0 2px 2px 0",
                  }} />
                  <div style={{
                    position: "absolute", inset: 0, borderRadius: 10,
                    background: "radial-gradient(ellipse at 10% 50%, rgba(255,122,0,0.09) 0%, transparent 70%)",
                  }} />
                </>
              )}
              <span>{item.label}</span>
            </div>
          ))}
        </nav>

        {/* User footer */}
        <div style={{ padding: "12px 14px 14px", borderTop: "1px solid rgba(255,255,255,0.04)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
            <div style={{
              width: 30, height: 30, borderRadius: "50%",
              background: "rgba(255,122,0,0.1)",
              border: "1px solid rgba(255,122,0,0.18)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 10, fontWeight: 700, color: "#FF7A00",
            }}>YJ</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 12.5, fontWeight: 600, color: "rgba(255,255,255,0.85)" }}>Yanis Jacket</div>
              <div style={{ fontSize: 10, color: "rgba(255,255,255,0.28)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>manusprime100@gmail.com</div>
            </div>
          </div>
          <button style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: "rgba(255,255,255,0.25)", background: "none", border: "none", cursor: "pointer", padding: "3px 0" }}>
            ↩ Sign Out
          </button>
        </div>

        {/* Status strip */}
        <div style={{ padding: "8px 14px 12px", display: "flex", flexDirection: "column", gap: 4, borderTop: "1px solid rgba(255,255,255,0.03)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ width: 5, height: 5, borderRadius: "50%", background: "rgba(74,222,128,0.7)", display: "inline-block", boxShadow: "0 0 6px rgba(74,222,128,0.5)" }} />
            <span style={{ fontSize: 9, fontFamily: "monospace", letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(255,255,255,0.2)" }}>Session Active</span>
            <span style={{ marginLeft: "auto", fontSize: 9, fontFamily: "monospace", color: "rgba(255,255,255,0.2)" }}>13:56</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <Radio size={8} style={{ color: "rgba(255,255,255,0.18)" }} />
            <span style={{ fontSize: 9, fontFamily: "monospace", letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(255,255,255,0.15)" }}>Tradeo Private System</span>
          </div>
        </div>
      </aside>

      {/* ── Main ──────────────────────────────────────────────────── */}
      <main style={{ flex: 1, overflowY: "auto", padding: "34px 40px" }}>

        {/* Session strip */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 34 }}>
          <Radio size={9} style={{ color: "rgba(255,122,0,0.45)" }} />
          <span style={{ fontSize: 9, fontFamily: "monospace", letterSpacing: "0.22em", textTransform: "uppercase", color: "rgba(255,255,255,0.18)" }}>
            MAR 22, 2026 · 13:56 UTC
          </span>
          <span style={{ color: "rgba(255,255,255,0.07)" }}>·</span>
          <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 9, fontFamily: "monospace", color: "rgba(255,122,0,0.45)", textTransform: "uppercase", letterSpacing: "0.18em" }}>
            <span style={{ width: 5, height: 5, borderRadius: "50%", background: "rgba(255,122,0,0.65)", display: "inline-block" }} />
            {activeBots} bots live
          </span>
        </div>

        <div style={{ display: "flex", gap: 0 }}>

          {/* Left */}
          <div style={{ flex: 1, paddingRight: 36, minWidth: 0 }}>

            {/* Balance hero with weekly return indicator */}
            <div style={{ marginBottom: 28 }}>
              <RuleLabel>Net Assets</RuleLabel>
              <div style={{ display: "flex", alignItems: "baseline", gap: 16, marginTop: 12 }}>
                <div style={{
                  fontSize: 58, fontWeight: 700, lineHeight: 1,
                  letterSpacing: "-0.025em", fontVariantNumeric: "tabular-nums",
                }}>
                  {fmt(totalBal)}
                </div>
                {/* Week return badge */}
                <div style={{
                  display: "flex", alignItems: "center", gap: 4,
                  padding: "3px 8px", borderRadius: 5,
                  background: "rgba(74,222,128,0.07)",
                  border: "1px solid rgba(74,222,128,0.15)",
                }}>
                  <TrendingUp size={10} style={{ color: "rgba(74,222,128,0.8)" }} />
                  <span style={{ fontSize: 11, fontFamily: "monospace", color: "rgba(74,222,128,0.8)", fontWeight: 600 }}>+{weekReturn}%</span>
                  <span style={{ fontSize: 9, fontFamily: "monospace", color: "rgba(255,255,255,0.2)" }}>7d</span>
                </div>
              </div>

              {/* Allocation bar */}
              <div style={{ display: "flex", height: 4, marginTop: 18, overflow: "hidden", background: "rgba(255,255,255,0.03)", gap: 1 }}>
                <div style={{ width: `${freeP}%`, background: "#FF7A00", opacity: 0.7, transition: "width 1s ease" }} />
                <div style={{ width: `${deployedP}%`, background: "rgb(96,165,250)", opacity: 0.6, transition: "width 1s ease" }} />
                <div style={{ width: `${lockedP}%`, background: "rgb(250,204,21)", opacity: 0.5, transition: "width 1s ease" }} />
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 20, marginTop: 8 }}>
                <span style={{ fontSize: 10, fontFamily: "monospace", color: "rgba(255,255,255,0.28)" }}>
                  <span style={{ color: "rgba(255,122,0,0.55)", marginRight: 4 }}>▪</span>{fmt(available)} free
                </span>
                <span style={{ fontSize: 10, fontFamily: "monospace", color: "rgba(255,255,255,0.28)" }}>
                  <span style={{ color: "rgba(96,165,250,0.55)", marginRight: 4 }}>▪</span>{fmt(allocated)} deployed
                </span>
                <span style={{ fontSize: 10, fontFamily: "monospace", color: "rgba(255,255,255,0.28)" }}>
                  <span style={{ color: "rgba(250,204,21,0.5)", marginRight: 4 }}>▪</span>{fmt(locked)} processing
                </span>
              </div>
            </div>

            <Divider />

            {/* Positions */}
            <div style={{ marginTop: 24 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
                <RuleLabel>Positions</RuleLabel>
                <button style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 9, fontFamily: "monospace", letterSpacing: "0.15em", textTransform: "uppercase", color: "rgba(255,255,255,0.18)", background: "none", border: "none", cursor: "pointer" }}>
                  All positions <ArrowUpRight size={9} />
                </button>
              </div>

              {/* Column headers */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 80px 110px 80px 60px 24px", gap: 12, paddingBottom: 8 }}>
                {["Strategy", "Pair", "P&L", "Capital", "Status", ""].map(h => (
                  <span key={h} style={{ fontSize: 8, fontFamily: "monospace", letterSpacing: "0.22em", textTransform: "uppercase", color: "rgba(255,255,255,0.15)" }}>{h}</span>
                ))}
              </div>
              <Divider />

              {positions.map((p, i) => {
                const isActive = p.status === "Live";
                const isPaused = p.status === "Paused";
                const pnlPos = p.pnl >= 0;
                return (
                  <div key={i}>
                    <div style={{
                      display: "grid", gridTemplateColumns: "1fr 80px 110px 80px 60px 24px",
                      gap: 12, alignItems: "center",
                      padding: "13px 8px", margin: "0 -8px",
                      opacity: !isActive && !isPaused ? 0.4 : 1,
                    }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div style={{ width: 2, height: 18, flexShrink: 0, background: isActive ? "#FF7A00" : isPaused ? "rgba(250,204,21,0.45)" : "rgba(255,255,255,0.12)" }} />
                        <span style={{ fontSize: 13.5, fontWeight: 600, color: "rgba(255,255,255,0.88)", letterSpacing: "-0.01em" }}>{p.name}</span>
                      </div>
                      <span style={{ fontSize: 10, fontFamily: "monospace", color: "rgba(255,255,255,0.35)" }}>{p.pair}</span>
                      <span style={{ fontSize: 12, fontFamily: "monospace", fontWeight: 700, fontVariantNumeric: "tabular-nums", color: pnlPos ? "rgba(74,222,128,0.85)" : "rgba(248,113,113,0.85)" }}>
                        {pnlPos ? "+" : ""}{fmt(p.pnl)}
                      </span>
                      <span style={{ fontSize: 11, fontFamily: "monospace", color: "rgba(255,255,255,0.45)", fontVariantNumeric: "tabular-nums" }}>{fmt(p.capital)}</span>
                      <div style={{
                        display: "inline-flex", alignItems: "center", gap: 5,
                        padding: "2px 7px", borderRadius: 4,
                        background: isActive ? "rgba(255,122,0,0.08)" : isPaused ? "rgba(250,204,21,0.06)" : "transparent",
                        border: `1px solid ${isActive ? "rgba(255,122,0,0.18)" : isPaused ? "rgba(250,204,21,0.12)" : "transparent"}`,
                      }}>
                        {isActive && <span style={{ width: 4, height: 4, borderRadius: "50%", background: "#FF7A00", boxShadow: "0 0 5px rgba(255,122,0,0.6)", display: "inline-block" }} />}
                        <span style={{
                          fontSize: 9, fontFamily: "monospace", letterSpacing: "0.1em", textTransform: "uppercase",
                          color: isActive ? "rgba(255,122,0,0.75)" : isPaused ? "rgba(250,204,21,0.55)" : "rgba(255,255,255,0.2)",
                        }}>{p.status}</span>
                      </div>
                      <button style={{ color: "rgba(255,255,255,0.12)", background: "none", border: "none", cursor: "pointer" }}>
                        <ArrowUpRight size={11} />
                      </button>
                    </div>
                    <Divider />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Divider */}
          <div style={{ width: 1, background: "rgba(255,255,255,0.05)", flexShrink: 0 }} />

          {/* Right — metrics, grouped */}
          <div style={{ width: 248, flexShrink: 0, paddingLeft: 28 }}>

            {/* P&L group */}
            <div style={{ padding: "16px 0 4px" }}>
              <div style={{
                fontSize: 8, fontFamily: "monospace", letterSpacing: "0.3em",
                textTransform: "uppercase", color: "rgba(255,122,0,0.35)",
                marginBottom: 12, display: "flex", alignItems: "center", gap: 6,
              }}>
                <span style={{ flex: 1, height: 1, background: "rgba(255,122,0,0.12)", display: "inline-block" }} />
                P&L Summary
                <span style={{ flex: 1, height: 1, background: "rgba(255,122,0,0.12)", display: "inline-block" }} />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
                <div>
                  <div style={{ fontSize: 9, fontFamily: "monospace", letterSpacing: "0.2em", textTransform: "uppercase", color: "rgba(255,255,255,0.18)", marginBottom: 5 }}>Realized</div>
                  <div style={{ fontSize: 18, fontFamily: "monospace", fontWeight: 700, color: "rgba(74,222,128,0.9)", fontVariantNumeric: "tabular-nums", letterSpacing: "-0.01em" }}>
                    +{fmt(realized)}
                  </div>
                  <div style={{ fontSize: 9, fontFamily: "monospace", color: "rgba(255,255,255,0.18)", marginTop: 3 }}>Closed</div>
                </div>
                <div>
                  <div style={{ fontSize: 9, fontFamily: "monospace", letterSpacing: "0.2em", textTransform: "uppercase", color: "rgba(255,255,255,0.18)", marginBottom: 5 }}>Unrealized</div>
                  <div style={{ fontSize: 18, fontFamily: "monospace", fontWeight: 700, color: "rgba(74,222,128,0.72)", fontVariantNumeric: "tabular-nums", letterSpacing: "-0.01em" }}>
                    +{fmt(unrealized)}
                  </div>
                  <div style={{ fontSize: 9, fontFamily: "monospace", color: "rgba(255,255,255,0.18)", marginTop: 3 }}>Open</div>
                </div>
              </div>
            </div>

            <Divider />

            {/* Capital deployed */}
            <div style={{ padding: "16px 0" }}>
              <RuleLabel>Capital Deployed</RuleLabel>
              <div style={{ fontSize: 20, fontFamily: "monospace", fontWeight: 700, marginTop: 6, color: "rgba(255,255,255,0.7)", fontVariantNumeric: "tabular-nums", letterSpacing: "-0.01em" }}>
                {fmt(allocated)}
              </div>

              {/* Mini allocation bar */}
              <div style={{ display: "flex", height: 3, marginTop: 10, background: "rgba(255,255,255,0.04)", borderRadius: 2, overflow: "hidden" }}>
                <div style={{ width: `${Math.round(deployedP)}%`, background: "rgba(96,165,250,0.5)" }} />
              </div>
              <div style={{ fontSize: 9, fontFamily: "monospace", color: "rgba(255,255,255,0.2)", marginTop: 4 }}>{Math.round(deployedP)}% of portfolio</div>
            </div>

            <Divider />

            {/* Active Bots */}
            <div style={{ padding: "16px 0" }}>
              <RuleLabel>Active Bots</RuleLabel>
              <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginTop: 6 }}>
                <span style={{ fontSize: 20, fontFamily: "monospace", fontWeight: 700, color: "rgba(255,122,0,0.85)" }}>{activeBots}</span>
                <span style={{ fontSize: 9, fontFamily: "monospace", color: "rgba(255,122,0,0.4)", textTransform: "uppercase", letterSpacing: "0.15em", display: "flex", alignItems: "center", gap: 4 }}>
                  <span style={{ width: 4, height: 4, borderRadius: "50%", background: "rgba(255,122,0,0.6)", display: "inline-block" }} />
                  running
                </span>
              </div>
            </div>

            <Divider />

            {/* Withdrawable */}
            <div style={{ padding: "16px 0" }}>
              <RuleLabel>Available to Withdraw</RuleLabel>
              <div style={{ fontSize: 16, fontFamily: "monospace", fontWeight: 600, marginTop: 6, color: "rgba(255,255,255,0.58)", fontVariantNumeric: "tabular-nums" }}>
                {fmt(available)}
              </div>
              <button style={{ marginTop: 8, fontSize: 8, fontFamily: "monospace", letterSpacing: "0.15em", textTransform: "uppercase", color: "rgba(255,122,0,0.42)", background: "none", border: "none", cursor: "pointer" }}>
                Withdraw →
              </button>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}
