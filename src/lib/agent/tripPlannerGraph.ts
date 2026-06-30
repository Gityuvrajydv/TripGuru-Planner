import { StateGraph, Annotation, START, END, MemorySaver } from "@langchain/langgraph";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { researchTopic } from "./tools";

// Define the State structure using Annotation.Root
export const TripPlannerState = Annotation.Root({
  origin: Annotation<string>(),
  destination: Annotation<string>(),
  startDate: Annotation<string>(),
  endDate: Annotation<string>(),
  budget: Annotation<number>(),
  preferences: Annotation<string>(),
  
  hotels: Annotation<string>(),
  flights: Annotation<string>(),
  restaurants: Annotation<string>(),
  attractions: Annotation<string>(),
  
  draftItinerary: Annotation<string>(),
  humanFeedback: Annotation<string>(),
  isApproved: Annotation<boolean>(),
  
  completedWorkers: Annotation<string[]>({
    reducer: (x, y) => x.concat(y),
    default: () => [],
  }),
});

// Helper for Gemini model instantiation
const getGeminiClient = (temperature = 0.7) => {
  const apiKey = process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    throw new Error("GOOGLE_API_KEY is not defined in the environment variables.");
  }
  return new ChatGoogleGenerativeAI({
    model: "gemini-2.5-flash",
    apiKey: apiKey,
    temperature: temperature,
  });
};

// Node: hotelAgent
async function hotelAgentNode(state: typeof TripPlannerState.State) {
  const systemPrompt = "You are a hotel research specialist. Suggest the best hotel options in the destination matching the budget and preferences. Give details like price, rating, reviews, address.";
  const query = `hotels in ${state.destination} for budget ${state.budget} with preferences: ${state.preferences}`;
  const research = await researchTopic(query, systemPrompt);
  return {
    hotels: research,
    completedWorkers: ["hotelAgent"]
  };
}

// Node: flightAgent
async function flightAgentNode(state: typeof TripPlannerState.State) {
  const systemPrompt = "You are a flight research specialist. Suggest the best flight options from origin to destination for the given travel dates. Give price ranges, airlines, and duration.";
  const query = `flights from ${state.origin} to ${state.destination} for dates: ${state.startDate} to ${state.endDate}`;
  const research = await researchTopic(query, systemPrompt);
  return {
    flights: research,
    completedWorkers: ["flightAgent"]
  };
}

// Node: restaurantAgent
async function restaurantAgentNode(state: typeof TripPlannerState.State) {
  const systemPrompt = "You are a local dining specialist. Suggest the top dining options and restaurants in the destination matching the user's culinary preferences. Give name, cuisine, pricing, address, description.";
  const query = `restaurants in ${state.destination} matching preferences: ${state.preferences}`;
  const research = await researchTopic(query, systemPrompt);
  return {
    restaurants: research,
    completedWorkers: ["restaurantAgent"]
  };
}

// Node: attractionAgent
async function attractionAgentNode(state: typeof TripPlannerState.State) {
  const systemPrompt = "You are a sightseeing specialist. Suggest the best local attractions, sights, and activities in the destination matching the preferences. Include name, description, duration, and tips.";
  const query = `top attractions and things to do in ${state.destination} matching preferences: ${state.preferences}`;
  const research = await researchTopic(query, systemPrompt);
  return {
    attractions: research,
    completedWorkers: ["attractionAgent"]
  };
}

// Node: supervisor (Deterministic Node)
function supervisorNode(state: typeof TripPlannerState.State) {
  // Simple no-op node that functions as the map-reduce router sync point
  console.log(`[Supervisor] Workers completed so far: ${state.completedWorkers.join(", ")}`);
  return {};
}

