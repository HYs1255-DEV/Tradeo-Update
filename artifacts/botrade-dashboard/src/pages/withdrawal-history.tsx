import { motion } from "framer-motion";
import { useWithdrawalRequests } from "@/hooks/use-dashboard-data";
import { Card, Badge } from "@/components/ui/core";
import { formatCurrency, cn } from "@/lib/utils";

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

export default function WithdrawalHistory() {
  const { data: withdrawals, isLoading } = useWithdrawalRequests();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8 pb-12 max-w-6xl mx-auto"
    >
      <div>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">Withdrawal History</h1>
        <p className="text-muted-foreground mt-1">Track your past and pending crypto withdrawals.</p>
      </div>

      <motion.div variants={itemVariants}>
        <Card className="overflow-hidden">
          {(!withdrawals || withdrawals.length === 0) ? (
            <div className="p-8 text-center flex flex-col items-center justify-center">
              <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4">
                <span className="text-2xl">💸</span>
              </div>
              <h3 className="text-lg font-bold text-white mb-2">No withdrawals yet</h3>
              <p className="text-muted-foreground text-sm max-w-sm">
                When you request a cash out, your withdrawal history will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs uppercase text-muted-foreground bg-white/[0.02] border-b border-white/5">
                  <tr>
                    <th className="px-6 py-4 font-medium">Date</th>
                    <th className="px-6 py-4 font-medium">Crypto</th>
                    <th className="px-6 py-4 font-medium">Wallet Address</th>
                    <th className="px-6 py-4 font-medium">Amount</th>
                    <th className="px-6 py-4 font-medium text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {withdrawals.map((w) => (
                    <tr key={w.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="px-6 py-4 text-muted-foreground">{w.date}</td>
                      <td className="px-6 py-4 text-white font-medium">{w.method}</td>
                      <td className="px-6 py-4 text-muted-foreground font-mono">
                        {w.wallet.length > 10 
                          ? `${w.wallet.substring(0, 6)}...${w.wallet.slice(-4)}`
                          : w.wallet}
                      </td>
                      <td className="px-6 py-4 text-white font-medium">{formatCurrency(w.amount)}</td>
                      <td className="px-6 py-4 text-right">
                        <Badge variant={w.status.toLowerCase() as any}>
                          {w.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </motion.div>
    </motion.div>
  );
}
