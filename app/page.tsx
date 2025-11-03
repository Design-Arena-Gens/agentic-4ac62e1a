"use client";

import { FormEvent, useState } from "react";
import ClipResult from "../components/ClipResult";

interface ClipSuggestion {
  clipId: string;
  videoId: string;
  title: string;
  description: string;
  tags: string[];
  transcript: string;
  start: number;
  end: number;
  lengthSeconds: number;
  viralityScore: number;
  hook: string;
}

interface AnalyzeResponse {
  video: {
    title: string;
    author: string;
    thumbnail: string;
    durationSeconds: number;
  };
  clips: ClipSuggestion[];
}

export default function HomePage() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalyzeResponse | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setResult(null);

    if (!url.trim()) {
      setError("Please drop in a YouTube video URL.");
      return;
    }

    try {
      setLoading(true);
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ url })
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.message ?? "Unable to analyze that video yet.");
      }

      const payload: AnalyzeResponse = await response.json();
      setResult(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-shell">
      <div className="panel hero">
        <h1>
          Clip <span>Alchemy</span> for YouTube &amp; Reels
        </h1>
        <p>
          Drop any YouTube link. We dissect the story arc, score virality signals,
          and spin out Shorts-ready clips with magnetic titles, binge-worthy descriptions,
          and viral tags automatically.
        </p>
      </div>

      <div className="panel analyzer-panel">
        <form className="form-group" onSubmit={handleSubmit}>
          <label htmlFor="youtube-url">
            Paste the video URL you want to explode into viral clips
          </label>
          <input
            id="youtube-url"
            type="url"
            placeholder="https://www.youtube.com/watch?v=..."
            value={url}
            onChange={(event) => setUrl(event.target.value)}
          />
          <button className="primary-button" type="submit" disabled={loading}>
            {loading ? "Scoring Virality Signals..." : "Analyze Video"}
          </button>
        </form>

        {error && <div className="error-banner">{error}</div>}

        {result && (
          <>
            <div className="meta-row" style={{ marginTop: 24 }}>
              <div className="meta-chip">
                Video: <strong>{result.video.title}</strong>
              </div>
              <div className="meta-chip">
                Creator: <strong>{result.video.author}</strong>
              </div>
              <div className="meta-chip">
                Duration:{" "}
                <strong>
                  {Math.round(result.video.durationSeconds / 60)} min
                </strong>
              </div>
            </div>
            <div className="results-grid">
              {result.clips.map((clip) => (
                <ClipResult key={clip.clipId} clip={clip} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
