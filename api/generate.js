export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  const apiKey = process.env.VAIDEO_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      error: "Vaideo API key is not configured."
    });
  }

  try {
    const {
      prompt,
      duration,
      durationSec,
      duration_sec,
      aspectRatio,
      aspect_ratio,
      voice,
      style
    } = req.body || {};

    if (
      typeof prompt !== "string" ||
      prompt.trim().length < 5
    ) {
      return res.status(400).json({
        error: "Please enter a longer video prompt."
      });
    }

    const videoDuration = Number(
      durationSec || duration_sec || duration || 20
    );

    if (
      !Number.isInteger(videoDuration) ||
      videoDuration < 6 ||
      videoDuration > 300
    ) {
      return res.status(400).json({
        error: "Video duration must be between 6 and 300 seconds."
      });
    }

    const ratio = aspectRatio || aspect_ratio || "9:16";

    if (!["9:16", "16:9"].includes(ratio)) {
      return res.status(400).json({
        error: "Invalid video aspect ratio."
      });
    }

    const payload = {
      prompt: prompt.trim(),
      duration_sec: videoDuration,
      aspect_ratio: ratio,
      language: "en",
      style: style || "cinematic",
      subtitles: true,
      ai_images: false
    };

    if (voice) {
      payload.voice = voice;
    }

    const response = await fetch(
      "https://app2.vaideo.org/api/v1/videos",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Vaideo API error:", response.status, data);

      return res.status(response.status).json({
        error: data.error || data.message || "Video generation failed."
      });
    }

    return res.status(200).json({
      success: true,
      projectId: data.id,
      status: data.status,
      credits: data.credits,
      message: "Your video generation has started!"
    });

  } catch (error) {
    console.error("VYRO generation error:", error);

    return res.status(500).json({
      error: "Something went wrong while creating your video."
    });
  }
}

