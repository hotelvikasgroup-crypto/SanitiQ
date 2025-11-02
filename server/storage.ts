import {
  users,
  hotels,
  rooms,
  staff,
  ratings,
  type User,
  type UpsertUser,
  type Hotel,
  type InsertHotel,
  type Room,
  type InsertRoom,
  type Staff,
  type InsertStaff,
  type Rating,
  type InsertRating,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, gte, lte, desc, sql } from "drizzle-orm";

export interface IStorage {
  // User operations (Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;

  // Hotel operations
  createHotel(hotel: InsertHotel): Promise<Hotel>;
  getHotel(id: number): Promise<Hotel | undefined>;

  // Room operations
  createRoom(room: InsertRoom): Promise<Room>;
  updateRoom(id: number, room: Partial<InsertRoom>): Promise<Room>;
  deleteRoom(id: number): Promise<void>;
  getRoom(id: number): Promise<Room | undefined>;
  getAllRooms(): Promise<Room[]>;

  // Staff operations
  createStaff(staffMember: InsertStaff): Promise<Staff>;
  updateStaff(id: number, staffMember: Partial<InsertStaff>): Promise<Staff>;
  deleteStaff(id: number): Promise<void>;
  getStaff(id: number): Promise<Staff | undefined>;
  getAllStaff(): Promise<Staff[]>;

  // Rating operations
  createRating(rating: InsertRating): Promise<Rating>;
  getRating(id: number): Promise<Rating | undefined>;
  getAllRatings(filters?: {
    roomId?: number;
    staffId?: number;
    startDate?: string;
    endDate?: string;
  }): Promise<any[]>;

  // Stats operations
  getStats(): Promise<{
    totalRatings: number;
    averageRating: number;
    totalRooms: number;
    totalStaff: number;
  }>;
  getRatingDistribution(): Promise<Array<{ rating: number; count: number }>>;
  getStaffStats(staffId: number): Promise<{
    totalRatings: number;
    averageRating: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations (Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Hotel operations
  async createHotel(hotel: InsertHotel): Promise<Hotel> {
    const [newHotel] = await db.insert(hotels).values(hotel).returning();
    return newHotel;
  }

  async getHotel(id: number): Promise<Hotel | undefined> {
    const [hotel] = await db.select().from(hotels).where(eq(hotels.id, id));
    return hotel;
  }

  // Room operations
  async createRoom(room: InsertRoom): Promise<Room> {
    const [newRoom] = await db.insert(rooms).values(room).returning();
    return newRoom;
  }

  async updateRoom(id: number, roomData: Partial<InsertRoom>): Promise<Room> {
    const [updatedRoom] = await db
      .update(rooms)
      .set(roomData)
      .where(eq(rooms.id, id))
      .returning();
    return updatedRoom;
  }

  async deleteRoom(id: number): Promise<void> {
    await db.delete(rooms).where(eq(rooms.id, id));
  }

  async getRoom(id: number): Promise<Room | undefined> {
    const [room] = await db.select().from(rooms).where(eq(rooms.id, id));
    return room;
  }

  async getAllRooms(): Promise<Room[]> {
    return db.select().from(rooms).orderBy(rooms.roomNumber);
  }

  // Staff operations
  async createStaff(staffMember: InsertStaff): Promise<Staff> {
    const [newStaff] = await db.insert(staff).values(staffMember).returning();
    return newStaff;
  }

  async updateStaff(id: number, staffData: Partial<InsertStaff>): Promise<Staff> {
    const [updatedStaff] = await db
      .update(staff)
      .set(staffData)
      .where(eq(staff.id, id))
      .returning();
    return updatedStaff;
  }

  async deleteStaff(id: number): Promise<void> {
    await db.delete(staff).where(eq(staff.id, id));
  }

  async getStaff(id: number): Promise<Staff | undefined> {
    const [staffMember] = await db.select().from(staff).where(eq(staff.id, id));
    return staffMember;
  }

  async getAllStaff(): Promise<Staff[]> {
    return db.select().from(staff).orderBy(staff.name);
  }

  // Rating operations
  async createRating(rating: InsertRating): Promise<Rating> {
    const [newRating] = await db.insert(ratings).values(rating).returning();
    return newRating;
  }

  async getRating(id: number): Promise<Rating | undefined> {
    const [rating] = await db.select().from(ratings).where(eq(ratings.id, id));
    return rating;
  }

  async getAllRatings(filters?: {
    roomId?: number;
    staffId?: number;
    startDate?: string;
    endDate?: string;
  }): Promise<any[]> {
    let query = db
      .select({
        id: ratings.id,
        roomId: ratings.roomId,
        staffId: ratings.staffId,
        rating: ratings.rating,
        comment: ratings.comment,
        photoUrl: ratings.photoUrl,
        guestName: ratings.guestName,
        createdAt: ratings.createdAt,
        room: {
          id: rooms.id,
          roomNumber: rooms.roomNumber,
          floor: rooms.floor,
        },
        staff: {
          id: staff.id,
          name: staff.name,
          role: staff.role,
        },
      })
      .from(ratings)
      .leftJoin(rooms, eq(ratings.roomId, rooms.id))
      .leftJoin(staff, eq(ratings.staffId, staff.id))
      .$dynamic();

    const conditions = [];

    if (filters?.roomId) {
      conditions.push(eq(ratings.roomId, filters.roomId));
    }

    if (filters?.staffId) {
      conditions.push(eq(ratings.staffId, filters.staffId));
    }

    if (filters?.startDate) {
      conditions.push(gte(ratings.createdAt, new Date(filters.startDate)));
    }

    if (filters?.endDate) {
      conditions.push(lte(ratings.createdAt, new Date(filters.endDate)));
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    return query.orderBy(desc(ratings.createdAt));
  }

  // Stats operations
  async getStats(): Promise<{
    totalRatings: number;
    averageRating: number;
    totalRooms: number;
    totalStaff: number;
  }> {
    const [ratingStats] = await db
      .select({
        count: sql<number>`count(*)::int`,
        avg: sql<number>`avg(${ratings.rating})::float`,
      })
      .from(ratings);

    const [roomCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(rooms);

    const [staffCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(staff);

    return {
      totalRatings: ratingStats?.count || 0,
      averageRating: ratingStats?.avg || 0,
      totalRooms: roomCount?.count || 0,
      totalStaff: staffCount?.count || 0,
    };
  }

  async getRatingDistribution(): Promise<Array<{ rating: number; count: number }>> {
    const distribution = await db
      .select({
        rating: ratings.rating,
        count: sql<number>`count(*)::int`,
      })
      .from(ratings)
      .groupBy(ratings.rating)
      .orderBy(ratings.rating);

    return distribution;
  }

  async getStaffStats(staffId: number): Promise<{
    totalRatings: number;
    averageRating: number;
  }> {
    const [stats] = await db
      .select({
        count: sql<number>`count(*)::int`,
        avg: sql<number>`avg(${ratings.rating})::float`,
      })
      .from(ratings)
      .where(eq(ratings.staffId, staffId));

    return {
      totalRatings: stats?.count || 0,
      averageRating: stats?.avg || 0,
    };
  }
}

export const storage = new DatabaseStorage();
