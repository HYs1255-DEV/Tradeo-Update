import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  MOCK_USER_STATS, MOCK_BOTS, MOCK_TRANSACTIONS,
  MOCK_ADMIN_USERS, MOCK_ALL_WITHDRAWALS, MOCK_WITHDRAWALS,
  MOCK_USER_BOTS, MOCK_NOTIFICATIONS, MOCK_BOT_ACCESS_REQUESTS,
  MOCK_ALL_BOT_REQUESTS, MOCK_DELETION_REQUESTS, MOCK_ADMIN_NOTIFICATIONS,
  MOCK_ACTIVITY_LOG, MOCK_BOT_PORTFOLIO, MOCK_ALL_PAYMENT_REQUESTS, MOCK_PAYMENT_REQUESTS,
  AVAILABLE_BOTS, TRADEO_PAYMENT_ADDRESSES,
  generateTxHash, generateWdId, calcNetworkFee,
  type CashOutRequest, type BotStrategyGroup, type BotInstance,
} from "@/lib/fake-data";

export function useDashboardStats() {
  return useQuery({ queryKey: ["dashboard-stats"], queryFn: async () => { await new Promise(r => setTimeout(r, 200)); return MOCK_USER_STATS; } });
}
export function useTradingBots() {
  return useQuery({ queryKey: ["trading-bots"], queryFn: async () => { await new Promise(r => setTimeout(r, 200)); return MOCK_BOTS; } });
}
export function useTransactions() {
  return useQuery({ queryKey: ["transactions"], queryFn: async () => { await new Promise(r => setTimeout(r, 200)); return MOCK_TRANSACTIONS; } });
}
export function useAdminUsers() {
  return useQuery({ queryKey: ["admin-users"], queryFn: async () => { await new Promise(r => setTimeout(r, 200)); return MOCK_ADMIN_USERS; } });
}
export function useWithdrawalRequests() {
  return useQuery({ queryKey: ["withdrawals"], queryFn: async () => { await new Promise(r => setTimeout(r, 200)); return [...MOCK_WITHDRAWALS]; } });
}
export function useAllWithdrawals() {
  return useQuery({ queryKey: ["all-withdrawals"], queryFn: async () => { await new Promise(r => setTimeout(r, 200)); return [...MOCK_ALL_WITHDRAWALS]; } });
}
export function useAvailableBots() {
  return useQuery({
    queryKey: ["available-bots"],
    queryFn: async () => {
      const res = await fetch("/api/bots");
      if (!res.ok) throw new Error("Failed to fetch bots");
      const data = await res.json() as Array<{
        id: number;
        name: string;
        pair: string;
        strategy: string;
        risk: string;
        price: string;
      }>;
      return data.map((b) => ({
        id: String(b.id),
        name: b.name,
        pair: b.pair,
        strategy: b.strategy,
        riskLevel: b.risk as "Low" | "Medium" | "High",
        monthlyPrice: parseFloat(b.price),
        winRate: 0,
        avgMonthlyReturn: "—",
        minDeposit: 500,
        description: "",
        category: "General",
      }));
    },
  });
}
export function useBotPortfolio() {
  return useQuery({ queryKey: ["bot-portfolio"], queryFn: async () => { await new Promise(r => setTimeout(r, 150)); return [...MOCK_BOT_PORTFOLIO]; } });
}
export function usePaymentRequests() {
  return useQuery({ queryKey: ["payment-requests"], queryFn: async () => { await new Promise(r => setTimeout(r, 150)); return [...MOCK_PAYMENT_REQUESTS]; } });
}
export function useAllPaymentRequests() {
  return useQuery({ queryKey: ["all-payment-requests"], queryFn: async () => { await new Promise(r => setTimeout(r, 150)); return [...MOCK_ALL_PAYMENT_REQUESTS]; } });
}

