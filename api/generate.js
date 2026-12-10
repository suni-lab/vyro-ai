export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.AGNES_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      error: "Agnes API key is not configured."
    });
  }

  try {
    const {
      prompt,
      duration,
      durationSec,
      duration_sec,
      aspectRatio,
      aspect_ratio
    } = req.body || {};

    if (typeof prompt !== "string" || prompt.trim().length < 5) {
      return res.status(400).json({
        error: "Please enter a longer video prompt."
      });
    }

    const seconds = Number(
      durationSec || duration_sec || duration || 8
    );

    if (!Number.isInteger(seconds) || seconds < 4 || seconds > 12) {
      return res.status(400).json({
        error: "Agnes Flash supports videos from 4 to 12 seconds."
      });
    }

    const ratio = aspectRatio || aspect_ratio || "9:16";

    const allowedRatios = [
      "16:9", "9:16", "1:1",
      "4:3", "3:4", "21:9"
    ];

    if (!allowedRatios.includes(ratio)) {
      return res.status(400).json({
        error: "Invalid video aspect ratio."
      });
    }

    const response = await fetch(
      "https://apihub.agnes-ai.com/v1/videos",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "agnes-video-2.5-flash",
          prompt: prompt.trim().slice(0, 2000),
          mode: "text",
          seconds: String(seconds),
          size: "720P",
          aspect_ratio: ratio
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Agnes generation error:", response.status, data);

      return res.status(response.status).json({
        error: data.error?.message ||
          data.message ||
          "Agnes video generation failed."
      });
    }

    const videoId = data.video_id || data.id;

    if (!videoId) {
      console.error("Agnes response missing video ID:", data);

      return res.status(502).json({
        error: "Agnes did not return a video ID."
      });
    }

    return res.status(200).json({
      success: true,
      projectId: videoId,
      status: data.status || "pending",
      message: "Your video generation has started!"
    });

  } catch (error) {
    console.error("VYRO Agnes error:", error);

    return res.status(500).json({
      error: "Something went wrong while creating your video."
    });
  }
}
