import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, CreativeResult } from "../types";

// Helper to init AI with dynamic key
const getAI = (apiKey: string) => {
  if (!apiKey) throw new Error("Please enter your Gemini API Key in Settings.");
  return new GoogleGenAI({ apiKey });
};

export const analyzeSong = async (songName: string, apiKey: string): Promise<AnalysisResult> => {
  const ai = getAI(apiKey);
  const model = "gemini-3-flash-preview";
  const prompt = `
    Analyze the song "${songName}". 
    Provide the official song title, album metadata and analyze the music theory elements with HIGH ACCURACY.
    
    CRITICAL: You must also determine the **musical Era** (decade) and the **Vocal Style**.
    
    **REQUIREMENTS**: 
    1. **Genre**: Be VERY specific. Identify the main genre and any specific sub-genres (e.g. "Mandopop Ballad", "Future Bass", "City Pop", "Alternative R&B"). Avoid generic terms like just "Pop" if a more specific one applies.
    2. **Region/Origin**: Determine the origin (e.g. US, UK, Japan, Mainland China, Korea).
    3. **Emotional Profile**: Analyze the emotional progression (e.g. "Consistently sad", "Building tension to catharsis", "Chill and nostalgic").
    4. **Rhythm**: Describe the specific beat type or feel (e.g. "Trap beat", "Four-on-the-floor", "Acoustic swing").
    5. **Texture**: Describe the overall sonic landscape (e.g. "Wall of sound", "Minimalist acoustic", "Synthesized atmospheric").
    6. **Lyrical Style**: Analyze narrative, imagery, and rhyme density.
    
    For all music theory elements, select the most precise technical term that fits the song.
    
    Return JSON format only.
  `;

  const response = await ai.models.generateContent({
    model: model,
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          metadata: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              album: { type: Type.STRING },
              year: { type: Type.STRING },
              artist: { type: Type.STRING },
              lyricist: { type: Type.STRING },
              composer: { type: Type.STRING },
            },
            required: ['title', 'album', 'year', 'artist', 'lyricist', 'composer']
          },
          elements: {
            type: Type.OBJECT,
            properties: {
              region: { type: Type.STRING, description: "Origin/Region (e.g. US, UK, J-Pop)" },
              emotionalProfile: { type: Type.STRING, description: "Emotional progression (e.g. Melancholic, Uplifting)" },
              genre: { type: Type.STRING, description: "Specific Genre and Sub-genre" },
              rhythm: { type: Type.STRING, description: "Rhythmic feel and beat type" },
              melody: { type: Type.STRING, description: "Melodic contour and style" },
              harmony: { type: Type.STRING, description: "Harmonic complexity and type" },
              tempo: { type: Type.STRING, description: "BPM range and feel" },
              dynamics: { type: Type.STRING, description: "Loudness curve and contrast" },
              form: { type: Type.STRING, description: "Song structure" },
              texture: { type: Type.STRING, description: "Sonic layers and instrumentation density" },
              tonality: { type: Type.STRING, description: "Key and mode (Major/Minor/etc)" },
              era: { type: Type.STRING, description: "The specific decade or era style (e.g. 1980s, 2010s)" },
              vocalStyle: { type: Type.STRING, description: "Description of the vocals (e.g. Husky female, Autotuned male)" },
              lyricalStyle: { type: Type.STRING, description: "Analysis of rhyme scheme, rhythm density, and breathing patterns" }
            },
            required: ['region', 'emotionalProfile', 'genre', 'rhythm', 'melody', 'harmony', 'tempo', 'dynamics', 'form', 'texture', 'tonality', 'era', 'vocalStyle', 'lyricalStyle']
          }
        },
        required: ['metadata', 'elements']
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("No response from Gemini");
  return JSON.parse(text) as AnalysisResult;
};

