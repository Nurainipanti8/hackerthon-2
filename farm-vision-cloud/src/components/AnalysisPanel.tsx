import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Satellite, TrendingUp, AlertCircle, Loader2, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import StressMetrics from "./StressMetrics";
import RecommendationsCard from "./RecommendationsCard";

interface AnalysisPanelProps {
  farmId: string;
}

interface Analysis {
  id: string;
  satellite_date: string;
  ndvi_mean: number;
  ndvi_std_dev: number;
  ndvi_min: number;
  ndvi_max: number;
  ndii_mean: number;
  status: string;
}

const AnalysisPanel = ({ farmId }: AnalysisPanelProps) => {
  const [latestAnalysis, setLatestAnalysis] = useState<Analysis | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    fetchLatestAnalysis();
  }, [farmId]);

  const fetchLatestAnalysis = async () => {
    try {
      const { data, error } = await supabase
        .from("analyses")
        .select("*")
        .eq("farm_id", farmId)
        .order("created_at", { ascending: false })
        .limit(1)
        .single();

      if (error && error.code !== "PGRST116") throw error;
      setLatestAnalysis(data);
    } catch (error) {
      console.error("Error fetching analysis:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRunAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      const { data, error } = await supabase.functions.invoke("analyze-farm", {
        body: { farmId },
      });

      if (error) throw error;

      toast.success("Analysis completed! Check your recommendations.");
      fetchLatestAnalysis();
    } catch (error: any) {
      console.error("Analysis error:", error);
      toast.error(error.message || "Failed to run analysis");
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (isLoading) {
    return (
      <Card className="shadow-card">
        <CardContent className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="shadow-card border-l-4 border-l-accent">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Satellite className="w-5 h-5 text-accent" />
                Satellite Analysis
              </CardTitle>
              <CardDescription>
                AI-powered crop stress detection
              </CardDescription>
            </div>
            <Button
              onClick={handleRunAnalysis}
              disabled={isAnalyzing}
              className="bg-gradient-satellite"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Run Analysis
                </>
              )}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {!latestAnalysis ? (
            <div className="text-center py-8 text-muted-foreground">
              <AlertCircle className="w-12 h-12 mx-auto mb-2 opacity-50" />
              <p>No analysis available yet</p>
              <p className="text-sm mt-1">Click "Run Analysis" to get started</p>
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="text-sm text-muted-foreground">
                  Last updated:{" "}
                  {new Date(latestAnalysis.satellite_date).toLocaleDateString()}
                </div>
                <Badge
                  variant={
                    latestAnalysis.status === "completed"
                      ? "default"
                      : latestAnalysis.status === "failed"
                      ? "destructive"
                      : "secondary"
                  }
                >
                  {latestAnalysis.status}
                </Badge>
              </div>
              
              <StressMetrics analysis={latestAnalysis} />
            </div>
          )}
        </CardContent>
      </Card>

      {latestAnalysis && latestAnalysis.status === "completed" && (
        <RecommendationsCard analysisId={latestAnalysis.id} />
      )}
    </div>
  );
};

export default AnalysisPanel;
