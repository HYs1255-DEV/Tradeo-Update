export function MidnightVault() {
  return (
    <div
      className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden"
      style={{
        background: "linear-gradient(145deg, #0a0e1a 0%, #0d1225 50%, #080c18 100%)",
        fontFamily: "'Inter', sans-serif",
      }}
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 70% 50% at 30% 20%, rgba(66,99,235,0.12) 0%, transparent 60%), radial-gradient(ellipse 50% 40% at 80% 80%, rgba(99,66,220,0.08) 0%, transparent 60%)",
        }}
      />

      <div
        className="absolute inset-0 pointer-events-none opacity-20"
        style={{
          backgroundImage:
            "linear-gradient(rgba(66,99,235,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(66,99,235,0.05) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />

      <div className="w-full max-w-[400px] relative z-10">
        <div className="text-center mb-10">
          <div
            className="w-14 h-14 mx-auto mb-7 rounded-2xl flex items-center justify-center relative"
            style={{
              background: "linear-gradient(135deg, rgba(66,99,235,0.15), rgba(99,66,220,0.1))",
              border: "1px solid rgba(66,99,235,0.3)",
              boxShadow: "0 0 40px rgba(66,99,235,0.15), inset 0 1px 0 rgba(255,255,255,0.05)",
            }}
          >
            <span
              className="font-bold text-xl"
              style={{
                background: "linear-gradient(135deg, #6b8fff, #a78bfa)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              T
            </span>
          </div>

          <div className="flex items-center justify-center gap-3 mb-3">
            <div className="h-px w-16" style={{ background: "linear-gradient(90deg, transparent, rgba(66,99,235,0.4))" }} />
            <span className="text-[9px] font-mono tracking-[0.25em] uppercase" style={{ color: "rgba(107,143,255,0.6)" }}>
              Private Terminal
            </span>
            <div className="h-px w-16" style={{ background: "linear-gradient(270deg, transparent, rgba(66,99,235,0.4))" }} />
          </div>

          <h1
            className="text-[26px] font-bold tracking-tight mb-2"
            style={{ color: "#e8ecff", letterSpacing: "-0.02em" }}
          >
            Restricted Access
          </h1>
          <p className="text-sm" style={{ color: "rgba(148,163,220,0.5)" }}>
            Authorized personnel only
          </p>
        </div>

        <div
          className="rounded-2xl p-8"
          style={{
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(66,99,235,0.15)",
            boxShadow: "0 4px 60px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.04)",
            backdropFilter: "blur(20px)",
          }}
        >
          <div className="space-y-5">
            <div>
              <label
                className="block text-[10px] font-mono tracking-[0.18em] uppercase mb-2"
                style={{ color: "rgba(107,143,255,0.55)" }}
              >
                Client Email
              </label>
              <input
                type="email"
                placeholder="you@example.com"
                defaultValue="you@example.com"
                className="w-full px-4 py-3 rounded-xl text-sm outline-none transition-all"
                style={{
                  background: "rgba(66,99,235,0.05)",
                  border: "1px solid rgba(66,99,235,0.18)",
                  color: "#c8d0f0",
                  caretColor: "#6b8fff",
                }}
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  className="text-[10px] font-mono tracking-[0.18em] uppercase"
                  style={{ color: "rgba(107,143,255,0.55)" }}
                >
                  Passphrase
                </label>
                <span className="text-xs" style={{ color: "rgba(107,143,255,0.55)", cursor: "pointer" }}>
                  Forgot access?
                </span>
              </div>
              <input
                type="password"
                placeholder="••••••••"
                defaultValue="password"
                className="w-full px-4 py-3 rounded-xl text-sm outline-none"
                style={{
                  background: "rgba(66,99,235,0.05)",
                  border: "1px solid rgba(66,99,235,0.18)",
                  color: "#c8d0f0",
                }}
              />
            </div>

            <div className="pt-1">
              <button
                className="w-full py-3.5 rounded-xl text-sm font-semibold tracking-wide transition-all"
                style={{
                  background: "linear-gradient(135deg, #4263eb, #7c4dff)",
                  color: "#fff",
                  boxShadow: "0 4px 20px rgba(66,99,235,0.35), 0 0 40px rgba(66,99,235,0.12)",
                  letterSpacing: "0.04em",
                }}
              >
                Access Terminal
              </button>
            </div>
          </div>
        </div>

        <div className="mt-8 space-y-3">
          <p className="text-center text-xs" style={{ color: "rgba(148,163,220,0.35)" }}>
            New client?{" "}
            <span className="font-medium" style={{ color: "rgba(107,143,255,0.6)", cursor: "pointer" }}>
              Request access
            </span>
          </p>
          <p
            className="text-center text-[9px] font-mono tracking-widest uppercase"
            style={{ color: "rgba(107,143,255,0.2)" }}
          >
            Tradeo Private System — Restricted
          </p>
        </div>
      </div>
    </div>
  );
}
