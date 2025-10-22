import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Lightbulb, Loader2, Target, Clock, TrendingUp } from "lucide-react";

interface Recommendation {
  id: string;
  rank: number;
  action: string;
  rationale: string;
  estimated_impact: string;
  implementation_time_days: number;
}

interface RecommendationsCardProps {
  analysisId: string;
}

const RecommendationsCard = ({ analysisId }: RecommendationsCardProps) => {
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchRecommendations();
  }, [analysisId]);

  const fetchRecommendations = async () => {
    try {
      const { data, error } = await supabase
        .from("recommendations")
        .select("*")
        .eq("analysis_id", analysisId)
        .order("rank", { ascending: true });

      if (error) throw error;
      setRecommendations(data || []);
    } catch (error) {
      console.error("Error fetching recommendations:", error);
    } finally {
      setIsLoading(false);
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

  if (recommendations.length === 0) {
    return null;
  }

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1:
        return "bg-gradient-healthy text-white";
      case 2:
        return "bg-gradient-stressed text-white";
      case 3:
        return "bg-gradient-critical text-white";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  return (
    <Card className="shadow-card border-l-4 border-l-primary">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Lightbulb className="w-5 h-5 text-primary" />
          AI Recommendations
        </CardTitle>
        <CardDescription>
          Expert agronomist advice powered by Claude AI
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {recommendations.map((rec) => (
          <Card
            key={rec.id}
            className="p-4 bg-gradient-to-r from-card to-muted/30 border-l-4 border-l-primary"
          >
            <div className="flex items-start gap-3">
              <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${getRankColor(rec.rank)}`}>
                <span className="font-bold text-lg">{rec.rank}</span>
              </div>
              <div className="flex-1 space-y-2">
                <h4 className="font-semibold text-lg">{rec.action}</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {rec.rationale}
                </p>
                <div className="flex flex-wrap gap-2 pt-2">
                  {rec.estimated_impact && (
                    <Badge variant="outline" className="flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" />
                      {rec.estimated_impact}
                    </Badge>
                  )}
                  {rec.implementation_time_days && (
                    <Badge variant="outline" className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {rec.implementation_time_days < 1
                        ? `${(rec.implementation_time_days * 24).toFixed(0)} hours`
                        : `${rec.implementation_time_days} days`}
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </Card>
        ))}
      </CardContent>
    </Card>
  );
};

export default RecommendationsCard;
