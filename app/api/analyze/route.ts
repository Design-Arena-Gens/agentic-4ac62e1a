import { NextRequest, NextResponse } from "next/server";
import ytdl from "ytdl-core";
import { YoutubeTranscript } from "youtube-transcript";
import { analyzeTranscript, TranscriptItem } from "../../../lib/analyze";
import { extractVideoId } from "../../../lib/youtube";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const url = String(body?.url ?? "").trim();

    if (!url) {
      return NextResponse.json(
        { message: "A YouTube URL is required." },
        { status: 400 }
      );
    }

    let videoId: string | null = null;
    try {
      videoId = extractVideoId(url);
    } catch (err) {
      videoId = null;
    }

    if (!videoId) {
      return NextResponse.json(
        { message: "Could not read that YouTube URL. Double-check and try again." },
        { status: 400 }
      );
    }

    const [info, transcript] = await Promise.allSettled([
      ytdl.getInfo(videoId),
      YoutubeTranscript.fetchTranscript(videoId, { lang: "en" })
    ]);

    if (info.status !== "fulfilled") {
      return NextResponse.json(
        { message: "Unable to fetch metadata for that video right now." },
        { status: 502 }
      );
    }

    if (transcript.status !== "fulfilled" || !Array.isArray(transcript.value) || transcript.value.length === 0) {
      return NextResponse.json(
        {
          message:
            "This video does not expose a transcript yet, so we can't analyze it. Try another video."
        },
        { status: 409 }
      );
    }

    const transcriptItems: TranscriptItem[] = transcript.value
      .map((item) => ({
        text: item.text ?? "",
        offset: Number(item.offset ?? 0),
        duration: Number(item.duration ?? 0.1)
      }))
      .filter((item) => item.text.trim().length > 0)
      .sort((a, b) => a.offset - b.offset);

    const clips = analyzeTranscript({
      items: transcriptItems,
      videoId,
      videoTitle: info.value.videoDetails.title,
      originalUrl: url
    });

    if (clips.length === 0) {
      return NextResponse.json(
        {
          message:
            "We couldn't spot strong viral moments in this transcript yet. Try a different URL or a more energetic video."
        },
        { status: 422 }
      );
    }

    const videoDetails = info.value.videoDetails;
    const durationSeconds = Number(videoDetails.lengthSeconds ?? 0);

    return NextResponse.json({
      video: {
        title: videoDetails.title,
        author: videoDetails.author.name,
        thumbnail: videoDetails.thumbnails.at(-1)?.url ?? "",
        durationSeconds
      },
      clips
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: "Unexpected error while analyzing that video." },
      { status: 500 }
    );
  }
}
