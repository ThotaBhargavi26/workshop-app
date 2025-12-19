
import { GoogleGenAI } from "@google/genai";
import { Student, Subject } from "../types";

export const getStudentInsights = async (students: Student[], subjects: Subject[]) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const studentData = students.map(s => {
    const subjectWiseStats = subjects.map(sub => {
      // Attendance
      const attRecords = s.attendance.filter(r => r.subjectId === sub.id);
      const present = attRecords.filter(r => r.status === 'present').length;
      const attPerc = attRecords.length > 0 ? (present / attRecords.length * 100).toFixed(1) : 'N/A';
      
      // Marks
      const markRecord = s.marks.find(m => m.subjectId === sub.id);
      const markPerc = markRecord ? (markRecord.score / markRecord.maxScore * 100).toFixed(1) : 'N/A';
      
      return `${sub.name} (Att: ${attPerc}%, Marks: ${markPerc}%)`;
    });

    return {
      name: s.name,
      stats: subjectWiseStats.join(' | ')
    };
  });

  const prompt = `
    Analyze the following student performance data (Attendance and Marks) across different subjects:
    ${JSON.stringify(studentData)}

    Provide a professional summary:
    1. Correlation: Is low attendance directly affecting marks in specific subjects?
    2. At-Risk Students: Identify students failing or barely passing (< 40% marks) and their attendance status.
    3. Actionable Advice: How can the teacher intervene for students who have high attendance but low marks (learning gap) vs low attendance and low marks (engagement gap)?
    
    Format the response with clear headers and professional bullet points.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Insights Error:", error);
    return "Could not generate academic insights at this time.";
  }
};
