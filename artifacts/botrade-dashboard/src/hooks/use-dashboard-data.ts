import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  MOCK_USER_STATS, 
  MOCK_BOTS, 
  MOCK_TRANSACTIONS, 
  MOCK_USERS, 
  MOCK_WITHDRAWALS,
  MOCK_USER_BOTS,
  MOCK_NOTIFICATIONS,
  MOCK_BOT_ACCESS_REQUESTS,
  CashOutRequest,
  delay
} from "@/lib/fake-data";

export function useDashboardStats() {
  return useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: async () => {
      await delay(200);
      return MOCK_USER_STATS;
    },
  });
}

export function useTradingBots() {
  return useQuery({
    queryKey: ["trading-bots"],
    queryFn: async () => {
      await delay(200);
      return MOCK_BOTS;
    },
  });
}

export function useTransactions() {
  return useQuery({
    queryKey: ["transactions"],
    queryFn: async () => {
      await delay(200);
      return MOCK_TRANSACTIONS;
    },
  });
}

export function useAdminUsers() {
  return useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => {
      await delay(200);
      return MOCK_USERS;
    },
  });
}

export function useWithdrawalRequests() {
  return useQuery({
    queryKey: ["withdrawals"],
    queryFn: async () => {
      await delay(200);
      return [...MOCK_WITHDRAWALS];
    },
  });
}

export function useRequestCashOut() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: CashOutRequest) => {
      await delay(600); // simulate API call for realism
      const newRequest = {
        ...data,
        id: `w-${Date.now()}`,
        user: "Alex Morgan", // Mocking current user
        date: new Date().toISOString().split('T')[0],
        status: "Pending" as const
      };
      MOCK_WITHDRAWALS.unshift(newRequest);
      return newRequest;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["withdrawals"] });
    }
  });
}

export function useUpdateWithdrawalStatus() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, status }: { id: string, status: "Approved" | "Rejected" }) => {
      await delay(400); // simulate API call
      const index = MOCK_WITHDRAWALS.findIndex(w => w.id === id);
      if (index !== -1) {
        MOCK_WITHDRAWALS[index].status = status;
      }
      return MOCK_WITHDRAWALS[index];
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["withdrawals"] });
    }
  });
}

export function useUserBots() {
  return useQuery({
    queryKey: ["user-bots"],
    queryFn: async () => {
      await delay(200);
      return [...MOCK_USER_BOTS];
    },
  });
}

export function useNotifications() {
  return useQuery({
    queryKey: ["notifications"],
    queryFn: async () => {
      await delay(100);
      return [...MOCK_NOTIFICATIONS];
    },
  });
}

export function useMarkAllRead() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      await delay(200);
      MOCK_NOTIFICATIONS.forEach(n => n.read = true);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    }
  });
}

export function useBotAccessRequests() {
  return useQuery({
    queryKey: ["bot-access-requests"],
    queryFn: async () => {
      await delay(200);
      return [...MOCK_BOT_ACCESS_REQUESTS];
    },
  });
}