export function useRequestCashOut() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: CashOutRequest) => {
      await new Promise(r => setTimeout(r, 800));
      const fee = calcNetworkFee(data.amount, data.method);
      const newRequest = {
        id: generateWdId(),
        userId: "u-1",
        userName: "Alex Morgan",
        userEmail: "alex@tradeo.io",
        date: new Date().toISOString().split("T")[0],
        status: "Submitted" as const,
        amount: data.amount,
        networkFee: fee,
        finalAmount: parseFloat((data.amount - fee).toFixed(2)),
        method: data.method as "BTC" | "ETH" | "LTC" | "USDT",
        wallet: data.wallet,
        notes: data.notes,
      };
      MOCK_ALL_WITHDRAWALS.unshift(newRequest);
      MOCK_WITHDRAWALS.unshift(newRequest);
      const notifId = `n-${Date.now()}`;
      MOCK_NOTIFICATIONS.unshift({
        id: notifId,
        message: `Withdrawal ${newRequest.id} of $${data.amount.toLocaleString()} in ${data.method} submitted. Processing may take 24–48h.`,
        date: new Date().toISOString().split("T")[0],
        type: "info",
        read: false,
      });
      return newRequest;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["withdrawals"] });
      queryClient.invalidateQueries({ queryKey: ["all-withdrawals"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    }
  });
}

export function useUpdateWithdrawalStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status, adminNote }: { id: string; status: "Approved" | "Rejected" | "Sent" | "Under Review"; adminNote?: string; }) => {
      await new Promise(r => setTimeout(r, 500));
      const now = new Date();
      const dateStr = now.toISOString().split("T")[0];
      const timeStr = now.toLocaleTimeString("en-US", { hour12: false, hour: "2-digit", minute: "2-digit" });

      const updateInArray = (arr: typeof MOCK_ALL_WITHDRAWALS) => {
        const idx = arr.findIndex(w => w.id === id);
        if (idx !== -1) {
          arr[idx].status = status;
          if (adminNote) arr[idx].adminNote = adminNote;
          arr[idx].processedDate = dateStr;
          if (status === "Sent") arr[idx].txHash = generateTxHash();
          if (status === "Approved" || status === "Sent") arr[idx].txHash = arr[idx].txHash || generateTxHash();
          return arr[idx];
        }
        return null;
      };

      const updated = updateInArray(MOCK_ALL_WITHDRAWALS);
      updateInArray(MOCK_WITHDRAWALS);

      if (updated) {
        let notifMsg = "";
        let notifType: "success" | "error" | "info" = "info";
        if (status === "Approved") { notifMsg = `Withdrawal ${id} of $${updated.amount.toLocaleString()} in ${updated.method} has been approved. Funds will be sent shortly.`; notifType = "success"; }
        else if (status === "Sent") { notifMsg = `Withdrawal ${id} of $${updated.amount.toLocaleString()} in ${updated.method} has been sent to your wallet.`; notifType = "success"; }
        else if (status === "Rejected") { notifMsg = `Withdrawal ${id} of $${updated.amount.toLocaleString()} has been rejected. ${adminNote ? `Reason: ${adminNote}` : ""}`; notifType = "error"; }
        else if (status === "Under Review") { notifMsg = `Withdrawal ${id} is now under manual review by our compliance team.`; notifType = "info"; }

        if (notifMsg) MOCK_NOTIFICATIONS.unshift({ id: `n-${Date.now()}`, message: notifMsg, date: dateStr, type: notifType, read: false });

        MOCK_ACTIVITY_LOG.unshift({
          id: `al-${Date.now()}`,
          actionType: status === "Sent" ? "Withdrawal Sent" : `Withdrawal ${status}`,
          targetUser: updated.userName, targetUserId: updated.userId,
          date: `${dateStr} ${timeStr}`, result: status === "Rejected" ? "Rejected" : "Success",
          adminEmail: "admin@tradeo.io",
          details: `${status} $${updated.amount.toLocaleString()} ${updated.method} withdrawal${adminNote ? `. Note: ${adminNote}` : ""}.`,
        });
      }
      return updated;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["withdrawals"] });
      queryClient.invalidateQueries({ queryKey: ["all-withdrawals"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["activity-log"] });
    }
  });
}

export function useUserBots() {
  return useQuery({ queryKey: ["user-bots"], queryFn: async () => { await new Promise(r => setTimeout(r, 200)); return [...MOCK_USER_BOTS]; } });
}
export function useNotifications() {
  return useQuery({ queryKey: ["notifications"], queryFn: async () => { await new Promise(r => setTimeout(r, 100)); return [...MOCK_NOTIFICATIONS]; } });
}
export function useMarkAllRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => { await new Promise(r => setTimeout(r, 200)); MOCK_NOTIFICATIONS.forEach(n => n.read = true); },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["notifications"] }); }
  });
}
export function useBotAccessRequests() {
  return useQuery({ queryKey: ["bot-access-requests"], queryFn: async () => { await new Promise(r => setTimeout(r, 200)); return [...MOCK_BOT_ACCESS_REQUESTS]; } });
}
export function useAllBotRequests() {
  return useQuery({ queryKey: ["all-bot-requests"], queryFn: async () => { await new Promise(r => setTimeout(r, 200)); return [...MOCK_ALL_BOT_REQUESTS]; } });
}

