'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { useEffect, useRef, useState } from 'react';
import { checkSpam, type FormState } from '@/app/actions';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { SpamResult } from './spam-result';
import { useToast } from '@/hooks/use-toast';
import { Loader2, ThumbsDown, ThumbsUp, CheckCircle2 } from 'lucide-react';
import { Card, CardContent, CardFooter } from '../ui/card';

const initialState: FormState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full sm:w-auto min-w-[140px]">
      {pending ? <Loader2 className="animate-spin" /> : 'Analyze Message'}
    </Button>
  );
}

type SpamCheckerProps = {
  onFeedback: (correct: boolean) => void;
};

export function SpamChecker({ onFeedback }: SpamCheckerProps) {
  const [state, formAction] = useActionState(checkSpam, initialState);
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.error) {
      toast({
        title: 'Error',
        description: state.error,
        variant: 'destructive',
      });
    }
    if (state.result) {
        resultRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [state, toast]);

  // Reset form and feedback state when a new result is generated
  useEffect(() => {
    if(state.timestamp) { // timestamp indicates a successful submission
      formRef.current?.reset();
      setFeedbackSubmitted(false);
    }
  }, [state.timestamp]);

  const handleFeedback = (correct: boolean) => {
    setFeedbackSubmitted(true);
    // In the new flow, feedback from the checker doesn't directly update the dashboard.
    // It could be used to queue up more training data in a real scenario.
    // For now, we just give the user a thank you message.
    toast({
        title: "Feedback Received",
        description: "Thank you for helping us identify model weaknesses!",
    })
  };

  return (
    <Card className="shadow-lg">
      <CardContent className="p-6">
        <form ref={formRef} action={formAction} className="flex flex-col gap-4">
          <Textarea
            name="message"
            placeholder="Enter an SMS or email message here to check if it's spam..."
            rows={6}
            required
            className="text-base"
          />
          <div className="flex justify-end">
            <SubmitButton />
          </div>
        </form>
        {state.result && (
          <div className="mt-6" ref={resultRef}>
            <SpamResult result={state.result} />
             <CardFooter className="flex-col items-start gap-4 bg-muted/50 p-4 rounded-b-lg mt-[-1.5rem] border-t">
                <div className='w-full'>
                    <h4 className="text-sm font-semibold text-muted-foreground">Was this global model prediction correct?</h4>
                </div>
                {feedbackSubmitted ? (
                    <div className="flex items-center gap-2 text-success font-medium">
                        <CheckCircle2 className="h-5 w-5" />
                        <p>Thank you for your feedback!</p>
                    </div>
                ) : (
                    <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => handleFeedback(true)}>
                            <ThumbsUp className="mr-2 h-4 w-4" /> Correct
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => handleFeedback(false)}>
                            <ThumbsDown className="mr-2 h-4 w-4" /> Incorrect
                        </Button>
                    </div>
                )}
            </CardFooter>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
