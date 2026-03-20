"use client";

import { useState, useCallback } from "react";
import { Toaster, toast } from "react-hot-toast";
import {
  Send,
  Trash2,
  Plus,
  X,
  MessageSquare,
  ListOrdered,
  Search,
  Loader2,
  Sparkles,
  Hash,
} from "lucide-react";

type PostedTweet = { id: string; text: string };

type Tab = "compose" | "thread" | "delete";

export default function Home() {
  const [tab, setTab] = useState<Tab>("compose");

  return (
    <div className="min-h-screen flex flex-col items-center px-4 py-8">
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: "rgba(30,20,60,0.95)",
            color: "#fff",
            border: "1px solid rgba(168,85,247,0.3)",
            backdropFilter: "blur(20px)",
          },
        }}
      />

      {/* Header */}
      <header className="w-full max-w-2xl mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl btn-gradient flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <h1 className="text-3xl font-bold gradient-text">X Client</h1>
        </div>
        <p className="text-white/40 text-sm ml-[52px]">
          Post, thread, and manage your tweets
        </p>
      </header>

      {/* Tabs */}
      <div className="w-full max-w-2xl mb-6">
        <div className="glass rounded-2xl p-1.5 flex gap-1.5">
          {(
            [
              { key: "compose", label: "Compose", icon: MessageSquare },
              { key: "thread", label: "Thread", icon: ListOrdered },
              { key: "delete", label: "Delete", icon: Trash2 },
            ] as const
          ).map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-medium transition-all duration-300 cursor-pointer ${
                tab === key
                  ? "tab-active text-white"
                  : "text-white/50 hover:text-white/80 hover:bg-white/5"
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <main className="w-full max-w-2xl">
        {tab === "compose" && <ComposeTab />}
        {tab === "thread" && <ThreadTab />}
        {tab === "delete" && <DeleteTab />}
      </main>
    </div>
  );
}

/* ──────────────────────────────────────────
   Compose Tab
   ────────────────────────────────────────── */

