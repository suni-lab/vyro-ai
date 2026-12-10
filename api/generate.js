
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  const apiKey = process.env.VAIDEO_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      error: "Vaideo API key is missing."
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
      durationSec || duration_sec || duration || 60
    );

    if (!Number.isInteger(seconds) || seconds < 6 || seconds > 60) {
      return res.status(400).json({
        error: "The first VYRO test supports 6 to 60 seconds."
      });
    }

    const ratio = aspectRatio || aspect_ratio || "9:16";

    if (!["9:16", "16:9"].includes(ratio)) {
      return res.status(400).json({
        error: "Choose 9:16 or 16:9."
      });
    }

    const response = await fetch(
      "https://app2.vaideo.org/api/v1/videos",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          prompt: prompt.trim().slice(0, 4000),
          duration_sec: seconds,
          aspect_ratio: ratio,
          language: "en",
          style: "documentary",
          subtitles: true,
          ai_images: false
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Vaideo generation error:", response.status, data);

      return res.status(response.status).json({
        error:
          data.error?.message ||
          data.message ||
          "Vaideo could not start your video."
      });
    }

    if (!data.id) {
      return res.status(502).json({
        error: "Vaideo did not return a video ID."
      });
    }

    return res.status(200).json({
      success: true,
      projectId: data.id,
      status: data.status || "queued",
      credits: data.credits || 1,
      message: "Your video is being created!"
    });

  } catch (error) {
    console.error("VYRO Vaideo error:", error);

    return res.status(500).json({
      error: "Something went wrong while creating your video."
    });
  }
}
