import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  MOCK_USER_STATS, MOCK_BOTS, MOCK_TRANSACTIONS,
  MOCK_ADMIN_USERS, MOCK_ALL_WITHDRAWALS, MOCK_WITHDRAWALS,
  MOCK_USER_BOTS, MOCK_NOTIFICATIONS, MOCK_BOT_ACCESS_REQUESTS,
  MOCK_ALL_BOT_REQUESTS, MOCK_DELETION_REQUESTS, MOCK_ADMIN_NOTIFICATIONS,
  MOCK_ACTIVITY_LOG,
  AVAILABLE_BOTS,
  generateTxHash, generateWdId, calcNetworkFee,
  type CashOutRequest,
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
  return useQuery({ queryKey: ["available-bots"], queryFn: async () => { await new Promise(r => setTimeout(r, 150)); return [...AVAILABLE_BOTS]; } });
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
    mutationFn: async ({
      id,
      status,
      adminNote,
    }: {
      id: string;
      status: "Approved" | "Rejected" | "Sent" | "Under Review";
      adminNote?: string;
    }) => {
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
          if (status === "Sent") {
            arr[idx].txHash = generateTxHash();
          }
          if (status === "Approved" || status === "Sent") {
            arr[idx].txHash = arr[idx].txHash || generateTxHash();
          }
          return arr[idx];
        }
        return null;
      };

      const updated = updateInArray(MOCK_ALL_WITHDRAWALS);
      updateInArray(MOCK_WITHDRAWALS);

      if (updated) {
        let notifMsg = "";
        let notifType: "success" | "error" | "info" = "info";
        if (status === "Approved") {
          notifMsg = `Withdrawal ${id} of $${updated.amount.toLocaleString()} in ${updated.method} has been approved. Funds will be sent shortly.`;
          notifType = "success";
        } else if (status === "Sent") {
          notifMsg = `Withdrawal ${id} of $${updated.amount.toLocaleString()} in ${updated.method} has been sent to your wallet.`;
          notifType = "success";
        } else if (status === "Rejected") {
          notifMsg = `Withdrawal ${id} of $${updated.amount.toLocaleString()} has been rejected. ${adminNote ? `Reason: ${adminNote}` : ""}`;
          notifType = "error";
        } else if (status === "Under Review") {
          notifMsg = `Withdrawal ${id} is now under manual review by our compliance team.`;
          notifType = "info";
        }

        if (notifMsg) {
          MOCK_NOTIFICATIONS.unshift({
            id: `n-${Date.now()}`,
            message: notifMsg,
            date: dateStr,
            type: notifType,
            read: false,
          });
        }

        MOCK_ACTIVITY_LOG.unshift({
          id: `al-${Date.now()}`,
          actionType: status === "Sent" ? "Withdrawal Sent" : `Withdrawal ${status}`,
          targetUser: updated.userName,
          targetUserId: updated.userId,
          date: `${dateStr} ${timeStr}`,
          result: status === "Rejected" ? "Rejected" : "Success",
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
        const notifMsg = status === "Approved"
          ? `Bot access approved: ${updated.botName} is now active on your account.`
          : `Bot access rejected: ${updated.botName}. ${adminNote || ""}`;

        MOCK_NOTIFICATIONS.unshift({
          id: `n-${Date.now()}`,
          message: notifMsg,
          date: dateStr,
          type: status === "Approved" ? "success" : "error",
          read: false,
        });

        MOCK_ACTIVITY_LOG.unshift({
          id: `al-${Date.now()}`,
          actionType: `Bot Request ${status}`,
          targetUser: updated.userName,
          targetUserId: updated.userId,
          date: `${dateStr} ${timeStr}`,
          result: status === "Rejected" ? "Rejected" : "Success",
          adminEmail: "admin@tradeo.io",
          details: `${status} ${updated.botName} request${adminNote ? `. Note: ${adminNote}` : ""}.`,
        });
      }

      return updated;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["all-bot-requests"] });
      queryClient.invalidateQueries({ queryKey: ["bot-access-requests"] });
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
        userId: "u-1",
        userName: "Alex Morgan",
        userEmail: "alex@tradeo.io",
        botName,
        requestDate: dateStr,
        status: "Pending" as const,
      };
      MOCK_ALL_BOT_REQUESTS.unshift(newRequest);
      MOCK_BOT_ACCESS_REQUESTS.unshift(newRequest);

      MOCK_NOTIFICATIONS.unshift({
        id: `n-${Date.now()}`,
        message: `Bot access request submitted: ${botName} is under review by our team.`,
        date: dateStr,
        type: "info",
        read: false,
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
        MOCK_ACTIVITY_LOG.unshift({ id: `act-del-${Date.now()}`, action: `Account deletion request ${status.toLowerCase()} for ${req.userName}`, user: "Admin", date: new Date().toISOString().split("T")[0], type: status === "Approved" ? "error" : "info" });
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
