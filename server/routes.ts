import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertSurgicalCaseSchema, insertBlockchainLogSchema } from "@shared/schema";
import { z } from "zod";
import crypto from "crypto";

// Groq API integration (mock for now, replace with actual Groq SDK)
async function callGroqAPI(prompt: string, type: "scheduling" | "nlp"): Promise<any> {
  // This would be replaced with actual Groq API calls
  // For now, return mock responses
  
  if (type === "scheduling") {
    return {
      assignedOR: "OR 2",
      scheduledTime: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
      reasoning: "OR 2 was selected because: (1) It has the required equipment for the procedure, (2) The surgeon is available at the scheduled time, (3) The duration fits the available slot, and (4) This timing optimizes overall schedule efficiency."
    };
  } else if (type === "nlp") {
    // Parse simple queries and return SQL-like filters
    const lowerPrompt = prompt.toLowerCase();
    
    let filters: any = {};
    let sqlQuery = "";
    
    if (lowerPrompt.includes("emergency")) {
      filters.urgencyLevel = "emergency";
      sqlQuery = "SELECT * FROM surgical_cases WHERE urgency_level = 'emergency'";
    } else if (lowerPrompt.includes("cardiac")) {
      filters.procedureType = "cardiac";
      sqlQuery = "SELECT * FROM surgical_cases WHERE procedure_type = 'cardiac'";
    } else if (lowerPrompt.includes("orthopedic")) {
      filters.procedureType = "orthopedic";
      sqlQuery = "SELECT * FROM surgical_cases WHERE procedure_type = 'orthopedic'";
    } else {
      sqlQuery = "SELECT * FROM surgical_cases";
    }
    
    if (lowerPrompt.includes("today")) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      filters.scheduledAfter = today;
      sqlQuery += lowerPrompt.includes("WHERE") ? " AND " : " WHERE ";
      sqlQuery += "scheduled_date >= CURRENT_DATE";
    }
    
    return { filters, sqlQuery };
  }
}

