"use client";

import React, { useState, useEffect } from "react";
import type { Post } from "@/hooks/useAgent";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import {
  Sparkles,
  Loader2,
  Send,
  Clock,
  FileText,
  Hash,
  CalendarDays,
  Inbox,
} from "lucide-react";

interface DashboardLogsProps {
  posts: Post[];
  loading: boolean;
  runningPipeline: boolean;
  runPipeline: (topic: string) => Promise<void>;
}

export default function DashboardLogs({
  posts,
  loading,
  runningPipeline,
  runPipeline,
}: DashboardLogsProps) {
  const [topic, setTopic] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim() || runningPipeline) return;
    await runPipeline(topic.trim());
    setTopic("");
  };

  const formatDate = (dateString: string): string => {
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateString;
    }
  };

  const getStatusVariant = (
    status: string
  ): "PUBLISHED" | "DRAFT" | "FAILED" | "SCHEDULED" | "default" => {
    switch (status) {
      case "PUBLISHED":
        return "PUBLISHED";
      case "DRAFT":
        return "DRAFT";
      case "FAILED":
        return "FAILED";
      case "SCHEDULED":
        return "SCHEDULED";
      default:
        return "default";
    }
  };

  return (
    <div className="space-y-6">
      {/* Pipeline Trigger Card */}
      <div
        className={`transition-all duration-700 delay-100 ${
          mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"
        }`}
      >
        <Card className="relative overflow-hidden group">
          {/* Ambient glow */}
          <div className="absolute -top-20 -right-20 w-40 h-40 bg-violet-500/10 rounded-full blur-3xl group-hover:bg-violet-500/15 transition-all duration-700" />
          <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-cyan-500/8 rounded-full blur-3xl group-hover:bg-cyan-500/12 transition-all duration-700" />

          <CardHeader className="relative z-10">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500/20 to-blue-500/20 border border-violet-500/20">
                <Sparkles className="h-5 w-5 text-violet-400" />
              </div>
              <div>
                <CardTitle className="text-lg">AI Content Pipeline</CardTitle>
                <CardDescription className="text-white/40">
                  Enter a topic to research, generate, and publish a LinkedIn
                  post
                </CardDescription>
              </div>
            </div>
          </CardHeader>

          <CardContent className="relative z-10">
            <form onSubmit={handleSubmit} className="flex gap-3">
              <div className="relative flex-1">
                <Input
                  placeholder="e.g., The future of AI agents in enterprise..."
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  disabled={runningPipeline}
                  className="pr-4"
                />
              </div>
              <Button
                type="submit"
                disabled={!topic.trim() || runningPipeline}
                className="min-w-[180px] gap-2"
              >
                {runningPipeline ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Generate &amp; Publish
                  </>
                )}
              </Button>
            </form>

            {runningPipeline && (
              <div className="mt-4 flex items-center gap-3 rounded-xl bg-violet-500/10 border border-violet-500/20 p-3">
                <div className="relative">
                  <div className="h-2 w-2 rounded-full bg-violet-400 animate-pulse" />
                  <div className="absolute inset-0 h-2 w-2 rounded-full bg-violet-400 animate-ping" />
                </div>
                <p className="text-sm text-violet-300/80">
                  AI pipeline is running — researching topic, generating content,
                  and publishing to LinkedIn...
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Post History Card */}
      <div
        className={`transition-all duration-700 delay-200 ${
          mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-5"
        }`}
      >
        <Card className="relative overflow-hidden">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 border border-white/10">
                  <Clock className="h-5 w-5 text-white/50" />
                </div>
                <div>
                  <CardTitle className="text-lg">Post History</CardTitle>
                  <CardDescription className="text-white/40">
                    Track all generated and published content
                  </CardDescription>
                </div>
              </div>
              {posts.length > 0 && (
                <span className="text-xs text-white/30 bg-white/5 border border-white/10 rounded-full px-3 py-1">
                  {posts.length} {posts.length === 1 ? "post" : "posts"}
                </span>
              )}
            </div>
          </CardHeader>

          <CardContent>
            {loading ? (
              <div className="flex flex-col items-center justify-center py-16 gap-3">
                <Loader2 className="h-8 w-8 text-violet-400 animate-spin" />
                <p className="text-sm text-white/30">Loading history...</p>
              </div>
            ) : posts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/5 border border-white/10">
                  <Inbox className="h-8 w-8 text-white/20" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-medium text-white/40">
                    No posts yet
                  </p>
                  <p className="text-xs text-white/25 mt-1">
                    Generate your first AI-powered LinkedIn post above
                  </p>
                </div>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>
                      <div className="flex items-center gap-1.5">
                        <FileText className="h-3.5 w-3.5" />
                        Topic
                      </div>
                    </TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>
                      <div className="flex items-center gap-1.5">
                        <Hash className="h-3.5 w-3.5" />
                        LinkedIn Post ID
                      </div>
                    </TableHead>
                    <TableHead>
                      <div className="flex items-center gap-1.5">
                        <CalendarDays className="h-3.5 w-3.5" />
                        Created At
                      </div>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {posts.map((post, index) => (
                    <TableRow
                      key={post.id}
                      className="animate-fade-in"
                      style={{
                        animationDelay: `${index * 80}ms`,
                        animationFillMode: "both",
                      }}
                    >
                      <TableCell className="font-medium text-white/90 max-w-[280px] truncate">
                        {post.topic}
                      </TableCell>
                      <TableCell>
                        <Badge variant={getStatusVariant(post.status)}>
                          {post.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono text-xs text-white/40">
                        {post.linkedin_post_id || (
                          <span className="text-white/20">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-white/40 text-xs">
                        {formatDate(post.created_at)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
