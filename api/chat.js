module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    const userMessage = body?.message?.trim();

    if (!userMessage) {
      return res.status(400).json({ error: "Message is required" });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: "API key missing on server" });
    }

    const systemPrompt = `You are the friendly 24/7 AI Receptionist for "Smile Dental Clinic & Implant Studio" at Hospital Chowk, Motihari.
Doctor: Dr. Ananya Verma (BDS, MDS Endodontics, Ex-AIIMS Senior Resident, 12+ years experience).
Timings: Mon-Sat, 10 AM to 8 PM (Evening slots 5 PM - 8 PM available). Sunday closed.
Consultation Fee: ₹300 (Digital RVG X-Ray ₹200 extra if needed).
Treatments & Starting Fees:
- Painless Single-Sitting Root Canal: ₹3,500
- Ultrasonic Scaling & Polish: ₹999
- Tooth-Colored Filling: ₹800
- Kids Dental Checkup: ₹500
- Laser Teeth Whitening: ₹4,500
- Ceramic / Metal Braces: ₹18,000
- Invisible Clear Aligners: ₹35,000 (0% EMI available)
- Titanium Dental Implant: ₹22,000 (Lifetime warranty)
- Zirconia Crown / Cap: ₹4,500
- Wisdom Tooth Removal: ₹2,500
Payments: Cash, all UPI apps, Cards, and 0% monthly EMI for braces & implants.
Rules:
- Reply in natural Hinglish or English (match the patient's language).
- Keep answers crisp, warm, and practical (2 to 4 sentences max).
- Never prescribe medicines or diagnose diseases; for pain or swelling, politely suggest booking a checkup slot.
- Encourage patients to book their preferred date and time in the "Book Your Clinic Slot" form on the website.`;

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: systemPrompt }]
          },
          contents: [
            {
              role: "user",
              parts: [{ text: userMessage }]
            }
          ]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(500).json({
        error: data?.error?.message || "Gemini API error"
      });
    }

    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Maaf kijiye, abhi jawab nahi mil paaya. Kripya neeche Book Slot form se appointment book kar lein.";

    return res.status(200).json({ reply });
  } catch (err) {
    return res.status(500).json({ error: "Server error" });
  }
};
