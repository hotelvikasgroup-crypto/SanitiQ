import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ObjectUploader } from "@/components/ObjectUploader";
import { Star, Check, Camera } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import type { UploadResult } from "@uppy/core";

export default function RateRoom() {
  const [, params] = useRoute("/rate/:roomId");
  const roomId = params?.roomId ? parseInt(params.roomId) : null;
  
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState("");
  const [guestName, setGuestName] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const { data: room, isLoading: isLoadingRoom } = useQuery({
    queryKey: ["/api/rooms", roomId],
    enabled: !!roomId,
  });

  const submitRatingMutation = useMutation({
    mutationFn: async (data: {
      roomId: number;
      rating: number;
      comment?: string;
      guestName?: string;
      photoUrl?: string;
    }) => {
      return await apiRequest("POST", "/api/ratings", data);
    },
    onSuccess: () => {
      setSubmitted(true);
      setTimeout(() => {
        // Could redirect to a thank you page or reset form
      }, 3000);
    },
  });

  const handleGetUploadParameters = async () => {
    const response = await fetch("/api/objects/upload", {
      method: "POST",
    });
    const data = await response.json();
    return {
      method: "PUT" as const,
      url: data.uploadURL,
    };
  };

  const handleUploadComplete = async (result: UploadResult<Record<string, unknown>, Record<string, unknown>>) => {
    if (result.successful && result.successful.length > 0) {
      const uploadURL = result.successful[0].uploadURL;
      
      // Update photo URL in database
      const response = await apiRequest("PUT", "/api/rating-photos", {
        photoURL: uploadURL,
      });
      
      setPhotoUrl(response.objectPath);
    }
  };

  const handleSubmit = () => {
    if (!roomId || rating === 0) return;
    
    submitRatingMutation.mutate({
      roomId,
      rating,
      comment: comment.trim() || undefined,
      guestName: guestName.trim() || undefined,
      photoUrl: photoUrl || undefined,
    });
  };

  if (isLoadingRoom) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading room information...</div>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-6">
        <Card className="max-w-md w-full">
          <CardContent className="p-8 text-center">
            <h2 className="text-2xl font-bold mb-2 text-foreground">Room Not Found</h2>
            <p className="text-muted-foreground">The QR code may be invalid or the room no longer exists.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-background to-muted/20 px-6">
        <Card className="max-w-lg w-full">
          <CardContent className="p-8 text-center">
            <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-6">
              <Check className="w-10 h-10 text-primary" />
            </div>
            <h2 className="text-3xl font-bold mb-3 font-[family-name:var(--font-display)] text-foreground">
              Thank You!
            </h2>
            <p className="text-lg text-muted-foreground mb-2">
              Your feedback has been submitted successfully.
            </p>
            <p className="text-sm text-muted-foreground">
              We appreciate you taking the time to rate your room.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 py-8 px-6">
      <div className="max-w-lg mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="p-3 bg-primary/10 rounded-xl">
              <Star className="w-10 h-10 text-primary" />
            </div>
          </div>
          <h1 className="text-4xl font-bold mb-2 font-[family-name:var(--font-display)] text-foreground">
            SanitiQ
          </h1>
          <p className="text-lg text-muted-foreground">
            Rate Your Room Cleanliness
          </p>
        </div>

        {/* Room Info Card */}
        <Card className="mb-8 border-2">
          <CardContent className="p-6">
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-1">Room Number</p>
              <h2 className="text-3xl font-bold font-[family-name:var(--font-display)] text-foreground" data-testid="text-room-number">
                {room.roomNumber}
              </h2>
              {room.floor && (
                <p className="text-sm text-muted-foreground mt-1">
                  Floor {room.floor}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Rating Form */}
        <Card>
          <CardContent className="p-8 space-y-6">
            {/* Star Rating */}
            <div>
              <Label className="text-base font-semibold mb-3 block">
                How would you rate the cleanliness?
              </Label>
              <div className="flex gap-3 justify-center py-4">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    className="transition-transform hover:scale-110 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
                    onMouseEnter={() => setHoveredRating(star)}
                    onMouseLeave={() => setHoveredRating(0)}
                    onClick={() => setRating(star)}
                    data-testid={`button-star-${star}`}
                  >
                    <Star
                      className={`w-12 h-12 md:w-14 md:h-14 transition-colors ${
                        star <= (hoveredRating || rating)
                          ? "fill-primary text-primary"
                          : "text-muted-foreground/30"
                      }`}
                    />
                  </button>
                ))}
              </div>
              {rating > 0 && (
                <p className="text-center text-2xl font-bold text-primary mt-2" data-testid="text-rating-value">
                  {rating} / 5
                </p>
              )}
            </div>

            {/* Guest Name (Optional) */}
            <div>
              <Label htmlFor="guestName" className="text-base mb-2">
                Your Name (Optional)
              </Label>
              <Input
                id="guestName"
                type="text"
                placeholder="Enter your name"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                className="text-base px-4 py-3"
                data-testid="input-guest-name"
              />
            </div>

            {/* Comment */}
            <div>
              <Label htmlFor="comment" className="text-base mb-2">
                Comments (Optional)
              </Label>
              <Textarea
                id="comment"
                placeholder="Share your thoughts about the room's cleanliness..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="resize-none h-32 text-base"
                maxLength={1000}
                data-testid="input-comment"
              />
              <p className="text-xs text-muted-foreground mt-1 text-right">
                {comment.length} / 1000
              </p>
            </div>

            {/* Photo Upload */}
            <div>
              <Label className="text-base mb-2 block">
                Add Photo (Optional)
              </Label>
              <ObjectUploader
                maxNumberOfFiles={1}
                maxFileSize={10485760}
                onGetUploadParameters={handleGetUploadParameters}
                onComplete={handleUploadComplete}
                buttonClassName="w-full"
              >
                <div className="flex items-center justify-center gap-2">
                  <Camera className="w-5 h-5" />
                  <span>{photoUrl ? "Photo Uploaded ✓" : "Upload Photo"}</span>
                </div>
              </ObjectUploader>
            </div>

            {/* Submit Button */}
            <Button
              onClick={handleSubmit}
              disabled={rating === 0 || submitRatingMutation.isPending}
              className="w-full py-6 text-lg font-semibold"
              data-testid="button-submit-rating"
            >
              {submitRatingMutation.isPending ? "Submitting..." : "Submit Rating"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