export function useUpdateBotRequestStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status, adminNote }: { id: string; status: "Approved" | "Rejected"; adminNote?: string }) => {
      await new Promise(r => setTimeout(r, 400));
      const now = new Date();
      const dateStr = now.toISOString().split("T")[0];
      const timeStr = now.toLocaleTimeString("en-US", { hour12: false, hour: "2-digit", minute: "2-digit" });

      const updateArr = (arr: typeof MOCK_ALL_BOT_REQUESTS) => {
        const idx = arr.findIndex(r => r.id === id);
        if (idx !== -1) {
          arr[idx].status = status;
          if (adminNote) arr[idx].adminNote = adminNote;
          if (status === "Approved") arr[idx].assignedDate = dateStr;
          return arr[idx];
        }
        return null;
      };

      const updated = updateArr(MOCK_ALL_BOT_REQUESTS);
      updateArr(MOCK_BOT_ACCESS_REQUESTS);

      if (updated) {
        const isInstance = updated.requestType === "instance";

        if (status === "Approved" && isInstance && updated.capitalAmount) {
          const existing = MOCK_BOT_PORTFOLIO.find(g => g.name === updated.botName);
          if (existing) {
            const maxNum = Math.max(0, ...existing.instances.map(i => i.instanceNumber));
            const newInst: BotInstance = {
              instanceId: `inst-${Date.now()}`,
              instanceNumber: maxNum + 1,
              investedAmount: updated.capitalAmount,
              currentValue: updated.capitalAmount,
              profit: 0, profitPercent: 0, winRate: 0,
              status: "Active",
              entryDate: dateStr,
              lastActivity: "Just now",
              chartData: [{ t: "Now", v: updated.capitalAmount }],
            };
            existing.instances.push(newInst);
          }
        }

        let notifMsg = "";
        let notifType: "success" | "error" = "success";
        if (status === "Approved" && isInstance) {
          notifMsg = `New instance approved for ${updated.botName}. $${updated.capitalAmount?.toLocaleString()} has been allocated. Check My Bots.`;
        } else if (status === "Approved" && !isInstance) {
          notifMsg = `Bot access approved: ${updated.botName}. Payment instructions will be sent shortly.`;
        } else {
          notifMsg = `Bot request rejected: ${updated.botName}. ${adminNote || ""}`;
          notifType = "error";
        }

        MOCK_NOTIFICATIONS.unshift({ id: `n-${Date.now()}`, message: notifMsg, date: dateStr, type: notifType, read: false });
        MOCK_ACTIVITY_LOG.unshift({
          id: `al-${Date.now()}`,
          actionType: isInstance ? `Instance Request ${status}` : `Bot Request ${status}`,
          targetUser: updated.userName, targetUserId: updated.userId,
          date: `${dateStr} ${timeStr}`, result: status === "Rejected" ? "Rejected" : "Success",
          adminEmail: "admin@tradeo.io",
          details: `${status} ${updated.botName} ${isInstance ? `instance request ($${updated.capitalAmount?.toLocaleString()})` : "access request"}${adminNote ? `. Note: ${adminNote}` : ""}.`,
        });
      }
      return updated;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["all-bot-requests"] });
      queryClient.invalidateQueries({ queryKey: ["bot-access-requests"] });
      queryClient.invalidateQueries({ queryKey: ["bot-portfolio"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["activity-log"] });
    }
  });
}

