import { GoogleGenAI, Type } from "@google/genai";
import { PlanetParameters, PlanetStatus, PredictionResult, LightCurvePoint } from '../types';

// Helper to generate a phase-folded light curve based on physical parameters
// This simulates the data that an ML model would be looking at.
const generateSyntheticLightCurve = (params: PlanetParameters): LightCurvePoint[] => {
    const points: LightCurvePoint[] = [];
    const depth = params.transitDepth / 1000000; // convert ppm to normalized fraction
    const duration = params.transitDuration; // hours
    
    // Generate data from -2.5x duration to +2.5x duration (Phase window)
    const windowSize = Math.max(duration * 2.5, 5); 
    const steps = 100;
    
    for (let i = 0; i <= steps; i++) {
        const phase = -windowSize + (i * (2 * windowSize) / steps);
        let flux = 1.0;
        let saliency = 0.05; // Base attention

        // Create a trapezoidal transit shape with noise
        const noise = (Math.random() - 0.5) * (depth * 0.1); // 10% noise relative to depth
        
        const ingressStart = -duration / 2;
        const ingressEnd = -duration / 2 + (duration * 0.15); // Ingress takes 15% of duration
        const egressStart = duration / 2 - (duration * 0.15);
        const egressEnd = duration / 2;

        if (phase < ingressStart) {
            // Out of transit
            flux = 1.0 + noise;
            saliency = 0.1; 
        } else if (phase >= ingressStart && phase < ingressEnd) {
            // Ingress (slope down)
            const progress = (phase - ingressStart) / (ingressEnd - ingressStart);
            flux = 1.0 - (progress * depth) + noise;
            saliency = 0.9; // High attention on edge detection
        } else if (phase >= ingressEnd && phase < egressStart) {
            // Full transit (flat bottom)
            flux = 1.0 - depth + noise;
            saliency = 0.7; // Moderate attention on depth
        } else if (phase >= egressStart && phase < egressEnd) {
            // Egress (slope up)
            const progress = (phase - egressStart) / (egressEnd - egressStart);
            flux = (1.0 - depth) + (progress * depth) + noise;
            saliency = 0.9; // High attention on edge detection
        } else {
            // Out of transit
            flux = 1.0 + noise;
            saliency = 0.1;
        }

        // Add a fake anomaly/starspot for "False Positive" scenarios occasionally? 
        // Keeping it simple for now.

        points.push({ phase, flux, saliency });
    }
    return points;
};

export const analyzePlanetData = async (
    params: PlanetParameters, 
    analysisFocus: string = 'Balanced'
): Promise<PredictionResult> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing. Please ensure your environment is configured correctly.");
  }

  // Generate the visual data before calling AI
  const lightCurveData = generateSyntheticLightCurve(params);

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const focusContext = analysisFocus !== 'Balanced' 
    ? `CRITICAL INSTRUCTION: Adjust your analysis weights to prioritize '${analysisFocus}'. Give significantly more weight to parameters relevant to this focus when determining the status and confidence.` 
    : "Maintain a balanced astrophysical perspective weighting all parameters according to standard exoplanet validation protocols.";

  const prompt = `
    You are an expert astrophysicist and machine learning model specialized in exoplanet detection using data from Kepler and TESS missions.
    
    ${focusContext}

    Analyze the following planetary candidate parameters:
    - Light Curve ID: ${params.lightCurveId || "N/A"}
    - Orbital Period: ${params.orbitalPeriod} days
    - Transit Duration: ${params.transitDuration} hours
    - Transit Depth: ${params.transitDepth} ppm
    - Planet Radius: ${params.planetRadius} Earth Radii
    - Equilibrium Temperature: ${params.equilibriumTemp} Kelvin
    - Stellar Radius: ${params.stellarRadius} Solar Radii
    - Stellar Mass: ${params.stellarMass} Solar Mass
    - Semi-Major Axis: ${params.orbitSemiMajorAxis} AU

    Task:
    1. Classify this object as 'Confirmed Planet', 'Candidate', or 'False Positive' based on physical likelihood (e.g., is the radius physically possible? Is the orbit stable? Is it an eclipsing binary?).
    2. Provide a confidence score (0-100).
    3. Determine the "Uncertainty Level" (Low, Medium, High) of this prediction.
    4. Provide a "Feature Importance" attribution score (0-100) for each of the following 5 parameters: Orbital Period, Transit Depth, Planet Radius, Equilibrium Temp, Transit Duration.
    5. List 3 distinct reasons for your classification based on astrophysics and typical light curve morphology for these parameters.
    6. Calculate a rough "Habitability Score" (0-100).
    7. Provide a breakdown of the Habitability Score.
    8. Check for physical consistency (Kepler's Third Law).
    9. Name a similar known Kepler/TESS object.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            status: { 
              type: Type.STRING, 
              enum: [PlanetStatus.CONFIRMED, PlanetStatus.CANDIDATE, PlanetStatus.FALSE_POSITIVE, PlanetStatus.UNKNOWN] 
            },
            confidence: { type: Type.NUMBER },
            uncertaintyLevel: { type: Type.STRING, enum: ["Low", "Medium", "High"] },
            featureImportance: {
                type: Type.OBJECT,
                properties: {
                    orbitalPeriod: { type: Type.NUMBER },
                    transitDepth: { type: Type.NUMBER },
                    planetRadius: { type: Type.NUMBER },
                    equilibriumTemp: { type: Type.NUMBER },
                    transitDuration: { type: Type.NUMBER }
                },
                required: ["orbitalPeriod", "transitDepth", "planetRadius", "equilibriumTemp", "transitDuration"]
            },
            reasoning: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING } 
            },
            habitabilityScore: { type: Type.NUMBER },
            habitabilityBreakdown: {
              type: Type.OBJECT,
              properties: {
                fluxScore: { type: Type.NUMBER },
                radiusScore: { type: Type.NUMBER },
                tempScore: { type: Type.NUMBER },
                explanation: { type: Type.STRING }
              },
              required: ["fluxScore", "radiusScore", "tempScore", "explanation"]
            },
            physicalConsistencyMessage: { type: Type.STRING },
            similarKeplerObject: { type: Type.STRING }
          },
          required: ["status", "confidence", "reasoning", "featureImportance", "uncertaintyLevel"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) {
        throw new Error("Received empty response from the AI model.");
    }
    
    let result: PredictionResult;
    try {
        result = JSON.parse(resultText) as PredictionResult;
        // Inject the locally generated light curve data
        result.lightCurveData = lightCurveData;
    } catch (parseError) {
        throw new Error("Failed to parse the AI model's response. The data format was invalid.");
    }
    
    return result;

  } catch (error: any) {
    console.error("Gemini Analysis Failed:", error);
    throw new Error(error.message || "An unexpected error occurred.");
  }
};