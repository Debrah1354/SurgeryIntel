import { type Surgeon, type InsertSurgeon, type OperatingRoom, type InsertOperatingRoom, type SurgicalCase, type InsertSurgicalCase, type BlockchainLog, type InsertBlockchainLog, type SurgicalCaseWithDetails, type OperatingRoomWithCurrentCase } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Surgeons
  getSurgeon(id: string): Promise<Surgeon | undefined>;
  getAllSurgeons(): Promise<Surgeon[]>;
  createSurgeon(surgeon: InsertSurgeon): Promise<Surgeon>;
  
  // Operating Rooms
  getOperatingRoom(id: string): Promise<OperatingRoom | undefined>;
  getAllOperatingRooms(): Promise<OperatingRoom[]>;
  getOperatingRoomsWithCases(): Promise<OperatingRoomWithCurrentCase[]>;
  createOperatingRoom(room: InsertOperatingRoom): Promise<OperatingRoom>;
  updateOperatingRoomStatus(id: string, status: string): Promise<OperatingRoom | undefined>;
  
  // Surgical Cases
  getSurgicalCase(id: string): Promise<SurgicalCase | undefined>;
  getSurgicalCaseWithDetails(id: string): Promise<SurgicalCaseWithDetails | undefined>;
  getAllSurgicalCases(): Promise<SurgicalCase[]>;
  getAllSurgicalCasesWithDetails(): Promise<SurgicalCaseWithDetails[]>;
  createSurgicalCase(surgicalCase: InsertSurgicalCase): Promise<SurgicalCase>;
  updateSurgicalCase(id: string, updates: Partial<SurgicalCase>): Promise<SurgicalCase | undefined>;
  deleteSurgicalCase(id: string): Promise<boolean>;
  
  // Blockchain Logs
  getBlockchainLog(id: string): Promise<BlockchainLog | undefined>;
  getAllBlockchainLogs(): Promise<BlockchainLog[]>;
  getRecentBlockchainLogs(limit: number): Promise<BlockchainLog[]>;
  createBlockchainLog(log: InsertBlockchainLog): Promise<BlockchainLog>;
  
  // Query methods for NLP
  querySurgicalCases(filters: any): Promise<SurgicalCaseWithDetails[]>;
}

export class MemStorage implements IStorage {
  private surgeons: Map<string, Surgeon>;
  private operatingRooms: Map<string, OperatingRoom>;
  private surgicalCases: Map<string, SurgicalCase>;
  private blockchainLogs: Map<string, BlockchainLog>;
  private blockCounter: number = 0;

  constructor() {
    this.surgeons = new Map();
    this.operatingRooms = new Map();
    this.surgicalCases = new Map();
    this.blockchainLogs = new Map();
    
    // Initialize with sample data
    this.initializeSampleData();
  }

