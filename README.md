# Nano Banana Pro - Face Swap

High-fidelity AI Face Swap application powered by Google Gemini 3.0.
Features a luxury "Dark Gold" interface, "Thinking Mode" visualization, and client-side processing.

## Prerequisites
- **Node.js**: You must have Node.js installed (v18 or higher recommended). [Download Here](https://nodejs.org/)
- **Gemini API Key**: A valid API Key from [Google AI Studio](https://aistudio.google.com/).

## Installation

1. Open your terminal in this project folder:
   ```bash
   cd "d:/FACESWAP 2"
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Deployment to Vercel

1. Push this code to a GitHub repository.
2. Connect the repository to Vercel.
3. Vercel will automatically detect Next.js.
4. Deploy! (No Backend Environment Variables required for the basic features as the API Key is stored in your browser).

## Features
- **Face Source & Body Source**: Drag & Drop interface.
- **Thinking Mode**: Visualizes the AI's reasoning process before generating.
- **Settings**: Quality (Standard/2K/4K), Aspect Ratio (Auto/16:9, etc.).
- **Privacy**: Your API Key is stored only in your browser's Local Storage.

## Troubleshooting
- If you see `Error: Module not found`, ensure you ran `npm install`.
- If the AI returns an error, check your API Key and ensure you have access to the `gemini-3-pro-preview` models.
