import { useState } from "react";
import { motion } from "framer-motion";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { CustomSelect, type SelectOption } from "@/components/ui/custom-select";
import { useAuth } from "@/context/auth-context";
import { useToast } from "@/hooks/use-toast";
import { Mail, CheckCircle2, Bot, Zap, Shield, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";
import { Link } from "wouter";

const contactSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  email: z.string().email("A valid email is required"),
  bot: z.enum(["TitanFlow", "NovaGrid X", "VoltaEdge", "Apex Sniper", "Orbit Reversal", "BlackWave VIP"]),
  message: z.string().min(20, "Please write at least 20 characters"),
});
type ContactForm = z.infer<typeof contactSchema>;

const RL = ({ children }: { children: React.ReactNode }) => (
  <p className="text-[9px] font-mono tracking-[0.28em] text-white/20 uppercase select-none">{children}</p>
);
const Hr = ({ className }: { className?: string }) => (
  <div className={cn("w-full h-px bg-white/[0.055]", className)} />
);
const rise = (d = 0) => ({
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as any, delay: d } },
});

const BOT_OPTIONS: SelectOption[] = [
  { value: "TitanFlow", label: "TitanFlow", sublabel: "Multi-timeframe trend BTC/USDT", icon: <Zap size={11} className="text-primary" /> },
  { value: "NovaGrid X", label: "NovaGrid X", sublabel: "Adaptive smart grid ETH/USDT", icon: <Shield size={11} className="text-emerald-400" /> },
  { value: "VoltaEdge", label: "VoltaEdge", sublabel: "Momentum breakout SOL/USDT", icon: <Zap size={11} className="text-violet-400" /> },
  { value: "Apex Sniper", label: "Apex Sniper", sublabel: "Precision scalper BTC/USDT", icon: <Zap size={11} className="text-red-400" /> },
  { value: "Orbit Reversal", label: "Orbit Reversal", sublabel: "Mean reversion BNB/USDT", icon: <Bot size={11} className="text-cyan-400" /> },
  { value: "BlackWave VIP", label: "BlackWave VIP", sublabel: "High-volatility AI ETH/USDT", icon: <Shield size={11} className="text-yellow-400" /> },
];

