export function NeonGrid() {
  return (
    <div
      className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden"
      style={{
        background: "#000",
        fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
      }}
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0,255,178,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,178,0.04) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0,255,178,0.015) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,178,0.015) 1px, transparent 1px)",
          backgroundSize: "8px 8px",
        }}
      />

      <div
        className="absolute pointer-events-none"
        style={{
          top: "20%",
          left: "50%",
          transform: "translateX(-50%)",
          width: "600px",
          height: "400px",
          background: "radial-gradient(ellipse, rgba(0,255,178,0.04) 0%, transparent 70%)",
        }}
      />

      <div className="w-full max-w-[400px] relative z-10">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-6">
            <div
              className="w-8 h-8 rounded flex items-center justify-center"
              style={{
                border: "1px solid rgba(0,255,178,0.4)",
                background: "rgba(0,255,178,0.05)",
                boxShadow: "0 0 12px rgba(0,255,178,0.15)",
              }}
            >
              <span className="text-[10px] font-bold" style={{ color: "#00ffb2" }}>T</span>
            </div>
            <div>
              <span className="text-[9px] tracking-[0.25em] uppercase block" style={{ color: "rgba(0,255,178,0.4)" }}>
                System / Auth
              </span>
              <span className="text-[10px] tracking-[0.15em]" style={{ color: "rgba(0,255,178,0.2)" }}>
                v4.2.1-stable
              </span>
            </div>
            <div className="ml-auto flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full" style={{ background: "#00ffb2", boxShadow: "0 0 6px #00ffb2" }} />
              <span className="text-[9px]" style={{ color: "rgba(0,255,178,0.5)" }}>ONLINE</span>
            </div>
          </div>

          <div className="mb-1">
            <span className="text-[9px]" style={{ color: "rgba(0,255,178,0.3)" }}>$ tradeo --auth --restricted</span>
          </div>
          <h1 className="text-2xl font-bold mb-1" style={{ color: "#00ffb2", textShadow: "0 0 20px rgba(0,255,178,0.4)" }}>
            RESTRICTED_ACCESS
          </h1>
          <p className="text-xs" style={{ color: "rgba(0,255,178,0.35)" }}>
            Authorized personnel only. All sessions logged.
          </p>
        </div>

        <div
          className="rounded p-6"
          style={{
            background: "rgba(0,255,178,0.02)",
            border: "1px solid rgba(0,255,178,0.15)",
            boxShadow: "0 0 30px rgba(0,255,178,0.05), inset 0 0 30px rgba(0,0,0,0.3)",
          }}
        >
          <div
            className="flex items-center gap-2 mb-5 pb-3"
            style={{ borderBottom: "1px solid rgba(0,255,178,0.08)" }}
          >
            <span className="text-[9px] font-mono" style={{ color: "rgba(0,255,178,0.3)" }}>
              AUTH_MODULE :: INPUT_CREDENTIALS
            </span>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-[9px] tracking-[0.2em] uppercase mb-1.5" style={{ color: "rgba(0,255,178,0.4)" }}>
                [01] CLIENT_EMAIL
              </label>
              <div className="relative">
                <input
                  type="email"
                  defaultValue="you@example.com"
                  className="w-full px-3 py-2.5 text-xs outline-none font-mono"
                  style={{
                    background: "rgba(0,255,178,0.03)",
                    border: "1px solid rgba(0,255,178,0.2)",
                    color: "#00ffb2",
                    caretColor: "#00ffb2",
                    borderRadius: "2px",
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-[9px] tracking-[0.2em] uppercase" style={{ color: "rgba(0,255,178,0.4)" }}>
                  [02] PASSPHRASE
                </label>
                <span className="text-[9px]" style={{ color: "rgba(0,255,178,0.3)", cursor: "pointer" }}>
                  RESET_ACCESS?
                </span>
              </div>
              <input
                type="password"
                defaultValue="password"
                className="w-full px-3 py-2.5 text-xs outline-none font-mono"
                style={{
                  background: "rgba(0,255,178,0.03)",
                  border: "1px solid rgba(0,255,178,0.2)",
                  color: "#00ffb2",
                  borderRadius: "2px",
                }}
              />
            </div>

            <div className="pt-2">
              <button
                className="w-full py-3 text-xs font-bold tracking-[0.2em] uppercase transition-all"
                style={{
                  background: "rgba(0,255,178,0.08)",
                  border: "1px solid rgba(0,255,178,0.4)",
                  color: "#00ffb2",
                  textShadow: "0 0 10px rgba(0,255,178,0.6)",
                  boxShadow: "0 0 20px rgba(0,255,178,0.1), inset 0 0 20px rgba(0,255,178,0.03)",
                  borderRadius: "2px",
                }}
              >
                [EXECUTE] AUTHENTICATE
              </button>
            </div>
          </div>

          <div
            className="mt-4 pt-3 flex items-center justify-between"
            style={{ borderTop: "1px solid rgba(0,255,178,0.08)" }}
          >
            <span className="text-[9px]" style={{ color: "rgba(0,255,178,0.2)" }}>
              SESSION_ENCRYPTED :: AES-256
            </span>
            <span className="text-[9px]" style={{ color: "rgba(0,255,178,0.2)" }}>
              TLS_1.3
            </span>
          </div>
        </div>

        <div className="mt-6 space-y-2">
          <p className="text-[9px] font-mono" style={{ color: "rgba(0,255,178,0.2)" }}>
            NEW_CLIENT?{" "}
            <span style={{ color: "rgba(0,255,178,0.45)", cursor: "pointer" }}>REQUEST_ACCESS</span>
          </p>
          <p className="text-[8px] font-mono" style={{ color: "rgba(0,255,178,0.12)" }}>
            © TRADEO_PRIVATE_SYSTEM :: RESTRICTED :: ALL_SESSIONS_MONITORED
          </p>
        </div>
      </div>
    </div>
  );
}
