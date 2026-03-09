import { analyzeResume } from "../services/resumeAnalyzer.js";

export const analyzeResumeController = async (req, res) => {
  try {

    if (!req.file) {
      return res.status(400).json({
        error: "No resume file uploaded"
      });
    }

    const filePath = req.file.path;

    const result = await analyzeResume(filePath);

    res.json({
      success: true,
      analysis: result
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
};