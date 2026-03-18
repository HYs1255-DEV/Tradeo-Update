import { motion } from "framer-motion";
import { 
  useAdminUsers, 
  useWithdrawalRequests, 
  useUpdateWithdrawalStatus 
} from "@/hooks/use-dashboard-data";
import { Card, Button, Badge } from "@/components/ui/core";
import { formatCurrency } from "@/lib/utils";
import { Users, Activity, DollarSign, Clock, Check, X, ShieldAlert } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/auth-context";
import { Redirect } from "wouter";

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

export default function Admin() {
  const { user } = useAuth();
  const { data: users, isLoading: usersLoading } = useAdminUsers();
  const { data: requests, isLoading: reqLoading } = useWithdrawalRequests();
  const updateStatus = useUpdateWithdrawalStatus();
  const { toast } = useToast();

  if (user?.role !== "admin") {
    return <Redirect to="/dashboard" />;
  }

  if (usersLoading || reqLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const handleStatusUpdate = (id: string, status: "Approved" | "Rejected") => {
    updateStatus.mutate({ id, status }, {
      onSuccess: () => {
        toast({
          title: `Request ${status}`,
          description: `Withdrawal request has been marked as ${status.toLowerCase()}.`,
          variant: status === "Rejected" ? "destructive" : "default"
        });
      }
    });
  };

  const pendingRequests = requests?.filter(r => r.status === "Pending") || [];

  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8 pb-12 max-w-7xl mx-auto"
    >
      <div>
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight flex items-center gap-3">
          <ShieldAlert className="text-primary w-8 h-8" />
          Admin Panel
        </h1>
        <p className="text-muted-foreground mt-1">Manage users, view system metrics, and process cash-out requests.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <motion.div variants={itemVariants}>
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-medium text-muted-foreground">Total Users</p>
              <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-muted-foreground">
                <Users size={16} />
              </div>
            </div>
            <h3 className="text-3xl font-display font-bold text-white">156</h3>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-medium text-muted-foreground">Active Bots Global</p>
              <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-muted-foreground">
                <Activity size={16} />
              </div>
            </div>
            <h3 className="text-3xl font-display font-bold text-white">412</h3>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card className="p-6 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="flex items-center justify-between mb-4 relative z-10">
              <p className="text-sm font-medium text-primary">Revenue This Month</p>
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                <DollarSign size={16} />
              </div>
            </div>
            <h3 className="text-3xl font-display font-bold text-primary relative z-10">$18,420</h3>
          </Card>
        </motion.div>

        <motion.div variants={itemVariants}>
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm font-medium text-muted-foreground">Pending Withdrawals</p>
              <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-muted-foreground">
                <Clock size={16} />
              </div>
            </div>
            <h3 className="text-3xl font-display font-bold text-white">$5,200</h3>
          </Card>
        </motion.div>
      </div>

      <motion.section variants={itemVariants}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-display font-bold text-white tracking-tight flex items-center gap-2">
            Pending Requests
            {pendingRequests.length > 0 && (
              <Badge variant="pending" className="ml-2">{pendingRequests.length}</Badge>
            )}
          </h2>
        </div>
        <Card className="overflow-hidden">
          {pendingRequests.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              No pending withdrawal requests.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs uppercase text-muted-foreground bg-white/[0.02] border-b border-white/5">
                  <tr>
                    <th className="px-6 py-4 font-medium">User & Amount</th>
                    <th className="px-6 py-4 font-medium">Method / Wallet</th>
                    <th className="px-6 py-4 font-medium text-center">Status</th>
                    <th className="px-6 py-4 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {pendingRequests.map((req) => (
                    <tr key={req.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-medium text-white">{req.user}</div>
                        <div className="text-primary font-bold mt-1">{formatCurrency(req.amount)}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-white">{req.method}</div>
                        <div className="text-muted-foreground text-xs font-mono mt-1">{req.wallet}</div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <Badge variant="pending">{req.status}</Badge>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button 
                            variant="success" 
                            size="sm" 
                            className="h-8 w-8 p-0"
                            onClick={() => handleStatusUpdate(req.id, "Approved")}
                            disabled={updateStatus.isPending}
                          >
                            <Check size={16} />
                          </Button>
                          <Button 
                            variant="danger" 
                            size="sm" 
                            className="h-8 w-8 p-0"
                            onClick={() => handleStatusUpdate(req.id, "Rejected")}
                            disabled={updateStatus.isPending}
                          >
                            <X size={16} />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </motion.section>

      <motion.section variants={itemVariants}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-display font-bold text-white tracking-tight">System Users</h2>
        </div>
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase text-muted-foreground bg-white/[0.02] border-b border-white/5">
                <tr>
                  <th className="px-6 py-4 font-medium">User</th>
                  <th className="px-6 py-4 font-medium">Balance</th>
                  <th className="px-6 py-4 font-medium">Bots</th>
                  <th className="px-6 py-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {users?.map((u) => (
                  <tr key={u.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-white">{u.name}</span>
                        {u.status === "VIP" && <Badge variant="vip" className="px-1.5 py-0 text-[10px]">VIP</Badge>}
                      </div>
                      <div className="text-muted-foreground text-xs mt-1">{u.email}</div>
                    </td>
                    <td className="px-6 py-4 font-medium text-white">{u.balance}</td>
                    <td className="px-6 py-4 text-muted-foreground">{u.bots} Active</td>
                    <td className="px-6 py-4 text-right">
                      <Button variant="outline" size="sm" onClick={() => toast({ title: "View Profile", description: `Viewing ${u.name}'s profile` })}>
                        Manage
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </motion.section>
    </motion.div>
  );
}