export function useGeneratePaymentRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ botRequestId, userId, userName, userEmail, botName, monthlyPrice, adminNote }: {
      botRequestId: string; userId: string; userName: string; userEmail: string;
      botName: string; monthlyPrice: number; adminNote?: string;
    }) => {
      await new Promise(r => setTimeout(r, 500));
      const now = new Date();
      const dateStr = now.toISOString().split("T")[0];
      const expiryDate = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
      const payId = `PAY-${String(MOCK_ALL_PAYMENT_REQUESTS.length + 1).padStart(3, "0")}`;

      const newPayment = {
        id: payId,
        botRequestId,
        userId,
        userName,
        userEmail,
        botName,
        monthlyPrice,
        status: "AwaitingPayment" as const,
        generatedDate: dateStr,
        expiryDate,
        adminNote: adminNote || "Please complete payment to activate your bot access.",
        paymentOptions: TRADEO_PAYMENT_ADDRESSES,
      };

      MOCK_ALL_PAYMENT_REQUESTS.unshift(newPayment);
      if (userId === "u-1") MOCK_PAYMENT_REQUESTS.unshift(newPayment);

      MOCK_NOTIFICATIONS.unshift({
        id: `n-${Date.now()}`,
        message: `Payment instructions available for ${botName} — $${monthlyPrice}/mo. Complete payment to activate access. Valid until ${expiryDate}.`,
        date: dateStr, type: "info", read: false,
      });

      MOCK_ACTIVITY_LOG.unshift({
        id: `al-${Date.now()}`,
        actionType: "Payment Request Generated",
        targetUser: userName, targetUserId: userId,
        date: `${dateStr} ${now.toLocaleTimeString("en-US", { hour12: false, hour: "2-digit", minute: "2-digit" })}`,
        result: "Sent", adminEmail: "admin@tradeo.io",
        details: `Payment request generated for ${botName} ($${monthlyPrice}/mo). Valid until ${expiryDate}.`,
      });

      return newPayment;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["all-payment-requests"] });
      queryClient.invalidateQueries({ queryKey: ["payment-requests"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["activity-log"] });
    }
  });
}

export function useUpdatePaymentStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: "PaymentReceived" | "Cancelled" }) => {
      await new Promise(r => setTimeout(r, 500));
      const now = new Date();
      const dateStr = now.toISOString().split("T")[0];

      const updateArr = (arr: typeof MOCK_ALL_PAYMENT_REQUESTS) => {
        const idx = arr.findIndex(p => p.id === id);
        if (idx !== -1) { arr[idx].status = status; return arr[idx]; }
        return null;
      };
      const updated = updateArr(MOCK_ALL_PAYMENT_REQUESTS);
      updateArr(MOCK_PAYMENT_REQUESTS);

      if (updated && status === "PaymentReceived") {
        const existing = MOCK_BOT_PORTFOLIO.find(g => g.name === updated.botName);
        if (!existing) {
          const availBot = AVAILABLE_BOTS.find(b => b.name === updated.botName);
          const newGroup: BotStrategyGroup = {
            id: `sg-${Date.now()}`,
            name: updated.botName,
            pair: availBot?.pair || "—/USDT",
            strategyType: (availBot?.category as BotStrategyGroup["strategyType"]) || "Trend",
            riskLevel: availBot?.riskLevel || "Medium",
            description: availBot?.description || "",
            instances: [
              {
                instanceId: `inst-${Date.now()}`,
                instanceNumber: 1,
                investedAmount: availBot?.minDeposit || 1000,
                currentValue: availBot?.minDeposit || 1000,
                profit: 0, profitPercent: 0, winRate: 0,
                status: "Active",
                entryDate: dateStr,
                lastActivity: "Just now",
                chartData: [{ t: "Now", v: availBot?.minDeposit || 1000 }],
              },
            ],
          };
          MOCK_BOT_PORTFOLIO.push(newGroup);
        }

        MOCK_NOTIFICATIONS.unshift({
          id: `n-${Date.now()}`,
          message: `Payment confirmed for ${updated.botName}. Your bot is now active and visible in My Bots.`,
          date: dateStr, type: "success", read: false,
        });
        MOCK_ACTIVITY_LOG.unshift({
          id: `al-${Date.now()}`,
          actionType: "Payment Confirmed",
          targetUser: updated.userName, targetUserId: updated.userId,
          date: `${dateStr} ${now.toLocaleTimeString("en-US", { hour12: false, hour: "2-digit", minute: "2-digit" })}`,
          result: "Success", adminEmail: "admin@tradeo.io",
          details: `Payment received for ${updated.botName} ($${updated.monthlyPrice}/mo). Bot activated.`,
        });
      }
      return updated;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["all-payment-requests"] });
      queryClient.invalidateQueries({ queryKey: ["payment-requests"] });
      queryClient.invalidateQueries({ queryKey: ["bot-portfolio"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["activity-log"] });
    }
  });
}

