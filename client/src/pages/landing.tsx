import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Star, QrCode, BarChart3, Shield } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Hero Section */}
      <div className="container mx-auto px-6 py-16 max-w-6xl">
        <div className="text-center mb-16">
          <div className="flex items-center justify-center mb-6">
            <div className="p-4 bg-primary/10 rounded-xl">
              <QrCode className="w-12 h-12 text-primary" />
            </div>
          </div>
          <h1 className="text-5xl md:text-6xl font-bold mb-6 font-[family-name:var(--font-display)] text-foreground">
            SanitiQ
          </h1>
          <p className="text-xl md:text-2xl text-muted-foreground mb-4 max-w-3xl mx-auto leading-relaxed">
            QR-Based Housekeeping Ratings for Hotels
          </p>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            Improve service quality and staff accountability with instant guest feedback and comprehensive analytics
          </p>
          <Button
            size="lg"
            className="px-8 py-6 text-lg"
            onClick={() => window.location.href = '/api/login'}
            data-testid="button-login"
          >
            Admin Login
          </Button>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          <Card className="hover-elevate">
            <CardContent className="p-6">
              <div className="p-3 bg-primary/10 rounded-lg w-fit mb-4">
                <QrCode className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2 font-[family-name:var(--font-display)]">
                QR Code System
              </h3>
              <p className="text-sm text-muted-foreground">
                Instant access to rating forms via QR code scan in each room
              </p>
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardContent className="p-6">
              <div className="p-3 bg-primary/10 rounded-lg w-fit mb-4">
                <Star className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2 font-[family-name:var(--font-display)]">
                Guest Feedback
              </h3>
              <p className="text-sm text-muted-foreground">
                Simple 1-5 star ratings with comments and photo uploads
              </p>
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardContent className="p-6">
              <div className="p-3 bg-primary/10 rounded-lg w-fit mb-4">
                <BarChart3 className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2 font-[family-name:var(--font-display)]">
                Analytics Dashboard
              </h3>
              <p className="text-sm text-muted-foreground">
                Real-time performance tracking and visual insights
              </p>
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardContent className="p-6">
              <div className="p-3 bg-primary/10 rounded-lg w-fit mb-4">
                <Shield className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold mb-2 font-[family-name:var(--font-display)]">
                Staff Accountability
              </h3>
              <p className="text-sm text-muted-foreground">
                Track individual performance and identify excellence
              </p>
            </CardContent>
          </Card>
        </div>

        {/* CTA Section */}
        <div className="text-center">
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="p-8">
              <h2 className="text-2xl font-bold mb-3 font-[family-name:var(--font-display)]">
                Ready to elevate your hotel's housekeeping standards?
              </h2>
              <p className="text-muted-foreground mb-6">
                Log in to access your admin dashboard and start managing ratings
              </p>
              <Button
                size="lg"
                variant="default"
                onClick={() => window.location.href = '/api/login'}
                data-testid="button-login-cta"
              >
                Get Started
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
