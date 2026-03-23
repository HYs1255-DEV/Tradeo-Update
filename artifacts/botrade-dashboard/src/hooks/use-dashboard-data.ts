import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { type CashOutRequest, type BotStrategyGroup, type BotInstance } from "@/lib/fake-data";

async function api<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`/api${path}`, {
    credentials: "include",
    ...options,
    headers: { "Content-Type": "application/json", ...(options?.headers ?? {}) },
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Request failed" }));
    throw new Error((err as any).error ?? "Request failed");
  }
  return res.json() as Promise<T>;
}

// Invalidate all user-facing data that may have changed after a bot action
function invalidateUserData(queryClient: ReturnType<typeof useQueryClient>) {
  queryClient.invalidateQueries({ queryKey: ["bot-portfolio"] });
  queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
  queryClient.invalidateQueries({ queryKey: ["trading-bots"] });
  queryClient.invalidateQueries({ queryKey: ["user-profile"] });
  queryClient.invalidateQueries({ queryKey: ["notifications"] });
  queryClient.invalidateQueries({ queryKey: ["available-bots"] });
  queryClient.invalidateQueries({ queryKey: ["bot-access-requests"] });
}

// Invalidate all admin-side views
function invalidateAdminData(queryClient: ReturnType<typeof useQueryClient>) {
  queryClient.invalidateQueries({ queryKey: ["all-bot-requests"] });
  queryClient.invalidateQueries({ queryKey: ["admin-users"] });
  queryClient.invalidateQueries({ queryKey: ["activity-log"] });
  queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
}

// ─── User queries ──────────────────────────────────────────────────────────────

export function useDashboardStats() {
  return useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: () => api<{
      balance: number;
      availableBalance: number;
      lockedBalance: number;
      totalBalance: number;
      activeBots: number;
      totalAllocatedCapital: number;
      totalRealizedProfit: number;
      totalUnrealizedProfit: number;
      totalProfit: number;
      winRate: number;
    }>("/user/stats"),
  });
}

export function useUserProfile() {
  return useQuery({
    queryKey: ["user-profile"],
    queryFn: () => api<{
      id: number;
      email: string;
      displayName: string;
      role: string;
      balance: number;
      availableBalance: number;
      lockedBalance: number;
      totalBalance: number;
      accessLevel: string;
      status: string;
    }>("/user/profile"),
  });
}

export function useWalletTransactions() {
  return useQuery({
    queryKey: ["wallet-transactions"],
    queryFn: () => api<Array<{
      id: number;
      type: string;
      direction: string;
      amount: number;
      balanceBeforeAvailable: number;
      balanceAfterAvailable: number;
      balanceBeforeLocked: number;
      balanceAfterLocked: number;
      referenceType: string | null;
      referenceId: string | null;
      description: string;
      createdAt: string;
    }>>("/user/wallet/transactions"),
  });
}

export function useAdminFinanceTransactions(userId?: string) {
  return useQuery({
    queryKey: ["admin-finance-transactions", userId],
    queryFn: () => api<any[]>(`/admin/finance/transactions${userId ? `?userId=${userId}` : ""}`),
  });
}

export function useTradingBots() {
  return useQuery({
    queryKey: ["trading-bots"],
    queryFn: () => api<Array<{ id: string; name: string; pair: string; status: string; profit: number; profitPercent: number; tradesToday: number; winRate: number; chartData: { day: string; value: number }[] }>>("/user/bots"),
  });
}

export function useTransactions() {
  return useQuery({
    queryKey: ["transactions"],
    queryFn: () => api<Array<{ id: string; date: string; bot: string; pair: string; type: string; amount: string; pnl: string }>>("/transactions"),
  });
}

export function useNotifications() {
  return useQuery({
    queryKey: ["notifications"],
    queryFn: () => api<Array<{ id: string; message: string; date: string; type: string; read: boolean }>>("/notifications"),
    // Notifications must always be fresh — never serve stale reads
    staleTime: 0,
    refetchOnMount: true,
  });
}

