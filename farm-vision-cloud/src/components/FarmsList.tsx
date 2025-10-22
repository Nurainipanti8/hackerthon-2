import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, MapPin } from "lucide-react";

interface Farm {
  id: string;
  name: string;
  region: string;
  crop_type: string;
  area_hectares: number;
}

interface FarmsListProps {
  selectedFarm: string | null;
  onSelectFarm: (farmId: string) => void;
  refreshTrigger: number;
}

const FarmsList = ({ selectedFarm, onSelectFarm, refreshTrigger }: FarmsListProps) => {
  const [farms, setFarms] = useState<Farm[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchFarms();
  }, [refreshTrigger]);

  const fetchFarms = async () => {
    try {
      const { data, error } = await supabase
        .from("farms")
        .select("id, name, region, crop_type, area_hectares")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setFarms(data || []);
    } catch (error) {
      console.error("Error fetching farms:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="shadow-card">
      <CardHeader>
        <CardTitle>Your Farms</CardTitle>
        <CardDescription>
          Select a farm to view analysis
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : farms.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <MapPin className="w-12 h-12 mx-auto mb-2 opacity-50" />
            <p>No farms yet</p>
            <p className="text-sm mt-1">Draw your first farm boundary on the map</p>
          </div>
        ) : (
          <div className="space-y-2">
            {farms.map((farm) => (
              <Button
                key={farm.id}
                variant={selectedFarm === farm.id ? "default" : "outline"}
                className="w-full justify-start text-left"
                onClick={() => onSelectFarm(farm.id)}
              >
                <div className="flex-1">
                  <div className="font-medium">{farm.name}</div>
                  <div className="text-xs text-muted-foreground">
                    {farm.region} • {farm.area_hectares?.toFixed(2)} ha
                  </div>
                </div>
              </Button>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default FarmsList;
