-- Enable PostGIS for geospatial data
CREATE EXTENSION IF NOT EXISTS postgis;

-- Create farms table
CREATE TABLE public.farms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  crop_type TEXT NOT NULL DEFAULT 'maize',
  region TEXT NOT NULL,
  boundary GEOMETRY(Polygon, 4326) NOT NULL,
  area_hectares DECIMAL(10, 2),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create analyses table
CREATE TABLE public.analyses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  farm_id UUID REFERENCES public.farms(id) ON DELETE CASCADE NOT NULL,
  satellite_date DATE NOT NULL,
  ndvi_mean DECIMAL(5, 3),
  ndvi_std_dev DECIMAL(5, 3),
  ndvi_min DECIMAL(5, 3),
  ndvi_max DECIMAL(5, 3),
  ndii_mean DECIMAL(5, 3),
  ndii_std_dev DECIMAL(5, 3),
  weather_data JSONB,
  stress_zones JSONB,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Create recommendations table
CREATE TABLE public.recommendations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  analysis_id UUID REFERENCES public.analyses(id) ON DELETE CASCADE NOT NULL,
  rank INTEGER NOT NULL,
  action TEXT NOT NULL,
  rationale TEXT NOT NULL,
  estimated_impact TEXT,
  implementation_time_days DECIMAL(4, 2),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Create alerts table
CREATE TABLE public.alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  analysis_id UUID REFERENCES public.analyses(id) ON DELETE CASCADE NOT NULL,
  farm_id UUID REFERENCES public.farms(id) ON DELETE CASCADE NOT NULL,
  stress_level TEXT NOT NULL CHECK (stress_level IN ('green', 'yellow', 'red')),
  message TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.farms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.alerts ENABLE ROW LEVEL SECURITY;

-- RLS Policies for farms
CREATE POLICY "Users can view their own farms"
  ON public.farms FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own farms"
  ON public.farms FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own farms"
  ON public.farms FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own farms"
  ON public.farms FOR DELETE
  USING (auth.uid() = user_id);

-- RLS Policies for analyses
CREATE POLICY "Users can view analyses of their farms"
  ON public.analyses FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.farms
    WHERE farms.id = analyses.farm_id
    AND farms.user_id = auth.uid()
  ));

CREATE POLICY "Users can create analyses for their farms"
  ON public.analyses FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.farms
    WHERE farms.id = farm_id
    AND farms.user_id = auth.uid()
  ));

-- RLS Policies for recommendations
CREATE POLICY "Users can view recommendations for their analyses"
  ON public.recommendations FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.analyses
    JOIN public.farms ON farms.id = analyses.farm_id
    WHERE analyses.id = recommendations.analysis_id
    AND farms.user_id = auth.uid()
  ));

CREATE POLICY "Users can create recommendations for their analyses"
  ON public.recommendations FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.analyses
    JOIN public.farms ON farms.id = analyses.farm_id
    WHERE analyses.id = analysis_id
    AND farms.user_id = auth.uid()
  ));

-- RLS Policies for alerts
CREATE POLICY "Users can view alerts for their farms"
  ON public.alerts FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.farms
    WHERE farms.id = alerts.farm_id
    AND farms.user_id = auth.uid()
  ));

CREATE POLICY "Users can create alerts for their farms"
  ON public.alerts FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.farms
    WHERE farms.id = farm_id
    AND farms.user_id = auth.uid()
  ));

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for farms table
CREATE TRIGGER update_farms_updated_at
  BEFORE UPDATE ON public.farms
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to calculate farm area from boundary
CREATE OR REPLACE FUNCTION public.calculate_farm_area()
RETURNS TRIGGER AS $$
BEGIN
  NEW.area_hectares = ST_Area(NEW.boundary::geography) / 10000;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to auto-calculate area
CREATE TRIGGER calculate_farm_area_trigger
  BEFORE INSERT OR UPDATE ON public.farms
  FOR EACH ROW
  EXECUTE FUNCTION public.calculate_farm_area();

-- Create indexes for performance
CREATE INDEX idx_farms_user_id ON public.farms(user_id);
CREATE INDEX idx_farms_boundary ON public.farms USING GIST(boundary);
CREATE INDEX idx_analyses_farm_id ON public.analyses(farm_id);
CREATE INDEX idx_analyses_satellite_date ON public.analyses(satellite_date);
CREATE INDEX idx_recommendations_analysis_id ON public.recommendations(analysis_id);
CREATE INDEX idx_alerts_farm_id ON public.alerts(farm_id);