// Node: draftAgent
async function draftAgentNode(state: typeof TripPlannerState.State) {
  console.log("[Draft Agent] Generating itinerary using LLM...");
  const client = getGeminiClient(0.2); // lower temperature for strict format
  
  const systemPrompt = `You are a premium travel planner. Generate a structured day-by-day travel itinerary based on the provided research.
You must output a strict JSON array representing the itinerary. Do not add any extra explanation text, do not write markdown blocks like \`\`\`json. Return ONLY a parseable JSON array.`;

  const query = `
ORIGIN: ${state.origin}
DESTINATION: ${state.destination}
START DATE: ${state.startDate}
END DATE: ${state.endDate}
BUDGET: $${state.budget}
PREFERENCES: ${state.preferences}

GATHERED RESEARCH:
1. Flights:
${state.flights}

2. Hotels:
${state.hotels}

3. Restaurants:
${state.restaurants}

4. Attractions:
${state.attractions}

${state.humanFeedback ? `PREVIOUS DRAFT FEEDBACK (Please refine/adjust the itinerary to satisfy this feedback): ${state.humanFeedback}` : ""}

Return the itinerary as a strict JSON array matching this typescript schema:
\`\`\`typescript
interface IActivity {
  time: string; // e.g. "09:00 AM", "02:00 PM"
  title: string;
  description: string;
  cost: number; // estimated cost in USD (numeric only)
  location: string;
}
interface IDay {
  dayNumber: number;
  title: string; // Theme/Title of the day
  activities: IActivity[];
}
type Itinerary = IDay[];
\`\`\`

IMPORTANT: Return valid, parseable JSON matching Itinerary format. No additional text.`;

  const response = await client.invoke([
    { role: "system", content: systemPrompt },
    { role: "user", content: query },
  ]);

  let contentStr = typeof response.content === 'string'
    ? response.content
    : JSON.stringify(response.content);

  // Clean code blocks if present
  contentStr = contentStr.replace(/```json/gi, "").replace(/```/g, "").trim();

  // Validate that it is parseable JSON (we'll try to parse and format it back, fallback to raw if parse fails)
  try {
    const parsed = JSON.parse(contentStr);
    contentStr = JSON.stringify(parsed);
  } catch (err: any) {
    console.error(`[Draft Agent] Failed to parse generated JSON: ${err.message}. Raw string: ${contentStr}`);
  }

  return {
    draftItinerary: contentStr
  };
}

// Node: humanReview
function humanReviewNode(state: typeof TripPlannerState.State) {
  // Pause node that acts as a gatekeeper. Handled via interrupt before this node.
  console.log("[Human Review] Reached review checkpoint. Pausing graph.");
  return {};
}

// Define the StateGraph workflow
const workflow = new StateGraph(TripPlannerState)
  .addNode("hotelAgent", hotelAgentNode)
  .addNode("flightAgent", flightAgentNode)
  .addNode("restaurantAgent", restaurantAgentNode)
  .addNode("attractionAgent", attractionAgentNode)
  .addNode("supervisor", supervisorNode)
  .addNode("draftAgent", draftAgentNode)
  .addNode("humanReview", humanReviewNode);

// Define Edges and Routing Functions
const routeFromSupervisor = (state: typeof TripPlannerState.State) => {
  const completed = state.completedWorkers || [];
  const allWorkers = ["hotelAgent", "flightAgent", "restaurantAgent", "attractionAgent"];
  const toRun = allWorkers.filter(w => !completed.includes(w));
  
  if (toRun.length > 0) {
    console.log(`[Supervisor Route] Routing to parallel worker nodes: ${toRun.join(", ")}`);
    return toRun;
  }
  
  console.log("[Supervisor Route] All workers complete. Routing to draftAgent.");
  return "draftAgent";
};

const routeFromHumanReview = (state: typeof TripPlannerState.State) => {
  if (state.isApproved) {
    console.log("[Human Review Route] Itinerary approved! Ending graph.");
    return END;
  }
  console.log("[Human Review Route] Itinerary rejected or needs revision. Routing back to draftAgent.");
  return "draftAgent";
};

// Add START to supervisor
workflow.addEdge(START, "supervisor");

// Add conditional edges from supervisor to parallel workers or draftAgent
workflow.addConditionalEdges(
  "supervisor",
  routeFromSupervisor,
  {
    hotelAgent: "hotelAgent",
    flightAgent: "flightAgent",
    restaurantAgent: "restaurantAgent",
    attractionAgent: "attractionAgent",
    draftAgent: "draftAgent"
  }
);

// Map workers back to supervisor for synchronization
workflow.addEdge("hotelAgent", "supervisor");
workflow.addEdge("flightAgent", "supervisor");
workflow.addEdge("restaurantAgent", "supervisor");
workflow.addEdge("attractionAgent", "supervisor");

// draftAgent flows to humanReview
workflow.addEdge("draftAgent", "humanReview");

// humanReview branches based on user feedback
workflow.addConditionalEdges(
  "humanReview",
  routeFromHumanReview,
  {
    __end__: END,
    draftAgent: "draftAgent"
  }
);

// Memory saver for human review checkpointing
const checkpointer = new MemorySaver();

// Compile graph with interrupt before the humanReview node
export const tripPlannerGraph = workflow.compile({
  checkpointer,
  interruptBefore: ["humanReview"]
});
