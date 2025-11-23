'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ThumbsDown, ThumbsUp, RotateCw, CheckCircle2 } from 'lucide-react';
import type { SpamSample } from '@/lib/sms-spam-collection';
import { Skeleton } from '../ui/skeleton';
import { ScrollArea } from '../ui/scroll-area';
import { cn } from '@/lib/utils';
import { Separator } from '../ui/separator';

type TrainingCenterProps = {
  sample: SpamSample;
  nextSamples: SpamSample[];
  onClassify: (correct: boolean) => void;
  onNext: () => void;
  disabled?: boolean;
};

export function TrainingCenter({ sample, nextSamples, onClassify, onNext, disabled = false }: TrainingCenterProps) {
  const [submitted, setSubmitted] = useState(false);

  const handleClassification = (prediction: 'spam' | 'ham') => {
    const correct = prediction === sample.label;
    onClassify(correct);
    setSubmitted(true);
  };

  const handleNextClick = () => {
    setSubmitted(false);
    onNext();
  }

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="font-headline text-2xl">Contribute to Training</CardTitle>
        <CardDescription>
          Classify the message below to help improve the model. The dashboard will update based on your input.
        </CardDescription>
      </CardHeader>
      <CardContent className="grid md:grid-cols-2 gap-8">
        <div>
          <h3 className="font-semibold mb-2">Message to Classify</h3>
          <Card className={cn(
            "bg-muted/50 border-2",
            submitted ? (sample.label === 'spam' ? 'border-accent' : 'border-success') : 'border-primary/50'
          )}>
            <CardContent className="p-4 min-h-[120px] flex items-center justify-center">
              {disabled ? (
                <div className='space-y-2 w-full'>
                  <Skeleton className="h-4 w-[80%]" />
                  <Skeleton className="h-4 w-[60%]" />
                </div>
              ) : (
                <p className="text-muted-foreground italic text-center">"{sample.message}"</p>
              )}
            </CardContent>
            {submitted && (
                <CardFooter className='p-2 bg-muted/80 justify-center'>
                    <p className='text-sm font-semibold'>Actual Label: <span className={cn(
                        'capitalize',
                        sample.label === 'spam' ? 'text-accent' : 'text-success'
                    )}>{sample.label === 'ham' ? 'Safe' : 'Spam'}</span></p>
                </CardFooter>
            )}
          </Card>
        </div>

        <div>
            <h3 className="font-semibold mb-2">Upcoming Messages</h3>
            <Card className="bg-muted/50">
                <ScrollArea className="h-48">
                    <CardContent className='p-2'>
                        {nextSamples.map((s, i) => (
                            <div key={i}>
                                <div className='p-2 rounded-md hover:bg-background/50'>
                                    <p className='text-sm text-muted-foreground truncate italic'>"{s.message}"</p>
                                </div>
                                {i < nextSamples.length -1 && <Separator />}
                            </div>
                        ))}
                         {disabled && Array.from({length: 5}).map((_, i) => (
                          <div key={i} className='p-2'>
                            <Skeleton className="h-4 w-full" />
                          </div>
                        ))}
                    </CardContent>
                </ScrollArea>
            </Card>
        </div>
      </CardContent>
      <CardFooter className="flex flex-col items-center gap-4 pt-6">
        {submitted ? (
           <div className="flex flex-col items-center justify-center gap-4 min-h-[80px]">
             <div className="flex items-center gap-2 text-success font-medium">
                <CheckCircle2 className="h-5 w-5" />
                <p>Thank you! Your feedback helps train the model.</p>
            </div>
            <Button onClick={handleNextClick} disabled={disabled}>
              <RotateCw className="mr-2" />
              Next Message
            </Button>
           </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-4 min-h-[80px]">
            <p className="font-semibold">Is this message Spam or Safe?</p>
            <div className="flex gap-4">
              <Button variant="outline" className="w-32" onClick={() => handleClassification('ham')} disabled={disabled}>
                <ThumbsUp className="mr-2 text-success" /> Safe
              </Button>
              <Button variant="outline" className="w-32" onClick={() => handleClassification('spam')} disabled={disabled}>
                <ThumbsDown className="mr-2 text-accent" /> Spam
              </Button>
            </div>
          </div>
        )}
      </CardFooter>
    </Card>
  );
}
