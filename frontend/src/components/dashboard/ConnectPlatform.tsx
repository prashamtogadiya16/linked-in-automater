"use client";

import React, { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, ExternalLink } from "lucide-react";

export default function ConnectPlatform() {
  const searchParams = useSearchParams();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (searchParams.get("auth") === "success") {
      setIsAuthenticated(true);
    }
  }, [searchParams]);

  const handleConnect = () => {
    const clientId = process.env.NEXT_PUBLIC_LINKEDIN_CLIENT_ID || "";
    const redirectUri = process.env.NEXT_PUBLIC_LINKEDIN_REDIRECT_URI || "";
    const scope = "openid%20profile%20w_member_social";
    const oauthUrl = `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&scope=${scope}`;
    window.location.href = oauthUrl;
  };

  return (
    <div
      className={`transition-all duration-700 ${
        mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"
      }`}
    >
      <Card className="relative overflow-hidden group">
        {/* Ambient glow effect */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl group-hover:bg-blue-500/15 transition-all duration-700" />
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-violet-500/10 rounded-full blur-3xl group-hover:bg-violet-500/15 transition-all duration-700" />

        <CardHeader className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            {/* LinkedIn Icon */}
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A66C2]/20 border border-[#0A66C2]/30">
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-5 w-5 text-[#0A66C2]"
              >
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
              </svg>
            </div>
            <div>
              <CardTitle className="text-lg">Connect LinkedIn</CardTitle>
            </div>
          </div>
          <CardDescription className="text-white/40">
            Authorize your LinkedIn account to enable auto-publishing of
            AI-generated content directly to your profile.
          </CardDescription>
        </CardHeader>

        <CardContent className="relative z-10">
          {isAuthenticated ? (
            <div className="flex items-center gap-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-4">
              <CheckCircle className="h-5 w-5 text-emerald-400" />
              <div>
                <p className="text-sm font-medium text-emerald-400">
                  Successfully Connected
                </p>
                <p className="text-xs text-emerald-400/60 mt-0.5">
                  Your LinkedIn account is linked and ready for auto-publishing
                </p>
              </div>
            </div>
          ) : (
            <Button
              onClick={handleConnect}
              className="w-full gap-2 bg-gradient-to-r from-[#0A66C2] to-[#004182] hover:brightness-110 border-0"
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-4 w-4"
              >
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
              </svg>
              Authorize LinkedIn
              <ExternalLink className="h-3.5 w-3.5 opacity-50" />
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
