export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  const apiKey = process.env.RUNWAYML_API_SECRET;
  const id = req.query.id;

  if (!id) {
    return res.status(400).json({
      error: "Video task ID is required."
    });
  }

  if (!apiKey) {
    return res.status(500).json({
      error: "Runway API key is not configured."
    });
  }

  try {
    const response = await fetch(
      `https://api.dev.runwayml.com/v1/tasks/${encodeURIComponent(id)}`,
      {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "X-Runway-Version": "2024-11-06"
        }
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Runway status error:", response.status, data);

      return res.status(response.status).json({
        error: data.error || data.message || "Could not check video status."
      });
    }

    const output = Array.isArray(data.output)
      ? data.output[0]
      : data.output;

    return res.status(200).json({
      success: true,
      id: data.id,
      status: data.status,
      progress: data.progress || null,
      videoUrl: typeof output === "string"
        ? output
        : output?.url || output?.uri || null,
      error: data.failure || data.error || null
    });

  } catch (error) {
    console.error("VYRO Runway status error:", error);

    return res.status(500).json({
      error: "Could not check video status."
    });
  }
}
