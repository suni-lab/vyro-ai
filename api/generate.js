export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  const apiKey = process.env.RUNWAYML_API_SECRET;

  if (!apiKey) {
    return res.status(500).json({
      error: "Runway API key is not configured."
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
      videoDuration < 3 ||
      videoDuration > 20
    ) {
      return res.status(400).json({
        error: "Runway Kling 4 Flash supports clips from 3 to 20 seconds."
      });
    }

    const requestedRatio =
      aspectRatio || aspect_ratio || "9:16";

    const ratioMap = {
      "9:16": "720:1280",
      "16:9": "1280:720"
    };

    if (!ratioMap[requestedRatio]) {
      return res.status(400).json({
        error: "Invalid video aspect ratio."
      });
    }

    const promptText =
      `${prompt.trim()}. ` +
      "Create genuine continuous animated video, not a still image or slideshow. " +
      "Show visible character movement, natural actions, moving environments, " +
      "and cinematic camera motion. " +
      "Use synchronized environmental audio, sound effects, and suitable background audio where supported.";

    const response = await fetch(
      "https://api.dev.runwayml.com/v1/text_to_video",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "X-Runway-Version": "2024-11-06",
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "kling_4_flash",
          promptText: promptText.slice(0, 1000),
          duration: videoDuration,
          ratio: ratioMap[requestedRatio]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error(
        "Runway generation error:",
        response.status,
        data
      );

      return res.status(response.status).json({
        error:
          data.error ||
          data.message ||
          "Runway video generation failed."
      });
    }

    return res.status(200).json({
      success: true,
      projectId: data.id,
      status: data.status,
      message: "Your animated video generation has started!"
    });

  } catch (error) {
    console.error("VYRO Runway generation error:", error);

    return res.status(500).json({
      error: "Something went wrong while creating your video."
    });
  }
}
