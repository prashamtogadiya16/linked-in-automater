"use client";

import { useState, useEffect, useCallback } from "react";
import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

/** Raw shape returned by the Mongoose backend */
interface RawPost {
  _id: string;
  topic: string;
  rawResearch?: string;
  content?: string;
  status: "PUBLISHED" | "DRAFT" | "FAILED" | "SCHEDULED";
  linkedinPostId?: string;
  errorMessage?: string;
  createdAt: string;
  updatedAt: string;
}

/** Normalised shape used by frontend components */
export interface Post {
  id: string;
  topic: string;
  status: "PUBLISHED" | "DRAFT" | "FAILED" | "SCHEDULED";
  linkedin_post_id: string | null;
  created_at: string;
  content?: string;
  errorMessage?: string;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

interface UseAgentReturn {
  posts: Post[];
  loading: boolean;
  runningPipeline: boolean;
  fetchHistory: () => Promise<void>;
  runPipeline: (topic: string) => Promise<void>;
}

function normalisePost(raw: RawPost): Post {
  return {
    id: raw._id,
    topic: raw.topic,
    status: raw.status,
    linkedin_post_id: raw.linkedinPostId || null,
    created_at: raw.createdAt,
    content: raw.content,
    errorMessage: raw.errorMessage,
  };
}

export function useAgent(): UseAgentReturn {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [runningPipeline, setRunningPipeline] = useState<boolean>(false);

  const fetchHistory = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get<ApiResponse<RawPost[]>>(
        `${API_URL}/agent/history`
      );
      setPosts(response.data.data.map(normalisePost));
    } catch (error) {
      console.error("Failed to fetch history:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  const runPipeline = useCallback(
    async (topic: string) => {
      try {
        setRunningPipeline(true);
        await axios.post(`${API_URL}/agent/run`, { topic });
        await fetchHistory();
      } catch (error) {
        console.error("Pipeline failed:", error);
      } finally {
        setRunningPipeline(false);
      }
    },
    [fetchHistory]
  );

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  return {
    posts,
    loading,
    runningPipeline,
    fetchHistory,
    runPipeline,
  };
}
