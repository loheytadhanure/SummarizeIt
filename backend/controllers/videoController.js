import { transcribeAudio } from "../utils/transcribe.js";
import { exec } from "child_process";
import path from "path";
import fs from "fs";
import { v4 as uuidv4 } from "uuid";
import OpenAI from "openai";

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// Summarization function
const summarizeTranscript = async (transcript) => {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{
        role: "user",
        content: `Analyze this video transcript and provide:
        1. A concise summary (2-3 sentences)
        2. Key points in bullet format
        3. Important moments with their significance
        
        Format your response as JSON:
        {
          "summary": "Brief overview of the content",
          "keyPoints": ["point1", "point2", "point3"],
          "importantMoments": [{"timestamp": "estimated time", "content": "important content"}]
        }
        
        Transcript: ${transcript}`
      }],
      temperature: 0.3
    });

    return JSON.parse(response.choices[0].message.content);
  } catch (error) {
    console.error('Summarization error:', error);
    // Fallback if API fails
    return {
      summary: "Unable to generate summary",
      keyPoints: ["Transcription completed successfully"],
      importantMoments: []
    };
  }
};

// Extract key moments based on keywords
const extractKeyMoments = (transcript) => {
  const keywords = ['important', 'key', 'action', 'decision', 'problem', 'solution', 'next steps'];
  const sentences = transcript.split(/[.!?]+/).filter(s => s.trim().length > 0);
  
  const keyMoments = sentences
    .filter(sentence => 
      keywords.some(keyword => 
        sentence.toLowerCase().includes(keyword)
      )
    )
    .map((sentence, index) => ({
      timestamp: `Segment ${index + 1}`,
      content: sentence.trim()
    }));

  return keyMoments;
};

// Enhanced audio extraction with better error handling
const extractAudio = (videoPath, audioPath) => {
  return new Promise((resolve, reject) => {
    const command = `ffmpeg -i "${videoPath}" -vn -acodec pcm_s16le -ar 16000 -ac 1 "${audioPath}" -y`;
    
    exec(command, (err, stdout, stderr) => {
      if (err) {
        console.error("ffmpeg error:", stderr);
        reject(err);
      } else {
        console.log("Audio extraction completed");
        resolve();
      }
    });
  });
};

export const processVideo = async (req, res) => {
  const workingId = uuidv4();
  let audioPath = null;
  let videoPath = null;

  try {
    if (!req.file) {
      return res.status(400).json({ error: "No video file uploaded" });
    }

    videoPath = req.file.path;
    audioPath = path.join("uploads", `temp-audio-${workingId}.wav`);

    console.log("Starting video processing...");

    // Step 1: Extract audio using ffmpeg with better format for speech recognition
    console.log("Extracting audio...");
    await extractAudio(videoPath, audioPath);

    // Step 2: Transcribe with Whisper
    console.log("Transcribing audio...");
    const transcript = await transcribeAudio(audioPath);

    if (!transcript || transcript.trim().length === 0) {
      throw new Error("No speech detected in the audio");
    }

    // Step 3: Summarize transcript
    console.log("Generating summary...");
    const summary = await summarizeTranscript(transcript);

    // Step 4: Extract key moments from transcript
    console.log("Extracting key moments...");
    const keyMoments = extractKeyMoments(transcript);

    // Step 5: Clean up temporary files
    if (fs.existsSync(audioPath)) {
      fs.unlinkSync(audioPath);
    }
    if (fs.existsSync(videoPath)) {
      fs.unlinkSync(videoPath);
    }

    // Step 6: Return comprehensive results
    res.json({
      success: true,
      data: {
        // Original transcript
        fullTranscript: transcript,
        
        // AI-generated summary
        summary: summary.summary,
        keyPoints: summary.keyPoints,
        aiImportantMoments: summary.importantMoments,
        
        // Keyword-based key moments
        keywordBasedMoments: keyMoments,
        
        // Metadata
        wordCount: transcript.split(/\s+/).length,
        estimatedDuration: `${Math.ceil(transcript.split(/\s+/).length / 150)} minutes reading time`
      }
    });

  } catch (err) {
    console.error("Video processing error:", err);

    // Cleanup on error
    if (audioPath && fs.existsSync(audioPath)) {
      fs.unlinkSync(audioPath);
    }
    if (videoPath && fs.existsSync(videoPath)) {
      fs.unlinkSync(videoPath);
    }

    res.status(500).json({ 
      success: false,
      error: "Error processing video: " + err.message 
    });
  }
};

// Optional: Add a simple health check endpoint
export const healthCheck = (req, res) => {
  res.json({ 
    status: "Video processing service is running",
    features: ["Audio extraction", "Speech transcription", "AI summarization", "Key moment detection"]
  });
};

//WORKING

// import { transcribeAudio } from "../utils/transcribe.js";
// import { exec } from "child_process";
// import path from "path";

// export const processVideo = async (req, res) => {
//   try {
//     const videoPath = req.file.path; // uploaded video file
//     const audioPath = path.join("uploads", "temp-audio.mp3");

//     // Extract audio using ffmpeg
//     await new Promise((resolve, reject) => {
//       exec(`ffmpeg -i ${videoPath} -q:a 0 -map a ${audioPath}`, (err) => {
//         if (err){
//           console.error("ffmpeg error:", stderr);
//           reject(err);
//         }
          
//         else resolve();
//       });
//     });

//     // Transcribe with Whisper
//     const transcript = await transcribeAudio(audioPath);

//     res.json({ transcript });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: "Error processing video" });
//   }
// };
