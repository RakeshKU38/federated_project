import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
  } from "@/components/ui/card"
  import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
  } from "@/components/ui/table"

export type MatrixData = {
    truePositive: number;
    falsePositive: number;
    falseNegative: number;
    trueNegative: number;
};
  
type ConfusionMatrixProps = {
    matrix: MatrixData;
};

export function ConfusionMatrix({ matrix }: ConfusionMatrixProps) {
    const { truePositive, falsePositive, falseNegative, trueNegative } = matrix;

    const precision = truePositive / (truePositive + falsePositive);
    const recall = truePositive / (truePositive + falseNegative);
    const f1Score = 2 * (precision * recall) / (precision + recall);

    const formatPercent = (n: number) => isNaN(n) ? "N/A" : `${(n * 100).toFixed(1)}%`;
    
    const latestRound = (matrix.truePositive + matrix.falseNegative + matrix.trueNegative + matrix.falsePositive) % 10 + 10;

    return (
        <Card>
            <CardHeader>
                <CardTitle>Confusion Matrix</CardTitle>
                <CardDescription>Performance on the validation dataset (Round {latestRound}).</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="overflow-x-auto rounded-lg border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[120px] bg-muted/50"></TableHead>
                                <TableHead className="text-center font-bold bg-muted/50">Predicted: Safe</TableHead>
                                <TableHead className="text-center font-bold bg-muted/50">Predicted: Spam</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            <TableRow>
                                <TableHead className="font-bold text-right align-middle bg-muted/50">Actual: Safe</TableHead>
                                <TableCell className="text-center bg-green-100/50 dark:bg-green-900/50 text-lg font-medium">{trueNegative}</TableCell>
                                <TableCell className="text-center bg-red-100/50 dark:bg-red-900/50 text-lg font-medium">{falsePositive}</TableCell>
                            </TableRow>
                            <TableRow>
                                <TableHead className="font-bold text-right align-middle bg-muted/50">Actual: Spam</TableHead>
                                <TableCell className="text-center bg-red-100/50 dark:bg-red-900/50 text-lg font-medium">{falseNegative}</TableCell>
                                <TableCell className="text-center bg-green-100/50 dark:bg-green-900/50 text-lg font-medium">{truePositive}</TableCell>
                            </TableRow>
                        </TableBody>
                    </Table>
                </div>

                <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="flex flex-col gap-2 p-4 rounded-lg bg-muted/50">
                        <h4 className="font-bold text-lg">Precision: {formatPercent(precision)}</h4>
                        <p className="text-sm text-muted-foreground">Of all messages we predicted as spam, how many were actually spam? (A high score means fewer false alarms).</p>
                    </div>
                    <div className="flex flex-col gap-2 p-4 rounded-lg bg-muted/50">
                        <h4 className="font-bold text-lg">Recall: {formatPercent(recall)}</h4>
                        <p className="text-sm text-muted-foreground">Of all the real spam messages out there, how many did we successfully catch? (A high score means we miss less spam).</p>
                    </div>
                    <div className="flex flex-col gap-2 p-4 rounded-lg bg-muted/50">
                        <h4 className="font-bold text-lg">F1-Score: {formatPercent(f1Score)}</h4>
                        <p className="text-sm text-muted-foreground">A balanced score that combines Precision and Recall. It's a single number to judge the overall quality of the model.</p>
                    </div>
                </div>

                <div className="mt-6 text-sm text-muted-foreground grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">
                    <p><span className="font-semibold text-foreground">True Negatives (TN):</span> {trueNegative} safe messages correctly identified.</p>
                    <p><span className="font-semibold text-foreground">True Positives (TP):</span> {truePositive} spam messages correctly identified.</p>
                    <p><span className="font-semibold text-foreground">False Positives (FP):</span> {falsePositive} safe messages wrongly flagged as spam.</p>                   
                    <p><span className="font-semibold text-foreground">False Negatives (FN):</span> {falseNegative} spam messages missed.</p>
                </div>
            </CardContent>
        </Card>
    )
}
