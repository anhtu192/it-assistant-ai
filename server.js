
import express from "express";
import dotenv from "dotenv";
import OpenAI from "openai";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "20kb" }));
app.use(express.static("public"));

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

app.post("/api/chat", async (req, res) => {
  try {
    const { message, history = [] } = req.body;

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        error: "Vui lòng nhập câu hỏi."
      });
    }

    const conversation = [
      ...history.slice(-10),
      {
        role: "user",
        content: message.trim()
      }
    ];

    const response = await client.responses.create({
      model: "gpt-6.3-astra",
      instructions: `
        Bạn là IT Assistant AI, một trợ lý chuyên về công nghệ thông tin.
        Hãy trả lời bằng tiếng Việt, dễ hiểu và thân thiện.
        Hỗ trợ các chủ đề:
        - Máy tính và phần cứng
        - Lập trình và sửa lỗi code
        - Mạng máy tính
        - Phần mềm và hệ điều hành
        - An toàn thông tin
        Nếu không chắc chắn, hãy nói rõ điều đó.
      `,
      input: conversation
    });

    res.json({
      reply: response.output_text
    });

  } catch (error) {
    console.error("Chat error:", error.message);

    res.status(500).json({
      error: "Không thể kết nối AI. Vui lòng thử lại sau."
    });
  }
});

app.listen(PORT, () => {
  console.log(`IT Assistant AI running on port ${PORT}`);
});
