const ffmpeg = require('fluent-ffmpeg');
const path = require('path');

class FFmpegService {
  static extractAudio(videoPath, outputDir) {
    return new Promise((resolve, reject) => {
      const audioPath = path.join(outputDir, 'audio.wav');
      
      ffmpeg(videoPath)
        .audioCodec('pcm_s16le')
        .audioFrequency(16000)
        .audioChannels(1)
        .output(audioPath)
        .on('end', () => resolve(audioPath))
        .on('error', reject)
        .run();
    });
  }

  static extractFrames(videoPath, outputDir) {
    return new Promise((resolve, reject) => {
      ffmpeg(videoPath)
        .output(path.join(outputDir, 'frame_%04d.png'))
        .videoFilters('fps=1/30') // 1 frame per 30 seconds
        .on('end', () => resolve(outputDir))
        .on('error', reject)
        .run();
    });
  }
}

module.exports = FFmpegService;