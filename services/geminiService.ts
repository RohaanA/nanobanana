import { GoogleGenAI, Modality } from "@google/genai";
import type { CharacterSheet, Panel } from '../types';
import { MANGA_GENERATION_SYSTEM_PROMPT } from '../constants';

if (!process.env.API_KEY) {
    // In a real app, you'd want to handle this more gracefully.
    // For this environment, we'll alert the user.
    alert("API_KEY environment variable not set. Please set it to use the AI features.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

/**
 * Generates a manga panel using the Gemini API.
 * @param characterSheets - An array of character reference sheets.
 * @param panel - The panel object containing the description.
 * @param previousPanelImage - Optional base64 image of the previous panel for context.
 * @returns An object containing the base64 encoded image URL and an optional summary.
 */
export const generateMangaPanel = async (
    characterSheets: CharacterSheet[],
    panel: Panel,
    previousPanelImage: string | null
): Promise<{ imageUrl: string; summary: string | null }> => {
    
    // Construct the parts for the API call
    const imageParts = characterSheets.map(sheet => ({
        inlineData: {
            data: sheet.base64,
            mimeType: sheet.mimeType,
        },
    }));

    const characterNames = characterSheets.map(sheet => sheet.characterName).join(', ');

    let promptText = `Available Characters: ${characterNames}\n\n`;
    promptText += `# Panel Information\n`;
    promptText += `Panel Number: ${panel.panelNumber}\n`;
    promptText += `Description: ${panel.description}\n`;
    
    if (panel.dialogue?.trim()) {
        promptText += `\n# Dialogue\n${panel.dialogue}`;
    }

    const textPart = { text: promptText };

    // FIX: Explicitly type `parts` to allow both text and inlineData objects.
    // TypeScript was inferring the type from `imageParts` only, causing errors
    // when text parts were later pushed to the array.
    const parts: ({ text: string } | { inlineData: { data: string; mimeType: string; } })[] = [...imageParts];

    // Add previous panel context if available
    if (previousPanelImage) {
        const mimeTypeMatch = previousPanelImage.match(/data:(.*);base64,/);
        const mimeType = mimeTypeMatch ? mimeTypeMatch[1] : 'image/png';
        const base64Data = previousPanelImage.split(',')[1];
        
        if (base64Data) {
            parts.push({ text: "\n\n# Context from Previous Panel (maintain consistency with this image):\n" });
            parts.push({
                inlineData: {
                    data: base64Data,
                    mimeType: mimeType,
                },
            });
        }
    }

    // Add the main text prompt after all image context
    parts.push(textPart);

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image-preview',
            contents: { parts },
            config: {
                systemInstruction: MANGA_GENERATION_SYSTEM_PROMPT,
                // We must request both image and text, as the model can output either or both.
                responseModalities: [Modality.IMAGE, Modality.TEXT],
            },
        });

        // The model can return multiple parts. Find the image and text parts.
        const imagePart = response.candidates?.[0]?.content?.parts?.find(part => part.inlineData);
        const summaryPart = response.candidates?.[0]?.content?.parts?.find(part => part.text);

        if (imagePart?.inlineData) {
            const imageUrl = `data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`;
            const summary = summaryPart?.text?.trim() || null;
            return { imageUrl, summary };
        } else {
            // Check if there's a text response which might indicate a refusal or error (like a clarifying question)
            const textResponse = summaryPart?.text?.trim() || response.text?.trim();
            if (textResponse) {
                throw new Error(`API returned text instead of an image: ${textResponse}`);
            }
            throw new Error('No image data found in the API response.');
        }
    } catch (error) {
        console.error("Error calling Gemini API:", error);
        if (error instanceof Error) {
            throw new Error(`Failed to communicate with the AI model. Reason: ${error.message}`);
        }
        throw new Error("Failed to communicate with the AI model. Please check your API key and network connection.");
    }
};

/**
 * Refines an existing manga panel image based on a text prompt.
 * @param characterSheets - An array of character reference sheets for context.
 * @param panel - The panel to refine, must include a generatedImage and a refinementPrompt.
 * @returns An object containing the new base64 image URL and an optional summary.
 */
export const refineMangaPanel = async (
    characterSheets: CharacterSheet[],
    panel: Panel,
): Promise<{ imageUrl: string; summary: string | null }> => {
    if (!panel.generatedImage) {
        throw new Error("Cannot refine a panel that has not been generated yet.");
    }
    if (!panel.refinementPrompt.trim()) {
        throw new Error("Refinement instruction is empty.");
    }

    // Provide character sheets for context
    const imageParts = characterSheets.map(sheet => ({
        inlineData: {
            data: sheet.base64,
            mimeType: sheet.mimeType,
        },
    }));
    
    const parts: ({ text: string } | { inlineData: { data: string; mimeType: string; } })[] = [...imageParts];

    // Add the image to be refined
    const mimeTypeMatch = panel.generatedImage.match(/data:(.*);base64,/);
    const mimeType = mimeTypeMatch ? mimeTypeMatch[1] : 'image/png';
    const base64Data = panel.generatedImage.split(',')[1];
    
    if (base64Data) {
        parts.push({ text: "\n\n# Image to Refine (edit this image based on the instruction below):\n" });
        parts.push({
            inlineData: {
                data: base64Data,
                mimeType: mimeType,
            },
        });
    }

    // Add the refinement prompt
    const refinementText = `# Refinement Instruction:\n${panel.refinementPrompt}`;
    parts.push({ text: refinementText });
    
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-image-preview',
            contents: { parts },
            config: {
                systemInstruction: MANGA_GENERATION_SYSTEM_PROMPT,
                responseModalities: [Modality.IMAGE, Modality.TEXT],
            },
        });

        const imagePart = response.candidates?.[0]?.content?.parts?.find(part => part.inlineData);
        const summaryPart = response.candidates?.[0]?.content?.parts?.find(part => part.text);

        if (imagePart?.inlineData) {
            const imageUrl = `data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`;
            const summary = summaryPart?.text?.trim() || `Refined based on instruction: "${panel.refinementPrompt}"`;
            return { imageUrl, summary };
        } else {
             const textResponse = summaryPart?.text?.trim() || response.text?.trim();
            if (textResponse) {
                throw new Error(`API returned text instead of an image: ${textResponse}`);
            }
            throw new Error('No image data found in the API response.');
        }

    } catch (error) {
        console.error("Error calling Gemini API for refinement:", error);
        if (error instanceof Error) {
            throw new Error(`Failed to refine panel. Reason: ${error.message}`);
        }
        throw new Error("Failed to refine panel. Please check your API key and network connection.");
    }
};