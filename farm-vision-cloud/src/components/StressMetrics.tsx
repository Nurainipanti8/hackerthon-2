import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, Droplets, Activity } from "lucide-react";

interface Analysis {
  ndvi_mean: number;
  ndvi_std_dev: number;
  ndvi_min: number;
  ndvi_max: number;
  ndii_mean: number;
}

interface StressMetricsProps {
  analysis: Analysis;
}

const StressMetrics = ({ analysis }: StressMetricsProps) => {
  const getHealthStatus = (ndvi: number) => {
    if (ndvi >= 0.6) return { status: "Healthy", color: "success", bg: "bg-success" };
    if (ndvi >= 0.4) return { status: "Stressed", color: "warning", bg: "bg-warning" };
    return { status: "Critical", color: "danger", bg: "bg-danger" };
  };

  const health = getHealthStatus(analysis.ndvi_mean);
  const ndviPercentage = Math.min(100, (analysis.ndvi_mean / 0.8) * 100);

  return (
    <div className="space-y-4">
      <Card className="p-4 bg-muted/50">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-primary" />
            <span className="font-medium">NDVI (Vegetation Health)</span>
          </div>
          <div className={`px-3 py-1 rounded-full text-sm font-medium text-white ${health.bg}`}>
            {health.status}
          </div>
        </div>
        <div className="text-3xl font-bold mb-2">
          {analysis.ndvi_mean?.toFixed(3) || "N/A"}
        </div>
        <Progress value={ndviPercentage} className="h-2" />
        <div className="grid grid-cols-3 gap-4 mt-3 text-sm">
          <div>
            <div className="text-muted-foreground">Min</div>
            <div className="font-medium">{analysis.ndvi_min?.toFixed(3)}</div>
          </div>
          <div>
            <div className="text-muted-foreground">Max</div>
            <div className="font-medium">{analysis.ndvi_max?.toFixed(3)}</div>
          </div>
          <div>
            <div className="text-muted-foreground">Std Dev</div>
            <div className="font-medium">{analysis.ndvi_std_dev?.toFixed(3)}</div>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-4">
        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <Droplets className="w-4 h-4 text-accent" />
            <span className="text-sm font-medium">NDII (Water Status)</span>
          </div>
          <div className="text-2xl font-bold">
            {analysis.ndii_mean?.toFixed(3) || "N/A"}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {analysis.ndii_mean > 0.2 ? "Good moisture" : "Low moisture"}
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-2 mb-2">
            <Activity className="w-4 h-4 text-secondary" />
            <span className="text-sm font-medium">Variability</span>
          </div>
          <div className="text-2xl font-bold">
            {analysis.ndvi_std_dev?.toFixed(3) || "N/A"}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {analysis.ndvi_std_dev < 0.1 ? "Uniform growth" : "Variable growth"}
          </p>
        </Card>
      </div>
    </div>
  );
};

export default StressMetrics;
