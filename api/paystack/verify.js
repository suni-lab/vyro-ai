
export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const secret = process.env.PAYSTACK_SECRET_KEY;
  const reference = req.query.reference;

  if (!secret) {
    return res.status(500).json({ error: "Payment service not configured." });
  }

  if (
    typeof reference !== "string" ||
    !/^[a-zA-Z0-9.=_-]{5,100}$/.test(reference)
  ) {
    return res.status(400).json({ error: "Invalid payment reference." });
  }

  try {
    const response = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        headers: {
          Authorization: `Bearer ${secret}`
        }
      }
    );

    const result = await response.json();

    if (!response.ok || !result.status || !result.data) {
      return res.status(400).json({
        verified: false,
        error: "Could not verify payment."
      });
    }

    const payment = result.data;
    const plan = payment.metadata?.plan;

    const expectedAmounts = {
      monthly: 300000,
      yearly: 3000000
    };

    const verified =
      payment.status === "success" &&
      payment.currency === "NGN" &&
      payment.reference === reference &&
      expectedAmounts[plan] === payment.amount;

    return res.status(200).json({
      verified,
      message: verified
        ? "Payment verified successfully."
        : "Payment is unsuccessful or does not match the expected plan.",
      plan: verified ? plan : null
    });

  } catch (error) {
    console.error("Paystack verification error:", error);

    return res.status(500).json({
      verified: false,
      error: "Payment verification failed."
    });
  }
}
