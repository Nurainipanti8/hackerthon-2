import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { farmId } = await req.json();

    if (!farmId) {
      throw new Error("Farm ID is required");
    }

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      {
        global: {
          headers: { Authorization: req.headers.get("Authorization")! },
        },
      }
    );

    // Fetch farm details
    const { data: farm, error: farmError } = await supabaseClient
      .from("farms")
      .select("*")
      .eq("id", farmId)
      .single();

    if (farmError) throw farmError;

    console.log("Analyzing farm:", farm.name);

    // Simulate satellite data analysis
    // In production, this would call Sentinel Hub API
    const simulatedNDVI = {
      mean: 0.55 + Math.random() * 0.2, // 0.55 to 0.75
      std_dev: 0.05 + Math.random() * 0.05,
      min: 0.4 + Math.random() * 0.15,
      max: 0.65 + Math.random() * 0.15,
    };

    const simulatedNDII = {
      mean: 0.15 + Math.random() * 0.15, // 0.15 to 0.30
    };

    // Simulate weather data
    const weatherData = {
      rainfall_14d: Math.floor(20 + Math.random() * 50),
      avg_temp: 20 + Math.random() * 8,
      humidity: 50 + Math.random() * 30,
      days_since_rain: Math.floor(Math.random() * 7),
    };

    // Determine stress zones based on NDVI
    const stressZones = [];
    if (simulatedNDVI.mean < 0.6) {
      stressZones.push({
        level: simulatedNDVI.mean < 0.4 ? "critical" : "stressed",
        area: farm.area_hectares * (0.2 + Math.random() * 0.3),
        ndvi: simulatedNDVI.mean,
      });
    }

    // Create analysis record
    const { data: analysis, error: analysisError } = await supabaseClient
      .from("analyses")
      .insert({
        farm_id: farmId,
        satellite_date: new Date().toISOString().split("T")[0],
        ndvi_mean: simulatedNDVI.mean,
        ndvi_std_dev: simulatedNDVI.std_dev,
        ndvi_min: simulatedNDVI.min,
        ndvi_max: simulatedNDVI.max,
        ndii_mean: simulatedNDII.mean,
        weather_data: weatherData,
        stress_zones: stressZones,
        status: "processing",
      })
      .select()
      .single();

    if (analysisError) throw analysisError;

    console.log("Created analysis:", analysis.id);

    // Generate AI recommendations using Anthropic Claude
    const anthropicApiKey = Deno.env.get("ANTHROPIC_API_KEY");
    if (!anthropicApiKey) {
      throw new Error("ANTHROPIC_API_KEY not configured");
    }

    const cropStage = simulatedNDVI.mean > 0.65 ? "vegetative growth" : "stress period";
    const healthStatus =
      simulatedNDVI.mean >= 0.6 ? "healthy" : simulatedNDVI.mean >= 0.4 ? "stressed" : "critical";

    const aiPrompt = `You are an expert agronomist specializing in maize cultivation across sub-Saharan Africa, with deep knowledge of:
- Soil-water dynamics and irrigation
- Pest & disease identification from remote sensing proxies
- Nutrient management for smallholder contexts
- Climate adaptation for variable rainfall regions

A farmer in ${farm.region} has just received satellite analysis of their ${farm.crop_type} field on ${analysis.satellite_date}.

**SATELLITE DATA:**
- Average NDVI: ${simulatedNDVI.mean.toFixed(3)} (healthy range: 0.55–0.75)
- NDVI Standard Deviation: ${simulatedNDVI.std_dev.toFixed(3)}
- NDVI Range: ${simulatedNDVI.min.toFixed(3)} to ${simulatedNDVI.max.toFixed(3)}
- Average NDII: ${simulatedNDII.mean.toFixed(3)} (indicates water status)
- Stressed zones: ${stressZones.length > 0 ? `${stressZones[0].area.toFixed(2)} hectares at ${stressZones[0].level} level` : "None detected"}

**WEATHER CONTEXT:**
- Rainfall last 14 days: ${weatherData.rainfall_14d}mm
- Avg temperature: ${weatherData.avg_temp.toFixed(1)}°C
- Current humidity: ${weatherData.humidity.toFixed(0)}%
- Days since last rain: ${weatherData.days_since_rain}

**INFERRED CROP STAGE:** ${cropStage}
**OVERALL HEALTH STATUS:** ${healthStatus}

**YOUR TASK:**
Provide exactly 3 ranked intervention recommendations. For each, provide:
1. **Action:** Specific, implementable step the farmer can take TODAY
2. **Rationale:** Link to satellite/weather data; explain why this is urgent
3. **Estimated Yield Impact:** What % recovery/loss prevention?
4. **Implementation Timeline:** Hours or days?

**CRITICAL GUIDELINES:**
- Be specific: 'Irrigate zone 1' not 'consider irrigation'
- Prioritize by impact: highest-ROI interventions first
- Consider farmer resources: assume limited capital, no expensive equipment
- Link recommendations to data: every action must be justified by the indices
- Be optimistic but realistic: farmers need hope + actionable steps

**OUTPUT FORMAT (STRICT JSON):**
{
  "recommendations": [
    {
      "rank": 1,
      "action": "Specific action to take",
      "rationale": "Why this is critical based on the data",
      "estimated_impact": "X% yield improvement or loss prevention",
      "implementation_time_days": 0.5
    }
  ]
}`;

    const aiResponse = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": anthropicApiKey,
        "anthropic-version": "2023-06-01",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "claude-3-sonnet-20240229",
        max_tokens: 1000,
        messages: [
          { role: "user", content: aiPrompt },
        ],
      }),
    });

    if (!aiResponse.ok) {
      const errorText = await aiResponse.text();
      console.error("AI API error:", errorText);
      throw new Error(`AI API failed: ${aiResponse.status}`);
    }

    const aiData = await aiResponse.json();
    const aiContent = aiData.content[0].text;
    
    console.log("AI response received");
    
    let recommendations;
    try {
      const parsed = JSON.parse(aiContent);
      recommendations = parsed.recommendations || [];
    } catch (e) {
      console.error("Failed to parse AI response:", aiContent);
      throw new Error("AI returned invalid JSON");
    }

    // Save recommendations to database
    if (recommendations.length > 0) {
      const recsToInsert = recommendations.map((rec: any) => ({
        analysis_id: analysis.id,
        rank: rec.rank,
        action: rec.action,
        rationale: rec.rationale,
        estimated_impact: rec.estimated_impact,
        implementation_time_days: rec.implementation_time_days,
      }));

      const { error: recsError } = await supabaseClient
        .from("recommendations")
        .insert(recsToInsert);

      if (recsError) throw recsError;
    }

    // Create alert if critical
    if (simulatedNDVI.mean < 0.5) {
      await supabaseClient.from("alerts").insert({
        analysis_id: analysis.id,
        farm_id: farmId,
        stress_level: simulatedNDVI.mean < 0.4 ? "red" : "yellow",
        message: `Crop stress detected: NDVI ${simulatedNDVI.mean.toFixed(3)}`,
      });
    }

    // Update analysis status
    await supabaseClient
      .from("analyses")
      .update({ status: "completed" })
      .eq("id", analysis.id);

    console.log("Analysis completed successfully");

    return new Response(
      JSON.stringify({
        success: true,
        analysisId: analysis.id,
        recommendations: recommendations.length,
      }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error: any) {
    console.error("Error in analyze-farm function:", error);
    return new Response(
      JSON.stringify({ error: error.message || "Analysis failed" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
