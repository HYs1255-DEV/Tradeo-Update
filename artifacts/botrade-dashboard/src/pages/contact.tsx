import { useState } from "react";
import { motion } from "framer-motion";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, Button, Input, Label, Textarea } from "@/components/ui/core";
import { CustomSelect, type SelectOption } from "@/components/ui/custom-select";
import { useAuth } from "@/context/auth-context";
import { useToast } from "@/hooks/use-toast";
import { Mail, Clock, CheckCircle2, MessageSquare, Bot, ExternalLink, Zap, Shield } from "lucide-react";
import { cn } from "@/lib/utils";
import { Link } from "wouter";

const contactSchema = z.object({
  fullName: z.string().min(2, "Full name is required"),
  email: z.string().email("A valid email is required"),
  bot: z.enum(["Alpha Scalper", "Momentum Pro", "Grid Master"]),
  message: z.string().min(20, "Please write at least 20 characters"),
});

type ContactForm = z.infer<typeof contactSchema>;

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

const BOT_OPTIONS: SelectOption[] = [
  {
    value: "Alpha Scalper",
    label: "Alpha Scalper",
    sublabel: "High-frequency BTC/USDT scalper",
    icon: <Zap size={12} className="text-primary" />,
  },
  {
    value: "Momentum Pro",
    label: "Momentum Pro",
    sublabel: "Trend-following ETH/USDT strategy",
    icon: <Bot size={12} className="text-violet-400" />,
  },
  {
    value: "Grid Master",
    label: "Grid Master",
    sublabel: "Range-bound grid trading bot",
    icon: <Shield size={12} className="text-emerald-400" />,
  },
];

