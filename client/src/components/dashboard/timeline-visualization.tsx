import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import ExplainableAITooltip from "@/components/shared/explainable-ai-tooltip";
import type { OperatingRoomWithCurrentCase } from "@shared/schema";

interface TimelineVisualizationProps {
  operatingRooms: OperatingRoomWithCurrentCase[];
}

const timeSlots = [
  "08:00", "09:00", "10:00", "11:00", "12:00", 
  "13:00", "14:00", "15:00", "16:00", "17:00"
];

export default function TimelineVisualization({ operatingRooms }: TimelineVisualizationProps) {
  const getTimeSlotContent = (room: OperatingRoomWithCurrentCase, timeSlot: string) => {
    const currentHour = new Date().getHours();
    const slotHour = parseInt(timeSlot.split(':')[0]);
    
    // Show current case if it's happening now
    if (room.currentCase && room.status === "in_use" && slotHour <= currentHour && currentHour < slotHour + 2) {
      return (
        <div className="h-12 bg-success/10 border-l-4 border-success rounded px-2 py-1">
          <div className="text-xs font-medium text-success truncate">
            {room.currentCase.procedureType}
          </div>
          <div className="text-xs text-gray-600 truncate">
            {room.currentCase.surgeon.name}
          </div>
          {room.currentCase.aiSchedulingReasoning && (
            <ExplainableAITooltip reasoning={room.currentCase.aiSchedulingReasoning} />
          )}
        </div>
      );
    }
    
    // Show next case if it's scheduled for this time
    if (room.nextCase && room.nextCase.scheduledTime) {
      const scheduledHour = new Date(room.nextCase.scheduledTime).getHours();
      if (scheduledHour === slotHour) {
        return (
          <div className="h-12 bg-primary/10 border-l-4 border-primary rounded px-2 py-1">
            <div className="text-xs font-medium text-primary truncate">
              {room.nextCase.procedureType}
            </div>
            <div className="text-xs text-gray-600 truncate">
              {room.nextCase.surgeon.name}
            </div>
            {room.nextCase.aiSchedulingReasoning && (
              <ExplainableAITooltip reasoning={room.nextCase.aiSchedulingReasoning} />
            )}
          </div>
        );
      }
    }
    
    // Show setup state
    if (room.status === "setup" && slotHour === currentHour) {
      return (
        <div className="h-12 bg-warning/10 border-l-4 border-warning rounded px-2 py-1">
          <div className="text-xs font-medium text-warning">Setup</div>
          <div className="text-xs text-gray-600">
            {room.nextCase ? room.nextCase.procedureType : "Preparing"}
          </div>
        </div>
      );
    }
    
    // Show maintenance
    if (room.status === "maintenance") {
      return (
        <div className="h-12 bg-gray-100 rounded flex items-center justify-center">
          <span className="text-xs text-gray-400">Maintenance</span>
        </div>
      );
    }
    
    // Available slot
    return (
      <div className="h-12 bg-gray-100 rounded flex items-center justify-center">
        <span className="text-xs text-gray-400">Available</span>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div className="flex space-x-2">
          <Button variant="default" size="sm">Today</Button>
          <Button variant="outline" size="sm">Tomorrow</Button>
          <Button variant="outline" size="sm">Week</Button>
        </div>
      </div>
      
      {/* Timeline Header */}
      <div className="flex border-b border-gray-200 pb-2">
        <div className="w-20 text-xs font-medium text-gray-500">Time</div>
        <div className="flex-1 grid gap-4" style={{ gridTemplateColumns: `repeat(${operatingRooms.length}, 1fr)` }}>
          {operatingRooms.map((room) => (
            <div key={room.id} className="text-xs font-medium text-gray-500 text-center">
              {room.name}
            </div>
          ))}
        </div>
      </div>

      {/* Timeline Content */}
      <div className="space-y-2">
        {timeSlots.map((timeSlot) => (
          <div key={timeSlot} className="flex items-center">
            <div className="w-20 text-xs text-gray-500">{timeSlot}</div>
            <div className="flex-1 grid gap-4" style={{ gridTemplateColumns: `repeat(${operatingRooms.length}, 1fr)` }}>
              {operatingRooms.map((room) => (
                <div key={`${room.id}-${timeSlot}`}>
                  {getTimeSlotContent(room, timeSlot)}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      
      {/* Legend */}
      <div className="flex flex-wrap gap-4 text-xs pt-4 border-t border-gray-200">
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-success/20 border-l-2 border-success"></div>
          <span>In Progress</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-primary/20 border-l-2 border-primary"></div>
          <span>Scheduled</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-warning/20 border-l-2 border-warning"></div>
          <span>Setup</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-gray-100"></div>
          <span>Available</span>
        </div>
      </div>
    </div>
  );
}
