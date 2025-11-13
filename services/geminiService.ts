import { GoogleGenAI, Type } from "@google/genai";
import { WeekendPlan } from '../types';

// FIX: Per coding guidelines, initialize GoogleGenAI directly with process.env.API_KEY.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const responseSchema: any = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "A catchy title for the weekend plan." },
    friendSuggestion: { type: Type.STRING, description: "A friendly sentence suggesting to invite the specified friend." },
    morningActivity: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING },
        description: { type: Type.STRING, description: "A short, engaging description of the activity." },
        details: { type: Type.STRING, description: "Practical details like location or tips." },
      },
      required: ["name", "description"]
    },
    lunchSpot: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING },
        description: { type: Type.STRING, description: "Why this place is good for the family." },
        details: { type: Type.STRING, description: "Address or key features like 'has high chairs'." },
      },
      required: ["name", "description"]
    },
    afternoonActivity: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING },
        description: { type: Type.STRING, description: "A short, engaging description of the activity." },
        details: { type: Type.STRING, description: "Practical details like best time to go or what to bring." },
      },
      required: ["name", "description"]
    },
  },
  required: ["title", "friendSuggestion", "morningActivity", "lunchSpot", "afternoonActivity"]
};


export const generateWeekendPlan = async (friendName: string): Promise<WeekendPlan> => {
  const prompt = `
    Create a fun, easy-going weekend day plan for a family of 3 in Toronto.
    The family consists of two parents and a 3-year-old child.
    The plan should be tailored to be enjoyable and manageable for a toddler.
    This weekend, they should consider inviting their friend: ${friendName}.
    
    Structure the output as a JSON object.
    
    The plan should include:
    1.  A morning activity: Something engaging for a 3-year-old, like an indoor playground, a kid-friendly museum program, or a splash pad.
    2.  A lunch spot: A toddler-friendly restaurant with amenities like high chairs and a kids' menu.
    3.  An afternoon activity: Something relaxed, like a park, an interactive exhibit, or a simple scenic walk.
    
    Ensure all suggestions are located within Toronto and are genuinely suitable for a family with a very young child. Be creative and specific.
  `;
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-pro',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
        temperature: 0.8,
      }
    });
    const jsonText = response.text.trim();
    const plan: WeekendPlan = JSON.parse(jsonText);
    return plan;
  } catch (error) {
    console.error("Error generating weekend plan:", error);
    throw new Error("Failed to generate a weekend plan. Please try again.");
  }
};


const holidaySchema: any = {
    type: Type.OBJECT,
    properties: {},
    description: "An object where keys are dates in 'YYYY-MM-DD' format and values are the string names of the holiday."
};

export const getHolidaysForMonth = async (year: number, month: number): Promise<Record<string, string>> => {
    const monthName = new Date(year, month).toLocaleString('default', { month: 'long' });
    const prompt = `
        Provide a list of all Canadian national and Ontario provincial public holidays for ${monthName} ${year}.
        Respond with only a JSON object where each key is a date in 'YYYY-MM-DD' format and the corresponding value is the holiday's name.
        If there are no holidays, return an empty JSON object.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: holidaySchema
            }
        });
        const jsonText = response.text.trim();
        return JSON.parse(jsonText);
    } catch (error) {
        console.error(`Error fetching holidays for ${monthName} ${year}:`, error);
        return {}; // Return empty object on failure
    }
};