  private async initializeSampleData() {
    // Create sample surgeons
    const surgeon1 = await this.createSurgeon({
      name: "Dr. Michael Johnson",
      specialty: "Cardiac Surgery",
      email: "mjohnson@hospital.com",
      phone: "+1-555-0101"
    });

    const surgeon2 = await this.createSurgeon({
      name: "Dr. Sarah Williams",
      specialty: "Orthopedic Surgery",
      email: "swilliams@hospital.com",
      phone: "+1-555-0102"
    });

    const surgeon3 = await this.createSurgeon({
      name: "Dr. Robert Davis",
      specialty: "General Surgery",
      email: "rdavis@hospital.com",
      phone: "+1-555-0103"
    });

    const surgeon4 = await this.createSurgeon({
      name: "Dr. Lisa Chen",
      specialty: "Neurosurgery",
      email: "lchen@hospital.com",
      phone: "+1-555-0104"
    });

    // Create operating rooms
    await this.createOperatingRoom({
      name: "OR 1",
      roomNumber: "OR-001",
      equipment: ["cardiac_bypass", "ecg_monitor", "defibrillator"],
      status: "in_use",
      specialtyTypes: ["cardiac", "general"]
    });

    await this.createOperatingRoom({
      name: "OR 2",
      roomNumber: "OR-002",
      equipment: ["orthopedic_table", "c_arm", "drill_set"],
      status: "setup",
      specialtyTypes: ["orthopedic", "general"]
    });

    await this.createOperatingRoom({
      name: "OR 3",
      roomNumber: "OR-003",
      equipment: ["general_surgery_set", "laparoscopic_equipment"],
      status: "available",
      specialtyTypes: ["general", "emergency"]
    });

    await this.createOperatingRoom({
      name: "OR 4",
      roomNumber: "OR-004",
      equipment: ["neurosurgery_microscope", "neuromonitoring", "cranial_drill"],
      status: "in_use",
      specialtyTypes: ["neurosurgery", "emergency"]
    });

    // Create some sample cases
    await this.createSurgicalCase({
      patientId: "P-2024-001",
      procedureType: "cardiac",
      surgeonId: surgeon1.id,
      operatingRoomId: Array.from(this.operatingRooms.values())[0].id,
      urgencyLevel: "routine",
      estimatedDuration: 240,
      scheduledDate: new Date(),
      scheduledTime: new Date(),
      status: "in_progress",
      specialRequirements: "Cardiac bypass equipment required",
      aiSchedulingReasoning: "OR 1 selected for cardiac equipment availability and surgeon specialty match"
    });

    await this.createSurgicalCase({
      patientId: "P-2024-EMRG-003",
      procedureType: "emergency",
      surgeonId: surgeon3.id,
      operatingRoomId: Array.from(this.operatingRooms.values())[3].id,
      urgencyLevel: "emergency",
      estimatedDuration: 90,
      scheduledDate: new Date(),
      scheduledTime: new Date(Date.now() + 45 * 60 * 1000),
      status: "scheduled",
      specialRequirements: "Emergency appendectomy",
      aiSchedulingReasoning: "OR 4 selected for immediate availability and emergency capability"
    });
  }

  // Surgeons
  async getSurgeon(id: string): Promise<Surgeon | undefined> {
    return this.surgeons.get(id);
  }

  async getAllSurgeons(): Promise<Surgeon[]> {
    return Array.from(this.surgeons.values());
  }

  async createSurgeon(insertSurgeon: InsertSurgeon): Promise<Surgeon> {
    const id = randomUUID();
    const surgeon: Surgeon = { ...insertSurgeon, id };
    this.surgeons.set(id, surgeon);
    return surgeon;
  }

  // Operating Rooms
  async getOperatingRoom(id: string): Promise<OperatingRoom | undefined> {
    return this.operatingRooms.get(id);
  }

  async getAllOperatingRooms(): Promise<OperatingRoom[]> {
    return Array.from(this.operatingRooms.values());
  }

  async getOperatingRoomsWithCases(): Promise<OperatingRoomWithCurrentCase[]> {
    const rooms = Array.from(this.operatingRooms.values());
    const result: OperatingRoomWithCurrentCase[] = [];

    for (const room of rooms) {
      const currentCase = await this.getCurrentCaseForRoom(room.id);
      const nextCase = await this.getNextCaseForRoom(room.id);
      
      result.push({
        ...room,
        currentCase,
        nextCase
      });
    }

    return result;
  }

  private async getCurrentCaseForRoom(roomId: string): Promise<SurgicalCaseWithDetails | null> {
    const cases = Array.from(this.surgicalCases.values())
      .filter(c => c.operatingRoomId === roomId && c.status === "in_progress");
    
    if (cases.length === 0) return null;
    
    return await this.getSurgicalCaseWithDetails(cases[0].id) || null;
  }

  private async getNextCaseForRoom(roomId: string): Promise<SurgicalCaseWithDetails | null> {
    const cases = Array.from(this.surgicalCases.values())
      .filter(c => c.operatingRoomId === roomId && c.status === "scheduled")
      .sort((a, b) => (a.scheduledTime?.getTime() || 0) - (b.scheduledTime?.getTime() || 0));
    
    if (cases.length === 0) return null;
    
    return await this.getSurgicalCaseWithDetails(cases[0].id) || null;
  }

  async createOperatingRoom(insertRoom: InsertOperatingRoom): Promise<OperatingRoom> {
    const id = randomUUID();
    const room: OperatingRoom = { ...insertRoom, id };
    this.operatingRooms.set(id, room);
    return room;
  }

  async updateOperatingRoomStatus(id: string, status: string): Promise<OperatingRoom | undefined> {
    const room = this.operatingRooms.get(id);
    if (room) {
      const updatedRoom = { ...room, status };
      this.operatingRooms.set(id, updatedRoom);
      return updatedRoom;
    }
    return undefined;
  }

