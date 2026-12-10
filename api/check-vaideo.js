
export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const key = process.env.VAIDEO_API_KEY;

  if (!key) {
    return res.status(500).json({
      error: "VAIDEO_API_KEY is missing in Vercel."
    });
  }

  try {
    const response = await fetch(
      "https://app2.vaideo.org/api/v1/videos/estimate",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          prompt: "A short cinematic documentary video about ancient Egypt.",
          duration_sec: 60,
          aspect_ratio: "9:16",
          language: "en",
          ai_images: false
        })
      }
    );

    const data = await response.json();

    return res.status(response.ok ? 200 : response.status).json({
      success: response.ok,
      creditsRemaining:
        response.headers.get("X-Credits-Remaining"),
      estimate: data,
      error: data.error?.message || data.message || null
    });

  } catch (error) {
    return res.status(500).json({
      error: "Could not connect to Vaideo."
    });
  }
}
