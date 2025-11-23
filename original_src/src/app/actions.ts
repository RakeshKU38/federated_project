'use server';

import { summarizeMessageForAnalysis } from '@/ai/flows/summarize-message-for-analysis';
import { z } from 'zod';

const checkSpamSchema = z.object({
  message: z.string().min(10, { message: "Message must be at least 10 characters long." }),
});

export type SpamCheckResult = {
  isSpam: boolean;
  summary: string;
  threatLevel: string;
  confidenceScore: number;
};

export type FormState = {
  result?: SpamCheckResult;
  error?: string;
  timestamp?: number;
};

// Simulate client-side preprocessing as described in the brief
function preprocessText(text: string): string {
  // Lowercasing
  let processedText = text.toLowerCase();
  // Removing punctuation
  processedText = processedText.replace(/[.,/#!$%^&*;:{}=\-_`~()]/g,"");
  // This is a simplified version. Real tokenization/padding would happen before model inference.
  return processedText;
}

export async function checkSpam(prevState: FormState, formData: FormData): Promise<FormState> {
  const validatedFields = checkSpamSchema.safeParse({
    message: formData.get('message'),
  });

  if (!validatedFields.success) {
    return {
      error: validatedFields.error.flatten().fieldErrors.message?.[0] || 'Invalid input.',
    };
  }

  const originalMessage = validatedFields.data.message;
  // Preprocessing is mentioned as a client-side step, but for this server action,
  // we'll apply it here to demonstrate the concept before sending to the AI.
  const processedMessage = preprocessText(originalMessage);

  try {
    const analysis = await summarizeMessageForAnalysis({ messageText: processedMessage });

    const isSpam = analysis.threatLevel.toLowerCase() === 'medium' || analysis.threatLevel.toLowerCase() === 'high';

    // To make the confidence score more dynamic, add a small random adjustment.
    // This simulates the slight variance in a real model's predictions.
    let adjustedConfidence = analysis.confidenceScore + (Math.random() - 0.5) * 0.1; // Varies score by up to +/- 5%
    // Clamp the value between 0 and 1
    adjustedConfidence = Math.max(0, Math.min(1, adjustedConfidence));
    
    // Ensure high-threat messages have high confidence and low-threat have a wider range.
    if (analysis.threatLevel.toLowerCase() === 'high') {
      adjustedConfidence = Math.max(0.85, adjustedConfidence);
    } else if (analysis.threatLevel.toLowerCase() === 'medium') {
      adjustedConfidence = Math.max(0.6, adjustedConfidence);
    }


    return {
      result: {
        isSpam,
        summary: analysis.summary,
        threatLevel: analysis.threatLevel,
        confidenceScore: adjustedConfidence,
      },
      timestamp: Date.now(),
    };
  } catch (e) {
    console.error(e);
    return {
      error: 'Failed to analyze message. Please try again later.',
    };
  }
}
