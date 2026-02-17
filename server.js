import express from "express";
import { exec } from "child_process";
import axios from "axios";
import fs from "fs";
import { v4 as uuidv4 } from "uuid";

const app = express();
app.use(express.json());

app.post("/replace-audio", async (req, res) => {
  try {
    const { videoUrl, audioUrl } = req.body;

    const id = uuidv4();
    const videoPath = `/tmp/${id}-video.mp4`;
    const audioPath = `/tmp/${id}-audio.mp3`;
    const outputPath = `/tmp/${id}-output.mp4`;

    // Download video
    const video = await axios.get(videoUrl, { responseType: "arraybuffer" });
    fs.writeFileSync(videoPath, video.data);

    // Download audio
    const audio = await axios.get(audioUrl, { responseType: "arraybuffer" });
    fs.writeFileSync(audioPath, audio.data);

    // Run FFmpeg
    await new Promise((resolve, reject) => {
      exec(
        `ffmpeg -i ${videoPath} -i ${audioPath} -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -shortest ${outputPath}`,
        (err) => {
          if (err) reject(err);
          else resolve();
        }
      );
    });

    res.sendFile(outputPath);
  } catch (err) {
    console.error(err);
    res.status(500).send("Processing failed");
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Server running on port", PORT));