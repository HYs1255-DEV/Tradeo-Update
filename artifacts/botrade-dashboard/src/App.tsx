import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/context/auth-context";
import { SidebarLayout } from "@/components/sidebar-layout";

import Login from "@/pages/login";
import Register from "@/pages/register";
import ForgotPassword from "@/pages/forgot-password";
import ResetPassword from "@/pages/reset-password";
import VerifyEmail from "@/pages/verify-email";
import Dashboard from "@/pages/dashboard";
import CashOut from "@/pages/cash-out";
import Settings from "@/pages/settings";
import Marketplace from "@/pages/marketplace";
import MyBots from "@/pages/my-bots";
import WithdrawalHistory from "@/pages/withdrawal-history";
import BotAccessHistory from "@/pages/bot-access-history";
import Notifications from "@/pages/notifications";
import NotFound from "@/pages/not-found";
import AdminDashboard from "@/pages/admin";
import AdminUsers from "@/pages/admin-users";
import AdminWithdrawals from "@/pages/admin-withdrawals";
import AdminBotRequests from "@/pages/admin-bot-requests";
import AdminDeletions from "@/pages/admin-deletions";
import AdminNotificationsCenter from "@/pages/admin-notifications-center";
import AdminActivityLog from "@/pages/admin-activity";
import AdminSettingsPage from "@/pages/admin-settings-page";
import AdminBotInstances from "@/pages/admin-bot-instances";
import AdminFinance from "@/pages/admin-finance";
import AdminMarketControl from "@/pages/admin-market-control";
import Deposit from "@/pages/deposit";
import AdminDeposits from "@/pages/admin-deposits";

// staleTime: 0 means data is always considered stale and will refetch when components
// mount. Cached data is still served immediately while refetch is in-flight (no flash),
// but we never serve 5-minute-old data from a different user's session.
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 0,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function ProtectedRoute({ component: Component, adminOnly = false }: { component: React.ComponentType; adminOnly?: boolean }) {
  const { isAuthenticated, isLoading, user } = useAuth();
  if (isLoading) return <div className="min-h-screen bg-background flex items-center justify-center"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  if (!isAuthenticated) return <Redirect to="/login" />;
  if (adminOnly && user?.role !== "admin") return <Redirect to="/dashboard" />;
  return <SidebarLayout><Component /></SidebarLayout>;
}

function Router() {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return null;
  return (
    <Switch>
      <Route path="/">{isAuthenticated ? <Redirect to="/dashboard" /> : <Redirect to="/login" />}</Route>
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/forgot-password" component={ForgotPassword} />
      <Route path="/reset-password" component={ResetPassword} />
      <Route path="/verify-email" component={VerifyEmail} />
      <Route path="/dashboard"><ProtectedRoute component={Dashboard} /></Route>
      <Route path="/my-bots"><ProtectedRoute component={MyBots} /></Route>
      <Route path="/cash-out"><ProtectedRoute component={CashOut} /></Route>
      <Route path="/withdrawal-history"><ProtectedRoute component={WithdrawalHistory} /></Route>
      <Route path="/bot-access-history"><ProtectedRoute component={BotAccessHistory} /></Route>
      <Route path="/notifications"><ProtectedRoute component={Notifications} /></Route>
      <Route path="/deposit"><ProtectedRoute component={Deposit} /></Route>
      <Route path="/marketplace"><ProtectedRoute component={Marketplace} /></Route>
      <Route path="/settings"><ProtectedRoute component={Settings} /></Route>
      <Route path="/admin"><ProtectedRoute component={AdminDashboard} adminOnly /></Route>
      <Route path="/admin/users"><ProtectedRoute component={AdminUsers} adminOnly /></Route>
      <Route path="/admin/withdrawals"><ProtectedRoute component={AdminWithdrawals} adminOnly /></Route>
      <Route path="/admin/bot-requests"><ProtectedRoute component={AdminBotRequests} adminOnly /></Route>
      <Route path="/admin/deletions"><ProtectedRoute component={AdminDeletions} adminOnly /></Route>
      <Route path="/admin/notifications-center"><ProtectedRoute component={AdminNotificationsCenter} adminOnly /></Route>
      <Route path="/admin/activity-log"><ProtectedRoute component={AdminActivityLog} adminOnly /></Route>
      <Route path="/admin/settings"><ProtectedRoute component={AdminSettingsPage} adminOnly /></Route>
      <Route path="/admin/bot-instances"><ProtectedRoute component={AdminBotInstances} adminOnly /></Route>
      <Route path="/admin/finance"><ProtectedRoute component={AdminFinance} adminOnly /></Route>
      <Route path="/admin/deposits"><ProtectedRoute component={AdminDeposits} adminOnly /></Route>
      <Route path="/admin/market-control"><ProtectedRoute component={AdminMarketControl} adminOnly /></Route>
      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AuthProvider>
            <Router />
            <Toaster />
          </AuthProvider>
        </WouterRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
}
