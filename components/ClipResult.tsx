"use client";

import { useMemo } from "react";

export interface ClipSuggestion {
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

interface Props {
  clip: ClipSuggestion;
}

function formatTimestamp(seconds: number) {
  const rounded = Math.floor(seconds);
  const hrs = Math.floor(rounded / 3600);
  const mins = Math.floor((rounded % 3600) / 60);
  const secs = rounded % 60;

  const parts = [mins.toString().padStart(2, "0"), secs.toString().padStart(2, "0")];
  if (hrs > 0) {
    parts.unshift(hrs.toString());
  }
  return parts.join(":");
}

export default function ClipResult({ clip }: Props) {
  const shareableLink = useMemo(() => {
    const url = new URL("https://www.youtube.com/watch");
    url.searchParams.set("v", clip.videoId);
    url.searchParams.set("t", Math.floor(clip.start).toString());
    return url.toString();
  }, [clip.videoId, clip.start]);

  return (
    <div className="panel result-card">
      <span className="score-pill">Virality Score: {clip.viralityScore.toFixed(1)}</span>
      <div>
        <div className="meta-row" style={{ marginBottom: 8 }}>
          <div className="meta-chip">
            Window: {formatTimestamp(clip.start)} - {formatTimestamp(clip.end)}
          </div>
          <div className="meta-chip">{clip.lengthSeconds.toFixed(0)} sec clip</div>
        </div>
        <h3>{clip.title}</h3>
        <p style={{ margin: "8px 0 0", color: "rgba(244,244,255,0.75)" }}>{clip.hook}</p>
      </div>
      <div>
        <strong>Description</strong>
        <p style={{ marginTop: 8, lineHeight: 1.6 }}>{clip.description}</p>
      </div>
      <div>
        <strong>Tags</strong>
        <div className="tag-cloud">
          {clip.tags.map((tag) => (
            <span key={tag} className="tag">
              {tag}
            </span>
          ))}
        </div>
      </div>
      <div>
        <strong>Transcript Slice</strong>
        <pre>{clip.transcript}</pre>
      </div>
      <div>
        <strong>Share Link</strong>
        <p style={{ marginTop: 8, fontSize: "0.9rem", wordBreak: "break-all" }}>
          {shareableLink}
        </p>
      </div>
    </div>
  );
}
