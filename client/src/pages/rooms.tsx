import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Rooms() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<any>(null);
  const [formData, setFormData] = useState({
    roomNumber: "",
    floor: "",
  });

  const { toast } = useToast();

  const { data: rooms, isLoading } = useQuery({
    queryKey: ["/api/rooms"],
  });

  const createRoomMutation = useMutation({
    mutationFn: async (data: { roomNumber: string; floor?: number }) => {
      return await apiRequest("POST", "/api/rooms", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/rooms"] });
      setIsAddDialogOpen(false);
      setFormData({ roomNumber: "", floor: "" });
      toast({
        title: "Success",
        description: "Room created successfully",
      });
    },
  });

  const updateRoomMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => {
      return await apiRequest("PUT", `/api/rooms/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/rooms"] });
      setEditingRoom(null);
      setFormData({ roomNumber: "", floor: "" });
      toast({
        title: "Success",
        description: "Room updated successfully",
      });
    },
  });

  const deleteRoomMutation = useMutation({
    mutationFn: async (id: number) => {
      return await apiRequest("DELETE", `/api/rooms/${id}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/rooms"] });
      toast({
        title: "Success",
        description: "Room deleted successfully",
      });
    },
  });

  const handleSubmit = () => {
    const data = {
      roomNumber: formData.roomNumber,
      floor: formData.floor ? parseInt(formData.floor) : undefined,
      hotelId: 1, // Default hotel ID
    };

    if (editingRoom) {
      updateRoomMutation.mutate({ id: editingRoom.id, data });
    } else {
      createRoomMutation.mutate(data);
    }
  };

  const handleEdit = (room: any) => {
    setEditingRoom(room);
    setFormData({
      roomNumber: room.roomNumber,
      floor: room.floor?.toString() || "",
    });
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this room?")) {
      deleteRoomMutation.mutate(id);
    }
  };

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-[family-name:var(--font-display)] mb-2">
            Rooms
          </h1>
          <p className="text-muted-foreground">
            Manage hotel rooms and their information
          </p>
        </div>
        <Dialog open={isAddDialogOpen || !!editingRoom} onOpenChange={(open) => {
          setIsAddDialogOpen(open);
          if (!open) {
            setEditingRoom(null);
            setFormData({ roomNumber: "", floor: "" });
          }
        }}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-room">
              <Plus className="w-4 h-4 mr-2" />
              Add Room
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="font-[family-name:var(--font-display)]">
                {editingRoom ? "Edit Room" : "Add New Room"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div>
                <Label htmlFor="roomNumber">Room Number *</Label>
                <Input
                  id="roomNumber"
                  value={formData.roomNumber}
                  onChange={(e) => setFormData({ ...formData, roomNumber: e.target.value })}
                  placeholder="e.g., 101, A-205"
                  data-testid="input-room-number"
                />
              </div>
              <div>
                <Label htmlFor="floor">Floor (Optional)</Label>
                <Input
                  id="floor"
                  type="number"
                  value={formData.floor}
                  onChange={(e) => setFormData({ ...formData, floor: e.target.value })}
                  placeholder="e.g., 1, 2, 3"
                  data-testid="input-floor"
                />
              </div>
              <Button
                onClick={handleSubmit}
                disabled={!formData.roomNumber || createRoomMutation.isPending || updateRoomMutation.isPending}
                className="w-full"
                data-testid="button-submit-room"
              >
                {editingRoom ? "Update Room" : "Create Room"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Rooms Table */}
      <Card>
        <CardHeader>
          <CardTitle className="font-[family-name:var(--font-display)]">
            All Rooms
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Room Number</TableHead>
                  <TableHead>Floor</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                      Loading rooms...
                    </TableCell>
                  </TableRow>
                ) : rooms && rooms.length > 0 ? (
                  rooms.map((room: any) => (
                    <TableRow key={room.id} className="hover-elevate" data-testid={`row-room-${room.id}`}>
                      <TableCell className="font-medium">{room.roomNumber}</TableCell>
                      <TableCell>{room.floor || "-"}</TableCell>
                      <TableCell>
                        {new Date(room.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex gap-2 justify-end">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleEdit(room)}
                            data-testid={`button-edit-room-${room.id}`}
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleDelete(room.id)}
                            data-testid={`button-delete-room-${room.id}`}
                          >
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                      No rooms found. Add your first room to get started.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
