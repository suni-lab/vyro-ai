export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  const apiKey = process.env.VAIDEO_API_KEY;
  const id = req.query.id;

  if (!id) {
    return res.status(400).json({
      error: "Video project ID is required."
    });
  }

  if (!apiKey) {
    return res.status(500).json({
      error: "Vaideo API key is not configured."
    });
  }

  try {
    const response = await fetch(
      `https://app2.vaideo.org/api/v1/videos/${encodeURIComponent(id)}`,
      {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${apiKey}`
        }
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Vaideo status error:", response.status, data);

      return res.status(response.status).json({
        error: data.error || data.message || "Could not check video status."
      });
    }

    return res.status(200).json({
      success: true,
      id: data.id,
      status: data.status,
      progress: data.progress || null,
      videoUrl: data.video_url || null,
      error: data.error || null
    });

  } catch (error) {
    console.error("VYRO status error:", error);

    return res.status(500).json({
      error: "Could not check video status."
    });
  }
}