export function useSubmitBotRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ botName }: { botName: string }) => {
      await new Promise(r => setTimeout(r, 700));
      const dateStr = new Date().toISOString().split("T")[0];
      const newRequest = {
        id: `r-${Date.now()}`,
        userId: "u-1", userName: "Alex Morgan", userEmail: "alex@tradeo.io",
        botName, requestDate: dateStr, status: "Pending" as const, requestType: "access" as const,
      };
      MOCK_ALL_BOT_REQUESTS.unshift(newRequest);
      MOCK_BOT_ACCESS_REQUESTS.unshift(newRequest);
      MOCK_NOTIFICATIONS.unshift({
        id: `n-${Date.now()}`,
        message: `Bot access request submitted: ${botName} is under review by our team.`,
        date: dateStr, type: "info", read: false,
      });
      return newRequest;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["all-bot-requests"] });
      queryClient.invalidateQueries({ queryKey: ["bot-access-requests"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    }
  });
}

export function useSubmitInstanceRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ botName, capitalAmount }: { botName: string; capitalAmount: number }) => {
      await new Promise(r => setTimeout(r, 900));
      const dateStr = new Date().toISOString().split("T")[0];
      const newRequest = {
        id: `r-inst-${Date.now()}`,
        userId: "u-1", userName: "Alex Morgan", userEmail: "alex@tradeo.io",
        botName, requestDate: dateStr, status: "Pending" as const,
        requestType: "instance" as const, capitalAmount,
      };
      MOCK_ALL_BOT_REQUESTS.unshift(newRequest);
      MOCK_BOT_ACCESS_REQUESTS.unshift(newRequest);
      MOCK_NOTIFICATIONS.unshift({
        id: `n-${Date.now()}`,
        message: `New instance request submitted for ${botName} ($${capitalAmount.toLocaleString()} capital). Pending admin review.`,
        date: dateStr, type: "info", read: false,
      });
      return newRequest;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["all-bot-requests"] });
      queryClient.invalidateQueries({ queryKey: ["bot-access-requests"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    }
  });
}

export function useDeletionRequests() {
  return useQuery({ queryKey: ["deletion-requests"], queryFn: async () => { await new Promise(r => setTimeout(r, 200)); return [...MOCK_DELETION_REQUESTS]; } });
}
export function useUpdateDeletionStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status, adminNote }: { id: string; status: "Approved" | "Rejected"; adminNote?: string }) => {
      await new Promise(r => setTimeout(r, 400));
      const idx = MOCK_DELETION_REQUESTS.findIndex(r => r.id === id);
      if (idx !== -1) {
        MOCK_DELETION_REQUESTS[idx].status = status;
        if (adminNote) MOCK_DELETION_REQUESTS[idx].adminNote = adminNote;
        const req = MOCK_DELETION_REQUESTS[idx];
        const notifId = `notif-del-${Date.now()}`;
        if (status === "Approved") {
          MOCK_NOTIFICATIONS.unshift({ id: notifId, type: "warning", read: false, date: new Date().toISOString().split("T")[0], message: `Your account deletion request has been approved. Your account will be permanently removed. If this was a mistake, please contact support immediately.` });
        } else {
          MOCK_NOTIFICATIONS.unshift({ id: notifId, type: "info", read: false, date: new Date().toISOString().split("T")[0], message: `Your account deletion request has been rejected${adminNote ? `: "${adminNote}"` : ". Your account remains active."}` });
        }
        MOCK_ACTIVITY_LOG.unshift({ id: `act-del-${Date.now()}`, actionType: `Account deletion ${status.toLowerCase()} for ${req.userName}`, targetUser: req.userName, targetUserId: req.userId, date: new Date().toISOString().split("T")[0], result: status === "Approved" ? "Approved" : "Rejected", adminEmail: "admin@tradeo.io" });
      }
      return MOCK_DELETION_REQUESTS[idx];
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["deletion-requests"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["activity-log"] });
    }
  });
}
export function useAdminNotifications() {
  return useQuery({ queryKey: ["admin-notifications"], queryFn: async () => { await new Promise(r => setTimeout(r, 200)); return [...MOCK_ADMIN_NOTIFICATIONS]; } });
}
export function useActivityLog() {
  return useQuery({ queryKey: ["activity-log"], queryFn: async () => { await new Promise(r => setTimeout(r, 200)); return [...MOCK_ACTIVITY_LOG]; } });
}
export function useSubmitDeletionRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (reason: string) => {
      await new Promise(r => setTimeout(r, 600));
      const newReq = { id: `d-${Date.now()}`, userId: "u-1", userName: "Alex Morgan", userEmail: "alex@tradeo.io", requestDate: new Date().toISOString().split("T")[0], status: "Pending" as const, reason };
      MOCK_DELETION_REQUESTS.unshift(newReq);
      return newReq;
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["deletion-requests"] }); }
  });
}
