import express from "express";
import cors from "cors";
import fetch from "node-fetch";
import dotenv from "dotenv";

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static("."));

// Route
app.post("/ask-ai", async (req, res) => {
  try {
    const { question } = req.body;

    // Validate input
    if (!question) {
      return res.status(400).json({ reply: "Question is required." });
    }

    // Call Hugging Face API
    const response = await fetch(
      "https://router.huggingface.co/hf-inference/models/google/flan-t5-base",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.HF_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ inputs: question }),
      }
    );

    const data = await response.json();
    console.log("HF Response:", data);

    let reply = "AI could not respond.";

    if (Array.isArray(data) && data.length > 0 && data[0].generated_text) {
      reply = data[0].generated_text;
    } else if (data.generated_text) {
      reply = data.generated_text;
    } else if (data.error) {
      reply = "HF Error: " + data.error;
    }

    res.json({ reply });

  } catch (error) {
    console.error("Server Error:", error);
    res.status(500).json({ reply: "Server error." });
  }
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});