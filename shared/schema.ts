import { sql } from 'drizzle-orm';
import { relations } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  serial,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table for Replit Auth (Admin users)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

// Hotels table
export const hotels = pgTable("hotels", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  address: text("address"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const hotelsRelations = relations(hotels, ({ many }) => ({
  rooms: many(rooms),
  staff: many(staff),
}));

export const insertHotelSchema = createInsertSchema(hotels).omit({
  id: true,
  createdAt: true,
});

export type InsertHotel = z.infer<typeof insertHotelSchema>;
export type Hotel = typeof hotels.$inferSelect;

// Rooms table
export const rooms = pgTable("rooms", {
  id: serial("id").primaryKey(),
  hotelId: integer("hotel_id").notNull().references(() => hotels.id, { onDelete: 'cascade' }),
  roomNumber: varchar("room_number", { length: 50 }).notNull(),
  floor: integer("floor"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const roomsRelations = relations(rooms, ({ one, many }) => ({
  hotel: one(hotels, {
    fields: [rooms.hotelId],
    references: [hotels.id],
  }),
  ratings: many(ratings),
}));

export const insertRoomSchema = createInsertSchema(rooms).omit({
  id: true,
  createdAt: true,
});

export type InsertRoom = z.infer<typeof insertRoomSchema>;
export type Room = typeof rooms.$inferSelect;

// Staff table
export const staff = pgTable("staff", {
  id: serial("id").primaryKey(),
  hotelId: integer("hotel_id").notNull().references(() => hotels.id, { onDelete: 'cascade' }),
  name: varchar("name", { length: 255 }).notNull(),
  role: varchar("role", { length: 100 }).default('Housekeeper'),
  createdAt: timestamp("created_at").defaultNow(),
});

export const staffRelations = relations(staff, ({ one, many }) => ({
  hotel: one(hotels, {
    fields: [staff.hotelId],
    references: [hotels.id],
  }),
  ratings: many(ratings),
}));

export const insertStaffSchema = createInsertSchema(staff).omit({
  id: true,
  createdAt: true,
});

export type InsertStaff = z.infer<typeof insertStaffSchema>;
export type Staff = typeof staff.$inferSelect;

// Ratings table
export const ratings = pgTable("ratings", {
  id: serial("id").primaryKey(),
  roomId: integer("room_id").notNull().references(() => rooms.id, { onDelete: 'cascade' }),
  staffId: integer("staff_id").references(() => staff.id, { onDelete: 'set null' }),
  rating: integer("rating").notNull(), // 1-5 stars
  comment: text("comment"),
  photoUrl: text("photo_url"),
  guestName: varchar("guest_name", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow(),
});

export const ratingsRelations = relations(ratings, ({ one }) => ({
  room: one(rooms, {
    fields: [ratings.roomId],
    references: [rooms.id],
  }),
  staff: one(staff, {
    fields: [ratings.staffId],
    references: [staff.id],
  }),
}));

export const insertRatingSchema = createInsertSchema(ratings).omit({
  id: true,
  createdAt: true,
}).extend({
  rating: z.number().min(1).max(5),
  comment: z.string().max(1000).optional(),
  guestName: z.string().max(255).optional(),
});

export type InsertRating = z.infer<typeof insertRatingSchema>;
export type Rating = typeof ratings.$inferSelect;