function ComposeTab() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [posted, setPosted] = useState<PostedTweet[]>([]);

  const charCount = text.length;
  const charColor =
    charCount > 270 ? "text-red-400" : charCount > 240 ? "text-yellow-400" : "text-white/40";

  const handlePost = async () => {
    if (!text.trim() || charCount > 280) return;
    setLoading(true);
    try {
      const res = await fetch("/api/tweet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: text.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success("Tweet posted!");
      setPosted((prev) => [data.tweet, ...prev]);
      setText("");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to post");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass rounded-2xl p-6 glow-pulse">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-2 h-2 rounded-full bg-green-400" />
          <span className="text-white/60 text-sm">Compose a tweet</span>
        </div>
        <textarea
          className="w-full bg-transparent text-white text-lg placeholder-white/20 resize-none border border-white/10 rounded-xl p-4 min-h-[120px] transition-all"
          placeholder="What's happening?"
          value={text}
          onChange={(e) => setText(e.target.value)}
          maxLength={300}
        />
        <div className="flex items-center justify-between mt-4">
          <span className={`text-sm font-mono char-counter ${charColor}`}>
            {charCount}/280
          </span>
          <button
            onClick={handlePost}
            disabled={loading || !text.trim() || charCount > 280}
            className="btn-gradient px-6 py-2.5 rounded-xl text-white font-semibold text-sm flex items-center gap-2 cursor-pointer"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            {loading ? "Posting..." : "Post"}
          </button>
        </div>
      </div>

      {/* Recently posted */}
      {posted.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-white/50 text-sm font-medium flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5" />
            Recently posted
          </h3>
          {posted.map((tweet) => (
            <div key={tweet.id} className="glass rounded-xl p-4 tweet-card">
              <p className="text-white/90 text-sm">{tweet.text}</p>
              <p className="text-white/30 text-xs mt-2 font-mono">ID: {tweet.id}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ──────────────────────────────────────────
   Thread Tab
   ────────────────────────────────────────── */

function ThreadTab() {
  const [tweets, setTweets] = useState<string[]>(["", ""]);
  const [loading, setLoading] = useState(false);
  const [posted, setPosted] = useState<PostedTweet[]>([]);

  const updateTweet = (index: number, value: string) => {
    setTweets((prev) => prev.map((t, i) => (i === index ? value : t)));
  };

  const addTweet = () => setTweets((prev) => [...prev, ""]);

  const removeTweet = (index: number) => {
    if (tweets.length <= 2) return;
    setTweets((prev) => prev.filter((_, i) => i !== index));
  };

  const canPost = tweets.every((t) => t.trim().length > 0 && t.length <= 280);

  const handlePost = async () => {
    if (!canPost) return;
    setLoading(true);
    try {
      const res = await fetch("/api/thread", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tweets: tweets.map((t) => t.trim()) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success(`Thread posted! (${data.thread.length} tweets)`);
      setPosted(data.thread);
      setTweets(["", ""]);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to post thread");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass rounded-2xl p-6 glow-pulse">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-2 h-2 rounded-full bg-purple-400" />
          <span className="text-white/60 text-sm">Build a thread</span>
        </div>

        <div className="space-y-4">
          {tweets.map((text, i) => {
            const count = text.length;
            const color =
              count > 270 ? "text-red-400" : count > 240 ? "text-yellow-400" : "text-white/40";

            return (
              <div key={i} className="relative">
                {/* Thread line */}
                {i < tweets.length - 1 && (
                  <div className="absolute left-6 top-[calc(100%+2px)] w-0.5 h-4 bg-gradient-to-b from-purple-500/40 to-transparent" />
                )}
                <div className="glass-strong rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-mono text-purple-400/80 flex items-center gap-1.5">
                      <Hash className="w-3 h-3" />
                      {i + 1}/{tweets.length}
                    </span>
                    {tweets.length > 2 && (
                      <button
                        onClick={() => removeTweet(i)}
                        className="text-white/30 hover:text-red-400 transition-colors cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  <textarea
                    className="w-full bg-transparent text-white text-sm placeholder-white/20 resize-none border-0 p-0 min-h-[80px] focus:ring-0 focus:shadow-none focus:border-0"
                    placeholder={i === 0 ? "Start your thread..." : "Continue the thread..."}
                    value={text}
                    onChange={(e) => updateTweet(i, e.target.value)}
                    maxLength={300}
                  />
                  <div className="flex justify-end">
                    <span className={`text-xs font-mono char-counter ${color}`}>
                      {count}/280
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between mt-4">
          <button
            onClick={addTweet}
            className="glass-strong px-4 py-2 rounded-xl text-white/70 text-sm flex items-center gap-2 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add tweet
          </button>
          <button
            onClick={handlePost}
            disabled={loading || !canPost}
            className="btn-gradient px-6 py-2.5 rounded-xl text-white font-semibold text-sm flex items-center gap-2 cursor-pointer"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            {loading ? "Posting..." : `Post Thread (${tweets.length})`}
          </button>
        </div>
      </div>

      {/* Posted thread */}
      {posted.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-white/50 text-sm font-medium flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5" />
            Posted thread
          </h3>
          {posted.map((tweet, i) => (
            <div key={tweet.id} className="glass rounded-xl p-4 tweet-card relative">
              {i < posted.length - 1 && (
                <div className="absolute left-6 top-[calc(100%+2px)] w-0.5 h-3 bg-gradient-to-b from-cyan-500/40 to-transparent" />
              )}
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-mono text-cyan-400/60">
                  {i + 1}/{posted.length}
                </span>
              </div>
              <p className="text-white/90 text-sm">{tweet.text}</p>
              <p className="text-white/30 text-xs mt-2 font-mono">ID: {tweet.id}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ──────────────────────────────────────────
   Delete Tab
   ────────────────────────────────────────── */

function DeleteTab() {
  const [tweetId, setTweetId] = useState("");
  const [loading, setLoading] = useState(false);
  const [deleted, setDeleted] = useState<string[]>([]);
  const [bulkIds, setBulkIds] = useState("");
  const [mode, setMode] = useState<"single" | "bulk">("single");
  const [bulkLoading, setBulkLoading] = useState(false);

  const handleDelete = async () => {
    if (!tweetId.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/delete-tweet", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: tweetId.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success("Tweet deleted!");
      setDeleted((prev) => [tweetId.trim(), ...prev]);
      setTweetId("");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to delete");
    } finally {
      setLoading(false);
    }
  };

  const handleBulkDelete = async () => {
    const ids = bulkIds
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (ids.length === 0) return;

    setBulkLoading(true);
    let successCount = 0;
    const failed: string[] = [];

    for (const id of ids) {
      try {
        const res = await fetch("/api/delete-tweet", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id }),
        });
        if (!res.ok) {
          failed.push(id);
        } else {
          successCount++;
          setDeleted((prev) => [id, ...prev]);
        }
      } catch {
        failed.push(id);
      }
    }

    if (successCount > 0) toast.success(`Deleted ${successCount} tweet(s)`);
    if (failed.length > 0) toast.error(`Failed to delete ${failed.length} tweet(s)`);
    setBulkIds("");
    setBulkLoading(false);
  };

  return (
    <div className="space-y-6">
      <div className="glass rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-2 h-2 rounded-full bg-red-400" />
          <span className="text-white/60 text-sm">Delete tweets</span>
        </div>

        {/* Mode toggle */}
        <div className="flex gap-2 mb-4">
          {(["single", "bulk"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`px-4 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                mode === m
                  ? "bg-red-500/20 text-red-400 border border-red-500/30"
                  : "text-white/40 border border-white/10 hover:text-white/60"
              }`}
            >
              {m === "single" ? "Single" : "Bulk"}
            </button>
          ))}
        </div>

        {mode === "single" ? (
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
              <input
                type="text"
                className="w-full bg-white/5 text-white text-sm placeholder-white/20 border border-white/10 rounded-xl py-3 pl-10 pr-4 transition-all"
                placeholder="Enter tweet ID..."
                value={tweetId}
                onChange={(e) => setTweetId(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleDelete()}
              />
            </div>
            <button
              onClick={handleDelete}
              disabled={loading || !tweetId.trim()}
              className="btn-danger px-5 py-3 rounded-xl text-white font-semibold text-sm flex items-center gap-2 cursor-pointer"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Trash2 className="w-4 h-4" />
              )}
              Delete
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <textarea
              className="w-full bg-white/5 text-white text-sm placeholder-white/20 border border-white/10 rounded-xl p-4 min-h-[120px] resize-none transition-all font-mono"
              placeholder="Paste tweet IDs (one per line or comma-separated)..."
              value={bulkIds}
              onChange={(e) => setBulkIds(e.target.value)}
            />
            <button
              onClick={handleBulkDelete}
              disabled={bulkLoading || !bulkIds.trim()}
              className="btn-danger px-5 py-2.5 rounded-xl text-white font-semibold text-sm flex items-center gap-2 cursor-pointer"
            >
              {bulkLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Trash2 className="w-4 h-4" />
              )}
              {bulkLoading ? "Deleting..." : "Delete All"}
            </button>
          </div>
        )}
      </div>

      {/* Deletion history */}
      {deleted.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-white/50 text-sm font-medium flex items-center gap-2">
            <Trash2 className="w-3.5 h-3.5" />
            Deleted tweets
          </h3>
          {deleted.map((id, i) => (
            <div
              key={`${id}-${i}`}
              className="glass rounded-xl p-3 flex items-center justify-between"
            >
              <span className="text-white/50 text-sm font-mono">{id}</span>
              <span className="text-xs text-red-400/60">deleted</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
