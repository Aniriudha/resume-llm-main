import fs from "fs";
import axios from "axios";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const pdf = require("pdf-parse");

export const analyzeResume = async (filePath) => {

  const buffer = fs.readFileSync(filePath);
  const data = await pdf(buffer);

  const resumeText = data.text;

  const prompt = `
You are an HR recruiter.

Analyze this resume and provide:
1. Resume score out of 100
2. Strengths
3. Weaknesses
4. Missing skills
5. Hiring recommendation

Resume:
${resumeText}
`;

  const response = await axios.post(
    "http://localhost:11434/api/generate",
    {
      model: "llama3",
      prompt: prompt,
      stream: false
    }
  );

  return response.data.response;
};