import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { User } from "@supabase/supabase-js";
import { Button } from "@/components/ui/button";
import { LogOut, Plus, Sprout, Satellite } from "lucide-react";
import { toast } from "sonner";
import FarmMap from "@/components/FarmMap";
import FarmsList from "@/components/FarmsList";
import AnalysisPanel from "@/components/AnalysisPanel";

const Dashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [selectedFarm, setSelectedFarm] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    // Check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (!session) {
        navigate("/auth");
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (!session) {
        navigate("/auth");
      }
    });

    return () => subscription.unsubscribe();
  }, [navigate]);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    toast.success("Signed out successfully");
    navigate("/auth");
  };

  const handleFarmCreated = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-healthy rounded-lg flex items-center justify-center">
                <Sprout className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
                  <Satellite className="w-5 h-5 text-accent" />
                  CropGuard
                </h1>
                <p className="text-sm text-muted-foreground">Satellite Crop Monitoring</p>
              </div>
            </div>
            <Button variant="outline" onClick={handleSignOut}>
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Farms List */}
          <div className="lg:col-span-1">
            <FarmsList
              selectedFarm={selectedFarm}
              onSelectFarm={setSelectedFarm}
              refreshTrigger={refreshTrigger}
            />
          </div>

          {/* Map and Analysis */}
          <div className="lg:col-span-2 space-y-6">
            <FarmMap
              selectedFarm={selectedFarm}
              onFarmCreated={handleFarmCreated}
            />
            
            {selectedFarm && (
              <AnalysisPanel farmId={selectedFarm} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
