import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Clock, User, Building } from "lucide-react";
import ExplainableAITooltip from "@/components/shared/explainable-ai-tooltip";
import type { OperatingRoomWithCurrentCase } from "@shared/schema";

interface ORStatusCardProps {
  room: OperatingRoomWithCurrentCase;
}

export default function ORStatusCard({ room }: ORStatusCardProps) {
  const getStatusBadge = (status: string) => {
    const variants = {
      in_use: { variant: "default" as const, label: "In Use", color: "bg-success" },
      setup: { variant: "secondary" as const, label: "Setup", color: "bg-warning" },
      available: { variant: "outline" as const, label: "Available", color: "bg-gray-500" },
      maintenance: { variant: "destructive" as const, label: "Maintenance", color: "bg-danger" },
    };
    
    const config = variants[status as keyof typeof variants] || variants.available;
    
    return (
      <Badge variant={config.variant} className="flex items-center space-x-1">
        <div className={`w-1.5 h-1.5 ${config.color} rounded-full ${status === 'in_use' ? 'animate-pulse' : ''}`}></div>
        <span>{config.label}</span>
      </Badge>
    );
  };

  const calculateProgress = () => {
    if (!room.currentCase) return 0;
    
    const now = new Date();
    const startTime = room.currentCase.actualStartTime || room.currentCase.scheduledTime;
    const estimatedDuration = room.currentCase.estimatedDuration;
    
    if (!startTime) return 0;
    
    const elapsedMinutes = (now.getTime() - new Date(startTime).getTime()) / (1000 * 60);
    const progress = Math.min((elapsedMinutes / estimatedDuration) * 100, 100);
    
    return Math.max(progress, 0);
  };

  const formatTimeRemaining = () => {
    if (!room.currentCase) return "";
    
    const now = new Date();
    const startTime = room.currentCase.actualStartTime || room.currentCase.scheduledTime;
    const estimatedDuration = room.currentCase.estimatedDuration;
    
    if (!startTime) return "";
    
    const elapsedMinutes = (now.getTime() - new Date(startTime).getTime()) / (1000 * 60);
    const remainingMinutes = Math.max(estimatedDuration - elapsedMinutes, 0);
    
    const hours = Math.floor(remainingMinutes / 60);
    const minutes = Math.floor(remainingMinutes % 60);
    
    if (hours > 0) {
      return `${hours}h ${minutes}m remaining`;
    }
    return `${minutes}m remaining`;
  };

  const renderCurrentCase = () => {
    if (!room.currentCase) {
      if (room.nextCase) {
        return (
          <div className="text-sm text-gray-600 space-y-1">
            <p><strong>Next:</strong> {room.nextCase.patientId}</p>
            <p><strong>Procedure:</strong> {room.nextCase.procedureType}</p>
            <p><strong>Surgeon:</strong> {room.nextCase.surgeon.name}</p>
            <p className="text-primary font-medium">
              {room.nextCase.scheduledTime ? 
                `Scheduled: ${new Date(room.nextCase.scheduledTime).toLocaleTimeString()}` :
                "Awaiting schedule"
              }
            </p>
          </div>
        );
      }
      
      return (
        <div className="text-sm text-gray-600 space-y-1">
          <p>Ready for scheduling</p>
          <p className="text-success font-medium">Available now</p>
        </div>
      );
    }

    const progress = calculateProgress();
    
    return (
      <div className="text-sm text-gray-600 space-y-1">
        <p><strong>Patient:</strong> {room.currentCase.patientId}</p>
        <p><strong>Procedure:</strong> {room.currentCase.procedureType}</p>
        <p><strong>Surgeon:</strong> {room.currentCase.surgeon.name}</p>
        
        <div className="flex justify-between items-center mt-2">
          <span>Progress:</span>
          <span className="text-primary font-medium">
            {formatTimeRemaining()}
          </span>
        </div>
        
        <Progress value={progress} className="w-full h-2" />
        
        {room.currentCase.aiSchedulingReasoning && (
          <div className="flex items-center mt-2">
            <ExplainableAITooltip reasoning={room.currentCase.aiSchedulingReasoning} />
          </div>
        )}
      </div>
    );
  };

  return (
    <Card className="h-full">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-2">
            <Building className="h-4 w-4 text-gray-600" />
            <h3 className="font-semibold text-gray-800">{room.name}</h3>
          </div>
          {getStatusBadge(room.status)}
        </div>
        
        {renderCurrentCase()}
      </CardContent>
    </Card>
  );
}
