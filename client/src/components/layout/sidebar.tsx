import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Activity, CalendarPlus, Users, Building, Bot, Link as LinkIcon, AlertCircle } from "lucide-react";
import { Link, useLocation } from "wouter";

interface DashboardStats {
  activeCases: number;
  activeORs: number;
  totalORs: number;
  emergencyCases: number;
  scheduledCases: number;
}

export default function Sidebar() {
  const [location] = useLocation();

  const { data: stats, isLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });

  const navItems = [
    { href: "/dashboard", icon: Activity, label: "Dashboard" },
    { href: "/schedule-case", icon: CalendarPlus, label: "Schedule Case" },
    { href: "/admin", icon: Bot, label: "Admin NLP" },
    { href: "/blockchain", icon: LinkIcon, label: "Blockchain Logs" },
  ];

  return (
    <div className="w-64 bg-white shadow-lg border-r border-gray-200">
      <div className="h-full px-3 py-4 overflow-y-auto">
        <div className="space-y-6">
          {/* Quick Stats */}
          <Card>
            <CardContent className="p-4">
              <h3 className="text-sm font-semibold text-gray-600 mb-3">Today's Overview</h3>
              {isLoading ? (
                <div className="space-y-2">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="flex justify-between items-center">
                      <Skeleton className="h-4 w-20" />
                      <Skeleton className="h-4 w-8" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Active Cases</span>
                    <Badge variant="default">{stats?.activeCases || 0}</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">ORs in Use</span>
                    <Badge variant="secondary">
                      {stats?.activeORs || 0}/{stats?.totalORs || 0}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Emergency Cases</span>
                    <Badge variant="destructive" className="flex items-center space-x-1">
                      <AlertCircle className="h-3 w-3" />
                      <span>{stats?.emergencyCases || 0}</span>
                    </Badge>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Navigation Menu */}
          <ul className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location === item.href;
              
              return (
                <li key={item.href}>
                  <Link href={item.href}>
                    <div className={`flex items-center p-2 rounded-lg group cursor-pointer transition-colors ${
                      isActive 
                        ? "text-primary bg-blue-50" 
                        : "text-gray-700 hover:bg-gray-100"
                    }`}>
                      <Icon className="w-5 h-5 mr-3" />
                      <span>{item.label}</span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}
