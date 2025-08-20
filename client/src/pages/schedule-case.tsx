import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { CalendarCheck, Brain, Loader2 } from "lucide-react";
import { insertSurgicalCaseSchema } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import ExplainableAITooltip from "@/components/shared/explainable-ai-tooltip";
import type { Surgeon, InsertSurgicalCase } from "@shared/schema";

interface SchedulingResult {
  case: any;
  aiResponse: {
    assignedOR: string;
    scheduledTime: string;
    reasoning: string;
  };
}

export default function ScheduleCase() {
  const [schedulingResult, setSchedulingResult] = useState<SchedulingResult | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: surgeons } = useQuery<Surgeon[]>({
    queryKey: ["/api/surgeons"],
  });

  const form = useForm<InsertSurgicalCase>({
    resolver: zodResolver(insertSurgicalCaseSchema),
    defaultValues: {
      patientId: "",
      procedureType: "general",
      surgeonId: "",
      urgencyLevel: "routine",
      estimatedDuration: 120,
      specialRequirements: "",
    },
  });

  const scheduleCaseMutation = useMutation({
    mutationFn: async (data: InsertSurgicalCase) => {
      const response = await apiRequest("POST", "/api/surgical-cases", data);
      return response.json();
    },
    onSuccess: (result: SchedulingResult) => {
      setSchedulingResult(result);
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/surgical-cases"] });
      queryClient.invalidateQueries({ queryKey: ["/api/operating-rooms"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      
      toast({
        title: "Case Scheduled Successfully",
        description: `Patient ${result.case.patientId} has been scheduled in ${result.aiResponse.assignedOR}`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Scheduling Failed",
        description: error.message || "Failed to schedule surgical case",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertSurgicalCase) => {
    scheduleCaseMutation.mutate(data);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <CalendarCheck className="h-5 w-5" />
            <span>Schedule Surgical Case</span>
          </CardTitle>
          <p className="text-gray-600">Create a new surgical case and let AI optimize the scheduling</p>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="patientId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Patient ID</FormLabel>
                      <FormControl>
                        <Input placeholder="P-2024-###" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="procedureType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Procedure Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select Procedure" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="cardiac">Cardiac Surgery</SelectItem>
                          <SelectItem value="orthopedic">Orthopedic Surgery</SelectItem>
                          <SelectItem value="neurosurgery">Neurosurgery</SelectItem>
                          <SelectItem value="general">General Surgery</SelectItem>
                          <SelectItem value="emergency">Emergency Procedure</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="surgeonId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Assigned Surgeon</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select Surgeon" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {surgeons?.map((surgeon) => (
                            <SelectItem key={surgeon.id} value={surgeon.id}>
                              {surgeon.name} - {surgeon.specialty}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="urgencyLevel"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Urgency Level</FormLabel>
                      <FormControl>
                        <RadioGroup
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          className="flex space-x-4"
                        >
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="routine" id="routine" />
                            <label htmlFor="routine" className="text-sm">Routine</label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="urgent" id="urgent" />
                            <label htmlFor="urgent" className="text-sm">Urgent</label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="emergency" id="emergency" />
                            <label htmlFor="emergency" className="text-sm">Emergency</label>
                          </div>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="estimatedDuration"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Estimated Duration (minutes)</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min="30"
                          max="720"
                          step="30"
                          {...field}
                          onChange={(e) => field.onChange(parseInt(e.target.value))}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="specialRequirements"
                  render={({ field }) => (
                    <FormItem className="md:col-span-2">
                      <FormLabel>Special Requirements</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Special equipment, prep requirements, etc."
                          rows={3}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="border-t border-gray-200 pt-6">
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <Brain className="h-4 w-4 text-primary" />
                    <span>AI will optimize scheduling and OR assignment</span>
                  </div>
                  <div className="flex space-x-3">
                    <Button type="button" variant="outline" onClick={() => form.reset()}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={scheduleCaseMutation.isPending}>
                      {scheduleCaseMutation.isPending && (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      )}
                      <CalendarCheck className="mr-2 h-4 w-4" />
                      Schedule with AI
                    </Button>
                  </div>
                </div>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>

      {/* AI Scheduling Result */}
      {schedulingResult && (
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-start space-x-4">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-success rounded-full flex items-center justify-center">
                  <CalendarCheck className="h-4 w-4 text-white" />
                </div>
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">AI Scheduling Complete</h3>
                <div className="bg-gray-50 rounded-lg p-4 mb-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-sm font-medium text-gray-600">Assigned OR:</span>
                      <Badge variant="default" className="ml-2">
                        {schedulingResult.aiResponse.assignedOR}
                      </Badge>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-600">Scheduled Time:</span>
                      <span className="ml-2 text-sm font-bold text-gray-800">
                        {new Date(schedulingResult.aiResponse.scheduledTime).toLocaleString()}
                      </span>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-600">Expected Duration:</span>
                      <span className="ml-2 text-sm font-bold text-gray-800">
                        {schedulingResult.case.estimatedDuration} minutes
                      </span>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-600">Case ID:</span>
                      <span className="ml-2 text-sm font-bold text-gray-800">
                        {schedulingResult.case.patientId}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="bg-blue-50 border-l-4 border-primary p-4">
                  <h4 className="font-medium text-primary mb-2 flex items-center">
                    <Brain className="mr-2 h-4 w-4" />
                    AI Scheduling Reasoning
                    <ExplainableAITooltip reasoning={schedulingResult.aiResponse.reasoning} />
                  </h4>
                  <p className="text-sm text-gray-700">
                    {schedulingResult.aiResponse.reasoning}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
