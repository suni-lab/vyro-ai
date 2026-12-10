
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
      error: "Video task ID is required."
    });
  }

  if (!apiKey) {
    return res.status(500).json({
      error: "Vaideo API key is missing."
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
      return res.status(response.status).json({
        error:
          data.error?.message ||
          data.message ||
          "Could not check video status."
      });
    }

    return res.status(200).json({
      success: true,
      id: data.id || id,
      status: data.status,
      progress: data.progress || null,
      videoUrl: data.video_url || null,
      error: data.error?.message || data.error || null
    });

  } catch (error) {
    console.error("Vaideo status error:", error);

    return res.status(500).json({
      error: "Could not check video status."
    });
  }
}