export function useMarkAllRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api("/notifications/read-all", { method: "PATCH" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}

export function useAvailableBots() {
  return useQuery({
    queryKey: ["available-bots"],
    queryFn: () => api<Array<{ id: string; name: string; pair: string; strategy: string; riskLevel: string; monthlyPrice: number; winRate: number; avgMonthlyReturn: string; minDeposit: number; description: string; category: string; vipOnly: boolean }>>("/bots"),
  });
}

export function useBotPortfolio() {
  return useQuery({
    queryKey: ["bot-portfolio"],
    queryFn: () => api<BotStrategyGroup[]>("/bot-instances"),
  });
}

export function useWithdrawalRequests() {
  return useQuery({
    queryKey: ["withdrawals"],
    queryFn: () => api<any[]>("/withdrawals"),
  });
}

export function useAllWithdrawals() {
  return useQuery({
    queryKey: ["all-withdrawals"],
    queryFn: () => api<any[]>("/admin/withdrawals"),
  });
}

export function usePaymentRequests() {
  return useQuery({
    queryKey: ["payment-requests"],
    queryFn: () => api<any[]>("/payment-requests"),
  });
}

export function useAllPaymentRequests() {
  return useQuery({
    queryKey: ["all-payment-requests"],
    queryFn: () => api<any[]>("/admin/payment-requests"),
  });
}

export function useRequestCashOut() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CashOutRequest) => api("/withdrawals", { method: "POST", body: JSON.stringify(data) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["withdrawals"] });
      queryClient.invalidateQueries({ queryKey: ["all-withdrawals"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      queryClient.invalidateQueries({ queryKey: ["user-profile"] });
    },
  });
}

export function useDeposits() {
  return useQuery({
    queryKey: ["deposits"],
    queryFn: () => api<{ deposits: any[]; paymentAddresses: any[] }>("/deposits"),
  });
}

export function useRequestDeposit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { amount: number; method: string; txHash?: string }) =>
      api("/deposits", { method: "POST", body: JSON.stringify(data) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["deposits"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
    },
  });
}

export function useAdminDeposits() {
  return useQuery({
    queryKey: ["admin-deposits"],
    queryFn: () => api<any[]>("/deposits/admin"),
  });
}

export function useAdminProcessDeposit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status, adminNote }: { id: string; status: string; adminNote?: string }) =>
      api(`/deposits/admin/${id}`, { method: "PATCH", body: JSON.stringify({ status, adminNote }) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-deposits"] });
      queryClient.invalidateQueries({ queryKey: ["all-withdrawals"] });
    },
  });
}

export function useBotAccessRequests() {
  return useQuery({
    queryKey: ["bot-access-requests"],
    queryFn: () => api<any[]>("/bot-requests"),
  });
}

export function useAllBotAccessRequests() {
  return useQuery({
    queryKey: ["all-bot-requests"],
    queryFn: () => api<any[]>("/admin/bot-requests"),
  });
}

export function useSubmitBotRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { botName: string; requestType?: string }) => api("/bot-requests", { method: "POST", body: JSON.stringify(data) }),
    onSuccess: () => {
      // User-side: request history + marketplace pending state
      queryClient.invalidateQueries({ queryKey: ["bot-access-requests"] });
      queryClient.invalidateQueries({ queryKey: ["available-bots"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      // Admin-side: new request should appear immediately in admin view
      queryClient.invalidateQueries({ queryKey: ["all-bot-requests"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
    },
  });
}

export function useSubmitInstanceRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { botName: string; capitalAmount: number }) => api("/bot-requests", { method: "POST", body: JSON.stringify({ ...data, requestType: "instance" }) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bot-access-requests"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["all-bot-requests"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
    },
  });
}

export function useAdminUsers() {
  return useQuery({
    queryKey: ["admin-users"],
    queryFn: () => api<any[]>("/admin/users"),
  });
}

export function useUpdateAdminUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string; status?: string; accessLevel?: string; creditAmount?: number; debitAmount?: number; creditNote?: string; debitNote?: string }) => api(`/admin/users/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      queryClient.invalidateQueries({ queryKey: ["activity-log"] });
      // If a user's profile was edited, their own views must refresh
      queryClient.invalidateQueries({ queryKey: ["user-profile"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
    },
  });
}

export function useUpdateWithdrawalStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string; status: string; adminNote?: string; txHash?: string; rejectionReason?: string }) => api(`/admin/withdrawals/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["all-withdrawals"] });
      queryClient.invalidateQueries({ queryKey: ["withdrawals"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["activity-log"] });
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      queryClient.invalidateQueries({ queryKey: ["user-profile"] });
    },
  });
}

export function useApproveBotRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, adminNote }: { id: string; adminNote?: string }) => api(`/admin/bot-requests/${id}`, { method: "PATCH", body: JSON.stringify({ status: "Approved", adminNote }) }),
    onSuccess: () => {
      // Admin views
      invalidateAdminData(queryClient);
      queryClient.invalidateQueries({ queryKey: ["all-bot-requests"] });
      // User views — all of these change after a bot is approved
      invalidateUserData(queryClient);
    },
  });
}

