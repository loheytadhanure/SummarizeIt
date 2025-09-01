import fs from "fs";
import fetch from "node-fetch";
import FormData from "form-data";

async function transcribeAudio(audioFilePath) {
  const formData = new FormData();
  formData.append("file", fs.createReadStream(audioFilePath));
  formData.append("model", "whisper-1");

  const response = await fetch("https://api.openai.com/v1/audio/transcriptions", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` },
    body: formData,
  });

  const result = await response.json();
  return result.text; // transcript
}

export { transcribeAudio };
