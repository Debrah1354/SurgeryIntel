import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, Activity, Clock, Users } from "lucide-react";
import ORStatusCard from "@/components/dashboard/or-status-card";
import TimelineVisualization from "@/components/dashboard/timeline-visualization";
import type { OperatingRoomWithCurrentCase } from "@shared/schema";

interface DashboardStats {
  activeCases: number;
  activeORs: number;
  totalORs: number;
  emergencyCases: number;
  scheduledCases: number;
}

interface BlockchainStats {
  logs: any[];
  stats: {
    totalBlocks: number;
    totalTransactions: number;
    lastBlockTime: number;
    avgBlockTime: number;
  };
}

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: operatingRooms, isLoading: roomsLoading } = useQuery<OperatingRoomWithCurrentCase[]>({
    queryKey: ["/api/operating-rooms"],
  });

  const { data: blockchainData, isLoading: blockchainLoading } = useQuery<BlockchainStats>({
    queryKey: ["/api/blockchain-logs", "3"],
  });

  const formatLastUpdated = () => {
    return new Date().toLocaleTimeString();
  };

  if (statsLoading || roomsLoading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <Skeleton className="h-8 w-64 mb-2" />
            <Skeleton className="h-4 w-96" />
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Dashboard Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Operating Room Dashboard</h2>
          <p className="text-gray-600">Real-time surgical case monitoring and OR management</p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2 bg-success/10 text-success px-3 py-1 rounded-full">
            <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
            <span className="text-sm font-medium">Live</span>
          </div>
          <span className="text-sm text-gray-500">
            Last updated: {formatLastUpdated()}
          </span>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="flex items-center p-6">
            <Activity className="h-8 w-8 text-primary mr-3" />
            <div>
              <p className="text-2xl font-bold text-primary">{stats?.activeCases || 0}</p>
              <p className="text-sm text-gray-600">Active Cases</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center p-6">
            <Users className="h-8 w-8 text-success mr-3" />
            <div>
              <p className="text-2xl font-bold text-success">
                {stats?.activeORs || 0}/{stats?.totalORs || 0}
              </p>
              <p className="text-sm text-gray-600">ORs in Use</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center p-6">
            <AlertCircle className="h-8 w-8 text-danger mr-3" />
            <div>
              <p className="text-2xl font-bold text-danger">{stats?.emergencyCases || 0}</p>
              <p className="text-sm text-gray-600">Emergency Cases</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center p-6">
            <Clock className="h-8 w-8 text-warning mr-3" />
            <div>
              <p className="text-2xl font-bold text-warning">{stats?.scheduledCases || 0}</p>
              <p className="text-sm text-gray-600">Scheduled</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* OR Status Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {operatingRooms?.map((room) => (
          <ORStatusCard key={room.id} room={room} />
        ))}
      </div>

      {/* Timeline Visualization */}
      <Card>
        <CardHeader>
          <CardTitle>Today's Surgery Schedule</CardTitle>
        </CardHeader>
        <CardContent>
          <TimelineVisualization operatingRooms={operatingRooms || []} />
        </CardContent>
      </Card>

      {/* Recent Blockchain Logs */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Recent Blockchain Logs</CardTitle>
            <a href="/blockchain" className="text-sm text-primary hover:underline">
              View All
            </a>
          </div>
        </CardHeader>
        <CardContent>
          {blockchainLoading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <Skeleton key={i} className="h-16" />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {blockchainData?.logs.slice(0, 3).map((log) => (
                <div key={log.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-success rounded-full"></div>
                    <div>
                      <p className="text-sm font-medium text-gray-800">{log.description}</p>
                      <p className="text-xs text-gray-500">
                        {new Date(log.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <div className="text-xs font-mono text-gray-600">
                    {log.transactionHash.substring(0, 10)}...
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
