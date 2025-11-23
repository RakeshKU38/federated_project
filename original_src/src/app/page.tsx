'use client';

import { useState, useMemo, useEffect } from 'react';
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { SpamChecker } from "@/components/spam-checker/spam-checker";
import { PerformanceDashboard } from "@/components/dashboard/performance-dashboard";
import { TrainingCenter } from "@/components/training/training-center";
import { type ChartData } from '@/components/dashboard/accuracy-chart';
import { smsDataset, type SpamSample } from '@/lib/sms-spam-collection';
import { Button } from '@/components/ui/button';
import { UploadCloud } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const initialGlobalAccuracy: ChartData = [
  { round: 1, accuracy: 65.3 }, { round: 2, accuracy: 70.1 }, { round: 3, accuracy: 78.5 }, { round: 4, accuracy: 82.3 }, { round: 5, accuracy: 85.0 },
  { round: 6, accuracy: 88.7 }, { round: 7, accuracy: 90.2 }, { round: 8, accuracy: 92.1 }, { round: 9, accuracy: 93.5 }, { round: 10, accuracy: 94.8 },
];
const initialGlobalLoss: ChartData = [
  { round: 1, loss: 0.68 }, { round: 2, loss: 0.55 }, { round: 3, loss: 0.42 }, { round: 4, loss: 0.35 }, { round: 5, loss: 0.28 },
  { round: 6, loss: 0.22 }, { round: 7, loss: 0.18 }, { round: 8, loss: 0.15 }, { round: 9, loss: 0.12 }, { round: 10, loss: 0.09 },
];
const initialGlobalMatrix = { truePositive: 872, falsePositive: 12, falseNegative: 40, trueNegative: 4032 };

const initialLocalAccuracy: ChartData = [{ round: 0, accuracy: 65.0 }];
const initialLocalLoss: ChartData = [{ round: 0, loss: 0.70 }];