export function useRejectBotRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, adminNote }: { id: string; adminNote?: string }) => api(`/admin/bot-requests/${id}`, { method: "PATCH", body: JSON.stringify({ status: "Rejected", adminNote }) }),
    onSuccess: () => {
      invalidateAdminData(queryClient);
      queryClient.invalidateQueries({ queryKey: ["all-bot-requests"] });
      invalidateUserData(queryClient);
    },
  });
}

export function useDeletionRequests() {
  return useQuery({
    queryKey: ["deletion-requests"],
    queryFn: () => api<any[]>("/admin/deletion-requests"),
  });
}

export function useUserDeletionRequests() {
  return useQuery({
    queryKey: ["user-deletion-requests"],
    queryFn: () => api<any[]>("/deletion-requests"),
  });
}

export function useUpdateDeletionStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status, adminNote }: { id: string; status: "Approved" | "Rejected"; adminNote?: string }) => api(`/admin/deletion-requests/${id}`, { method: "PATCH", body: JSON.stringify({ status, adminNote }) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["deletion-requests"] });
      queryClient.invalidateQueries({ queryKey: ["user-deletion-requests"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["activity-log"] });
      queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    },
  });
}

export function useSubmitDeletionRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (reason: string) => api("/deletion-requests", { method: "POST", body: JSON.stringify({ reason }) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-deletion-requests"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}

export function useGeneratePaymentRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { userId: string; botName: string; monthlyPrice: number; adminNote?: string; botRequestId?: string }) => api("/admin/payment-requests", { method: "POST", body: JSON.stringify(data) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["all-payment-requests"] });
      queryClient.invalidateQueries({ queryKey: ["payment-requests"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["activity-log"] });
      queryClient.invalidateQueries({ queryKey: ["all-bot-requests"] });
    },
  });
}

export function useUpdatePaymentStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status, adminNote }: { id: string; status: string; adminNote?: string }) => api(`/admin/payment-requests/${id}`, { method: "PATCH", body: JSON.stringify({ status, adminNote }) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["all-payment-requests"] });
      queryClient.invalidateQueries({ queryKey: ["payment-requests"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["activity-log"] });
    },
  });
}

export function useAdminNotifications() {
  return useQuery({
    queryKey: ["admin-notifications"],
    queryFn: () => api<any[]>("/admin/notifications"),
  });
}

