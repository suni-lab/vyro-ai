export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  const apiKey = process.env.AGNES_API_KEY;
  const id = req.query.id;

  if (!id) {
    return res.status(400).json({
      error: "Video task ID is required."
    });
  }

  if (!apiKey) {
    return res.status(500).json({
      error: "Agnes API key is not configured."
    });
  }

  try {
    const url =
      `https://apihub.agnes-ai.com/agnesapi?video_id=${encodeURIComponent(id)}&model_name=agnes-video-2.5-flash`;

    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${apiKey}`
      }
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Agnes status error:", response.status, data);

      return res.status(response.status).json({
        error:
          data.error?.message ||
          data.message ||
          "Could not check video status."
      });
    }

    const status = data.status || "processing";

    return res.status(200).json({
      success: true,
      id: data.video_id || data.id || id,
      status:
        status === "completed" ? "succeeded" : status,
      progress: data.progress || null,
      videoUrl:
        data.url ||
        data.video_url ||
        data.output?.url ||
        null,
      error:
        data.error?.message ||
        data.error ||
        data.failure ||
        null
    });

  } catch (error) {
    console.error("VYRO Agnes status error:", error);

    return res.status(500).json({
      error: "Could not check video status."
    });
  }
}
