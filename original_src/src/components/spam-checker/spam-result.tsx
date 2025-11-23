'use client';

import type { SpamCheckResult } from '@/app/actions';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { ShieldAlert, ShieldCheck } from 'lucide-react';

type SpamResultProps = {
  result: SpamCheckResult;
};

export function SpamResult({ result }: SpamResultProps) {
  const { isSpam, summary, threatLevel, confidenceScore } = result;

  return (
    <Card
      className={cn(
        'transition-all duration-300 border-b-0 rounded-b-none',
        isSpam ? 'border-accent' : 'border-success'
      )}
    >
      <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center gap-4 space-y-0 pb-4">
        {isSpam ? (
          <ShieldAlert className="w-10 h-10 text-accent shrink-0" />
        ) : (
          <ShieldCheck className="w-10 h-10 text-success shrink-0" />
        )}
        <div>
          <CardTitle
            className={cn(
              'font-headline text-2xl',
              isSpam ? 'text-accent' : 'text-success'
            )}
          >
            {isSpam ? '⚠️ This message looks like spam.' : '✅ This message looks safe.'}
          </CardTitle>
          <CardDescription>
            AI Threat Assessment: <span className="font-semibold capitalize">{threatLevel}</span>
            <span className="mx-2">|</span>
            Confidence: <span className="font-semibold">{Math.round(confidenceScore * 100)}%</span>
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-foreground/90">
          <span className="font-semibold">Analysis Summary:</span> {summary}
        </p>
      </CardContent>
    </Card>
  );
}
