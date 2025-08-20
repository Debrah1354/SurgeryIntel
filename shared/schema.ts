import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const surgeons = pgTable("surgeons", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  specialty: text("specialty").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone"),
  isActive: boolean("is_active").default(true),
});

export const operatingRooms = pgTable("operating_rooms", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  roomNumber: text("room_number").notNull().unique(),
  equipment: text("equipment").array(),
  status: text("status").notNull().default("available"), // available, in_use, setup, maintenance
  specialtyTypes: text("specialty_types").array(),
});

export const surgicalCases = pgTable("surgical_cases", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  patientId: text("patient_id").notNull(),
  procedureType: text("procedure_type").notNull(),
  surgeonId: varchar("surgeon_id").references(() => surgeons.id).notNull(),
  operatingRoomId: varchar("operating_room_id").references(() => operatingRooms.id),
  urgencyLevel: text("urgency_level").notNull(), // routine, urgent, emergency
  estimatedDuration: integer("estimated_duration").notNull(), // minutes
  scheduledDate: timestamp("scheduled_date"),
  scheduledTime: timestamp("scheduled_time"),
  actualStartTime: timestamp("actual_start_time"),
  actualEndTime: timestamp("actual_end_time"),
  status: text("status").notNull().default("scheduled"), // scheduled, in_progress, completed, cancelled
  specialRequirements: text("special_requirements"),
  aiSchedulingReasoning: text("ai_scheduling_reasoning"),
  createdAt: timestamp("created_at").default(sql`now()`),
  updatedAt: timestamp("updated_at").default(sql`now()`),
});

export const blockchainLogs = pgTable("blockchain_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  blockNumber: integer("block_number").notNull(),
  transactionHash: text("transaction_hash").notNull().unique(),
  transactionType: text("transaction_type").notNull(),
  description: text("description").notNull(),
  relatedEntityId: varchar("related_entity_id"),
  relatedEntityType: text("related_entity_type"),
  previousHash: text("previous_hash"),
  timestamp: timestamp("timestamp").default(sql`now()`),
  data: text("data"), // JSON string of the actual data
});

// Insert schemas
export const insertSurgeonSchema = createInsertSchema(surgeons).omit({
  id: true,
});

export const insertOperatingRoomSchema = createInsertSchema(operatingRooms).omit({
  id: true,
});

export const insertSurgicalCaseSchema = createInsertSchema(surgicalCases).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  urgencyLevel: z.enum(["routine", "urgent", "emergency"]),
  procedureType: z.enum(["cardiac", "orthopedic", "neurosurgery", "general", "emergency"]),
  status: z.enum(["scheduled", "in_progress", "completed", "cancelled"]).optional(),
});

export const insertBlockchainLogSchema = createInsertSchema(blockchainLogs).omit({
  id: true,
  timestamp: true,
});

// Types
export type Surgeon = typeof surgeons.$inferSelect;
export type InsertSurgeon = z.infer<typeof insertSurgeonSchema>;

export type OperatingRoom = typeof operatingRooms.$inferSelect;
export type InsertOperatingRoom = z.infer<typeof insertOperatingRoomSchema>;

export type SurgicalCase = typeof surgicalCases.$inferSelect;
export type InsertSurgicalCase = z.infer<typeof insertSurgicalCaseSchema>;

export type BlockchainLog = typeof blockchainLogs.$inferSelect;
export type InsertBlockchainLog = z.infer<typeof insertBlockchainLogSchema>;

// Extended types for API responses
export type SurgicalCaseWithDetails = SurgicalCase & {
  surgeon: Surgeon;
  operatingRoom: OperatingRoom | null;
};

export type OperatingRoomWithCurrentCase = OperatingRoom & {
  currentCase: SurgicalCaseWithDetails | null;
  nextCase: SurgicalCaseWithDetails | null;
};
