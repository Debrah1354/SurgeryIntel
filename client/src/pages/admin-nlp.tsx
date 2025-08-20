import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Search, Bot, Copy, Download, Clock } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { SurgicalCaseWithDetails } from "@shared/schema";

interface NLPQueryResult {
  query: string;
  generatedSQL: string;
  results: SurgicalCaseWithDetails[];
  resultCount: number;
}

const quickQueries = [
  "Show all emergency cases",
  "Which ORs are available tomorrow?",
  "Show Dr. Johnson's schedule this week",
  "List all cardiac surgeries in the last month",
  "Find cases scheduled for today",
  "Show completed surgeries by Dr. Williams"
];

export default function AdminNLP() {
  const [query, setQuery] = useState("");
  const [queryResult, setQueryResult] = useState<NLPQueryResult | null>(null);
  const { toast } = useToast();

  const nlpMutation = useMutation({
    mutationFn: async (query: string) => {
      const response = await apiRequest("POST", "/api/admin/nlp-query", { query });
      return response.json();
    },
    onSuccess: (result: NLPQueryResult) => {
      setQueryResult(result);
      toast({
        title: "Query Processed",
        description: `Found ${result.resultCount} results for your query`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Query Failed",
        description: error.message || "Failed to process natural language query",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      nlpMutation.mutate(query.trim());
    }
  };

  const handleQuickQuery = (quickQuery: string) => {
    setQuery(quickQuery);
  };

  const copySQL = () => {
    if (queryResult?.generatedSQL) {
      navigator.clipboard.writeText(queryResult.generatedSQL);
      toast({
        title: "Copied to Clipboard",
        description: "SQL query has been copied",
      });
    }
  };

  const getUrgencyBadge = (urgency: string) => {
    const variants = {
      emergency: "destructive",
      urgent: "default",
      routine: "secondary"
    } as const;
    
    return (
      <Badge variant={variants[urgency as keyof typeof variants] || "secondary"}>
        {urgency}
      </Badge>
    );
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      completed: "default",
      in_progress: "destructive",
      scheduled: "secondary",
      cancelled: "outline"
    } as const;
    
    return (
      <Badge variant={variants[status as keyof typeof variants] || "secondary"}>
        {status.replace('_', ' ')}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Bot className="h-5 w-5" />
            <span>Admin Natural Language Interface</span>
          </CardTitle>
          <p className="text-gray-600">
            Query the surgery database using natural language - AI will convert your questions to database queries
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex space-x-4">
              <div className="flex-1">
                <Textarea
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Ask anything about the surgery database... e.g., 'Show all emergency cases scheduled for tomorrow' or 'Which surgeon has the highest case volume this month?'"
                  rows={3}
                  className="resize-none"
                />
              </div>
              <div className="flex flex-col space-y-2">
                <Button type="submit" disabled={nlpMutation.isPending || !query.trim()}>
                  <Search className="mr-2 h-4 w-4" />
                  Query
                </Button>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setQuery("")}
                >
                  Clear
                </Button>
              </div>
            </div>

            {/* Quick Query Suggestions */}
            <div>
              <p className="text-sm font-medium text-gray-700 mb-2">Quick Queries:</p>
              <div className="flex flex-wrap gap-2">
                {quickQueries.map((quickQuery, index) => (
                  <Button
                    key={index}
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleQuickQuery(quickQuery)}
                    className="text-xs"
                  >
                    {quickQuery}
                  </Button>
                ))}
              </div>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Query Results */}
      {queryResult && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Query Results</CardTitle>
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <Clock className="h-4 w-4" />
                <span>Query executed successfully</span>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Generated SQL Display */}
            <div className="bg-gray-900 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-300">Generated SQL Query:</span>
                <Button variant="ghost" size="sm" onClick={copySQL}>
                  <Copy className="h-4 w-4 mr-1" />
                  Copy
                </Button>
              </div>
              <code className="text-sm text-green-400 font-mono block">
                {queryResult.generatedSQL}
              </code>
            </div>

            {/* Results Table */}
            {queryResult.results.length > 0 ? (
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Case ID</TableHead>
                      <TableHead>Patient</TableHead>
                      <TableHead>Procedure</TableHead>
                      <TableHead>Surgeon</TableHead>
                      <TableHead>OR</TableHead>
                      <TableHead>Urgency</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Scheduled</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {queryResult.results.map((result) => (
                      <TableRow key={result.id}>
                        <TableCell className="font-medium">{result.patientId}</TableCell>
                        <TableCell>{result.patientId}</TableCell>
                        <TableCell className="capitalize">{result.procedureType.replace('_', ' ')}</TableCell>
                        <TableCell>{result.surgeon.name}</TableCell>
                        <TableCell>{result.operatingRoom?.name || "Unassigned"}</TableCell>
                        <TableCell>{getUrgencyBadge(result.urgencyLevel)}</TableCell>
                        <TableCell>{getStatusBadge(result.status)}</TableCell>
                        <TableCell>
                          {result.scheduledDate ? 
                            new Date(result.scheduledDate).toLocaleDateString() : 
                            "Not scheduled"
                          }
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                No results found for your query.
              </div>
            )}

            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-700">
                Showing <span className="font-medium">{queryResult.resultCount}</span> results for{" "}
                <span className="font-medium italic">"{queryResult.query}"</span>
              </p>
              {queryResult.results.length > 0 && (
                <Button variant="outline" size="sm">
                  <Download className="mr-2 h-4 w-4" />
                  Export Results
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
