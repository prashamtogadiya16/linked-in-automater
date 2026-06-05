"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useAgent } from "@/hooks/useAgent";
import ConnectPlatform from "@/components/dashboard/ConnectPlatform";
import DashboardLogs from "@/components/dashboard/DashboardLogs";
import { Zap, Bot, ArrowRight } from "lucide-react";

function DashboardContent() {
  const { posts, loading, runningPipeline, runPipeline } = useAgent();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <main className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <header
          className={`mb-12 transition-all duration-700 ${
            mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"
          }`}
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/20 to-blue-500/20 border border-violet-500/20 shadow-glow-purple">
              <Bot className="h-6 w-6 text-violet-400" />
            </div>
            <div className="flex items-center gap-2">
              <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-medium text-emerald-400/70 uppercase tracking-wider">
                Online
              </span>
            </div>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mb-4">
            <span className="gradient-text">LinkedIn AI</span>
            <br />
            <span className="text-white">Automator</span>
          </h1>

          <p className="text-base sm:text-lg text-white/40 max-w-2xl leading-relaxed">
            Autonomous AI-powered research and content pipeline. Generate
            insightful LinkedIn posts from any topic — powered by advanced AI
            agents.
          </p>

          {/* Feature pills */}
          <div className="flex flex-wrap gap-2 mt-6">
            {[
              { icon: Zap, label: "AI Research" },
              { icon: Bot, label: "Content Generation" },
              { icon: ArrowRight, label: "Auto-Publish" },
            ].map((feature) => (
              <div
                key={feature.label}
                className="flex items-center gap-1.5 rounded-full bg-white/5 border border-white/10 px-3 py-1.5 text-xs text-white/50"
              >
                <feature.icon className="h-3 w-3" />
                {feature.label}
              </div>
            ))}
          </div>
        </header>

        {/* Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column — Connect Platform */}
          <div className="lg:col-span-1">
            <div className="sticky top-8">
              <ConnectPlatform />

              {/* Stats Card */}
              <div
                className={`mt-6 transition-all duration-700 delay-300 ${
                  mounted
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 translate-y-5"
                }`}
              >
                <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] backdrop-blur-xl p-6 space-y-4">
                  <h3 className="text-sm font-medium text-white/40 uppercase tracking-wider">
                    Quick Stats
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <p className="text-2xl font-bold text-white">
                        {posts.length}
                      </p>
                      <p className="text-xs text-white/30">Total Posts</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-2xl font-bold text-emerald-400">
                        {
                          posts.filter((p) => p.status === "PUBLISHED")
                            .length
                        }
                      </p>
                      <p className="text-xs text-white/30">Published</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-2xl font-bold text-amber-400">
                        {posts.filter((p) => p.status === "DRAFT").length}
                      </p>
                      <p className="text-xs text-white/30">Drafts</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-2xl font-bold text-red-400">
                        {posts.filter((p) => p.status === "FAILED").length}
                      </p>
                      <p className="text-xs text-white/30">Failed</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column — Dashboard Logs */}
          <div className="lg:col-span-2">
            <DashboardLogs
              posts={posts}
              loading={loading}
              runningPipeline={runningPipeline}
              runPipeline={runPipeline}
            />
          </div>
        </div>

        {/* Footer */}
        <footer
          className={`mt-16 pb-8 text-center transition-all duration-700 delay-500 ${
            mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"
          }`}
        >
          <div className="h-px w-full bg-gradient-to-r from-transparent via-white/10 to-transparent mb-6" />
          <p className="text-xs text-white/20">
            LinkedIn AI Automator &middot; Powered by Autonomous AI Agents
          </p>
        </footer>
      </div>
    </main>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <div className="h-10 w-10 rounded-full border-2 border-violet-500/30 border-t-violet-500 animate-spin" />
            <p className="text-sm text-white/30">Loading dashboard...</p>
          </div>
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
