export function WarmEquity() {
  return (
    <div
      className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden"
      style={{
        background: "linear-gradient(160deg, #1a1410 0%, #1c1710 50%, #161210 100%)",
        fontFamily: "'Georgia', 'Times New Roman', serif",
      }}
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 30%, rgba(200,160,80,0.06) 0%, transparent 65%)",
        }}
      />

      <div
        className="absolute inset-0 pointer-events-none opacity-30"
        style={{
          backgroundImage: "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.08'/%3E%3C/svg%3E\")",
          backgroundRepeat: "repeat",
          backgroundSize: "128px 128px",
        }}
      />

      <div className="w-full max-w-[400px] relative z-10">
        <div className="text-center mb-12">
          <div
            className="w-12 h-12 mx-auto mb-8 rounded-full flex items-center justify-center"
            style={{
              background: "linear-gradient(135deg, rgba(200,160,80,0.12), rgba(180,140,60,0.06))",
              border: "1px solid rgba(200,160,80,0.25)",
              boxShadow: "0 0 24px rgba(200,160,80,0.08)",
            }}
          >
            <span
              className="text-base font-bold tracking-tight"
              style={{ color: "#c8a050", fontFamily: "'Georgia', serif" }}
            >
              T
            </span>
          </div>

          <div className="mb-4">
            <div className="flex items-center justify-center gap-4 mb-5">
              <div className="h-px w-12" style={{ background: "linear-gradient(90deg, transparent, rgba(200,160,80,0.3))" }} />
              <span className="text-[9px] tracking-[0.3em] uppercase" style={{ color: "rgba(200,160,80,0.45)", fontFamily: "sans-serif" }}>
                Private Terminal
              </span>
              <div className="h-px w-12" style={{ background: "linear-gradient(270deg, transparent, rgba(200,160,80,0.3))" }} />
            </div>
            <h1
              className="text-[28px] leading-tight mb-3"
              style={{
                color: "#e8dcc8",
                fontWeight: 400,
                letterSpacing: "-0.01em",
                fontStyle: "italic",
              }}
            >
              Restricted Access
            </h1>
            <p className="text-sm" style={{ color: "rgba(200,180,140,0.35)", fontFamily: "sans-serif", letterSpacing: "0.05em" }}>
              Authorized personnel only
            </p>
          </div>
        </div>

        <div
          className="rounded-2xl px-8 py-8"
          style={{
            background: "rgba(255,245,225,0.025)",
            border: "1px solid rgba(200,160,80,0.1)",
            boxShadow: "0 8px 48px rgba(0,0,0,0.35), inset 0 1px 0 rgba(200,160,80,0.06)",
          }}
        >
          <div className="space-y-6">
            <div>
              <label
                className="block text-[10px] tracking-[0.22em] uppercase mb-2.5"
                style={{ color: "rgba(200,160,80,0.45)", fontFamily: "sans-serif" }}
              >
                Client Email
              </label>
              <input
                type="email"
                defaultValue="you@example.com"
                className="w-full px-0 py-2.5 text-sm outline-none bg-transparent"
                style={{
                  borderBottom: "1px solid rgba(200,160,80,0.18)",
                  color: "#d8c8a8",
                  fontFamily: "sans-serif",
                  letterSpacing: "0.01em",
                }}
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2.5">
                <label
                  className="text-[10px] tracking-[0.22em] uppercase"
                  style={{ color: "rgba(200,160,80,0.45)", fontFamily: "sans-serif" }}
                >
                  Passphrase
                </label>
                <span
                  className="text-xs"
                  style={{ color: "rgba(200,160,80,0.4)", fontFamily: "sans-serif", cursor: "pointer", letterSpacing: "0.03em" }}
                >
                  Forgot access?
                </span>
              </div>
              <input
                type="password"
                defaultValue="password"
                className="w-full px-0 py-2.5 text-sm outline-none bg-transparent"
                style={{
                  borderBottom: "1px solid rgba(200,160,80,0.18)",
                  color: "#d8c8a8",
                  fontFamily: "sans-serif",
                }}
              />
            </div>

            <div className="pt-3">
              <button
                className="w-full py-4 text-sm tracking-[0.12em] uppercase transition-all"
                style={{
                  background: "linear-gradient(135deg, rgba(200,160,80,0.18), rgba(180,140,60,0.1))",
                  border: "1px solid rgba(200,160,80,0.3)",
                  color: "#c8a050",
                  letterSpacing: "0.12em",
                  fontFamily: "sans-serif",
                  fontWeight: 500,
                  borderRadius: "12px",
                  boxShadow: "0 2px 16px rgba(200,160,80,0.08)",
                }}
              >
                Access Terminal
              </button>
            </div>
          </div>
        </div>

        <div className="mt-10 space-y-3 text-center">
          <p className="text-xs" style={{ color: "rgba(200,180,140,0.3)", fontFamily: "sans-serif" }}>
            New client?{" "}
            <span style={{ color: "rgba(200,160,80,0.5)", cursor: "pointer" }}>Request access</span>
          </p>
          <div className="flex items-center justify-center gap-3">
            <div className="h-px w-8" style={{ background: "rgba(200,160,80,0.1)" }} />
            <p
              className="text-[9px] tracking-widest uppercase"
              style={{ color: "rgba(200,160,80,0.18)", fontFamily: "sans-serif" }}
            >
              Tradeo · Private System
            </p>
            <div className="h-px w-8" style={{ background: "rgba(200,160,80,0.1)" }} />
          </div>
        </div>
      </div>
    </div>
  );
}
