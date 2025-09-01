const OpenAI = require('openai');

class SummarizationService {
  constructor() {
    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });
  }

  async summarizeTranscript(transcript) { 
    const response = await this.openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{
        role: "user",
        content: `Analyze this video transcript and provide:
        1. A concise summary (2-3 sentences)
        2. Key points in bullet format
        3. Important moments with their significance
        
        Format your response as JSON:
        {
          "summary": "...",
          "keyPoints": ["point1", "point2"],
          "importantMoments": [{"timestamp": "00:02:15", "content": "..."}]
        }
        
        Transcript: ${transcript}`
      }],
      temperature: 0.3
    });

    return JSON.parse(response.choices[0].message.content);
  }

  extractKeyMoments(segments, keywords = ['important', 'key', 'action', 'decision']) {
    return segments.filter(segment => 
      keywords.some(keyword => 
        segment.text.toLowerCase().includes(keyword)
      )
    );
  }
}

module.exports = SummarizationService;