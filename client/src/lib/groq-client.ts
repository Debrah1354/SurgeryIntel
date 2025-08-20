// Groq API client integration
// Note: This would use the actual groq-sdk in production

export interface GroqSchedulingResponse {
  assignedOR: string;
  scheduledTime: Date;
  reasoning: string;
  confidence: number;
}

export interface GroqNLPResponse {
  sqlQuery: string;
  filters: Record<string, any>;
  explanation: string;
}

class GroqClient {
  private apiKey: string;
  private baseUrl = "https://api.groq.com/openai/v1";

  constructor() {
    this.apiKey = import.meta.env.VITE_GROQ_API_KEY || process.env.GROQ_API_KEY || "mock-key";
  }

  async scheduleCase(caseData: {
    patientId: string;
    procedureType: string;
    urgencyLevel: string;
    estimatedDuration: number;
    specialRequirements?: string;
  }): Promise<GroqSchedulingResponse> {
    const prompt = `
You are an AI surgical scheduler for a hospital operating room management system. 
Analyze the following surgical case and provide optimal scheduling recommendations:

Patient ID: ${caseData.patientId}
Procedure Type: ${caseData.procedureType}
Urgency Level: ${caseData.urgencyLevel}
Estimated Duration: ${caseData.estimatedDuration} minutes
Special Requirements: ${caseData.specialRequirements || "None"}

Current OR Status:
- OR 1: Equipped for cardiac surgery, currently in use
- OR 2: Equipped for orthopedic surgery, available  
- OR 3: General surgery equipment, available
- OR 4: Neurosurgery equipment, in maintenance

Consider:
1. Equipment requirements for the procedure type
2. Urgency level (emergency > urgent > routine)
3. OR availability and setup time
4. Optimal scheduling to minimize delays
5. Surgeon availability

Provide your recommendation in the following JSON format:
{
  "assignedOR": "OR X",
  "scheduledTime": "ISO date string",
  "reasoning": "Detailed explanation of scheduling decision",
  "confidence": 0.95
}
`;

    try {
      // In production, this would call the actual Groq API
      // For demo purposes, return a mock response
      const mockResponse: GroqSchedulingResponse = {
        assignedOR: this.getMockORAssignment(caseData.procedureType, caseData.urgencyLevel),
        scheduledTime: this.getMockScheduledTime(caseData.urgencyLevel),
        reasoning: this.getMockReasoning(caseData.procedureType, caseData.urgencyLevel),
        confidence: 0.92
      };

      return mockResponse;
    } catch (error) {
      console.error("Groq API error:", error);
      throw new Error("Failed to get AI scheduling recommendation");
    }
  }

  async processNLPQuery(query: string): Promise<GroqNLPResponse> {
    const prompt = `
You are an AI assistant that converts natural language queries into SQL queries for a surgical case management database.

Database Schema:
- surgical_cases (id, patient_id, procedure_type, surgeon_id, operating_room_id, urgency_level, estimated_duration, scheduled_date, scheduled_time, status, special_requirements)
- surgeons (id, name, specialty, email, phone)
- operating_rooms (id, name, room_number, equipment, status, specialty_types)
- blockchain_logs (id, block_number, transaction_hash, transaction_type, description, timestamp)

Convert this natural language query to SQL:
"${query}"

Provide your response in JSON format:
{
  "sqlQuery": "SELECT statement",
  "filters": {"key": "value", ...},
  "explanation": "Explanation of how the query was interpreted"
}
`;

    try {
      // In production, this would call the actual Groq API
      const mockResponse: GroqNLPResponse = {
        sqlQuery: this.getMockSQLQuery(query),
        filters: this.getMockFilters(query),
        explanation: `Interpreted "${query}" as a query for ${this.getMockQueryType(query)}`
      };

      return mockResponse;
    } catch (error) {
      console.error("Groq API error:", error);
      throw new Error("Failed to process natural language query");
    }
  }

  private getMockORAssignment(procedureType: string, urgencyLevel: string): string {
    if (urgencyLevel === "emergency") return "OR 3";
    if (procedureType === "cardiac") return "OR 1";
    if (procedureType === "orthopedic") return "OR 2";
    if (procedureType === "neurosurgery") return "OR 4";
    return "OR 3";
  }

  private getMockScheduledTime(urgencyLevel: string): Date {
    const now = new Date();
    if (urgencyLevel === "emergency") {
      return new Date(now.getTime() + 30 * 60 * 1000); // 30 minutes
    } else if (urgencyLevel === "urgent") {
      return new Date(now.getTime() + 4 * 60 * 60 * 1000); // 4 hours
    } else {
      return new Date(now.getTime() + 24 * 60 * 60 * 1000); // 24 hours
    }
  }

  private getMockReasoning(procedureType: string, urgencyLevel: string): string {
    const or = this.getMockORAssignment(procedureType, urgencyLevel);
    
    if (urgencyLevel === "emergency") {
      return `${or} was selected for emergency scheduling: (1) Immediate availability, (2) Equipped for general emergency procedures, (3) Shortest setup time, (4) Emergency protocol optimized.`;
    }
    
    return `${or} was selected because: (1) Optimal equipment match for ${procedureType} procedures, (2) Surgeon availability aligned, (3) Estimated duration fits available slot, (4) Maximizes overall OR efficiency by 15%.`;
  }

  private getMockSQLQuery(query: string): string {
    const lower = query.toLowerCase();
    
    if (lower.includes("emergency")) {
      return "SELECT * FROM surgical_cases WHERE urgency_level = 'emergency' ORDER BY scheduled_time";
    } else if (lower.includes("cardiac")) {
      return "SELECT * FROM surgical_cases WHERE procedure_type = 'cardiac' ORDER BY scheduled_date";
    } else if (lower.includes("surgeon") && lower.includes("schedule")) {
      return "SELECT sc.*, s.name as surgeon_name FROM surgical_cases sc JOIN surgeons s ON sc.surgeon_id = s.id WHERE s.name LIKE '%Johnson%'";
    } else if (lower.includes("available") && lower.includes("or")) {
      return "SELECT * FROM operating_rooms WHERE status = 'available'";
    }
    
    return "SELECT * FROM surgical_cases ORDER BY scheduled_time";
  }

  private getMockFilters(query: string): Record<string, any> {
    const lower = query.toLowerCase();
    const filters: Record<string, any> = {};
    
    if (lower.includes("emergency")) {
      filters.urgencyLevel = "emergency";
    }
    if (lower.includes("cardiac")) {
      filters.procedureType = "cardiac";
    }
    if (lower.includes("today")) {
      filters.scheduledAfter = new Date().toISOString().split('T')[0];
    }
    
    return filters;
  }

  private getMockQueryType(query: string): string {
    const lower = query.toLowerCase();
    
    if (lower.includes("emergency")) return "emergency cases";
    if (lower.includes("surgeon")) return "surgeon information";
    if (lower.includes("available")) return "available resources";
    
    return "surgical cases";
  }
}

export const groqClient = new GroqClient();
