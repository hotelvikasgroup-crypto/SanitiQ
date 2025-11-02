import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Dashboard from "@/pages/dashboard";
import Ratings from "@/pages/ratings";
import Rooms from "@/pages/rooms";
import Staff from "@/pages/staff";
import QRCodes from "@/pages/qr-codes";
import RateRoom from "@/pages/rate-room";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {/* Public route for guest ratings */}
      <Route path="/rate/:roomId" component={RateRoom} />
      
      {/* Landing page for logged out users */}
      {isLoading || !isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : (
        <>
          {/* Protected admin routes */}
          <Route path="/" component={Dashboard} />
          <Route path="/ratings" component={Ratings} />
          <Route path="/rooms" component={Rooms} />
          <Route path="/staff" component={Staff} />
          <Route path="/qr-codes" component={QRCodes} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function AppContent() {
  const { isAuthenticated, isLoading } = useAuth();
  const isPublicRoute = window.location.pathname.startsWith('/rate/');

  // Custom sidebar width for better content space
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  if (isPublicRoute || isLoading || !isAuthenticated) {
    // Public pages without sidebar
    return <Router />;
  }

  // Admin pages with sidebar
  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar />
        <div className="flex flex-col flex-1 overflow-hidden">
          <header className="flex items-center justify-between p-4 border-b">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
          </header>
          <main className="flex-1 overflow-y-auto bg-background">
            <Router />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AppContent />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}
