
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const secret = process.env.PAYSTACK_SECRET_KEY;

  if (!secret) {
    return res.status(500).json({ error: "Payment service not configured." });
  }

  try {
    const { email, plan } = req.body || {};

    if (
      typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      return res.status(400).json({ error: "Enter a valid email." });
    }

    const plans = {
      monthly: 300000,
      yearly: 3000000
    };

    if (!plans[plan]) {
      return res.status(400).json({ error: "Invalid subscription plan." });
    }

    const response = await fetch(
      "https://api.paystack.co/transaction/initialize",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${secret}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email: email.trim(),
          amount: plans[plan],
          currency: "NGN",
          callback_url: "https://vyro-ai-brown.vercel.app/?payment=callback",
          metadata: {
            service: "VYRO AI",
            plan
          }
        })
      }
    );

    const data = await response.json();

    if (!response.ok || !data.status) {
      return res.status(400).json({
        error: data.message || "Could not start payment."
      });
    }

    return res.status(200).json({
      success: true,
      authorizationUrl: data.data.authorization_url,
      reference: data.data.reference
    });

  } catch (error) {
    console.error("Paystack initialization error:", error);

    return res.status(500).json({
      error: "Payment initialization failed."
    });
  }
}
