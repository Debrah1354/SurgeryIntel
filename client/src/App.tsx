import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Navigation from "@/components/layout/navigation";
import Sidebar from "@/components/layout/sidebar";
import Dashboard from "@/pages/dashboard";
import ScheduleCase from "@/pages/schedule-case";
import AdminNLP from "@/pages/admin-nlp";
import BlockchainLogs from "@/pages/blockchain-logs";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/schedule-case" component={ScheduleCase} />
      <Route path="/admin" component={AdminNLP} />
      <Route path="/blockchain" component={BlockchainLogs} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen bg-clinical">
          <Navigation />
          <div className="flex h-screen pt-16">
            <Sidebar />
            <main className="flex-1 overflow-hidden">
              <div className="h-full overflow-y-auto p-6">
                <Router />
              </div>
            </main>
          </div>
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
