import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { RefreshCw, Eye, Shield, Link } from "lucide-react";
import type { BlockchainLog } from "@shared/schema";

interface BlockchainData {
  logs: BlockchainLog[];
  stats: {
    totalBlocks: number;
    totalTransactions: number;
    lastBlockTime: number;
    avgBlockTime: number;
  };
}

export default function BlockchainLogs() {
  const [limit, setLimit] = useState(20);

  const { data: blockchainData, isLoading, refetch } = useQuery<BlockchainData>({
    queryKey: ["/api/blockchain-logs", limit.toString()],
  });

  const getTransactionTypeBadge = (type: string) => {
    const variants = {
      CREATE_CASE: "default",
      UPDATE_CASE: "secondary",
      DELETE_CASE: "destructive",
      UPDATE_OR_STATUS: "outline",
      EMERGENCY_CASE: "destructive",
      COMPLETE_CASE: "default",
      NLP_QUERY: "secondary"
    } as const;
    
    return (
      <Badge variant={variants[type as keyof typeof variants] || "secondary"}>
        {type.replace(/_/g, ' ')}
      </Badge>
    );
  };

  const formatTimeAgo = (timestamp: string | Date) => {
    const now = new Date().getTime();
    const time = new Date(timestamp).getTime();
    const diffInMs = now - time;
    
    const seconds = Math.floor(diffInMs / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    
    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return `${seconds}s ago`;
  };

  const formatDuration = (ms: number) => {
    if (ms < 1000) return `${ms}ms`;
    if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`;
    return `${(ms / 60000).toFixed(1)}m`;
  };

  const loadMore = () => {
    setLimit(prev => prev + 20);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-32" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-20" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="flex items-center space-x-2">
                <Link className="h-5 w-5" />
                <span>Blockchain Transaction Ledger</span>
              </CardTitle>
              <p className="text-gray-600">Immutable record of all system operations and state changes</p>
            </div>
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2 bg-success/10 text-success px-3 py-1 rounded-full">
                <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
                <span className="text-sm font-medium">Live Logging</span>
              </div>
              <Button variant="outline" size="sm" onClick={() => refetch()}>
                <RefreshCw className="mr-2 h-4 w-4" />
                Refresh
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Blockchain Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="text-center p-4">
            <div className="text-2xl font-bold text-primary">
              {blockchainData?.stats.totalBlocks || 0}
            </div>
            <div className="text-sm text-gray-600">Total Blocks</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="text-center p-4">
            <div className="text-2xl font-bold text-success">
              {blockchainData?.stats.totalTransactions || 0}
            </div>
            <div className="text-sm text-gray-600">Transactions</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="text-center p-4">
            <div className="text-2xl font-bold text-warning">
              {blockchainData?.stats.lastBlockTime ? 
                formatDuration(blockchainData.stats.lastBlockTime) : 
                "0ms"
              }
            </div>
            <div className="text-sm text-gray-600">Last Block</div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="text-center p-4">
            <div className="text-2xl font-bold text-gray-800">
              {blockchainData?.stats.avgBlockTime ? 
                formatDuration(blockchainData.stats.avgBlockTime) : 
                "0ms"
              }
            </div>
            <div className="text-sm text-gray-600">Avg Block Time</div>
          </CardContent>
        </Card>
      </div>

      {/* Transaction Log */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {blockchainData?.logs.map((transaction) => (
            <div key={transaction.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-success rounded-full"></div>
                      {getTransactionTypeBadge(transaction.transactionType)}
                    </div>
                    <span className="text-xs text-gray-500">
                      {transaction.timestamp ? formatTimeAgo(transaction.timestamp) : "Unknown"}
                    </span>
                  </div>
                  
                  <p className="text-sm text-gray-700 mb-2">
                    {transaction.description}
                  </p>
                  
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div>
                      <span className="font-medium text-gray-600">Block:</span>
                      <span className="ml-1 font-mono text-primary">
                        #{transaction.blockNumber}
                      </span>
                    </div>
                    <div>
                      <span className="font-medium text-gray-600">Transaction Hash:</span>
                      <span className="ml-1 font-mono text-gray-800">
                        {transaction.transactionHash}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2 ml-4">
                  <Button variant="ghost" size="sm" title="View Details">
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm" title="Verify Hash">
                    <Shield className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}

          {/* Load More */}
          {blockchainData && blockchainData.logs.length >= limit && (
            <div className="text-center mt-6">
              <Button variant="outline" onClick={loadMore}>
                Load More Transactions
              </Button>
            </div>
          )}

          {blockchainData && blockchainData.logs.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No blockchain transactions found.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
