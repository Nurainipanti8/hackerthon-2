import { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { MapPin, Plus } from "lucide-react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-draw/dist/leaflet.draw.css";
import "leaflet-draw";

interface FarmMapProps {
  selectedFarm: string | null;
  onFarmCreated: () => void;
}

const FarmMap = ({ selectedFarm, onFarmCreated }: FarmMapProps) => {
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawnLayer, setDrawnLayer] = useState<L.Layer | null>(null);
  const [farmName, setFarmName] = useState("");
  const [region, setRegion] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    // Initialize map - centered on Kenya (East Africa)
    const map = L.map(mapContainerRef.current).setView([0.0236, 37.9062], 7);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);

    mapRef.current = map;

    // Add drawing control
    const drawnItems = new L.FeatureGroup();
    map.addLayer(drawnItems);

    const drawControl = new L.Control.Draw({
      draw: {
        polygon: {
          allowIntersection: false,
          shapeOptions: {
            color: "hsl(158, 64%, 42%)",
            fillColor: "hsl(158, 64%, 42%)",
            fillOpacity: 0.3,
          },
        },
        polyline: false,
        circle: false,
        rectangle: false,
        marker: false,
        circlemarker: false,
      },
      edit: {
        featureGroup: drawnItems,
      },
    });

    map.addControl(drawControl);

    map.on(L.Draw.Event.CREATED, (e: any) => {
      const layer = e.layer;
      drawnItems.clearLayers();
      drawnItems.addLayer(layer);
      setDrawnLayer(layer);
      setIsDialogOpen(true);
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  const handleSaveFarm = async () => {
    if (!drawnLayer || !farmName || !region) {
      toast.error("Please fill in all fields");
      return;
    }

    try {
      const geoJson = (drawnLayer as any).toGeoJSON();
      const coordinates = geoJson.geometry.coordinates[0];

      // Convert to WKT format for PostGIS
      const wkt = `POLYGON((${coordinates.map((c: number[]) => `${c[0]} ${c[1]}`).join(", ")}))`;

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Not authenticated");

      const { error } = await supabase.from("farms").insert({
        user_id: user.id,
        name: farmName,
        crop_type: "maize",
        region,
        boundary: wkt,
      });

      if (error) throw error;

      toast.success("Farm boundary saved successfully!");
      setIsDialogOpen(false);
      setFarmName("");
      setRegion("");
      setDrawnLayer(null);
      onFarmCreated();
    } catch (error: any) {
      console.error("Error saving farm:", error);
      toast.error(error.message || "Failed to save farm");
    }
  };

  return (
    <Card className="shadow-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="w-5 h-5 text-primary" />
          Farm Boundary Map
        </CardTitle>
        <CardDescription>
          Draw your farm boundary on the map to start monitoring
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div
          ref={mapContainerRef}
          className="w-full h-[500px] rounded-lg overflow-hidden border border-border"
        />
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Save Farm Boundary</DialogTitle>
              <DialogDescription>
                Enter details for your new farm
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="farm-name">Farm Name</Label>
                <Input
                  id="farm-name"
                  value={farmName}
                  onChange={(e) => setFarmName(e.target.value)}
                  placeholder="e.g., North Field"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="region">Region</Label>
                <Input
                  id="region"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  placeholder="e.g., Nairobi, Kenya"
                />
              </div>
              <Button onClick={handleSaveFarm} className="w-full">
                Save Farm
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
};

export default FarmMap;
