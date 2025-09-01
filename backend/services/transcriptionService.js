const OpenAI = require('openai');
const fs = require('fs');

class TranscriptionService {
  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });
  }

  async transcribeAudio(audioPath) {
    try {
      const transcription = await this.openai.audio.transcriptions.create({
        file: fs.createReadStream(audioPath),
        model: "whisper-1",
        response_format: "verbose_json",
        timestamp_granularities: ["segment"]
      });
      
      return {
        text: transcription.text,
        segments: transcription.segments
      };
    } catch (error) {
      throw new Error(`Transcription failed: ${error.message}`);
    }
  }
}

module.exports = TranscriptionService;