export const generateCreativeContent = async (
  apiKey: string,
  inputs: Record<string, string>,
  keywords: string,
  imageData: string | undefined, // Base64 string (no header)
  language: string,
  targetModel: string,
  avoidSongTitle?: string
): Promise<CreativeResult> => {
  const ai = getAI(apiKey);

  const inputSummary = Object.entries(inputs)
    .map(([k, v]) => `${k}: ${v}`)
    .join(', ');

  const avoidanceInstruction = avoidSongTitle 
    ? `**STRICT CONSTRAINT**: The generated lyrics MUST NOT use the title "${avoidSongTitle}" or be about the specific topic of that song. You must write a completely ORIGINAL story.` 
    : '';

  const prompt = `
    You are an expert music producer and master storyteller (Lyricist).
    
    Task 1: Generate a Music Style Prompt optimized for: "${targetModel}".
    The prompt should be in ENGLISH.
    
    Input Data:
    - Analyzed Elements: ${inputSummary}
    - User Vibe/Keywords: ${keywords}
    
    **CRITICAL REQUIREMENT**:
    You MUST explicitly include the **Region**, **Era/Year**, **Vocal Style**, and **Emotional Profile** in the generated style string, if they are provided in the inputs.
    
    Formatting Rules for "Suno AI" (Based on Community Best Practices):
    1. **Style Descriptor (The part before the separator)**:
       - Must be a concise, comma-separated list.
       - STRICT ORDER: [Region/Origin], [Era/Year], [Main Genre], [Sub-Genres/Fusion], [Emotional Vibe], [Tempo/BPM], [Detailed Vocal Description], [Key Instruments], [Production Keywords].
       - **Region**: Put this FIRST or Second.
       - **Emotional Vibe**: derived from the analyzed 'Emotional Profile' (e.g. Melancholic, Uplifting).
       - **Production Keywords**: Include terms like "High Fidelity", "Wide Stereo", "Masterpiece", "Studio Quality", "Reverb", etc.
       - **Vocal Description**: Be specific.
    
    2. **Structure Map (The part after the separator)**:
       - Append the song structure tags separated by "**".
       - Derive structure from the 'form' input.
       - Use standard Suno tags: [Intro], [Verse], [Pre-Chorus], [Chorus], [Bridge], [Solo], [Outro].
    
    Format for Suno AI:
    "[Region], [Era], [Genre], [Sub-Genre], [Emotion/Vibe], [Tempo], [Vocals], [Instruments], [Production] ** [Intro] [Verse 1] [Chorus] [Verse 2] [Chorus] [Bridge] [Chorus] [Outro]"
    
    Example for Suno AI:
    "Japan, 1980s, City Pop, Future Funk, Nostalgic, 120 BPM, Husky Female Vocals, Synthesizer, Slap Bass, High Fidelity, Wide Stereo ** [Intro] [Verse] [Pre-Chorus] [Chorus] [Hook] [Verse] [Chorus] [Bridge] [Chorus] [Outro]"
    
    For other models (Udio, etc.), just provide the descriptive style string without the structure suffix.

    Task 2: Write song lyrics.
    Language: ${language}.
    
    **CRITICAL LYRICS INSTRUCTIONS:**
    
    1. ${avoidanceInstruction}
    
    2. **Storytelling & Imagery (High Priority)**:
       - The lyrics MUST tell a story or depict a coherent scene. Avoid abstract or generic emotional complaints.
       - **Show, Don't Tell**: Use strong visual imagery and sensory details (colors, lighting, weather, textures).
       - Establish a setting and characters (even if implied).
       - Ensure narrative progression: The song should go somewhere (Beginning -> Development -> Conclusion).
    
    3. **Rhythm & Breathing**:
       - Referencing the analyzed **'Lyrical Style'** input: Mimic the prosody and flow.
       - **Breathing Room**: Use punctuation and line breaks to create natural pauses for the singer. Avoid "walls of text".
       - **Musical Cadence**: Vary the syllable count. Short/punchy verses vs. Flowing choruses.
    
    4. **Structure**: 
       - Explicitly use tags like [Verse], [Pre-Chorus], [Chorus], [Bridge], [Outro].
       - If the style suggests it, include non-lexical vocables (e.g., "Oh-oh", "Yeah") to enhance flow.
    
    Theme: Based on the keywords: "${keywords}" and the provided music elements.
    If an image is provided, describe the scene in the lyrics or use it as a metaphor.
    
    Return JSON.
  `;

  const parts: any[] = [{ text: prompt }];
  
  if (imageData) {
    parts.push({
      inlineData: {
        mimeType: 'image/png', // Assuming PNG or JPEG, generic handling
        data: imageData
      }
    });
  }

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: { parts },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          stylesPrompt: { type: Type.STRING, description: "The prompt for the AI music generator" },
          lyrics: { type: Type.STRING, description: "The generated lyrics. STRICTLY ORIGINAL content." }
        },
        required: ['stylesPrompt', 'lyrics']
      }
    }
  });

  const text = response.text;
  if (!text) throw new Error("No response");
  return JSON.parse(text) as CreativeResult;
};

export const refineLyrics = async (
  apiKey: string,
  currentLyrics: string, 
  adjustment: string
): Promise<string> => {
  const ai = getAI(apiKey);

  const prompt = `
    Refine the following lyrics.
    Constraint: Do NOT change the song structure (Verse/Chorus flow) unless requested.
    
    **Focus on STORYTELLING and IMAGERY**:
    - Make the lyrics more visual (show, don't tell).
    - Ensure a clear narrative arc.
    - Keep the rhythm and breathing room intact.
    
    Adjustment Request: "${adjustment}".
    
    Original Lyrics:
    ${currentLyrics}
    
    Return only the new lyrics as plain text.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
  });

  return response.text || currentLyrics;
};

export const reformatStylePrompt = async (
  apiKey: string,
  currentPrompt: string,
  targetModel: string
): Promise<string> => {
  const ai = getAI(apiKey);
  
  const prompt = `
    Rewrite the following music generation prompt to be optimized for the AI model: "${targetModel}".
    
    Task:
    1. Retain all musical characteristics (genre, mood, instruments, etc.).
    2. Re-organize keywords according to community best practices for ${targetModel}.
    
    If targetModel is "Suno AI":
    - Format: "[Region], [Era], [Genre], [Vibe], [Tempo], [Vocals], [Instruments], [Production Keywords] ** [Structure Tags]"
    - **Region**: Put Region (e.g. UK, US, Japan) at the start.
    - **Vibe**: Ensure the emotional vibe is included.
    - Ensure Production Keywords (e.g. High Fidelity) are included.
    - Ensure Vocals are descriptive.
    
    Original Prompt:
    ${currentPrompt}
    
    Return only the new prompt text.
  `;
  
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
  });
  
  return response.text || currentPrompt;
};