export function useSendAdminNotification() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { title: string; message: string; type: string; recipientScope: string; recipientUserId?: string; recipientName?: string }) => api("/admin/notifications", { method: "POST", body: JSON.stringify(data) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-notifications"] });
      queryClient.invalidateQueries({ queryKey: ["activity-log"] });
      // Users receive notifications, so their notification feed must update
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
}

export function useActivityLog() {
  return useQuery({
    queryKey: ["activity-log"],
    queryFn: () => api<any[]>("/admin/activity"),
  });
}

export function useAdminStats() {
  return useQuery({
    queryKey: ["admin-stats"],
    queryFn: () => api<{
      notificationsToday: number;
      totalCapital: number;
      totalPnl: number;
      activeInstances: number;
      pausedInstances: number;
      totalInstances: number;
    }>("/admin/stats"),
  });
}

export function useAdminBotInstances() {
  return useQuery({
    queryKey: ["admin-bot-instances"],
    queryFn: () => api<any[]>("/admin/bot-instances"),
  });
}

export function useUpdateAdminBotInstance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string; status?: string; adminNote?: string; capitalAdjustment?: number; pnlAdjustment?: number }) =>
      api(`/admin/bot-instances/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-bot-instances"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });
      queryClient.invalidateQueries({ queryKey: ["activity-log"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["bot-portfolio"] });
    },
  });
}

export function useInstanceEvents(instanceId: string | null) {
  return useQuery({
    queryKey: ["instance-events", instanceId],
    queryFn: () => api<any[]>(`/bot-instances/${instanceId}/events`),
    enabled: !!instanceId,
  });
}

// ─── Market control hooks ────────────────────────────────────────────────────

export function useMarketStatus() {
  return useQuery({
    queryKey: ["market-status"],
    queryFn: () => api<{
      price: number;
      trend: number;
      volatility: number;
      speed: number;
      mode: string;
      eventImpact: number;
      activeEvent: { type: string; impact: number; endsAt: number; label: string } | null;
      tickCount: number;
      historyLen: number;
      validModes: string[];
      validEvents: string[];
    }>("/admin/market/status"),
    refetchInterval: 1000,
  });
}

export function useSetMarketTrend() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (trend: number) => api("/admin/market/set-trend", { method: "POST", body: JSON.stringify({ trend }) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["market-status"] }),
  });
}

export function useSetMarketVolatility() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (volatility: number) => api("/admin/market/set-volatility", { method: "POST", body: JSON.stringify({ volatility }) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["market-status"] }),
  });
}

export function useSetMarketSpeed() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (speed: number) => api("/admin/market/set-speed", { method: "POST", body: JSON.stringify({ speed }) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["market-status"] }),
  });
}

export function useSetMarketMode() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (mode: string) => api("/admin/market/set-mode", { method: "POST", body: JSON.stringify({ mode }) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["market-status"] }),
  });
}

export function useSetMarketPrice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (price: number) => api("/admin/market/set-price", { method: "POST", body: JSON.stringify({ price }) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["market-status"] }),
  });
}

export function useTriggerMarketEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { type: string; duration?: number }) => api("/admin/market/trigger-event", { method: "POST", body: JSON.stringify(data) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["market-status"] }),
  });
}

export function useClearMarketEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api("/admin/market/clear-event", { method: "POST" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["market-status"] }),
  });
}

// ── Compat aliases ────────────────────────────────────────────────────────────

export function useAllBotRequests() {
  return useQuery({
    queryKey: ["all-bot-requests"],
    queryFn: () => api<any[]>("/admin/bot-requests"),
  });
}

export function useUpdateBotRequestStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status, adminNote }: { id: string; status: "Approved" | "AwaitingPayment" | "Rejected"; adminNote?: string }) =>
      api(`/admin/bot-requests/${id}`, { method: "PATCH", body: JSON.stringify({ status, adminNote }) }),
    onSuccess: () => {
      invalidateAdminData(queryClient);
      queryClient.invalidateQueries({ queryKey: ["all-bot-requests"] });
      invalidateUserData(queryClient);
    },
  });
}

// ─── Bot instance mutations ────────────────────────────────────────────────────

export function usePauseResumeInstance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id }: { id: string }) => api(`/bot-instances/${id}/status`, { method: "PATCH" }),
    onMutate: async ({ id }) => {
      // Cancel any in-flight refetches so they don't overwrite optimistic update
      await queryClient.cancelQueries({ queryKey: ["bot-portfolio"] });

      // Snapshot previous value for rollback
      const previous = queryClient.getQueryData(["bot-portfolio"]);

      // Optimistically flip Active ↔ Paused in the cached portfolio
      queryClient.setQueryData(["bot-portfolio"], (old: any) => {
        if (!Array.isArray(old)) return old;
        return old.map((group: any) => ({
          ...group,
          instances: group.instances.map((inst: any) => {
            if (inst.instanceId !== id) return inst;
            const next = inst.status === "Active" ? "Paused" : "Active";
            return { ...inst, status: next };
          }),
          activeCount: group.instances.reduce((n: number, inst: any) => {
            const flipped = inst.instanceId === id
              ? (inst.status === "Active" ? "Paused" : "Active")
              : inst.status;
            return n + (flipped === "Active" ? 1 : 0);
          }, 0),
          pausedCount: group.instances.reduce((n: number, inst: any) => {
            const flipped = inst.instanceId === id
              ? (inst.status === "Active" ? "Paused" : "Active")
              : inst.status;
            return n + (flipped === "Paused" ? 1 : 0);
          }, 0),
        }));
      });

      return { previous };
    },
    onError: (_err, _vars, context: any) => {
      // Roll back on failure
      if (context?.previous !== undefined) {
        queryClient.setQueryData(["bot-portfolio"], context.previous);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bot-portfolio"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      queryClient.invalidateQueries({ queryKey: ["trading-bots"] });
    },
  });
}

export function useAddFundsToInstance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, amount }: { id: string; amount: number }) => api(`/bot-instances/${id}/funds`, { method: "PATCH", body: JSON.stringify({ amount }) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bot-portfolio"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      queryClient.invalidateQueries({ queryKey: ["trading-bots"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["user-profile"] });
    },
  });
}

export function useDeleteInstance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id }: { id: string }) => api(`/bot-instances/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bot-portfolio"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      queryClient.invalidateQueries({ queryKey: ["trading-bots"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["user-profile"] });
    },
  });
}

export function useDuplicateInstance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, amount }: { id: string; amount: number }) => api(`/bot-instances/${id}/duplicate`, { method: "POST", body: JSON.stringify({ amount }) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["bot-portfolio"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      queryClient.invalidateQueries({ queryKey: ["trading-bots"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
      queryClient.invalidateQueries({ queryKey: ["user-profile"] });
    },
  });
}