export default function Contact() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isSuccess, setIsSuccess] = useState(false);

  const { register, handleSubmit, reset, control, formState: { errors } } = useForm<ContactForm>({
    resolver: zodResolver(contactSchema),
    defaultValues: { fullName: user?.name || "", email: user?.email || "", bot: "TitanFlow", message: "" },
  });

  const onSubmit = (_data: ContactForm) => {
    setTimeout(() => {
      setIsSuccess(true);
      reset({ fullName: user?.name || "", email: user?.email || "", bot: "TitanFlow", message: "" });
      toast({ title: "Request Submitted", description: "Our team will get back to you within 24 hours." });
      setTimeout(() => setIsSuccess(false), 5000);
    }, 600);
  };

  return (
    <motion.div
      initial="hidden" animate="show"
      variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05 } } }}
      className="pb-16"
    >
      {/* Header */}
      <motion.div variants={rise(0)} className="mb-10">
        <RL>Support</RL>
        <h1 className="text-4xl font-bold text-white tracking-tight mt-1.5">Contact & Bot Access</h1>
      </motion.div>

      <div className="flex gap-10 items-start">
        {/* Main form */}
        <motion.div variants={rise(0.05)} className="flex-1 min-w-0">

          {/* Success overlay */}
          {isSuccess && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
              <div className="flex flex-col items-center gap-4">
                <div className="w-14 h-14 border border-primary/30 flex items-center justify-center">
                  <CheckCircle2 size={24} className="text-primary" />
                </div>
                <p className="text-xl font-bold text-white">Request Sent</p>
                <p className="text-xs font-mono text-white/30">Reply within 24 hours</p>
              </div>
            </motion.div>
          )}

          <div className="mb-6">
            <RL>Bot Access Request</RL>
            <p className="text-white font-bold text-lg mt-1.5">Submit Your Application</p>
            <p className="text-[11px] text-white/25 mt-1 leading-relaxed max-w-lg">
              Bot access is granted manually by our team. Each application is reviewed individually before access is provided.
            </p>
          </div>
          <Hr />

          <form onSubmit={handleSubmit(onSubmit)}>
            {/* Full Name */}
            <div>
              <div className="py-4">
                <RL>Full Name</RL>
                <input
                  {...register("fullName")} placeholder="Alex Morgan"
                  className={cn(
                    "w-full bg-transparent border-b py-2 text-white font-mono text-sm focus:outline-none transition-colors mt-3",
                    errors.fullName ? "border-red-500/50" : "border-white/[0.055] focus:border-primary/50"
                  )}
                />
                {errors.fullName && <p className="text-red-400 text-[10px] font-mono mt-1.5">{errors.fullName.message}</p>}
              </div>
              <Hr />
            </div>

            {/* Email */}
            <div>
              <div className="py-4">
                <RL>Email Address</RL>
                <input
                  {...register("email")} type="email" placeholder="you@example.com"
                  className={cn(
                    "w-full bg-transparent border-b py-2 text-white font-mono text-sm focus:outline-none transition-colors mt-3",
                    errors.email ? "border-red-500/50" : "border-white/[0.055] focus:border-primary/50"
                  )}
                />
                {errors.email && <p className="text-red-400 text-[10px] font-mono mt-1.5">{errors.email.message}</p>}
              </div>
              <Hr />
            </div>

            {/* Bot */}
            <div>
              <div className="py-4">
                <RL>Bot of Interest</RL>
                <div className="mt-3">
                  <Controller name="bot" control={control} render={({ field }) => (
                    <CustomSelect
                      id="bot" options={BOT_OPTIONS} value={field.value}
                      onChange={val => field.onChange(val as ContactForm["bot"])}
                      error={!!errors.bot} placeholder="Select a trading bot..."
                    />
                  )} />
                </div>
                {errors.bot && <p className="text-red-400 text-[10px] font-mono mt-1.5">{errors.bot.message}</p>}
              </div>
              <Hr />
            </div>

            {/* Message */}
            <div>
              <div className="py-4">
                <RL>Message</RL>
                <textarea
                  {...register("message")}
                  placeholder="Tell us about your trading experience and what you're looking to achieve..."
                  rows={4}
                  className={cn(
                    "w-full bg-transparent border-b py-2 text-white font-mono text-sm focus:outline-none transition-colors mt-3 resize-none",
                    errors.message ? "border-red-500/50" : "border-white/[0.055] focus:border-primary/50"
                  )}
                />
                {errors.message && <p className="text-red-400 text-[10px] font-mono mt-1.5">{errors.message.message}</p>}
              </div>
              <Hr />
            </div>

            <div className="pt-6">
              <button type="submit"
                className="px-8 py-3 bg-primary hover:bg-primary/90 text-black font-mono font-bold text-sm transition-all">
                Submit Request
              </button>
            </div>
          </form>

          {/* Access history link */}
          <div className="mt-8">
            <Link href="/bot-access-history">
              <div className="flex items-center justify-between p-4 border border-white/[0.07] hover:border-white/15 hover:bg-white/[0.02] transition-all cursor-pointer group">
                <div>
                  <RL>History</RL>
                  <p className="text-sm font-bold text-white mt-1">Bot Access History</p>
                  <p className="text-[10px] text-white/25 font-mono mt-0.5">View all past and pending access requests</p>
                </div>
                <ExternalLink size={13} className="text-white/20 group-hover:text-primary transition-colors shrink-0" />
              </div>
            </Link>
          </div>
        </motion.div>

        {/* Sidebar info */}
        <motion.div variants={rise(0.08)} className="hidden lg:block w-[220px] shrink-0 space-y-0 border border-white/[0.07]">
          <div className="p-4 border-b border-white/[0.055]">
            <RL>Support Contact</RL>
            <div className="flex items-center gap-2 mt-2">
              <Mail size={12} className="text-primary/60" />
              <p className="text-primary text-xs font-mono font-bold">support@tradeo.io</p>
            </div>
            <p className="text-[9px] text-white/20 font-mono mt-1">Billing · Technical · Account</p>
          </div>

          <div className="p-4 border-b border-white/[0.055]">
            <RL>Response Times</RL>
          </div>
          {[
            { label: "Bot requests", time: "Within 24h" },
            { label: "Support queries", time: "Within 12h" },
            { label: "Urgent issues", time: "Within 4h" },
          ].map((n, i, arr) => (
            <div key={n.label}>
              <div className="flex items-center justify-between px-4 py-3">
                <p className="text-[10px] text-white/25 font-mono">{n.label}</p>
                <p className="text-[9px] font-mono text-white/40">{n.time}</p>
              </div>
              {i < arr.length - 1 && <Hr />}
            </div>
          ))}

          <Hr />
          <div className="p-4 border-b border-white/[0.055]">
            <RL>Process</RL>
          </div>
          {[
            "Submit access request",
            "Team reviews application",
            "Access granted within 24h",
            "Bot appears in dashboard",
          ].map((step, i, arr) => (
            <div key={i}>
              <div className="flex items-start gap-3 px-4 py-3">
                <span className="text-[9px] font-mono text-primary/50 font-bold shrink-0">{i + 1}</span>
                <p className="text-[10px] text-white/25 leading-relaxed">{step}</p>
              </div>
              {i < arr.length - 1 && <Hr />}
            </div>
          ))}
        </motion.div>
      </div>
    </motion.div>
  );
}
