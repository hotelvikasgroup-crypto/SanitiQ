import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { ObjectStorageService, ObjectNotFoundError } from "./objectStorage";
import { insertRoomSchema, insertStaffSchema, insertRatingSchema } from "@shared/schema";
import { parse } from "json2csv";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Initialize default hotel if it doesn't exist
  try {
    let hotel = await storage.getHotel(1);
    if (!hotel) {
      await storage.createHotel({
        name: "SanitiQ Hotel",
        address: "123 Main Street",
      });
      console.log("Created default hotel");
    }
  } catch (error) {
    console.error("Error initializing default hotel:", error);
  }

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Initialize default hotel if it doesn't exist
  app.post("/api/init", isAuthenticated, async (req, res) => {
    try {
      let hotel = await storage.getHotel(1);
      if (!hotel) {
        hotel = await storage.createHotel({
          name: "Default Hotel",
          address: "123 Main St",
        });
      }
      res.json(hotel);
    } catch (error) {
      console.error("Error initializing hotel:", error);
      res.status(500).json({ message: "Failed to initialize hotel" });
    }
  });

  // Room routes
  app.get("/api/rooms", async (req, res) => {
    try {
      const roomsList = await storage.getAllRooms();
      res.json(roomsList);
    } catch (error) {
      console.error("Error fetching rooms:", error);
      res.status(500).json({ message: "Failed to fetch rooms" });
    }
  });

  app.get("/api/rooms/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const room = await storage.getRoom(id);
      
      if (!room) {
        return res.status(404).json({ message: "Room not found" });
      }
      
      res.json(room);
    } catch (error) {
      console.error("Error fetching room:", error);
      res.status(500).json({ message: "Failed to fetch room" });
    }
  });

  app.post("/api/rooms", isAuthenticated, async (req, res) => {
    try {
      // Set default hotelId for single-hotel application
      const roomData = { ...req.body, hotelId: req.body.hotelId || 1 };
      const validatedData = insertRoomSchema.parse(roomData);
      const room = await storage.createRoom(validatedData);
      res.json(room);
    } catch (error: any) {
      console.error("Error creating room:", error);
      res.status(400).json({ message: error.message || "Failed to create room" });
    }
  });

  app.put("/api/rooms/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const validatedData = insertRoomSchema.partial().parse(req.body);
      const room = await storage.updateRoom(id, validatedData);
      res.json(room);
    } catch (error: any) {
      console.error("Error updating room:", error);
      res.status(400).json({ message: error.message || "Failed to update room" });
    }
  });

  app.delete("/api/rooms/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteRoom(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting room:", error);
      res.status(500).json({ message: "Failed to delete room" });
    }
  });

  // Staff routes
  app.get("/api/staff", async (req, res) => {
    try {
      const staffList = await storage.getAllStaff();
      res.json(staffList);
    } catch (error) {
      console.error("Error fetching staff:", error);
      res.status(500).json({ message: "Failed to fetch staff" });
    }
  });

  app.post("/api/staff", isAuthenticated, async (req, res) => {
    try {
      // Set default hotelId for single-hotel application
      const staffData = { ...req.body, hotelId: req.body.hotelId || 1 };
      const validatedData = insertStaffSchema.parse(staffData);
      const staffMember = await storage.createStaff(validatedData);
      res.json(staffMember);
    } catch (error: any) {
      console.error("Error creating staff:", error);
      res.status(400).json({ message: error.message || "Failed to create staff" });
    }
  });

  app.put("/api/staff/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const validatedData = insertStaffSchema.partial().parse(req.body);
      const staffMember = await storage.updateStaff(id, validatedData);
      res.json(staffMember);
    } catch (error: any) {
      console.error("Error updating staff:", error);
      res.status(400).json({ message: error.message || "Failed to update staff" });
    }
  });

  app.delete("/api/staff/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteStaff(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting staff:", error);
      res.status(500).json({ message: "Failed to delete staff" });
    }
  });

  app.get("/api/staff/stats/:id", isAuthenticated, async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const stats = await storage.getStaffStats(id);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching staff stats:", error);
      res.status(500).json({ message: "Failed to fetch staff stats" });
    }
  });

  // Rating routes
  app.post("/api/ratings", async (req, res) => {
    try {
      // Set default hotelId for single-hotel application
      const ratingData = { ...req.body, hotelId: req.body.hotelId || 1 };
      const validatedData = insertRatingSchema.parse(ratingData);
      const rating = await storage.createRating(validatedData);
      res.json(rating);
    } catch (error: any) {
      console.error("Error creating rating:", error);
      res.status(400).json({ message: error.message || "Failed to create rating" });
    }
  });

  app.get("/api/ratings", async (req, res) => {
    try {
      const filters = {
        roomId: req.query.roomId ? parseInt(req.query.roomId as string) : undefined,
        staffId: req.query.staffId ? parseInt(req.query.staffId as string) : undefined,
        startDate: req.query.startDate as string | undefined,
        endDate: req.query.endDate as string | undefined,
      };

      const ratingsList = await storage.getAllRatings(filters);
      res.json(ratingsList);
    } catch (error) {
      console.error("Error fetching ratings:", error);
      res.status(500).json({ message: "Failed to fetch ratings" });
    }
  });

  app.get("/api/ratings/export", isAuthenticated, async (req, res) => {
    try {
      const filters = {
        roomId: req.query.roomId ? parseInt(req.query.roomId as string) : undefined,
        staffId: req.query.staffId ? parseInt(req.query.staffId as string) : undefined,
        startDate: req.query.startDate as string | undefined,
        endDate: req.query.endDate as string | undefined,
      };

      const ratingsList = await storage.getAllRatings(filters);

      // Transform data for CSV export
      const csvData = ratingsList.map((rating) => ({
        Date: new Date(rating.createdAt).toLocaleDateString(),
        Room: rating.room?.roomNumber || "N/A",
        Floor: rating.room?.floor || "N/A",
        Staff: rating.staff?.name || "N/A",
        Rating: rating.rating,
        GuestName: rating.guestName || "Anonymous",
        Comment: rating.comment || "",
        HasPhoto: rating.photoUrl ? "Yes" : "No",
      }));

      const csv = parse(csvData);
      
      res.setHeader("Content-Type", "text/csv");
      res.setHeader("Content-Disposition", `attachment; filename=ratings-export-${new Date().toISOString().split('T')[0]}.csv`);
      res.send(csv);
    } catch (error) {
      console.error("Error exporting ratings:", error);
      res.status(500).json({ message: "Failed to export ratings" });
    }
  });

  // Stats routes
  app.get("/api/stats", async (req, res) => {
    try {
      const stats = await storage.getStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  app.get("/api/stats/distribution", async (req, res) => {
    try {
      const distribution = await storage.getRatingDistribution();
      res.json(distribution);
    } catch (error) {
      console.error("Error fetching rating distribution:", error);
      res.status(500).json({ message: "Failed to fetch rating distribution" });
    }
  });

  // Object storage routes for photo uploads
  app.post("/api/objects/upload", async (req, res) => {
    try {
      const objectStorageService = new ObjectStorageService();
      const uploadURL = await objectStorageService.getObjectEntityUploadURL();
      res.json({ uploadURL });
    } catch (error) {
      console.error("Error getting upload URL:", error);
      res.status(500).json({ error: "Failed to get upload URL" });
    }
  });

  app.put("/api/rating-photos", async (req, res) => {
    if (!req.body.photoURL) {
      return res.status(400).json({ error: "photoURL is required" });
    }

    try {
      const objectStorageService = new ObjectStorageService();
      const objectPath = objectStorageService.normalizeObjectEntityPath(
        req.body.photoURL,
      );

      res.status(200).json({
        objectPath: objectPath,
      });
    } catch (error) {
      console.error("Error setting rating photo:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.get("/objects/:objectPath(*)", async (req, res) => {
    const objectStorageService = new ObjectStorageService();
    try {
      const objectFile = await objectStorageService.getObjectEntityFile(
        req.path,
      );
      objectStorageService.downloadObject(objectFile, res);
    } catch (error) {
      console.error("Error checking object access:", error);
      if (error instanceof ObjectNotFoundError) {
        return res.sendStatus(404);
      }
      return res.sendStatus(500);
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
