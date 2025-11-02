import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { QRCodeSVG } from "qrcode.react";
import { Download } from "lucide-react";

export default function QRCodes() {
  const { data: rooms, isLoading } = useQuery({
    queryKey: ["/api/rooms"],
  });

  const handleDownloadQR = (roomId: number, roomNumber: string) => {
    const canvas = document.getElementById(`qr-${roomId}`) as HTMLElement;
    const svg = canvas.querySelector("svg");
    
    if (!svg) return;

    const svgData = new XMLSerializer().serializeToString(svg);
    const svgBlob = new Blob([svgData], { type: "image/svg+xml;charset=utf-8" });
    const svgUrl = URL.createObjectURL(svgBlob);
    
    const downloadLink = document.createElement("a");
    downloadLink.href = svgUrl;
    downloadLink.download = `sanitiq-room-${roomNumber}.svg`;
    document.body.appendChild(downloadLink);
    downloadLink.click();
    document.body.removeChild(downloadLink);
    URL.revokeObjectURL(svgUrl);
  };

  const getRatingUrl = (roomId: number) => {
    return `${window.location.origin}/rate/${roomId}`;
  };

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="animate-pulse space-y-4">
          <div className="h-32 bg-muted rounded-lg"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold font-[family-name:var(--font-display)] mb-2">
          QR Codes
        </h1>
        <p className="text-muted-foreground">
          Generate and download QR codes for each room
        </p>
      </div>

      {/* Instructions */}
      <Card className="border-primary/20 bg-primary/5">
        <CardContent className="p-6">
          <h3 className="font-semibold mb-2">How to use:</h3>
          <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
            <li>Download the QR code for each room</li>
            <li>Print the QR codes on durable material</li>
            <li>Place them in visible locations in each room</li>
            <li>Guests can scan to instantly rate cleanliness</li>
          </ol>
        </CardContent>
      </Card>

      {/* QR Codes Grid */}
      {rooms && rooms.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {rooms.map((room: any) => (
            <Card key={room.id} className="hover-elevate" data-testid={`card-qr-${room.id}`}>
              <CardHeader>
                <CardTitle className="text-xl font-[family-name:var(--font-display)]">
                  Room {room.roomNumber}
                </CardTitle>
                {room.floor && (
                  <p className="text-sm text-muted-foreground">Floor {room.floor}</p>
                )}
              </CardHeader>
              <CardContent className="space-y-4">
                {/* QR Code */}
                <div className="flex justify-center p-6 bg-white rounded-lg border-2" id={`qr-${room.id}`}>
                  <QRCodeSVG
                    value={getRatingUrl(room.id)}
                    size={200}
                    level="H"
                    includeMargin={true}
                  />
                </div>

                {/* Download Button */}
                <Button
                  onClick={() => handleDownloadQR(room.id, room.roomNumber)}
                  variant="outline"
                  className="w-full"
                  data-testid={`button-download-qr-${room.id}`}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download QR Code
                </Button>

                {/* URL */}
                <div className="text-xs text-muted-foreground break-all bg-muted p-2 rounded">
                  {getRatingUrl(room.id)}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-8 text-center text-muted-foreground">
            No rooms found. Add rooms first to generate QR codes.
          </CardContent>
        </Card>
      )}
    </div>
  );
}
