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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Pencil, Trash2, Star, TrendingUp } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function Staff() {
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingStaff, setEditingStaff] = useState<any>(null);
  const [selectedStaffId, setSelectedStaffId] = useState<string>("all");
  const [formData, setFormData] = useState({
    name: "",
    role: "Housekeeper",
  });

  const { toast } = useToast();

  const { data: staff, isLoading } = useQuery({
    queryKey: ["/api/staff"],
  });

  const { data: staffStats } = useQuery({
    queryKey: ["/api/staff/stats", selectedStaffId],
    enabled: selectedStaffId !== "all",
  });

  const createStaffMutation = useMutation({
    mutationFn: async (data: { name: string; role: string }) => {
      return await apiRequest("POST", "/api/staff", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/staff"] });
      setIsAddDialogOpen(false);
      setFormData({ name: "", role: "Housekeeper" });
      toast({
        title: "Success",
        description: "Staff member added successfully",
      });
    },
  });

  const updateStaffMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: any }) => {
      return await apiRequest("PUT", `/api/staff/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/staff"] });
      setEditingStaff(null);
      setFormData({ name: "", role: "Housekeeper" });
      toast({
        title: "Success",
        description: "Staff member updated successfully",
      });
    },
  });

  const deleteStaffMutation = useMutation({
    mutationFn: async (id: number) => {
      return await apiRequest("DELETE", `/api/staff/${id}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/staff"] });
      toast({
        title: "Success",
        description: "Staff member deleted successfully",
      });
    },
  });

  const handleSubmit = () => {
    const data = {
      name: formData.name,
      role: formData.role,
      hotelId: 1, // Default hotel ID
    };

    if (editingStaff) {
      updateStaffMutation.mutate({ id: editingStaff.id, data });
    } else {
      createStaffMutation.mutate(data);
    }
  };

  const handleEdit = (member: any) => {
    setEditingStaff(member);
    setFormData({
      name: member.name,
      role: member.role || "Housekeeper",
    });
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this staff member?")) {
      deleteStaffMutation.mutate(id);
    }
  };

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-[family-name:var(--font-display)] mb-2">
            Staff
          </h1>
          <p className="text-muted-foreground">
            Manage housekeeping staff and view performance
          </p>
        </div>
        <Dialog open={isAddDialogOpen || !!editingStaff} onOpenChange={(open) => {
          setIsAddDialogOpen(open);
          if (!open) {
            setEditingStaff(null);
            setFormData({ name: "", role: "Housekeeper" });
          }
        }}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-staff">
              <Plus className="w-4 h-4 mr-2" />
              Add Staff
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="font-[family-name:var(--font-display)]">
                {editingStaff ? "Edit Staff Member" : "Add New Staff Member"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div>
                <Label htmlFor="name">Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., John Doe"
                  data-testid="input-staff-name"
                />
              </div>
              <div>
                <Label htmlFor="role">Role</Label>
                <Input
                  id="role"
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  placeholder="e.g., Housekeeper, Supervisor"
                  data-testid="input-staff-role"
                />
              </div>
              <Button
                onClick={handleSubmit}
                disabled={!formData.name || createStaffMutation.isPending || updateStaffMutation.isPending}
                className="w-full"
                data-testid="button-submit-staff"
              >
                {editingStaff ? "Update Staff" : "Add Staff"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Performance Overview */}
      {selectedStaffId !== "all" && staffStats && (
        <div className="grid gap-6 md:grid-cols-3">
          <Card className="hover-elevate">
            <CardContent className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <p className="text-sm font-medium text-muted-foreground mb-1">
                    Total Ratings
                  </p>
                  <p className="text-4xl font-bold font-[family-name:var(--font-display)]">
                    {staffStats.totalRatings || 0}
                  </p>
                </div>
                <div className="p-3 bg-primary/10 rounded-lg">
                  <Star className="w-6 h-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardContent className="p-6">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <p className="text-sm font-medium text-muted-foreground mb-1">
                    Average Rating
                  </p>
                  <div className="flex items-baseline gap-2">
                    <p className="text-4xl font-bold font-[family-name:var(--font-display)]">
                      {staffStats.averageRating?.toFixed(1) || "0.0"}
                    </p>
                    <span className="text-lg text-muted-foreground">/ 5</span>
                  </div>
                </div>
                <div className="p-3 bg-chart-2/10 rounded-lg">
                  <TrendingUp className="w-6 h-6 text-chart-2" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardContent className="p-6">
              <div>
                <Label htmlFor="staff-select" className="text-sm mb-2">
                  Select Staff
                </Label>
                <Select value={selectedStaffId} onValueChange={setSelectedStaffId}>
                  <SelectTrigger id="staff-select" data-testid="select-staff-performance">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Staff</SelectItem>
                    {staff?.map((member: any) => (
                      <SelectItem key={member.id} value={member.id.toString()}>
                        {member.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Staff Table */}
      <Card>
        <CardHeader>
          <CardTitle className="font-[family-name:var(--font-display)]">
            All Staff Members
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                      Loading staff...
                    </TableCell>
                  </TableRow>
                ) : staff && staff.length > 0 ? (
                  staff.map((member: any) => (
                    <TableRow key={member.id} className="hover-elevate" data-testid={`row-staff-${member.id}`}>
                      <TableCell className="font-medium">{member.name}</TableCell>
                      <TableCell>{member.role}</TableCell>
                      <TableCell>
                        {new Date(member.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex gap-2 justify-end">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleEdit(member)}
                            data-testid={`button-edit-staff-${member.id}`}
                          >
                            <Pencil className="w-4 h-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleDelete(member.id)}
                            data-testid={`button-delete-staff-${member.id}`}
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
                      No staff members found. Add your first staff member to get started.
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