export default function Contact() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isSuccess, setIsSuccess] = useState(false);

  const { register, handleSubmit, reset, control, formState: { errors } } = useForm<ContactForm>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      fullName: user?.name || "",
      email: user?.email || "",
      bot: "Alpha Scalper",
      message: "",
    }
  });

  const onSubmit = (_data: ContactForm) => {
    setTimeout(() => {
      setIsSuccess(true);
      reset({
        fullName: user?.name || "",
        email: user?.email || "",
        bot: "Alpha Scalper",
        message: "",
      });
      toast({
        title: "Request Submitted",
        description: "Our team will review your request and get back to you shortly.",
      });
      setTimeout(() => setIsSuccess(false), 4000);
    }, 600);
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8 pb-12 max-w-6xl mx-auto"
    >
      <div>
        <p className="text-[10px] font-mono tracking-[0.2em] text-primary/50 uppercase mb-2">Support</p>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">Contact & Bot Access</h1>
        <p className="text-sm text-muted-foreground/60 mt-1">Request access to strategies or reach our support team.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <motion.div variants={itemVariants} className="lg:col-span-2">
          <Card className="p-6 sm:p-8 relative overflow-hidden">
            {isSuccess && (
              <div className="absolute inset-0 z-10 bg-card/95 backdrop-blur-sm flex flex-col items-center justify-center">
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mb-4"
                  style={{ boxShadow: "0 0 40px rgba(255,122,0,0.25)" }}
                >
                  <CheckCircle2 className="w-8 h-8 text-primary" />
                </motion.div>
                <h3 className="text-xl font-bold text-white mb-2">Request Sent</h3>
                <p className="text-muted-foreground text-center max-w-xs text-sm">
                  Our team will review your bot access request and reply within 24 hours.
                </p>
              </div>
            )}

            <div className="flex items-center gap-3 mb-7">
              <div className="w-9 h-9 bg-primary/10 rounded-xl border border-primary/18 flex items-center justify-center"
                style={{ boxShadow: "0 0 16px rgba(255,122,0,0.12)" }}>
                <Bot size={17} className="text-primary" />
              </div>
              <div>
                <h2 className="text-lg font-display font-bold text-white tracking-tight">Bot Access Request</h2>
                <p className="text-[10px] text-muted-foreground/40 mt-0.5 tracking-widest uppercase">Each application reviewed individually</p>
              </div>
            </div>

            <p className="text-sm text-muted-foreground/60 mb-7 leading-relaxed">
              Bot access is granted manually by our team. Fill in the form below to submit your request. We review each application individually before providing access.
            </p>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input
                    id="fullName"
                    placeholder="Alex Morgan"
                    className={cn("mt-1.5", errors.fullName && "border-destructive")}
                    {...register("fullName")}
                  />
                  {errors.fullName && <p className="text-destructive text-xs mt-1.5">{errors.fullName.message}</p>}
                </div>
                <div>
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    className={cn("mt-1.5", errors.email && "border-destructive")}
                    {...register("email")}
                  />
                  {errors.email && <p className="text-destructive text-xs mt-1.5">{errors.email.message}</p>}
                </div>
              </div>

              <div>
                <Label htmlFor="bot">Bot of Interest</Label>
                <div className="mt-1.5">
                  <Controller
                    name="bot"
                    control={control}
                    render={({ field }) => (
                      <CustomSelect
                        id="bot"
                        options={BOT_OPTIONS}
                        value={field.value}
                        onChange={val => field.onChange(val as ContactForm["bot"])}
                        error={!!errors.bot}
                        placeholder="Select a trading bot..."
                      />
                    )}
                  />
                </div>
                {errors.bot && <p className="text-destructive text-xs mt-1.5">{errors.bot.message}</p>}
              </div>

              <div>
                <Label htmlFor="message">Message</Label>
                <Textarea
                  id="message"
                  placeholder="Tell us about your trading experience and what you're looking to achieve with this bot..."
                  className={cn("min-h-[120px] mt-1.5", errors.message && "border-destructive")}
                  {...register("message")}
                />
                {errors.message && <p className="text-destructive text-xs mt-1.5">{errors.message.message}</p>}
              </div>

              <div className="pt-2">
                <Button type="submit" className="w-full sm:w-auto px-8">
                  Submit Request
                </Button>
              </div>
            </form>
          </Card>

          <motion.div variants={itemVariants} className="mt-6">
            <Link href="/bot-access-history">
              <div className="flex items-center justify-between p-4 rounded-xl bg-white/[0.025] border border-white/[0.05] hover:bg-white/[0.05] hover:border-primary/25 transition-all cursor-pointer group">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-primary/10 border border-primary/15 flex items-center justify-center">
                    <Bot size={15} className="text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white/90 tracking-tight">Bot Access History</p>
                    <p className="text-[11px] text-muted-foreground/45">View all your past and pending bot access requests</p>
                  </div>
                </div>
                <ExternalLink size={14} className="text-muted-foreground/30 group-hover:text-primary transition-colors flex-shrink-0" />
              </div>
            </Link>
          </motion.div>
        </motion.div>

        <motion.div variants={itemVariants} className="space-y-6">
          <Card className="p-6" style={{ background: "linear-gradient(135deg, rgba(255,122,0,0.06) 0%, rgba(15,19,32,0.95) 100%)", borderColor: "rgba(255,122,0,0.18)" }}>
            <div className="flex items-center gap-3 mb-3">
              <Mail size={15} className="text-primary" />
              <span className="font-semibold text-sm text-white/90">Support Contact</span>
            </div>
            <p className="text-primary font-semibold text-sm mb-1 tracking-tight">support@tradeo.io</p>
            <p className="text-[11px] text-muted-foreground/45">For account, billing, or technical inquiries.</p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <Clock size={15} className="text-primary" />
              <span className="font-semibold text-sm text-white/90">Response Time</span>
            </div>
            <ul className="space-y-3 text-sm">
              {[
                { label: "Bot requests", time: "Within 24h" },
                { label: "Support queries", time: "Within 12h" },
                { label: "Urgent issues", time: "Within 4h" },
              ].map(n => (
                <li key={n.label} className="flex justify-between items-center py-1.5 border-b border-white/[0.03] last:border-0">
                  <span className="text-muted-foreground/55 text-[12px]">{n.label}</span>
                  <span className="text-white/60 text-[10px] bg-white/[0.04] border border-white/[0.06] px-2.5 py-1 rounded-lg font-mono">{n.time}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <MessageSquare size={15} className="text-primary" />
              <span className="font-semibold text-sm text-white/90">How it works</span>
            </div>
            <ol className="space-y-3 text-sm text-muted-foreground/55">
              {[
                "Submit your bot access request",
                "Our team reviews your application",
                "Access granted within 24 hours",
                "Bot appears in your dashboard",
              ].map((step, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="w-5 h-5 rounded-full bg-primary/15 text-primary text-[10px] flex items-center justify-center font-bold shrink-0 mt-0.5 border border-primary/20">
                    {i + 1}
                  </span>
                  <span className="leading-5">{step}</span>
                </li>
              ))}
            </ol>
            <div className="mt-4 pt-4 border-t border-white/[0.04]">
              <p className="text-[10px] text-muted-foreground/35 leading-relaxed tracking-wide">
                Our team reviews each request manually before granting access to ensure the best fit for your strategy.
              </p>
            </div>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}
