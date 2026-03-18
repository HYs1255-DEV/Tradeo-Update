import { motion } from "framer-motion";
import { useWithdrawalRequests } from "@/hooks/use-dashboard-data";
import { Card, Badge } from "@/components/ui/core";
import { formatCurrency, cn } from "@/lib/utils";
import { History, Bitcoin } from "lucide-react";

const containerVariants = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.08 } } };
const itemVariants = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 300, damping: 24 } } };

const cryptoColor: Record<string, string> = { BTC: "text-orange-400", ETH: "text-blue-400", LTC: "text-gray-300" };

export default function WithdrawalHistory() {
  const { data: withdrawals, isLoading } = useWithdrawalRequests();

  if (isLoading) return <div className="flex items-center justify-center h-[60vh]"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;

  const stats = {
    total: withdrawals?.length || 0,
    approved: withdrawals?.filter(w => w.status === "Approved").length || 0,
    pending: withdrawals?.filter(w => w.status === "Pending").length || 0,
    rejected: withdrawals?.filter(w => w.status === "Rejected").length || 0,
    totalApprovedAmount: withdrawals?.filter(w => w.status === "Approved").reduce((sum, w) => sum + w.amount, 0) || 0,
  };

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-8 pb-12 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight flex items-center gap-3">
          <History className="text-primary w-7 h-7" /> Withdrawal History
        </h1>
        <p className="text-muted-foreground mt-1">All your crypto withdrawal requests and their status.</p>
      </div>

      <motion.div variants={itemVariants} className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total Requests", value: stats.total },
          { label: "Approved", value: stats.approved, color: "text-green-400" },
          { label: "Pending", value: stats.pending, color: "text-yellow-400" },
          { label: "Rejected", value: stats.rejected, color: "text-red-400" },
        ].map(s => (
          <Card key={s.label} className="p-4">
            <p className="text-xs text-muted-foreground mb-1">{s.label}</p>
            <p className={cn("text-2xl font-display font-bold", s.color || "text-white")}>{s.value}</p>
          </Card>
        ))}
      </motion.div>

      <motion.div variants={itemVariants}>
        <Card className="overflow-hidden">
          {(!withdrawals || withdrawals.length === 0) ? (
            <div className="p-12 text-center">
              <div className="w-14 h-14 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4"><Bitcoin size={24} className="text-muted-foreground" /></div>
              <h3 className="text-lg font-bold text-white mb-1">No withdrawals yet</h3>
              <p className="text-muted-foreground text-sm">Your withdrawal history will appear here.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs uppercase text-muted-foreground bg-white/[0.02] border-b border-white/5">
                  <tr>
                    <th className="px-5 py-4 font-medium">Date</th>
                    <th className="px-5 py-4 font-medium">Crypto</th>
                    <th className="px-5 py-4 font-medium">Wallet Address</th>
                    <th className="px-5 py-4 font-medium">Amount</th>
                    <th className="px-5 py-4 font-medium">Status</th>
                    <th className="px-5 py-4 font-medium">Processed</th>
                    <th className="px-5 py-4 font-medium">Admin Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {withdrawals.map((w) => (
                    <tr key={w.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="px-5 py-4 text-muted-foreground whitespace-nowrap">{w.date}</td>
                      <td className="px-5 py-4 font-bold whitespace-nowrap">
                        <span className={cryptoColor[w.method] || "text-white"}>{w.method}</span>
                      </td>
                      <td className="px-5 py-4 text-muted-foreground font-mono text-xs">
                        {w.wallet.length > 14 ? `${w.wallet.substring(0, 7)}...${w.wallet.slice(-5)}` : w.wallet}
                      </td>
                      <td className="px-5 py-4 text-white font-semibold whitespace-nowrap">{formatCurrency(w.amount)}</td>
                      <td className="px-5 py-4">
                        <Badge variant={w.status === "Approved" ? "success" : w.status === "Rejected" ? "destructive" : "pending"}>{w.status}</Badge>
                      </td>
                      <td className="px-5 py-4 text-muted-foreground whitespace-nowrap text-xs">{w.processedDate || "—"}</td>
                      <td className="px-5 py-4 text-muted-foreground text-xs max-w-[200px]">
                        {w.adminNote ? <span className="italic">{w.adminNote}</span> : <span className="opacity-40">—</span>}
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
