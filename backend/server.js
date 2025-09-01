//TESTING SERVER.JS- working perfectly!!!
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import multer from 'multer';
import fs from 'fs';

dotenv.config();

const app = express();

// Middlewares
app.use(express.json());
app.use(cors());

// Create uploads directory if it doesn't exist
if (!fs.existsSync("uploads")) {
    fs.mkdirSync("uploads");
}

// Simple multer setup
const upload = multer({ dest: 'uploads/' });

// Test route
app.get('/', (req, res) => {
    res.json({ message: 'Server is running!' });
});

// Simple upload route for testing
app.post('/api/video/upload', upload.single('video'), (req, res) => {
    try {
        console.log('Upload request received');
        console.log('File:', req.file);
        
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }
        
        res.json({ 
            message: 'Upload successful',
            transcript: 'This is a test transcript - your video was uploaded successfully!'
        });
        
    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ error: 'Server error: ' + error.message });
    }
});

const port = process.env.PORT || 5000;

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
    console.log(`Test the server at: http://localhost:${port}`);
});

export default app;


// ORIGINAL SERVER.JS BUT NOT WORKING

// import express from 'express';
// import cors from 'cors';
// import dotenv from 'dotenv';
// import videoRoutes from './routes/videoRoutes.js'; 
// import fs from "fs";
// import multer from 'multer';
// import path from 'path';

// // Load environment variables
// dotenv.config();

// //App Config
// const app = express();

// var storage = multer.diskStorage({
//   destination: function (req, file, cb) {
//     cb(null, 'uploads/');
//   },
//     filename: function (req, file, cb) {
//         cb(null, file.fieldname + '-' + Date.now() + path.extname(file.originalname));
//     }
// });

// var upload = multer({ storage: storage});

// const port = process.env.PORT || 5000;

// //Middlewares
// app.use(express.urlencoded({ extended: true }));
// app.use(express.json());
// app.use(cors());

// // Create uploads directory if it doesn't exist
// if (!fs.existsSync("uploads")) {
//   fs.mkdirSync("uploads");
// }

// //Routes
// // Flow
// // Frontend uploads video → /api/video/upload
// // Backend saves file (multer).
// // Extracts audio with ffmpeg.
// // Calls transcribeAudio() → Whisper API.
// // Returns transcript JSON to frontend.

// app.post('/', upload.array('attachments'), (req, res) => {
//     try{
//         res.send(req.files);
//         console.log(req.files);
//     }catch(err){
//         console.log(err);
//         res.status(500).send({message: "Server Error" });
//     }           
// });

// app.use("/api/video", videoRoutes);
// console.log(process.env.OPENAI_API_KEY); // should print your key

// app.listen(port, () => console.log(`Server running on port ${port}`));

// export default app;


//NOT WORKING 
// import express from 'express';
// import cors from 'cors';
// import dotenv from 'dotenv';
// import videoRoutes from './routes/videoRoutes.js'; 
// import fs from "fs";
// import multer from 'multer'

// //App Config
// const app = express();
// const path = require('path');

// var storage = multer.diskStorage({
//   destination: function (req, file, cb) {
//     cb(null, 'uploads/');
//   },
//     filename: function (req, file, cb) {
//         cb(null, file.fieldname + '-' + Date.now() + path.extname(file.originalname));
//     }
// });

// var upload = multer({ storage: storage});

// const port = process.env.PORT || 5000;

// //Middlewares
// app.use(express.urlencoded({ extended: true }));
// app.use(express.json());
// app.use(cors());


// //Routes
// // Flow
// // Frontend uploads video → /api/video/upload
// // Backend saves file (multer).
// // Extracts audio with ffmpeg.
// // Calls transcribeAudio() → Whisper API.
// // Returns transcript JSON to frontend.

// if (!fs.existsSync("uploads")) {
//   fs.mkdirSync("uploads");
// }

// app.post('/', upload.array('attachments'), (req, res) => {
//     try{
//         res.send(req.files);
//         console.log(req.files);
//     }catch(err){
//         console.log(err);
//         res.status(500).send({message: "Server Error" });
//     }           
// });

// module.exports = {
//     path : '/api/video/upload',
//     handler : app
// }

// app.post("/api/video", videoRoutes);
// console.log(process.env.OPENAI_API_KEY); // should print your key

// app.listen(5000, () => console.log("Server running on port 5000"));