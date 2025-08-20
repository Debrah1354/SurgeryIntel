import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Info, Brain } from "lucide-react";

interface ExplainableAITooltipProps {
  reasoning: string;
  icon?: "info" | "brain";
  className?: string;
}

export default function ExplainableAITooltip({ 
  reasoning, 
  icon = "info",
  className = ""
}: ExplainableAITooltipProps) {
  const IconComponent = icon === "brain" ? Brain : Info;
  
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button className={`inline-flex items-center ${className}`}>
          <IconComponent className="h-3 w-3 text-primary cursor-help" />
        </button>
      </TooltipTrigger>
      <TooltipContent className="max-w-sm">
        <div className="space-y-2">
          <div className="flex items-center space-x-2 font-medium">
            <Brain className="h-4 w-4 text-primary" />
            <span>AI Reasoning</span>
          </div>
          <p className="text-sm">{reasoning}</p>
        </div>
      </TooltipContent>
    </Tooltip>
  );
}
