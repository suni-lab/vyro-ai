
import { Client } from "magic-hour";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  const id = req.query.id;

  if (!id || typeof id !== "string") {
    return res.status(400).json({
      error: "Video project ID is required."
    });
  }

  if (!process.env.MAGIC_HOUR_API_KEY) {
    return res.status(500).json({
      error: "Magic Hour API key is not configured."
    });
  }

  try {
    const client = new Client({
      token: process.env.MAGIC_HOUR_API_KEY
    });

    const video = await client.v1.videoProjects.get({ id });

    return res.status(200).json({
      success: true,
      id: video.id,
      status: video.status,
      videoUrl: video.downloads?.[0]?.url || null,
      error: video.error?.message || null
    });

  } catch (error) {
    console.error("Magic Hour status error:", error);

    return res.status(500).json({
      error: "Could not check video status."
    });
  }
}
