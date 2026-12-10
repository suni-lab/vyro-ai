
import { Client } from "magic-hour";

const client = new Client({
  token: process.env.MAGIC_HOUR_API_KEY
});

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  try {
    const { prompt, aspectRatio = "9:16" } = req.body || {};

    if (!prompt || typeof prompt !== "string" || prompt.trim().length < 5) {
      return res.status(400).json({
        error: "Please enter a longer video prompt."
      });
    }

    if (!process.env.MAGIC_HOUR_API_KEY) {
      return res.status(500).json({
        error: "Magic Hour API key is not configured."
      });
    }

    const video = await client.v1.textToVideo.create({
      endSeconds: 5,
      style: {
        prompt: prompt.trim()
      },
      aspectRatio,
      model: "ltx-2.5",
      resolution: "480p",
      audio: false,
      name: "VYRO AI Video"
    });

    return res.status(200).json({
      success: true,
      projectId: video.id,
      message: "Your video generation has started!"
    });

  } catch (error) {
    console.error("Magic Hour error:", error);

    return res.status(500).json({
      error: "Video generation failed. Please try again."
    });
  }
}
