// Features:

// Drag & Drop Upload: Users can drag video files directly or click to browse
// File Validation: Only accepts video files
// Visual Feedback: Shows upload status and file details
// Processing Animation: Spinning loader during summarization
// PDF Generation: Creates and downloads a PDF with "Hello!" text
// Responsive Design: Works on all screen sizes
// Professional Styling: Matches your purple/slate color scheme

// File Upload: HTML5 File API + Drag & Drop API
// PDF Creation: Raw PDF format specification + Blob API
// File Download: URL.createObjectURL + DOM manipulation
// UI Framework: React with Tailwind CSS
// State Management: React useState hooks
// Animations: Tailwind CSS animations + transitions
// File Validation: MIME type checking
// Responsive Design: Tailwind's responsive grid system

import React, { useState } from "react";

// Add this constant at the top of your component
const BACKEND_URL = "http://localhost:5000";

const VideoSummarizer = () => {
    const [selectedFile, setSelectedFile] = useState(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [dragActive, setDragActive] = useState(false);
    const [videoMetadata, setVideoMetadata] = useState(null);
    const [extractedText, setExtractedText] = useState("");
    const [processingStep, setProcessingStep] = useState("");

    const extractVideoMetadata = (file) => {
        return new Promise((resolve) => {
            const video = document.createElement("video");
            video.preload = "metadata";

            video.onloadedmetadata = () => {
                const metadata = {
                    fileName: file.name,
                    fileSize: (file.size / (1024 * 1024)).toFixed(2) + " MB",
                    duration: formatDuration(video.duration),
                    dimensions: `${video.videoWidth} x ${video.videoHeight}`,
                    type: file.type,
                    lastModified: new Date(file.lastModified).toLocaleDateString(),
                };
                resolve(metadata);
                URL.revokeObjectURL(video.src);
            };

            video.src = URL.createObjectURL(file);
        });
    };

    const formatDuration = (seconds) => {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = Math.floor(seconds % 60);
        return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
    };

    // Extract frames from video at regular intervals
    const extractFrames = (videoFile, frameCount = 10) => {
        return new Promise((resolve) => {
            const video = document.createElement("video");
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");
            const frames = [];

            video.onloadedmetadata = () => {
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;

                const duration = video.duration;
                const interval = duration / frameCount;
                let currentFrame = 0;

                const captureFrame = () => {
                    if (currentFrame >= frameCount) {
                        resolve(frames);
                        return;
                    }

                    video.currentTime = currentFrame * interval;
                };

                video.onseeked = () => {
                    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                    canvas.toBlob((blob) => {
                        frames.push(blob);
                        currentFrame++;
                        captureFrame();
                    }, "image/png");
                };

                captureFrame();
            };

            video.src = URL.createObjectURL(videoFile);
        });
    };

    // OCR function using Tesseract.js (simulated)
    const performOCR = async (frames) => {
        setProcessingStep("Analyzing video frames...");

        let allText = "";

        for (let i = 0; i < frames.length; i++) {
            setProcessingStep(`Running OCR on frame ${i + 1} of ${frames.length}...`);
            const frame = frames[i];

            try {
                const {
                    data: { text },
                } = await Tesseract.recognize(frame, "eng", {
                    logger: (m) => console.log(m), // optional progress
                });
                allText += `Frame ${i + 1}: ${text}\n`;
            } catch (err) {
                console.error("OCR failed on frame", i, err);
            }
        }

        return allText.trim();
    };

    const handleFileSelect = async (file) => {
        if (file && file.type.startsWith("video/")) {
            setSelectedFile(file);
            setExtractedText("");
            // Extract metadata when file is selected
            const metadata = await extractVideoMetadata(file);
            setVideoMetadata(metadata);
        } else {
            alert("Please select a valid video file.");
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setDragActive(false);
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleFileSelect(files[0]);
        }
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        setDragActive(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        setDragActive(false);
    };

    // Enhanced PDF generation with proper formatting
    const generateEnhancedPDF = (content) => {
        const lines = content.split("\n").filter((line) => line.trim());
        const currentDate = new Date().toLocaleDateString();

        // Calculate approximate content length for PDF
        const totalContent = lines.join("") + currentDate;
        const contentLength = totalContent.length * 2; // Rough estimate

        // Create properly formatted PDF content
        let pdfContent = `%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj

2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj

3 0 obj
<<
/Type /Page
/Parent 2 0 R
/MediaBox [0 0 612 792]
/Contents 4 0 R
/Resources << /Font << /F1 5 0 R /F2 6 0 R >> >>
>>
endobj

4 0 obj
<< /Length ${contentLength + 200} >>
stream
BT
/F2 16 Tf
50 750 Td
(VIDEO ANALYSIS REPORT) Tj
0 -30 Td
/F1 10 Tf
(Generated: ${currentDate}) Tj
0 -20 Td
`;

        // Add video metadata
        if (videoMetadata) {
            pdfContent += `
0 -20 Td
(File: ${videoMetadata.fileName}) Tj
0 -15 Td
(Size: ${videoMetadata.fileSize}, Duration: ${videoMetadata.duration}) Tj
0 -15 Td
(Resolution: ${videoMetadata.dimensions}) Tj
0 -25 Td
`;
        }

        // Add extracted text with proper line breaks
        let yPosition = 0;
        lines.forEach((line, index) => {
            const cleanLine = line.replace(/[()\\]/g, " ").substring(0, 80); // Clean and limit line length
            pdfContent += `0 -15 Td\n(${cleanLine}) Tj\n`;
            yPosition += 15;

            // Add page break if content gets too long (simplified)
            if (yPosition > 600) {
                pdfContent += `0 -${600 - yPosition} Td\n`;
                yPosition = 0;
            }
        });

        pdfContent += `
ET
endstream
endobj

5 0 obj
<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>
endobj

6 0 obj
<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>
endobj

xref
0 7
0000000000 65535 f 
0000000010 00000 n 
0000000053 00000 n 
0000000100 00000 n 
0000000250 00000 n 
0000${1000 + contentLength} 00000 n 
0000${1050 + contentLength} 00000 n 
trailer
<< /Size 7 /Root 1 0 R >>
startxref
${1100 + contentLength}
%%EOF`;

        return pdfContent;
    };

    // Fixed upload function with better error handling
    const uploadAndTranscribe = async (file) => {
        const formData = new FormData();
        formData.append("video", file);

        console.log('Uploading file:', file.name);
        console.log('Request URL:', `${BACKEND_URL}/api/video/upload`);

        const response = await fetch(`${BACKEND_URL}/api/video/upload`, {
            method: "POST",
            body: formData,
        });

        console.log('Response status:', response.status);
        console.log('Response ok:', response.ok);

        if (!response.ok) {
            const errorText = await response.text();
            console.error('Server response:', errorText);
            throw new Error(`Failed to upload and transcribe video: ${response.status} - ${errorText}`);
        }

        const data = await response.json();
        console.log('Server response data:', data);
        return data.transcript;
    };

    const handleSummarize = async () => {
        if (!selectedFile) {
            alert("Please select a video file first.");
            return;
        }

        setIsProcessing(true);

        try {
            setProcessingStep("Uploading and transcribing audio...");
            const transcript = await uploadAndTranscribe(selectedFile);
            setExtractedText(transcript);

            setProcessingStep("Generating PDF report...");
            await new Promise((resolve) => setTimeout(resolve, 1000));

            const fullContent = `
🎤 Extracted from Audio (Speech-to-Text):
${transcript}

METADATA:
File: ${videoMetadata?.fileName || "Unknown"}
Size: ${videoMetadata?.fileSize || "Unknown"}
Duration: ${videoMetadata?.duration || "Unknown"}
`;

            const pdfContent = generateEnhancedPDF(fullContent);

            const blob = new Blob([pdfContent], { type: "application/pdf" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `${selectedFile.name.replace(/\.[^/.]+$/, "")}_analysis.pdf`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        } catch (error) {
            console.error("Error processing video:", error);
            alert(`Error processing video: ${error.message}`);
        } finally {
            setIsProcessing(false);
            setProcessingStep("");
        }
    };

    const removeFile = () => {
        setSelectedFile(null);
        setVideoMetadata(null);
        setExtractedText("");
    };

    return (
        <div className="w-full max-w-4xl mx-auto p-8 bg-white rounded-lg shadow-lg">
            <div className="text-center mb-8">
                <h2 className="text-3xl font-bold text-slate-800 mb-4">
                    Video OCR Summarizer
                </h2>
                <p className="text-slate-600">
                    Upload your video and extract text content using OCR technology
                </p>
            </div>

            {/* File Upload Area */}
            <div
                className={`border-2 border-dashed rounded-lg p-8 mb-6 text-center transition-all duration-200 ${dragActive
                    ? "border-purple-500 bg-purple-50"
                    : selectedFile
                        ? "border-green-500 bg-green-50"
                        : "border-slate-300 bg-slate-50 hover:border-purple-400 hover:bg-purple-50"
                    }`}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
            >
                {selectedFile ? (
                    <div className="space-y-4">
                        <div className="flex items-center justify-center">
                            <svg
                                className="w-12 h-12 text-green-500"
                                fill="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <div>
                            <p className="text-lg font-medium text-slate-800">
                                {selectedFile.name}
                            </p>
                            <p className="text-sm text-slate-500">
                                {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                            </p>
                            {videoMetadata && (
                                <div className="mt-2 text-xs text-slate-600 space-y-1">
                                    <p>Duration: {videoMetadata.duration}</p>
                                    <p>Resolution: {videoMetadata.dimensions}</p>
                                </div>
                            )}
                        </div>
                        <button
                            onClick={removeFile}
                            className="text-red-500 hover:text-red-700 text-sm font-medium transition-colors"
                        >
                            Remove File
                        </button>
                    </div>
                ) : (
                    <div className="space-y-4">
                        <div className="flex items-center justify-center">
                            <svg
                                className="w-12 h-12 text-slate-400"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                                />
                            </svg>
                        </div>
                        <div>
                            <p className="text-lg font-medium text-slate-700 mb-2">
                                Drop your video here or click to browse
                            </p>
                            <p className="text-sm text-slate-500">
                                Supports MP4, AVI, MOV, and other video formats
                            </p>
                        </div>
                        <input
                            type="file"
                            accept="video/*"
                            onChange={(e) => handleFileSelect(e.target.files[0])}
                            className="hidden"
                            id="video-upload"
                        />
                        <label
                            htmlFor="video-upload"
                            className="inline-block px-6 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors cursor-pointer"
                        >
                            Choose Video File
                        </label>
                    </div>
                )}
            </div>

            {/* Processing Status */}
            {isProcessing && processingStep && (
                <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center space-x-3">
                        <svg
                            className="animate-spin w-5 h-5 text-blue-500"
                            fill="none"
                            viewBox="0 0 24 24"
                        >
                            <circle
                                className="opacity-25"
                                cx="12"
                                cy="12"
                                r="10"
                                stroke="currentColor"
                                strokeWidth="4"
                            />
                            <path
                                className="opacity-75"
                                fill="currentColor"
                                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                            />
                        </svg>
                        <span className="text-blue-700 font-medium">{processingStep}</span>
                    </div>
                </div>
            )}

            {/* Extracted Text Preview */}
            {extractedText && !isProcessing && (
                <div className="mb-6 p-4 bg-slate-50 border border-slate-200 rounded-lg">
                    <h3 className="font-semibold text-slate-800 mb-3">
                        Extracted Text Preview:
                    </h3>
                    <div className="max-h-40 overflow-y-auto">
                        <pre className="text-sm text-slate-600 whitespace-pre-wrap">
                            {extractedText.substring(0, 500)}...
                        </pre>
                    </div>
                </div>
            )}

            {/* Summarize Button */}
            <div className="text-center">
                <button
                    onClick={handleSummarize}
                    disabled={!selectedFile || isProcessing}
                    className={`px-8 py-3 rounded-lg font-semibold text-lg transition-all duration-200 ${!selectedFile || isProcessing
                        ? "bg-slate-300 text-slate-500 cursor-not-allowed"
                        : "bg-purple-600 text-white hover:bg-purple-700 hover:scale-105 shadow-lg hover:shadow-xl"
                        }`}
                >
                    {isProcessing ? (
                        <div className="flex items-center space-x-2">
                            <svg
                                className="animate-spin w-5 h-5"
                                fill="none"
                                viewBox="0 0 24 24"
                            >
                                <circle
                                    className="opacity-25"
                                    cx="12"
                                    cy="12"
                                    r="10"
                                    stroke="currentColor"
                                    strokeWidth="4"
                                />
                                <path
                                    className="opacity-75"
                                    fill="currentColor"
                                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                />
                            </svg>
                            <span>Processing...</span>
                        </div>
                    ) : (
                        "Analyze & Summarize Video"
                    )}
                </button>
            </div>

            {/* How it Works */}
            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center p-6 bg-slate-50 rounded-lg">
                    <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg
                            className="w-8 h-8 text-purple-600"
                            fill="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-slate-800 mb-2">
                        1. Frame Extraction
                    </h3>
                    <p className="text-sm text-slate-600">
                        Extract key frames from your video at regular intervals
                    </p>
                </div>

                <div className="text-center p-6 bg-slate-50 rounded-lg">
                    <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg
                            className="w-8 h-8 text-purple-600"
                            fill="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-slate-800 mb-2">
                        2. OCR Analysis
                    </h3>
                    <p className="text-sm text-slate-600">
                        Extract text content from video frames using OCR technology
                    </p>
                </div>

                <div className="text-center p-6 bg-slate-50 rounded-lg">
                    <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg
                            className="w-8 h-8 text-purple-600"
                            fill="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-slate-800 mb-2">
                        3. PDF Report
                    </h3>
                    <p className="text-sm text-slate-600">
                        Download a comprehensive PDF with extracted content
                    </p>
                </div>
            </div>
        </div>
    );
};

export default VideoSummarizer;

//NOT WORKING
// import React, { useState } from "react";

// const VideoSummarizer = () => {
//     const [selectedFile, setSelectedFile] = useState(null);
//     const [isProcessing, setIsProcessing] = useState(false);
//     const [dragActive, setDragActive] = useState(false);
//     const [videoMetadata, setVideoMetadata] = useState(null);
//     const [extractedText, setExtractedText] = useState("");
//     const [processingStep, setProcessingStep] = useState("");

//     const extractVideoMetadata = (file) => {
//         return new Promise((resolve) => {
//             const video = document.createElement("video");
//             video.preload = "metadata";

//             video.onloadedmetadata = () => {
//                 const metadata = {
//                     fileName: file.name,
//                     fileSize: (file.size / (1024 * 1024)).toFixed(2) + " MB",
//                     duration: formatDuration(video.duration),
//                     dimensions: `${video.videoWidth} x ${video.videoHeight}`,
//                     type: file.type,
//                     lastModified: new Date(file.lastModified).toLocaleDateString(),
//                 };
//                 resolve(metadata);
//                 URL.revokeObjectURL(video.src);
//             };

//             video.src = URL.createObjectURL(file);
//         });
//     };

//     const formatDuration = (seconds) => {
//         const minutes = Math.floor(seconds / 60);
//         const remainingSeconds = Math.floor(seconds % 60);
//         return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
//     };

//     // Extract frames from video at regular intervals
//     const extractFrames = (videoFile, frameCount = 10) => {
//         return new Promise((resolve) => {
//             const video = document.createElement("video");
//             const canvas = document.createElement("canvas");
//             const ctx = canvas.getContext("2d");
//             const frames = [];

//             video.onloadedmetadata = () => {
//                 canvas.width = video.videoWidth;
//                 canvas.height = video.videoHeight;

//                 const duration = video.duration;
//                 const interval = duration / frameCount;
//                 let currentFrame = 0;

//                 const captureFrame = () => {
//                     if (currentFrame >= frameCount) {
//                         resolve(frames);
//                         return;
//                     }

//                     video.currentTime = currentFrame * interval;
//                 };

//                 video.onseeked = () => {
//                     ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
//                     canvas.toBlob((blob) => {
//                         frames.push(blob);
//                         currentFrame++;
//                         captureFrame();
//                     }, "image/png");
//                 };

//                 captureFrame();
//             };

//             video.src = URL.createObjectURL(videoFile);
//         });
//     };

//     // OCR function using Tesseract.js (simulated)
//     const performOCR = async (frames) => {
//         setProcessingStep("Analyzing video frames...");

//         let allText = "";

//         for (let i = 0; i < frames.length; i++) {
//             setProcessingStep(`Running OCR on frame ${i + 1} of ${frames.length}...`);
//             const frame = frames[i];

//             try {
//                 const {
//                     data: { text },
//                 } = await Tesseract.recognize(frame, "eng", {
//                     logger: (m) => console.log(m), // optional progress
//                 });
//                 allText += `Frame ${i + 1}: ${text}\n`;
//             } catch (err) {
//                 console.error("OCR failed on frame", i, err);
//             }
//         }

//         return allText.trim();
//     };

//     const handleFileSelect = async (file) => {
//         if (file && file.type.startsWith("video/")) {
//             setSelectedFile(file);
//             setExtractedText("");
//             // Extract metadata when file is selected
//             const metadata = await extractVideoMetadata(file);
//             setVideoMetadata(metadata);
//         } else {
//             alert("Please select a valid video file.");
//         }
//     };

//     const handleDrop = (e) => {
//         e.preventDefault();
//         setDragActive(false);
//         const files = e.dataTransfer.files;
//         if (files.length > 0) {
//             handleFileSelect(files[0]);
//         }
//     };

//     const handleDragOver = (e) => {
//         e.preventDefault();
//         setDragActive(true);
//     };

//     const handleDragLeave = (e) => {
//         e.preventDefault();
//         setDragActive(false);
//     };

//     // Enhanced PDF generation with proper formatting
//     const generateEnhancedPDF = (content) => {
//         const lines = content.split("\n").filter((line) => line.trim());
//         const currentDate = new Date().toLocaleDateString();

//         // Calculate approximate content length for PDF
//         const totalContent = lines.join("") + currentDate;
//         const contentLength = totalContent.length * 2; // Rough estimate

//         // Create properly formatted PDF content
//         let pdfContent = `%PDF-1.4
// 1 0 obj
// << /Type /Catalog /Pages 2 0 R >>
// endobj

// 2 0 obj
// << /Type /Pages /Kids [3 0 R] /Count 1 >>
// endobj

// 3 0 obj
// <<
// /Type /Page
// /Parent 2 0 R
// /MediaBox [0 0 612 792]
// /Contents 4 0 R
// /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >>
// >>
// endobj

// 4 0 obj
// << /Length ${contentLength + 200} >>
// stream
// BT
// /F2 16 Tf
// 50 750 Td
// (VIDEO ANALYSIS REPORT) Tj
// 0 -30 Td
// /F1 10 Tf
// (Generated: ${currentDate}) Tj
// 0 -20 Td
// `;

//         // Add video metadata
//         if (videoMetadata) {
//             pdfContent += `
// 0 -20 Td
// (File: ${videoMetadata.fileName}) Tj
// 0 -15 Td
// (Size: ${videoMetadata.fileSize}, Duration: ${videoMetadata.duration}) Tj
// 0 -15 Td
// (Resolution: ${videoMetadata.dimensions}) Tj
// 0 -25 Td
// `;
//         }

//         // Add extracted text with proper line breaks
//         let yPosition = 0;
//         lines.forEach((line, index) => {
//             const cleanLine = line.replace(/[()\\]/g, " ").substring(0, 80); // Clean and limit line length
//             pdfContent += `0 -15 Td\n(${cleanLine}) Tj\n`;
//             yPosition += 15;

//             // Add page break if content gets too long (simplified)
//             if (yPosition > 600) {
//                 pdfContent += `0 -${600 - yPosition} Td\n`;
//                 yPosition = 0;
//             }
//         });

//         pdfContent += `
// ET
// endstream
// endobj

// 5 0 obj
// << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>
// endobj

// 6 0 obj
// << /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>
// endobj

// xref
// 0 7
// 0000000000 65535 f
// 0000000010 00000 n
// 0000000053 00000 n
// 0000000100 00000 n
// 0000000250 00000 n
// 0000${1000 + contentLength} 00000 n
// 0000${1050 + contentLength} 00000 n
// trailer
// << /Size 7 /Root 1 0 R >>
// startxref
// ${1100 + contentLength}
// %%EOF`;

//         return pdfContent;
//     };
//     // ...existing code...
//     const uploadAndTranscribe = async (file) => {
//         const formData = new FormData();
//         formData.append("video", file);

//         const response = await fetch(`${BACKEND_URL}/api/video/upload`, {
//             method: "POST",
//             body: formData,
//         });

//         if (!response.ok) throw new Error("Failed to upload and transcribe video");
//         const data = await response.json();
//         return data.transcript;
//     };


//     const handleSummarize = async () => {
//         if (!selectedFile) {
//             alert("Please select a video file first.");
//             return;
//         }

//         setIsProcessing(true);

//         try {
//             setProcessingStep("Uploading and transcribing audio...");
//             const transcript = await uploadAndTranscribe(selectedFile);
//             setExtractedText(transcript);

//             setProcessingStep("Generating PDF report...");
//             await new Promise((resolve) => setTimeout(resolve, 1000));

//             const fullContent = `
// 🎤 Extracted from Audio (Speech-to-Text):
// ${transcript}

// METADATA:
// File: ${videoMetadata?.fileName || "Unknown"}
// Size: ${videoMetadata?.fileSize || "Unknown"}
// Duration: ${videoMetadata?.duration || "Unknown"}
// `;

//             const pdfContent = generateEnhancedPDF(fullContent);

//             const blob = new Blob([pdfContent], { type: "application/pdf" });
//             const url = URL.createObjectURL(blob);
//             const a = document.createElement("a");
//             a.href = url;
//             a.download = `${selectedFile.name.replace(/\.[^/.]+$/, "")}_analysis.pdf`;
//             document.body.appendChild(a);
//             a.click();
//             document.body.removeChild(a);
//             URL.revokeObjectURL(url);
//         } catch (error) {
//             console.error("Error processing video:", error);
//             alert("Error processing video. Please try again.");
//         } finally {
//             setIsProcessing(false);
//             setProcessingStep("");
//         }
//     };

//     const removeFile = () => {
//         setSelectedFile(null);
//         setVideoMetadata(null);
//         setExtractedText("");
//     };

//     return (
//         <div className="w-full max-w-4xl mx-auto p-8 bg-white rounded-lg shadow-lg">
//             <div className="text-center mb-8">
//                 <h2 className="text-3xl font-bold text-slate-800 mb-4">
//                     Video OCR Summarizer
//                 </h2>
//                 <p className="text-slate-600">
//                     Upload your video and extract text content using OCR technology
//                 </p>
//             </div>

//             {/* File Upload Area */}
//             <div
//                 className={`border-2 border-dashed rounded-lg p-8 mb-6 text-center transition-all duration-200 ${dragActive
//                     ? "border-purple-500 bg-purple-50"
//                     : selectedFile
//                         ? "border-green-500 bg-green-50"
//                         : "border-slate-300 bg-slate-50 hover:border-purple-400 hover:bg-purple-50"
//                     }`}
//                 onDrop={handleDrop}
//                 onDragOver={handleDragOver}
//                 onDragLeave={handleDragLeave}
//             >
//                 {selectedFile ? (
//                     <div className="space-y-4">
//                         <div className="flex items-center justify-center">
//                             <svg
//                                 className="w-12 h-12 text-green-500"
//                                 fill="currentColor"
//                                 viewBox="0 0 24 24"
//                             >
//                                 <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
//                             </svg>
//                         </div>
//                         <div>
//                             <p className="text-lg font-medium text-slate-800">
//                                 {selectedFile.name}
//                             </p>
//                             <p className="text-sm text-slate-500">
//                                 {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
//                             </p>
//                             {videoMetadata && (
//                                 <div className="mt-2 text-xs text-slate-600 space-y-1">
//                                     <p>Duration: {videoMetadata.duration}</p>
//                                     <p>Resolution: {videoMetadata.dimensions}</p>
//                                 </div>
//                             )}
//                         </div>
//                         <button
//                             onClick={removeFile}
//                             className="text-red-500 hover:text-red-700 text-sm font-medium transition-colors"
//                         >
//                             Remove File
//                         </button>
//                     </div>
//                 ) : (
//                     <div className="space-y-4">
//                         <div className="flex items-center justify-center">
//                             <svg
//                                 className="w-12 h-12 text-slate-400"
//                                 fill="none"
//                                 stroke="currentColor"
//                                 viewBox="0 0 24 24"
//                             >
//                                 <path
//                                     strokeLinecap="round"
//                                     strokeLinejoin="round"
//                                     strokeWidth={2}
//                                     d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
//                                 />
//                             </svg>
//                         </div>
//                         <div>
//                             <p className="text-lg font-medium text-slate-700 mb-2">
//                                 Drop your video here or click to browse
//                             </p>
//                             <p className="text-sm text-slate-500">
//                                 Supports MP4, AVI, MOV, and other video formats
//                             </p>
//                         </div>
//                         <input
//                             type="file"
//                             accept="video/*"
//                             onChange={(e) => handleFileSelect(e.target.files[0])}
//                             className="hidden"
//                             id="video-upload"
//                         />
//                         <label
//                             htmlFor="video-upload"
//                             className="inline-block px-6 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors cursor-pointer"
//                         >
//                             Choose Video File
//                         </label>
//                     </div>
//                 )}
//             </div>

//             {/* Processing Status */}
//             {isProcessing && processingStep && (
//                 <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
//                     <div className="flex items-center space-x-3">
//                         <svg
//                             className="animate-spin w-5 h-5 text-blue-500"
//                             fill="none"
//                             viewBox="0 0 24 24"
//                         >
//                             <circle
//                                 className="opacity-25"
//                                 cx="12"
//                                 cy="12"
//                                 r="10"
//                                 stroke="currentColor"
//                                 strokeWidth="4"
//                             />
//                             <path
//                                 className="opacity-75"
//                                 fill="currentColor"
//                                 d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
//                             />
//                         </svg>
//                         <span className="text-blue-700 font-medium">{processingStep}</span>
//                     </div>
//                 </div>
//             )}

//             {/* Extracted Text Preview */}
//             {extractedText && !isProcessing && (
//                 <div className="mb-6 p-4 bg-slate-50 border border-slate-200 rounded-lg">
//                     <h3 className="font-semibold text-slate-800 mb-3">
//                         Extracted Text Preview:
//                     </h3>
//                     <div className="max-h-40 overflow-y-auto">
//                         <pre className="text-sm text-slate-600 whitespace-pre-wrap">
//                             {extractedText.substring(0, 500)}...
//                         </pre>
//                     </div>
//                 </div>
//             )}

//             {/* Summarize Button */}
//             <div className="text-center">
//                 <button
//                     onClick={handleSummarize}
//                     disabled={!selectedFile || isProcessing}
//                     className={`px-8 py-3 rounded-lg font-semibold text-lg transition-all duration-200 ${!selectedFile || isProcessing
//                         ? "bg-slate-300 text-slate-500 cursor-not-allowed"
//                         : "bg-purple-600 text-white hover:bg-purple-700 hover:scale-105 shadow-lg hover:shadow-xl"
//                         }`}
//                 >
//                     {isProcessing ? (
//                         <div className="flex items-center space-x-2">
//                             <svg
//                                 className="animate-spin w-5 h-5"
//                                 fill="none"
//                                 viewBox="0 0 24 24"
//                             >
//                                 <circle
//                                     className="opacity-25"
//                                     cx="12"
//                                     cy="12"
//                                     r="10"
//                                     stroke="currentColor"
//                                     strokeWidth="4"
//                                 />
//                                 <path
//                                     className="opacity-75"
//                                     fill="currentColor"
//                                     d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
//                                 />
//                             </svg>
//                             <span>Processing...</span>
//                         </div>
//                     ) : (
//                         "Analyze & Summarize Video"
//                     )}
//                 </button>
//             </div>

//             {/* How it Works */}
//             <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
//                 <div className="text-center p-6 bg-slate-50 rounded-lg">
//                     <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
//                         <svg
//                             className="w-8 h-8 text-purple-600"
//                             fill="currentColor"
//                             viewBox="0 0 24 24"
//                         >
//                             <path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
//                         </svg>
//                     </div>
//                     <h3 className="text-lg font-semibold text-slate-800 mb-2">
//                         1. Frame Extraction
//                     </h3>
//                     <p className="text-sm text-slate-600">
//                         Extract key frames from your video at regular intervals
//                     </p>
//                 </div>

//                 <div className="text-center p-6 bg-slate-50 rounded-lg">
//                     <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
//                         <svg
//                             className="w-8 h-8 text-purple-600"
//                             fill="currentColor"
//                             viewBox="0 0 24 24"
//                         >
//                             <path d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
//                         </svg>
//                     </div>
//                     <h3 className="text-lg font-semibold text-slate-800 mb-2">
//                         2. OCR Analysis
//                     </h3>
//                     <p className="text-sm text-slate-600">
//                         Extract text content from video frames using OCR technology
//                     </p>
//                 </div>

//                 <div className="text-center p-6 bg-slate-50 rounded-lg">
//                     <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
//                         <svg
//                             className="w-8 h-8 text-purple-600"
//                             fill="currentColor"
//                             viewBox="0 0 24 24"
//                         >
//                             <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
//                         </svg>
//                     </div>
//                     <h3 className="text-lg font-semibold text-slate-800 mb-2">
//                         3. PDF Report
//                     </h3>
//                     <p className="text-sm text-slate-600">
//                         Download a comprehensive PDF with extracted content
//                     </p>
//                 </div>
//             </div>
//         </div>
//     );
// };

// export default VideoSummarizer;

//WORKING!!
// import React, { useState } from "react";

// const VideoSummarizer = () => {
//     const [selectedFile, setSelectedFile] = useState(null);
//     const [isProcessing, setIsProcessing] = useState(false);
//     const [dragActive, setDragActive] = useState(false);

//     const handleFileSelect = (file) => {
//         if (file && file.type.startsWith('video/')) {
//             setSelectedFile(file);
//         } else {
//             alert('Please select a valid video file.');
//         }
//     };

//     const handleDrop = (e) => {
//         e.preventDefault();
//         setDragActive(false);
//         const files = e.dataTransfer.files;
//         if (files.length > 0) {
//             handleFileSelect(files[0]);
//         }
//     };

//     const handleDragOver = (e) => {
//         e.preventDefault();
//         setDragActive(true);
//     };

//     const handleDragLeave = (e) => {
//         e.preventDefault();
//         setDragActive(false);
//     };

//     const generatePDF = () => {
//         // Simple PDF generation using basic string formatting
//         const pdfContent = `%PDF-1.4
// 1 0 obj
// <<
// /Type /Catalog
// /Pages 2 0 R
// >>
// endobj

// 2 0 obj
// <<
// /Type /Pages
// /Kids [3 0 R]
// /Count 1
// >>
// endobj

// 3 0 obj
// <<
// /Type /Page
// /Parent 2 0 R
// /MediaBox [0 0 612 792]
// /Contents 4 0 R
// /Resources <<
// /Font <<
// /F1 5 0 R
// >>
// >>
// >>
// endobj

// 4 0 obj
// <<
// /Length 44
// >>
// stream
// BT
// /F1 24 Tf
// 50 750 Td
// (Hello!) Tj
// ET
// endstream
// endobj

// 5 0 obj
// <<
// /Type /Font
// /Subtype /Type1
// /BaseFont /Helvetica
// >>
// endobj

// xref
// 0 6
// 0000000000 65535 f
// 0000000009 00000 n
// 0000000058 00000 n
// 0000000115 00000 n
// 0000000274 00000 n
// 0000000369 00000 n
// trailer
// <<
// /Size 6
// /Root 1 0 R
// >>
// startxref
// 466
// %%EOF`;

//         const blob = new Blob([pdfContent], { type: 'application/pdf' });
//         const url = URL.createObjectURL(blob);
//         const a = document.createElement('a');
//         a.href = url;
//         a.download = `${selectedFile?.name || 'video'}_summary.pdf`;
//         document.body.appendChild(a);
//         a.click();
//         document.body.removeChild(a);
//         URL.revokeObjectURL(url);
//     };

//     const handleSummarize = async () => {
//         if (!selectedFile) {
//             alert('Please select a video file first.');
//             return;
//         }

//         setIsProcessing(true);

//         // Simulate processing time
//         setTimeout(() => {
//             generatePDF();
//             setIsProcessing(false);
//         }, 2000);
//     };

//     const removeFile = () => {
//         setSelectedFile(null);
//     };

//     return (
//         <div className="w-full max-w-4xl mx-auto p-8 bg-white rounded-lg shadow-lg">
//             <div className="text-center mb-8">
//                 <h2 className="text-3xl font-bold text-slate-800 mb-4">Video Summarizer</h2>
//                 <p className="text-slate-600">Upload your video and get an instant summary in PDF format</p>
//             </div>

//             {/* File Upload Area */}
//             <div
//                 className={`border-2 border-dashed rounded-lg p-8 mb-6 text-center transition-all duration-200 ${dragActive
//                     ? 'border-purple-500 bg-purple-50'
//                     : selectedFile
//                         ? 'border-green-500 bg-green-50'
//                         : 'border-slate-300 bg-slate-50 hover:border-purple-400 hover:bg-purple-50'
//                     }`}
//                 onDrop={handleDrop}
//                 onDragOver={handleDragOver}
//                 onDragLeave={handleDragLeave}
//             >
//                 {selectedFile ? (
//                     <div className="space-y-4">
//                         <div className="flex items-center justify-center">
//                             <svg className="w-12 h-12 text-green-500" fill="currentColor" viewBox="0 0 24 24">
//                                 <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
//                             </svg>
//                         </div>
//                         <div>
//                             <p className="text-lg font-medium text-slate-800">{selectedFile.name}</p>
//                             <p className="text-sm text-slate-500">
//                                 {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
//                             </p>
//                         </div>
//                         <button
//                             onClick={removeFile}
//                             className="text-red-500 hover:text-red-700 text-sm font-medium transition-colors"
//                         >
//                             Remove File
//                         </button>
//                     </div>
//                 ) : (
//                     <div className="space-y-4">
//                         <div className="flex items-center justify-center">
//                             <svg className="w-12 h-12 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
//                             </svg>
//                         </div>
//                         <div>
//                             <p className="text-lg font-medium text-slate-700 mb-2">
//                                 Drop your video here or click to browse
//                             </p>
//                             <p className="text-sm text-slate-500">
//                                 Supports MP4, AVI, MOV, and other video formats
//                             </p>
//                         </div>
//                         <input
//                             type="file"
//                             accept="video/*"
//                             onChange={(e) => handleFileSelect(e.target.files[0])}
//                             className="hidden"
//                             id="video-upload"
//                         />
//                         <label
//                             htmlFor="video-upload"
//                             className="inline-block px-6 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors cursor-pointer"
//                         >
//                             Choose Video File
//                         </label>
//                     </div>
//                 )}
//             </div>

//             {/* Summarize Button */}
//             <div className="text-center">
//                 <button
//                     onClick={handleSummarize}
//                     disabled={!selectedFile || isProcessing}
//                     className={`px-8 py-3 rounded-lg font-semibold text-lg transition-all duration-200 ${!selectedFile || isProcessing
//                         ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
//                         : 'bg-purple-600 text-white hover:bg-purple-700 hover:scale-105 shadow-lg hover:shadow-xl'
//                         }`}
//                 >
//                     {isProcessing ? (
//                         <div className="flex items-center space-x-2">
//                             <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
//                                 <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
//                                 <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
//                             </svg>
//                             <span>Processing...</span>
//                         </div>
//                     ) : (
//                         'Summarize Video'
//                     )}
//                 </button>
//             </div>

//             {/* Features List */}
//             <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
//                 <div className="text-center p-4">
//                     <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
//                         <svg className="w-6 h-6 text-purple-600" fill="currentColor" viewBox="0 0 24 24">
//                             <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
//                         </svg>
//                     </div>
//                     <h3 className="font-semibold text-slate-800 mb-2">Fast Processing</h3>
//                     <p className="text-sm text-slate-600">Get your video summary in seconds</p>
//                 </div>
//                 <div className="text-center p-4">
//                     <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
//                         <svg className="w-6 h-6 text-purple-600" fill="currentColor" viewBox="0 0 24 24">
//                             <path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
//                         </svg>
//                     </div>
//                     <h3 className="font-semibold text-slate-800 mb-2">Secure & Private</h3>
//                     <p className="text-sm text-slate-600">Your videos are processed securely</p>
//                 </div>
//                 <div className="text-center p-4">
//                     <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
//                         <svg className="w-6 h-6 text-purple-600" fill="currentColor" viewBox="0 0 24 24">
//                             <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
//                         </svg>
//                     </div>
//                     <h3 className="font-semibold text-slate-800 mb-2">PDF Download</h3>
//                     <p className="text-sm text-slate-600">Get your summary as a downloadable PDF</p>
//                 </div>
//             </div>
//         </div>
//     );
// };

// export default VideoSummarizer;