  // Surgical Cases
  async getSurgicalCase(id: string): Promise<SurgicalCase | undefined> {
    return this.surgicalCases.get(id);
  }

  async getSurgicalCaseWithDetails(id: string): Promise<SurgicalCaseWithDetails | undefined> {
    const surgicalCase = this.surgicalCases.get(id);
    if (!surgicalCase) return undefined;

    const surgeon = await this.getSurgeon(surgicalCase.surgeonId);
    const operatingRoom = surgicalCase.operatingRoomId ? 
      await this.getOperatingRoom(surgicalCase.operatingRoomId) : null;

    if (!surgeon) return undefined;

    return {
      ...surgicalCase,
      surgeon,
      operatingRoom
    };
  }

  async getAllSurgicalCases(): Promise<SurgicalCase[]> {
    return Array.from(this.surgicalCases.values());
  }

  async getAllSurgicalCasesWithDetails(): Promise<SurgicalCaseWithDetails[]> {
    const cases = Array.from(this.surgicalCases.values());
    const result: SurgicalCaseWithDetails[] = [];

    for (const surgicalCase of cases) {
      const caseWithDetails = await this.getSurgicalCaseWithDetails(surgicalCase.id);
      if (caseWithDetails) {
        result.push(caseWithDetails);
      }
    }

    return result;
  }

  async createSurgicalCase(insertCase: InsertSurgicalCase): Promise<SurgicalCase> {
    const id = randomUUID();
    const now = new Date();
    const surgicalCase: SurgicalCase = { 
      ...insertCase, 
      id,
      createdAt: now,
      updatedAt: now
    };
    this.surgicalCases.set(id, surgicalCase);
    return surgicalCase;
  }

  async updateSurgicalCase(id: string, updates: Partial<SurgicalCase>): Promise<SurgicalCase | undefined> {
    const surgicalCase = this.surgicalCases.get(id);
    if (surgicalCase) {
      const updatedCase = { ...surgicalCase, ...updates, updatedAt: new Date() };
      this.surgicalCases.set(id, updatedCase);
      return updatedCase;
    }
    return undefined;
  }

  async deleteSurgicalCase(id: string): Promise<boolean> {
    return this.surgicalCases.delete(id);
  }

  // Blockchain Logs
  async getBlockchainLog(id: string): Promise<BlockchainLog | undefined> {
    return this.blockchainLogs.get(id);
  }

  async getAllBlockchainLogs(): Promise<BlockchainLog[]> {
    return Array.from(this.blockchainLogs.values())
      .sort((a, b) => (b.timestamp?.getTime() || 0) - (a.timestamp?.getTime() || 0));
  }

  async getRecentBlockchainLogs(limit: number): Promise<BlockchainLog[]> {
    const logs = await this.getAllBlockchainLogs();
    return logs.slice(0, limit);
  }

  async createBlockchainLog(insertLog: InsertBlockchainLog): Promise<BlockchainLog> {
    const id = randomUUID();
    this.blockCounter++;
    const log: BlockchainLog = { 
      ...insertLog, 
      id,
      blockNumber: this.blockCounter,
      timestamp: new Date()
    };
    this.blockchainLogs.set(id, log);
    return log;
  }

  // Query methods for NLP
  async querySurgicalCases(filters: any): Promise<SurgicalCaseWithDetails[]> {
    let cases = await this.getAllSurgicalCasesWithDetails();

    if (filters.urgencyLevel) {
      cases = cases.filter(c => c.urgencyLevel === filters.urgencyLevel);
    }

    if (filters.procedureType) {
      cases = cases.filter(c => c.procedureType === filters.procedureType);
    }

    if (filters.surgeonId) {
      cases = cases.filter(c => c.surgeonId === filters.surgeonId);
    }

    if (filters.status) {
      cases = cases.filter(c => c.status === filters.status);
    }

    if (filters.scheduledAfter) {
      cases = cases.filter(c => c.scheduledDate && c.scheduledDate >= filters.scheduledAfter);
    }

    if (filters.scheduledBefore) {
      cases = cases.filter(c => c.scheduledDate && c.scheduledDate <= filters.scheduledBefore);
    }

    return cases;
  }
}

export const storage = new MemStorage();