// Blockchain logging utility
async function logToBlockchain(type: string, description: string, relatedEntityId?: string, relatedEntityType?: string, data?: any) {
  const previousLogs = await storage.getAllBlockchainLogs();
  const lastLog = previousLogs[0];
  const previousHash = lastLog ? lastLog.transactionHash : "0x0000000000000000000000000000000000000000";
  
  const dataString = JSON.stringify({
    type,
    description,
    relatedEntityId,
    relatedEntityType,
    data,
    timestamp: new Date().toISOString()
  });
  
  const hash = crypto.createHash('sha256');
  hash.update(previousHash + dataString);
  const transactionHash = "0x" + hash.digest('hex').substring(0, 32);
  
  await storage.createBlockchainLog({
    transactionHash,
    transactionType: type,
    description,
    relatedEntityId,
    relatedEntityType,
    previousHash,
    data: dataString
  });
  
  return transactionHash;
}

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Surgeons
  app.get("/api/surgeons", async (req, res) => {
    try {
      const surgeons = await storage.getAllSurgeons();
      res.json(surgeons);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch surgeons" });
    }
  });

  // Operating Rooms
  app.get("/api/operating-rooms", async (req, res) => {
    try {
      const rooms = await storage.getOperatingRoomsWithCases();
      res.json(rooms);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch operating rooms" });
    }
  });

  app.patch("/api/operating-rooms/:id/status", async (req, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      
      const room = await storage.updateOperatingRoomStatus(id, status);
      if (!room) {
        return res.status(404).json({ error: "Operating room not found" });
      }
      
      await logToBlockchain(
        "UPDATE_OR_STATUS",
        `Operating room ${room.name} status updated to ${status}`,
        room.id,
        "operating_room",
        { oldStatus: room.status, newStatus: status }
      );
      
      res.json(room);
    } catch (error) {
      res.status(500).json({ error: "Failed to update operating room status" });
    }
  });

  // Surgical Cases
  app.get("/api/surgical-cases", async (req, res) => {
    try {
      const cases = await storage.getAllSurgicalCasesWithDetails();
      res.json(cases);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch surgical cases" });
    }
  });

  app.get("/api/surgical-cases/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const surgicalCase = await storage.getSurgicalCaseWithDetails(id);
      if (!surgicalCase) {
        return res.status(404).json({ error: "Surgical case not found" });
      }
      res.json(surgicalCase);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch surgical case" });
    }
  });

  app.post("/api/surgical-cases", async (req, res) => {
    try {
      const validatedData = insertSurgicalCaseSchema.parse(req.body);
      
      // Call AI scheduling
      const aiResponse = await callGroqAPI(
        `Schedule surgery: ${validatedData.procedureType} with urgency ${validatedData.urgencyLevel} for ${validatedData.estimatedDuration} minutes`,
        "scheduling"
      );
      
      // Find appropriate OR based on AI recommendation
      const rooms = await storage.getAllOperatingRooms();
      const availableRoom = rooms.find(r => r.status === "available") || rooms[0];
      
      const caseData = {
        ...validatedData,
        operatingRoomId: availableRoom.id,
        scheduledDate: aiResponse.scheduledTime,
        scheduledTime: aiResponse.scheduledTime,
        aiSchedulingReasoning: aiResponse.reasoning,
        status: "scheduled" as const
      };
      
      const surgicalCase = await storage.createSurgicalCase(caseData);
      
      // Update OR status
      await storage.updateOperatingRoomStatus(availableRoom.id, "setup");
      
      // Log to blockchain
      await logToBlockchain(
        "CREATE_CASE",
        `New surgical case ${surgicalCase.patientId} created and scheduled`,
        surgicalCase.id,
        "surgical_case",
        surgicalCase
      );
      
      const caseWithDetails = await storage.getSurgicalCaseWithDetails(surgicalCase.id);
      res.status(201).json({
        case: caseWithDetails,
        aiResponse: {
          assignedOR: availableRoom.name,
          scheduledTime: aiResponse.scheduledTime,
          reasoning: aiResponse.reasoning
        }
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid input data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create surgical case" });
    }
  });

  app.patch("/api/surgical-cases/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      
      const updatedCase = await storage.updateSurgicalCase(id, updates);
      if (!updatedCase) {
        return res.status(404).json({ error: "Surgical case not found" });
      }
      
      await logToBlockchain(
        "UPDATE_CASE",
        `Surgical case ${updatedCase.patientId} updated`,
        updatedCase.id,
        "surgical_case",
        updates
      );
      
      const caseWithDetails = await storage.getSurgicalCaseWithDetails(id);
      res.json(caseWithDetails);
    } catch (error) {
      res.status(500).json({ error: "Failed to update surgical case" });
    }
  });

  app.delete("/api/surgical-cases/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const existingCase = await storage.getSurgicalCase(id);
      
      if (!existingCase) {
        return res.status(404).json({ error: "Surgical case not found" });
      }
      
      const deleted = await storage.deleteSurgicalCase(id);
      if (!deleted) {
        return res.status(500).json({ error: "Failed to delete surgical case" });
      }
      
      await logToBlockchain(
        "DELETE_CASE",
        `Surgical case ${existingCase.patientId} deleted`,
        existingCase.id,
        "surgical_case",
        existingCase
      );
      
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete surgical case" });
    }
  });

  // Admin NLP Interface
  app.post("/api/admin/nlp-query", async (req, res) => {
    try {
      const { query } = req.body;
      if (!query) {
        return res.status(400).json({ error: "Query is required" });
      }
      
      const aiResponse = await callGroqAPI(query, "nlp");
      const results = await storage.querySurgicalCases(aiResponse.filters);
      
      await logToBlockchain(
        "NLP_QUERY",
        `Admin NLP query executed: "${query}"`,
        undefined,
        "admin_query",
        { query, resultCount: results.length }
      );
      
      res.json({
        query,
        generatedSQL: aiResponse.sqlQuery,
        results,
        resultCount: results.length
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to process NLP query" });
    }
  });

  // Blockchain Logs
  app.get("/api/blockchain-logs", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 50;
      const logs = await storage.getRecentBlockchainLogs(limit);
      
      const stats = {
        totalBlocks: await storage.getAllBlockchainLogs().then(logs => logs.length),
        totalTransactions: await storage.getAllBlockchainLogs().then(logs => logs.length),
        lastBlockTime: logs[0]?.timestamp ? new Date().getTime() - logs[0].timestamp.getTime() : 0,
        avgBlockTime: 1800 // 1.8 seconds average
      };
      
      res.json({ logs, stats });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch blockchain logs" });
    }
  });

  // Dashboard stats
  app.get("/api/dashboard/stats", async (req, res) => {
    try {
      const cases = await storage.getAllSurgicalCases();
      const rooms = await storage.getAllOperatingRooms();
      
      const stats = {
        activeCases: cases.filter(c => c.status === "in_progress").length,
        activeORs: rooms.filter(r => r.status === "in_use").length,
        totalORs: rooms.length,
        emergencyCases: cases.filter(c => c.urgencyLevel === "emergency" && c.status !== "completed").length,
        scheduledCases: cases.filter(c => c.status === "scheduled").length
      };
      
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch dashboard stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