export default function Home() {
  const { toast } = useToast();
  const [dashboardKey, setDashboardKey] = useState(Date.now());

  // Global Model State
  const [globalAccuracyData, setGlobalAccuracyData] = useState(initialGlobalAccuracy);
  const [globalLossData, setGlobalLossData] = useState(initialGlobalLoss);
  const [globalMatrixData, setGlobalMatrixData] = useState(initialGlobalMatrix);

  // Local Model State
  const [localAccuracyData, setLocalAccuracyData] = useState(initialLocalAccuracy);
  const [localLossData, setLocalLossData] = useState(initialLocalLoss);
  const [localUpdates, setLocalUpdates] = useState(0);

  const [trainingSampleIndex, setTrainingSampleIndex] = useState(0);
  const [shuffledDataset, setShuffledDataset] = useState<SpamSample[]>([]);

  useEffect(() => {
    setShuffledDataset([...smsDataset].sort(() => Math.random() - 0.5));
  }, []);

  const currentSample = useMemo(() => {
    if (shuffledDataset.length === 0) return smsDataset[0];
    return shuffledDataset[trainingSampleIndex % shuffledDataset.length];
  }, [trainingSampleIndex, shuffledDataset]);

  const nextSamples = useMemo(() => {
    if (shuffledDataset.length === 0) return [];
    return Array.from({ length: 5 }, (_, i) => shuffledDataset[(trainingSampleIndex + 1 + i) % shuffledDataset.length]);
  }, [trainingSampleIndex, shuffledDataset]);

  const handleLocalModelUpdate = (correct: boolean) => {
    setLocalUpdates(prev => prev + 1);
    
    setLocalAccuracyData(prevData => {
        const lastRound = prevData[prevData.length - 1];
        const newAccuracy = Math.min(99.9, lastRound.accuracy! + (correct ? Math.random() * 1.5 : -Math.random() * 0.8));
        return [...prevData, { round: lastRound.round + 1, accuracy: parseFloat(newAccuracy.toFixed(1)) }];
    });

    setLocalLossData(prevData => {
        const lastRound = prevData[prevData.length - 1];
        const newLoss = Math.max(0.01, lastRound.loss! - (correct ? Math.random() * 0.05 : -Math.random() * 0.02));
        return [...prevData, { round: lastRound.round + 1, loss: parseFloat(newLoss.toFixed(2)) }];
    });
  };

  const handleSyncToGlobal = () => {
    if (localUpdates === 0) {
      toast({
        title: "No Local Training Done",
        description: "Please classify a few messages in the training center before syncing.",
        variant: "destructive"
      });
      return;
    }
    
    // Simulate merging local improvements into the global model
    const localAccuracyGain = localAccuracyData[localAccuracyData.length - 1].accuracy! - initialLocalAccuracy[0].accuracy!;
    
    setGlobalAccuracyData(prevData => {
        const lastRound = prevData[prevData.length - 1];
        const newAccuracy = Math.min(99.9, lastRound.accuracy! + localAccuracyGain * 0.1); // Contribute a fraction of local gain
        return [...prevData.slice(1), { round: lastRound.round + 1, accuracy: parseFloat(newAccuracy.toFixed(1)) }];
    });

    const localLossReduction = initialLocalLoss[0].loss! - localLossData[localLossData.length - 1].loss!;
    
    setGlobalLossData(prevData => {
        const lastRound = prevData[prevData.length - 1];
        const newLoss = Math.max(0.01, lastRound.loss! - localLossReduction * 0.1); // Contribute a fraction of local loss reduction
        return [...prevData.slice(1), { round: lastRound.round + 1, loss: parseFloat(newLoss.toFixed(2)) }];
    });

    setGlobalMatrixData(prevMatrix => ({
        ...prevMatrix,
        truePositive: prevMatrix.truePositive + localUpdates,
        trueNegative: prevMatrix.trueNegative + localUpdates * 4,
    }));

    // Reset local model stats after sync
    setLocalAccuracyData(initialLocalAccuracy);
    setLocalLossData(initialLocalLoss);
    setLocalUpdates(0);
    setDashboardKey(Date.now());
    
    toast({
        title: "Sync Successful!",
        description: "Your local improvements have been merged into the global model.",
        className: "bg-success text-white"
    });
  };
  
  const handleNextSample = () => {
    setTrainingSampleIndex(prevIndex => prevIndex + 1);
  };


  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-1 container mx-auto py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto flex flex-col gap-16">
          <section id="checker">
            <div className="text-center mb-8">
              <h2 className="text-3xl sm:text-4xl font-headline font-bold tracking-tight">
                1. Test the Global Model
              </h2>
              <p className="mt-2 text-lg text-muted-foreground max-w-2xl mx-auto">
                Analyze a message with the current global model. Your message is not stored.
              </p>
            </div>
            <SpamChecker onFeedback={() => {}} />
          </section>

          <section id="training">
            <div className="text-center mb-8">
              <h2 className="text-3xl sm:text-4xl font-headline font-bold tracking-tight">
                2. Train Your Local Model
              </h2>
              <p className="mt-2 text-lg text-muted-foreground max-w-2xl mx-auto">
                Classify messages on your device. This improves your local model without sharing your data.
              </p>
            </div>
            <TrainingCenter 
              sample={currentSample}
              nextSamples={nextSamples}
              onClassify={handleLocalModelUpdate}
              onNext={handleNextSample}
              disabled={shuffledDataset.length === 0}
            />
          </section>

          <section id="sync" className="text-center">
             <div className="text-center mb-8">
              <h2 className="text-3xl sm:text-4xl font-headline font-bold tracking-tight">
                3. Sync to the Global Model
              </h2>
              <p className="mt-2 text-lg text-muted-foreground max-w-2xl mx-auto">
                Contribute your local improvements. Only anonymous training updates are sent to the server.
              </p>
            </div>
            <Button size="lg" onClick={handleSyncToGlobal} disabled={localUpdates === 0}>
                <UploadCloud className="mr-2 h-5 w-5" />
                Sync {localUpdates} Update{localUpdates === 1 ? "" : "s"} to Global Model
            </Button>
          </section>

          <section id="dashboard">
            <div className="text-center mb-8">
              <h2 className="text-3xl sm:text-4xl font-headline font-bold tracking-tight">
                Federated Learning Dashboard
              </h2>
              <p className="mt-2 text-lg text-muted-foreground max-w-2xl mx-auto">
                Watch how your contributions improve both the local and global models over time.
              </p>
            </div>
            <PerformanceDashboard 
                key={dashboardKey}
                globalAccuracyData={globalAccuracyData}
                globalLossData={globalLossData}
                globalMatrixData={globalMatrixData}
                localAccuracyData={localAccuracyData}
                localLossData={localLossData}
            />
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
