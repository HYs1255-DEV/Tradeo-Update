import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  MOCK_USER_STATS, MOCK_BOTS, MOCK_TRANSACTIONS,
  MOCK_ADMIN_USERS, MOCK_ALL_WITHDRAWALS, MOCK_WITHDRAWALS,
  MOCK_USER_BOTS, MOCK_NOTIFICATIONS, MOCK_BOT_ACCESS_REQUESTS,
  MOCK_ALL_BOT_REQUESTS, MOCK_DELETION_REQUESTS, MOCK_ADMIN_NOTIFICATIONS,
  MOCK_ACTIVITY_LOG, CashOutRequest, delay
} from "@/lib/fake-data";

export function useDashboardStats() {
  return useQuery({ queryKey: ["dashboard-stats"], queryFn: async () => { await delay(200); return MOCK_USER_STATS; } });
}
export function useTradingBots() {
  return useQuery({ queryKey: ["trading-bots"], queryFn: async () => { await delay(200); return MOCK_BOTS; } });
}
export function useTransactions() {
  return useQuery({ queryKey: ["transactions"], queryFn: async () => { await delay(200); return MOCK_TRANSACTIONS; } });
}
export function useAdminUsers() {
  return useQuery({ queryKey: ["admin-users"], queryFn: async () => { await delay(200); return MOCK_ADMIN_USERS; } });
}
export function useWithdrawalRequests() {
  return useQuery({ queryKey: ["withdrawals"], queryFn: async () => { await delay(200); return [...MOCK_WITHDRAWALS]; } });
}
export function useAllWithdrawals() {
  return useQuery({ queryKey: ["all-withdrawals"], queryFn: async () => { await delay(200); return [...MOCK_ALL_WITHDRAWALS]; } });
}
export function useRequestCashOut() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: CashOutRequest) => {
      await delay(600);
      const newRequest = { ...data, id: `w-${Date.now()}`, userId: "u-1", userName: "Alex Morgan", userEmail: "alex@tradeo.io", date: new Date().toISOString().split("T")[0], status: "Pending" as const };
      MOCK_ALL_WITHDRAWALS.unshift(newRequest);
      MOCK_WITHDRAWALS.unshift(newRequest);
      return newRequest;
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["withdrawals"] }); queryClient.invalidateQueries({ queryKey: ["all-withdrawals"] }); }
  });
}
export function useUpdateWithdrawalStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status, adminNote }: { id: string; status: "Approved" | "Rejected"; adminNote?: string }) => {
      await delay(400);
      const idx = MOCK_ALL_WITHDRAWALS.findIndex(w => w.id === id);
      if (idx !== -1) { MOCK_ALL_WITHDRAWALS[idx].status = status; if (adminNote) MOCK_ALL_WITHDRAWALS[idx].adminNote = adminNote; MOCK_ALL_WITHDRAWALS[idx].processedDate = new Date().toISOString().split("T")[0]; }
      return MOCK_ALL_WITHDRAWALS[idx];
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["withdrawals"] }); queryClient.invalidateQueries({ queryKey: ["all-withdrawals"] }); }
  });
}
export function useUserBots() {
  return useQuery({ queryKey: ["user-bots"], queryFn: async () => { await delay(200); return [...MOCK_USER_BOTS]; } });
}
export function useNotifications() {
  return useQuery({ queryKey: ["notifications"], queryFn: async () => { await delay(100); return [...MOCK_NOTIFICATIONS]; } });
}
export function useMarkAllRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => { await delay(200); MOCK_NOTIFICATIONS.forEach(n => n.read = true); },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["notifications"] }); }
  });
}
export function useBotAccessRequests() {
  return useQuery({ queryKey: ["bot-access-requests"], queryFn: async () => { await delay(200); return [...MOCK_BOT_ACCESS_REQUESTS]; } });
}
export function useAllBotRequests() {
  return useQuery({ queryKey: ["all-bot-requests"], queryFn: async () => { await delay(200); return [...MOCK_ALL_BOT_REQUESTS]; } });
}
export function useUpdateBotRequestStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status, adminNote }: { id: string; status: "Approved" | "Rejected"; adminNote?: string }) => {
      await delay(400);
      const idx = MOCK_ALL_BOT_REQUESTS.findIndex(r => r.id === id);
      if (idx !== -1) { MOCK_ALL_BOT_REQUESTS[idx].status = status; if (adminNote) MOCK_ALL_BOT_REQUESTS[idx].adminNote = adminNote; if (status === "Approved") MOCK_ALL_BOT_REQUESTS[idx].assignedDate = new Date().toISOString().split("T")[0]; }
      return MOCK_ALL_BOT_REQUESTS[idx];
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["all-bot-requests"] }); queryClient.invalidateQueries({ queryKey: ["bot-access-requests"] }); }
  });
}
export function useDeletionRequests() {
  return useQuery({ queryKey: ["deletion-requests"], queryFn: async () => { await delay(200); return [...MOCK_DELETION_REQUESTS]; } });
}
export function useUpdateDeletionStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status, adminNote }: { id: string; status: "Approved" | "Rejected"; adminNote?: string }) => {
      await delay(400);
      const idx = MOCK_DELETION_REQUESTS.findIndex(r => r.id === id);
      if (idx !== -1) { MOCK_DELETION_REQUESTS[idx].status = status; if (adminNote) MOCK_DELETION_REQUESTS[idx].adminNote = adminNote; }
      return MOCK_DELETION_REQUESTS[idx];
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["deletion-requests"] }); }
  });
}
export function useAdminNotifications() {
  return useQuery({ queryKey: ["admin-notifications"], queryFn: async () => { await delay(200); return [...MOCK_ADMIN_NOTIFICATIONS]; } });
}
export function useActivityLog() {
  return useQuery({ queryKey: ["activity-log"], queryFn: async () => { await delay(200); return [...MOCK_ACTIVITY_LOG]; } });
}
export function useSubmitDeletionRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (reason: string) => {
      await delay(600);
      const newReq = { id: `d-${Date.now()}`, userId: "u-1", userName: "Alex Morgan", userEmail: "alex@tradeo.io", requestDate: new Date().toISOString().split("T")[0], status: "Pending" as const, reason };
      MOCK_DELETION_REQUESTS.unshift(newReq);
      return newReq;
    },
    onSuccess: () => { queryClient.invalidateQueries({ queryKey: ["deletion-requests"] }); }
  });
}
