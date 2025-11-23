import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { AccuracyChart, type ChartData } from './accuracy-chart';
import { LossChart } from './loss-chart';
import { ConfusionMatrix, type MatrixData } from './confusion-matrix';

type PerformanceDashboardProps = {
    globalAccuracyData: ChartData;
    globalLossData: ChartData;
    globalMatrixData: MatrixData;
    localAccuracyData?: ChartData;
    localLossData?: ChartData;
};

export function PerformanceDashboard({ 
  globalAccuracyData, 
  globalLossData, 
  globalMatrixData,
  localAccuracyData,
  localLossData
}: PerformanceDashboardProps) {
  return (
    <Tabs defaultValue="global-model" className="w-full">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="global-model">Global Model</TabsTrigger>
        <TabsTrigger value="local-model" disabled={!localAccuracyData}>Your Local Model</TabsTrigger>
      </TabsList>
      
      <TabsContent value="global-model" className="mt-4">
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Global Model Performance</CardTitle>
            <CardDescription>
              This is the shared model that learns from everyone's contributions.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-4 sm:p-6">
            <Tabs defaultValue="accuracy" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="accuracy">Accuracy</TabsTrigger>
                <TabsTrigger value="loss">Loss</TabsTrigger>
                <TabsTrigger value="confusion-matrix">Matrix</TabsTrigger>
              </TabsList>
              <TabsContent value="accuracy" className="mt-4">
                <AccuracyChart data={globalAccuracyData} />
              </TabsContent>
              <TabsContent value="loss" className="mt-4">
                <LossChart data={globalLossData} />
              </TabsContent>
              <TabsContent value="confusion-matrix" className="mt-4">
                <ConfusionMatrix matrix={globalMatrixData} />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </TabsContent>

      {localAccuracyData && localLossData && (
        <TabsContent value="local-model" className="mt-4">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle>Your Local Model Performance</CardTitle>
              <CardDescription>
                This model trains privately on your device. Sync your progress to improve the Global Model.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
               <AccuracyChart data={localAccuracyData} />
               <LossChart data={localLossData} />
            </CardContent>
          </Card>
        </TabsContent>
      )}

    </Tabs>
  );
}
