import { useState } from "react";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRequestCashOut, useDashboardStats, useWithdrawalRequests } from "@/hooks/use-dashboard-data";
import { CashOutSchema, type CashOutRequest } from "@/lib/fake-data";
import { Card, Button, Badge, Input, Label, Textarea, Select } from "@/components/ui/core";
import { formatCurrency, cn } from "@/lib/utils";
import { Wallet, Clock, CheckCircle2, Bitcoin, Info } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

const CRYPTO_LABELS: Record<string, string> = {
  BTC: "BTC — Bitcoin",
  ETH: "ETH — Ethereum",
  LTC: "LTC — Litecoin",
};

export default function CashOut() {
  const { data: stats } = useDashboardStats();
  const { data: requests } = useWithdrawalRequests();
  const requestCashOut = useRequestCashOut();
  const { toast } = useToast();

  const [isSuccess, setIsSuccess] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<CashOutRequest>({
    resolver: zodResolver(CashOutSchema),
    defaultValues: {
      amount: 500,
      method: "BTC",
      wallet: "",
      notes: ""
    }
  });

  const onSubmit = (data: CashOutRequest) => {
    requestCashOut.mutate(data, {
      onSuccess: () => {
        setIsSuccess(true);
        reset();
        toast({
          title: "Withdrawal Requested",
          description: "Your crypto withdrawal is being processed.",
        });
        setTimeout(() => setIsSuccess(false), 3000);
      }
    });
  };

  const recentRequests = requests?.slice(0, 3) || [];

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8 pb-12 max-w-6xl mx-auto"
    >
      <div>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">Crypto Withdrawal</h1>
        <p className="text-muted-foreground mt-1">Withdraw your trading profits directly to your crypto wallet.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form Column */}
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
                <h3 className="text-xl font-bold text-white mb-2">Withdrawal Submitted</h3>
                <p className="text-muted-foreground">Funds are being sent to your wallet.</p>
              </div>
            )}

            <h2 className="text-xl font-display font-bold text-white mb-6">New Withdrawal Request</h2>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="amount">Amount (USD)</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-muted-foreground font-medium">$</span>
                    <Input
                      id="amount"
                      type="number"
                      className={cn("pl-7", errors.amount && "border-destructive focus-visible:ring-destructive")}
                      {...register("amount")}
                    />
                  </div>
                  {errors.amount && <p className="text-destructive text-sm mt-1.5">{errors.amount.message}</p>}
                </div>

                <div>
                  <Label htmlFor="method">Cryptocurrency</Label>
                  <Select
                    id="method"
                    {...register("method")}
                    className={cn(errors.method ? "border-destructive" : "")}
                  >
                    <option value="BTC">BTC — Bitcoin</option>
                    <option value="ETH">ETH — Ethereum</option>
                    <option value="LTC">LTC — Litecoin</option>
                  </Select>
                  {errors.method && <p className="text-destructive text-sm mt-1.5">{errors.method.message}</p>}
                </div>
              </div>

              <div>
                <Label htmlFor="wallet">Wallet Address</Label>
                <Input
                  id="wallet"
                  placeholder="Paste your crypto wallet address"
                  className={cn(
                    "font-mono text-sm",
                    errors.wallet ? "border-destructive focus-visible:ring-destructive" : ""
                  )}
                  {...register("wallet")}
                />
                {errors.wallet
                  ? <p className="text-destructive text-sm mt-1.5">{errors.wallet.message}</p>
                  : <p className="text-xs text-muted-foreground mt-1.5 flex items-center gap-1.5">
                      <Info size={12} className="shrink-0" />
                      Double-check the address — crypto transactions are irreversible.
                    </p>
                }
              </div>

              <div>
                <Label htmlFor="notes">Notes (Optional)</Label>
                <Textarea
                  id="notes"
                  placeholder="Any specific instructions for the Tradeo team..."
                  {...register("notes")}
                />
              </div>

              <div className="pt-2">
                <Button type="submit" className="w-full sm:w-auto" disabled={requestCashOut.isPending}>
                  {requestCashOut.isPending ? "Processing..." : "Submit Withdrawal Request"}
                </Button>
              </div>
            </form>
          </Card>
        </motion.div>

        {/* Info Column */}
        <motion.div variants={itemVariants} className="space-y-6">
          <Card className="p-6 bg-gradient-to-br from-card to-primary/5 border-primary/20">
            <div className="flex items-center gap-3 mb-2 text-muted-foreground">
              <Wallet size={18} className="text-primary" />
              <span className="font-medium text-sm">Available Balance</span>
            </div>
            <p className="text-3xl font-display font-bold text-primary tracking-tight">
              {formatCurrency(stats?.balance || 0)}
            </p>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <Bitcoin size={18} className="text-primary" />
              <span className="font-medium text-white">Supported Networks</span>
            </div>
            <ul className="space-y-3 text-sm">
              <li className="flex justify-between items-center">
                <span className="text-muted-foreground">Bitcoin (BTC)</span>
                <span className="text-white text-xs bg-white/5 px-2 py-1 rounded-md">~10 min</span>
              </li>
              <li className="flex justify-between items-center">
                <span className="text-muted-foreground">Ethereum (ETH)</span>
                <span className="text-white text-xs bg-white/5 px-2 py-1 rounded-md">~5 min</span>
              </li>
              <li className="flex justify-between items-center">
                <span className="text-muted-foreground">Litecoin (LTC)</span>
                <span className="text-white text-xs bg-white/5 px-2 py-1 rounded-md">~2 min</span>
              </li>
            </ul>
            <div className="mt-4 pt-4 border-t border-white/5">
              <p className="text-xs text-muted-foreground">Only on-chain crypto withdrawals are supported. No fiat payouts.</p>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <span className="font-medium text-white">Recent Withdrawals</span>
            </div>
            {recentRequests.length === 0 ? (
              <p className="text-sm text-muted-foreground">No withdrawals yet.</p>
            ) : (
              <div className="space-y-4">
                {recentRequests.map(req => (
                  <div key={req.id} className="flex items-center justify-between pb-3 border-b border-white/5 last:border-0 last:pb-0">
                    <div>
                      <p className="text-sm font-medium text-white flex items-center gap-1.5">
                        {CRYPTO_LABELS[req.method] ?? req.method}
                      </p>
                      <p className="text-xs text-muted-foreground font-mono">
                        {req.wallet.substring(0, 8)}...{req.wallet.slice(-4)}
                      </p>
                      <p className="text-xs text-muted-foreground">{formatCurrency(req.amount)}</p>
                    </div>
                    <Badge variant={req.status.toLowerCase() as any}>{req.status}</Badge>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}
