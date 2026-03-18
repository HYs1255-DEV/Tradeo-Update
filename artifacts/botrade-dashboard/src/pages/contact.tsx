import { useState } from "react";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, Button, Input, Label, Textarea, Select } from "@/components/ui/core";
import { useAuth } from "@/context/auth-context";
import { useToast } from "@/hooks/use-toast";
import { Mail, Clock, CheckCircle2, MessageSquare, Bot } from "lucide-react";
import { cn } from "@/lib/utils";
import { MOCK_BOT_ACCESS_REQUESTS } from "@/lib/fake-data";
import { Badge } from "@/components/ui/core";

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

export default function Contact() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isSuccess, setIsSuccess] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<ContactForm>({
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
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">Contact & Bot Access</h1>
        <p className="text-muted-foreground mt-1">
          Request access to our trading bots or get in touch with the Tradeo team.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form */}
        <motion.div variants={itemVariants} className="lg:col-span-2">
          <Card className="p-6 sm:p-8 relative overflow-hidden">
            {isSuccess && (
              <div className="absolute inset-0 z-10 bg-card/95 backdrop-blur-sm flex flex-col items-center justify-center">
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mb-4"
                >
                  <CheckCircle2 className="w-8 h-8 text-primary" />
                </motion.div>
                <h3 className="text-xl font-bold text-white mb-2">Request Sent</h3>
                <p className="text-muted-foreground text-center max-w-xs">
                  Our team will review your bot access request and reply within 24 hours.
                </p>
              </div>
            )}

            <div className="flex items-center gap-3 mb-6">
              <div className="w-9 h-9 bg-primary/10 rounded-lg flex items-center justify-center">
                <Bot size={18} className="text-primary" />
              </div>
              <h2 className="text-xl font-display font-bold text-white">Bot Access Request</h2>
            </div>

            <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
              Bot access is granted manually by our team. Fill in the form below to submit your request.
              We review each application individually before providing access.
            </p>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input
                    id="fullName"
                    placeholder="Alex Morgan"
                    className={cn(errors.fullName && "border-destructive focus-visible:ring-destructive")}
                    {...register("fullName")}
                  />
                  {errors.fullName && <p className="text-destructive text-sm mt-1.5">{errors.fullName.message}</p>}
                </div>
                <div>
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    className={cn(errors.email && "border-destructive focus-visible:ring-destructive")}
                    {...register("email")}
                  />
                  {errors.email && <p className="text-destructive text-sm mt-1.5">{errors.email.message}</p>}
                </div>
              </div>

              <div>
                <Label htmlFor="bot">Bot of Interest</Label>
                <Select
                  id="bot"
                  className={cn(errors.bot && "border-destructive")}
                  {...register("bot")}
                >
                  <option value="Alpha Scalper">Alpha Scalper — High-frequency BTC/USDT scalper</option>
                  <option value="Momentum Pro">Momentum Pro — Trend-following ETH/USDT strategy</option>
                  <option value="Grid Master">Grid Master — Range-bound grid trading bot</option>
                </Select>
                {errors.bot && <p className="text-destructive text-sm mt-1.5">{errors.bot.message}</p>}
              </div>

              <div>
                <Label htmlFor="message">Message</Label>
                <Textarea
                  id="message"
                  placeholder="Tell us about your trading experience and what you're looking to achieve with this bot..."
                  className={cn("min-h-[120px]", errors.message && "border-destructive focus-visible:ring-destructive")}
                  {...register("message")}
                />
                {errors.message && <p className="text-destructive text-sm mt-1.5">{errors.message.message}</p>}
              </div>

              <div className="pt-2">
                <Button type="submit" className="w-full sm:w-auto">
                  Submit Request
                </Button>
              </div>
            </form>
          </Card>

          {/* Request History */}
          <motion.div variants={itemVariants} className="mt-8">
            <Card className="overflow-hidden">
              <div className="p-6 border-b border-white/5 bg-white/[0.02]">
                <h3 className="text-lg font-bold text-white">Request History</h3>
              </div>
              <div className="divide-y divide-white/5">
                {MOCK_BOT_ACCESS_REQUESTS.map((req) => (
                  <div key={req.id} className="p-4 sm:p-6 flex items-center justify-between hover:bg-white/[0.02] transition-colors">
                    <div>
                      <p className="text-sm font-bold text-white mb-1">{req.bot}</p>
                      <p className="text-xs text-muted-foreground">Requested on {req.date}</p>
                    </div>
                    <Badge 
                      variant={
                        req.status === "Approved" ? "approved" : 
                        req.status === "Rejected" ? "rejected" : "pending"
                      }
                    >
                      {req.status}
                    </Badge>
                  </div>
                ))}
                {MOCK_BOT_ACCESS_REQUESTS.length === 0 && (
                  <div className="p-6 text-center text-sm text-muted-foreground">
                    No requests found.
                  </div>
                )}
              </div>
            </Card>
          </motion.div>
        </motion.div>

        {/* Info Sidebar */}
        <motion.div variants={itemVariants} className="space-y-6">
          <Card className="p-6 bg-gradient-to-br from-card to-primary/5 border-primary/20">
            <div className="flex items-center gap-3 mb-4">
              <Mail size={18} className="text-primary" />
              <span className="font-medium text-white">Support Contact</span>
            </div>
            <p className="text-primary font-medium text-sm mb-1">support@tradeo.io</p>
            <p className="text-xs text-muted-foreground">For account, billing, or technical inquiries.</p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <Clock size={18} className="text-primary" />
              <span className="font-medium text-white">Response Time</span>
            </div>
            <ul className="space-y-3 text-sm">
              <li className="flex justify-between items-center">
                <span className="text-muted-foreground">Bot requests</span>
                <span className="text-white text-xs bg-white/5 px-2 py-1 rounded-md">Within 24h</span>
              </li>
              <li className="flex justify-between items-center">
                <span className="text-muted-foreground">Support queries</span>
                <span className="text-white text-xs bg-white/5 px-2 py-1 rounded-md">Within 12h</span>
              </li>
              <li className="flex justify-between items-center">
                <span className="text-muted-foreground">Urgent issues</span>
                <span className="text-white text-xs bg-white/5 px-2 py-1 rounded-md">Within 4h</span>
              </li>
            </ul>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3 mb-3">
              <MessageSquare size={18} className="text-primary" />
              <span className="font-medium text-white">How it works</span>
            </div>
            <ol className="space-y-3 text-sm text-muted-foreground list-none">
              {[
                "Submit your bot access request",
                "Our team reviews your application",
                "Access is granted within 24 hours",
                "Bot appears in your dashboard",
              ].map((step, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="w-5 h-5 rounded-full bg-primary/15 text-primary text-xs flex items-center justify-center font-bold shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
            <div className="mt-4 pt-4 border-t border-white/5">
              <p className="text-xs text-muted-foreground">
                Our team reviews each request manually before granting access to ensure the best fit for your trading strategy.
              </p>
            </div>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}
