import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Star, Download, Image as ImageIcon, ChevronDown, ChevronUp } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function Ratings() {
  const [selectedRoom, setSelectedRoom] = useState<string>("all");
  const [selectedStaff, setSelectedStaff] = useState<string>("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());

  const { data: rooms } = useQuery({
    queryKey: ["/api/rooms"],
  });

  const { data: staff } = useQuery({
    queryKey: ["/api/staff"],
  });

  const { data: ratings, isLoading } = useQuery({
    queryKey: [
      "/api/ratings",
      {
        roomId: selectedRoom !== "all" ? selectedRoom : undefined,
        staffId: selectedStaff !== "all" ? selectedStaff : undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      },
    ],
  });

  const handleExportCSV = async () => {
    const params = new URLSearchParams();
    if (selectedRoom !== "all") params.append("roomId", selectedRoom);
    if (selectedStaff !== "all") params.append("staffId", selectedStaff);
    if (startDate) params.append("startDate", startDate);
    if (endDate) params.append("endDate", endDate);

    window.location.href = `/api/ratings/export?${params.toString()}`;
  };

  const toggleRow = (id: number) => {
    const newSet = new Set(expandedRows);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setExpandedRows(newSet);
  };

  const getRatingColor = (rating: number) => {
    if (rating >= 4.5) return "text-green-600";
    if (rating >= 3.5) return "text-blue-600";
    return "text-orange-600";
  };

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-[family-name:var(--font-display)] mb-2">
            Ratings
          </h1>
          <p className="text-muted-foreground">
            View and manage all guest feedback
          </p>
        </div>
        <Button onClick={handleExportCSV} variant="outline" data-testid="button-export-csv">
          <Download className="w-4 h-4 mr-2" />
          Export CSV
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-[family-name:var(--font-display)]">
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div>
              <Label htmlFor="room-filter" className="mb-2">Room</Label>
              <Select value={selectedRoom} onValueChange={setSelectedRoom}>
                <SelectTrigger id="room-filter" data-testid="select-room-filter">
                  <SelectValue placeholder="All Rooms" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Rooms</SelectItem>
                  {rooms?.map((room: any) => (
                    <SelectItem key={room.id} value={room.id.toString()}>
                      Room {room.roomNumber}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="staff-filter" className="mb-2">Staff</Label>
              <Select value={selectedStaff} onValueChange={setSelectedStaff}>
                <SelectTrigger id="staff-filter" data-testid="select-staff-filter">
                  <SelectValue placeholder="All Staff" />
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

            <div>
              <Label htmlFor="start-date" className="mb-2">Start Date</Label>
              <Input
                id="start-date"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                data-testid="input-start-date"
              />
            </div>

            <div>
              <Label htmlFor="end-date" className="mb-2">End Date</Label>
              <Input
                id="end-date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                data-testid="input-end-date"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Ratings Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12"></TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Room</TableHead>
                  <TableHead>Staff</TableHead>
                  <TableHead>Guest</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead>Photo</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      Loading ratings...
                    </TableCell>
                  </TableRow>
                ) : ratings && ratings.length > 0 ? (
                  ratings.map((rating: any) => (
                    <>
                      <TableRow
                        key={rating.id}
                        className="hover-elevate cursor-pointer"
                        onClick={() => toggleRow(rating.id)}
                        data-testid={`row-rating-${rating.id}`}
                      >
                        <TableCell>
                          {expandedRows.has(rating.id) ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </TableCell>
                        <TableCell>
                          {new Date(rating.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="font-medium">
                          Room {rating.room?.roomNumber}
                        </TableCell>
                        <TableCell>
                          {rating.staff?.name || "-"}
                        </TableCell>
                        <TableCell>
                          {rating.guestName || "Anonymous"}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Star className={`w-4 h-4 fill-current ${getRatingColor(rating.rating)}`} />
                            <span className={`font-semibold ${getRatingColor(rating.rating)}`}>
                              {rating.rating}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          {rating.photoUrl ? (
                            <Badge variant="secondary">
                              <ImageIcon className="w-3 h-3 mr-1" />
                              Yes
                            </Badge>
                          ) : (
                            <span className="text-muted-foreground text-sm">-</span>
                          )}
                        </TableCell>
                      </TableRow>
                      {expandedRows.has(rating.id) && (
                        <TableRow>
                          <TableCell colSpan={7} className="bg-muted/30">
                            <div className="p-4 space-y-4">
                              {rating.comment && (
                                <div>
                                  <p className="text-sm font-semibold mb-2">Comment:</p>
                                  <p className="text-sm text-muted-foreground">
                                    {rating.comment}
                                  </p>
                                </div>
                              )}
                              {rating.photoUrl && (
                                <div>
                                  <p className="text-sm font-semibold mb-2">Photo:</p>
                                  <img
                                    src={rating.photoUrl}
                                    alt="Guest feedback"
                                    className="max-w-md rounded-lg border"
                                  />
                                </div>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      No ratings found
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
