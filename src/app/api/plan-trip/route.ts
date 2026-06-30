import { NextRequest } from "next/server";
import { tripPlannerGraph } from "@/lib/agent/tripPlannerGraph";
import { v4 as uuidv4 } from "uuid";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { origin, destination, startDate, endDate, budget, preferences } = await req.json();

    if (!origin || !destination || !startDate || !endDate || !budget) {
      return new Response(JSON.stringify({ error: "Missing required parameters" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const threadId = uuidv4();
    const encoder = new TextEncoder();

    const stream = new ReadableStream({
      async start(controller) {
        const sendEvent = (data: any) => {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
        };

        try {
          sendEvent({ type: "status", message: "Starting collaborative AI agent workspace..." });

          const config = { configurable: { thread_id: threadId } };
          const eventStream = await tripPlannerGraph.stream(
            {
              origin,
              destination,
              startDate,
              endDate,
              budget: Number(budget),
              preferences: preferences || "None",
              completedWorkers: [],
            },
            config
          );

          for await (const chunk of eventStream) {
            const nodeNames = Object.keys(chunk);
            for (const nodeName of nodeNames) {
              if (nodeName === "hotelAgent") {
                sendEvent({
                  type: "log",
                  agent: "Hotel Specialist",
                  message: `Completed search for hotels in ${destination} matching a budget of $${budget}.`,
                });
              } else if (nodeName === "flightAgent") {
                sendEvent({
                  type: "log",
                  agent: "Flight Specialist",
                  message: `Completed search for flights from ${origin} to ${destination} for ${startDate} to ${endDate}.`,
                });
              } else if (nodeName === "restaurantAgent") {
                sendEvent({
                  type: "log",
                  agent: "Dining Specialist",
                  message: `Completed culinary search in ${destination} based on preferences: "${preferences || "None"}".`,
                });
              } else if (nodeName === "attractionAgent") {
                sendEvent({
                  type: "log",
                  agent: "Sightseeing Specialist",
                  message: `Completed sightseeing research for landmarks and activities in ${destination}.`,
                });
              } else if (nodeName === "supervisor") {
                sendEvent({
                  type: "log",
                  agent: "Supervisor",
                  message: "Synchronizing travel research branches...",
                });
              } else if (nodeName === "draftAgent") {
                sendEvent({
                  type: "log",
                  agent: "Lead Planner",
                  message: "Drafting day-by-day travel plan JSON...",
                });
              }
            }
          }

          // Once it hits the interrupt, fetch the state
          const graphState = await tripPlannerGraph.getState(config);
          const draft = graphState.values.draftItinerary;

          sendEvent({
            type: "draft",
            threadId: threadId,
            draft: draft,
          });

          controller.close();
        } catch (err: any) {
          console.error("SSE stream error:", err);
          sendEvent({ type: "error", message: err.message });
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        "Connection": "keep-alive",
      },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
