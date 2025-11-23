'use server';
/**
 * @fileOverview Summarizes a message for security analysis.
 *
 * - summarizeMessageForAnalysis - A function that summarizes the message content and potential threat.
 * - SummarizeMessageForAnalysisInput - The input type for the summarizeMessageForAnalysis function.
 * - SummarizeMessageForAnalysisOutput - The return type for the summarizeMessageForAnalysis function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeMessageForAnalysisInputSchema = z.object({
  messageText: z.string().describe('The text content of the message to analyze.'),
});
export type SummarizeMessageForAnalysisInput = z.infer<typeof SummarizeMessageForAnalysisInputSchema>;

const SummarizeMessageForAnalysisOutputSchema = z.object({
  summary: z.string().describe('A concise summary of the message, highlighting potential threats or suspicious content.'),
  threatLevel: z.string().describe('An assessment of the threat level (e.g., low, medium, high) based on the message content.'),
  confidenceScore: z.number().min(0).max(1).describe('A confidence score (from 0.0 to 1.0) of the threat level assessment.'),
});
export type SummarizeMessageForAnalysisOutput = z.infer<typeof SummarizeMessageForAnalysisOutputSchema>;

export async function summarizeMessageForAnalysis(input: SummarizeMessageForAnalysisInput): Promise<SummarizeMessageForAnalysisOutput> {
  return summarizeMessageForAnalysisFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeMessageForAnalysisPrompt',
  input: {schema: SummarizeMessageForAnalysisInputSchema},
  output: {schema: SummarizeMessageForAnalysisOutputSchema},
  prompt: `You are a security analyst tasked with evaluating the content and potential threat of messages.

  Summarize the message provided, highlighting any suspicious content, potential phishing attempts, or other security concerns. Provide a threat level assessment (low, medium, or high) and a confidence score between 0.0 and 1.0 for your assessment.

  Message: {{{messageText}}}`,
});

const summarizeMessageForAnalysisFlow = ai.defineFlow(
  {
    name: 'summarizeMessageForAnalysisFlow',
    inputSchema: SummarizeMessageForAnalysisInputSchema,
    outputSchema: SummarizeMessageForAnalysisOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
