import { GoogleGenerativeAI } from "@google/generative-ai";

export const THINKING_MODEL_ID = "models/gemini-3-pro-preview";
export const IMAGE_MODEL_ID = "models/gemini-3-pro-image-preview";

export interface SwapOptions {
    aspectRatio: string;
    quality: string;
}

// Helper to convert base64 to GenerativePart
const fileToPart = (b64: string) => {
    const split = b64.split(",");
    const type = split[0].match(/:(.*?);/)?.[1] || "image/jpeg";
    const data = split[1];
    return {
        inlineData: {
            data,
            mimeType: type
        }
    };
};

export async function runThinkingMode(
    apiKey: string,
    faceImageBase64: string,
    bodyImageBase64: string,
    onStream: (text: string) => void
) {
    try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: THINKING_MODEL_ID });

        const facePart = fileToPart(faceImageBase64);
        const bodyPart = fileToPart(bodyImageBase64);

        const prompt = `
      You are an expert VFX supervisor and Image Composition Specialist.
      Analyze these two images for a high-end face swap procedure:
      1. First image is the Source Face.
      2. Second image is the Target Body/Scene.
      
      STEP 1: ANALYZE
      - Analyze the lighting direction, temperature, and intensity in the Target Body image.
      - Analyze the skin texture, grain, and focus depth of the Target Body.
      - Analyze the facial angle and structure of the Source Face.
      
      STEP 2: PLAN
      - Formulate a technical plan to blend the Source Face into the Target Body.
      - Calculate necessary color grading adjustments to match the Source Face to the Target Body's environment.
      - Identify key landmarks for alignment.
      
      Output your thinking process clearly in bullet points.
    `;

        const result = await model.generateContentStream([prompt, facePart, bodyPart]);

        let fullText = "";
        for await (const chunk of result.stream) {
            const chunkText = chunk.text();
            fullText += chunkText;
            onStream(chunkText);
        }
        return fullText;
    } catch (error) {
        console.error("Thinking Error:", error);
        onStream("\n[Error in Thinking Mode]: " + (error instanceof Error ? error.message : String(error)));
        return null;
    }
}

export async function generateFaceSwap(
    apiKey: string,
    faceImageBase64: string,
    bodyImageBase64: string, // Base64 strings including data:image/...
    options: SwapOptions,
    thinkingContext: string
) {


    const facePart = fileToPart(faceImageBase64);
    const bodyPart = fileToPart(bodyImageBase64);

    const genAI = new GoogleGenerativeAI(apiKey);
    // Note: Ensure this model supports image generation via generateContent
    const model = genAI.getGenerativeModel({ model: IMAGE_MODEL_ID });

    const qualityPrompt = options.quality === '4K'
        ? "Output in 4K resolution, highly detailed, ultra-realistic texture."
        : options.quality === '2K'
            ? "Output in 2K resolution, high fidelity."
            : "Standard resolution.";

    const ratioPrompt = options.aspectRatio === 'Auto'
        ? "Maintain the exact aspect ratio of the Target Body image."
        : `Set output aspect ratio to ${options.aspectRatio}.`;

    const prompt = `
    ACT AS A DIGITAL COMPOSITOR.
    TASK: Create a cinematic VFX composite merging two visual elements.
    
    [INPUTS]
    - REFERENCE A (Structure/Features): First Image.
    - REFERENCE B (Atmosphere/Body): Second Image.
    
    [ANALYSIS DATA]
    ${thinkingContext}
    
    [COMPOSITING INSTRUCTIONS]
    1. **FEATURE ALIGNMENT**: Map the facial structure from Reference A onto the head angle of Reference B.
    2. **ATMOSPHERIC MATCH**: Sample the ISO noise, film grain, and lighting temperature from Reference B and apply it to the inserted features.
    3. **TEXTURE BLENDING**: Ensure the skin texture has the same micro-contrast and subsurface scattering properties as the surrounding environment.
    4. **INTEGRATION**: Feather the edges specifically along the jaw and hairline to create a seamless seamless organic blend. The transition must be invisible.
    
    [ARTISTIC DIRECTION]
    - The goal is a "Digital Double" effect for a movie production.
    - ${qualityPrompt}
    - ${ratioPrompt}
    - Prioritize PHOTOREALISM and consistent lighting over strict identity locking if it causes artifacts.
    `;

    // Note: For models returning images, the response structure might contain 'images' or we might need to use a specific method.
    // Assuming standard generateContent for now, checking for inline images in response.
    // If the model does not return images directly in 'text', we check for 'inlineData' or similar in candidates.

    try {
        // REORDERED: Send Body Image FIRST to prioritize its dimensions/composition
        // Prompt also explicitly emphasizes using Body as the canvas.
        const result = await model.generateContent([prompt, bodyPart, facePart]);
        const response = await result.response;
        return response;
    } catch (error) {
        throw error;
    }
}

export async function editFaceSwap(
    apiKey: string,
    imageComponents: {
        resultImage: string; // The image to edit
        faceImage?: string; // Optional context
        bodyImage?: string; // Optional context
    },
    instruction: string
) {
    // Helper
    const fileToPart = (b64: string) => {
        const split = b64.split(",");
        const type = split[0].match(/:(.*?);/)?.[1] || "image/jpeg";
        const data = split[1];
        return { inlineData: { data, mimeType: type } };
    };

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: IMAGE_MODEL_ID });

    const imagePart = fileToPart(imageComponents.resultImage);

    const prompt = `
    ACT as a professional Photo Retoucher.
    TASK: Edit the provided image based on the User Instruction.
    
    [USER INSTRUCTION]
    "${instruction}"
    
    [CONSTRAINTS]
    - Maintain the highest quality.
    - Do not alter the aspect ratio or resolution unless requested.
    - If the user asks to fix a specific facial feature, focus ONLY on that feature.
    - Output photo-realistic result.
  `;

    // We send the image to be edited + prompt
    // Optionally, we could send original context if needed, but for simple edits, just the result + prompt is usually enough.
    try {
        const result = await model.generateContent([prompt, imagePart]);
        return await result.response;
    } catch (error) {
        throw error;
    }
}
