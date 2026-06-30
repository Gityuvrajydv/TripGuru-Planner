import { NextRequest } from "next/server";
import { tripPlannerGraph } from "@/lib/agent/tripPlannerGraph";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const { threadId, isApproved, draft, humanFeedback } = await req.json();

    if (!threadId) {
      return new Response(JSON.stringify({ error: "Missing threadId parameter" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    if (isApproved) {
      // 1. Update graph state to approved
      await tripPlannerGraph.updateState(
        { configurable: { thread_id: threadId } },
        { isApproved: true }
      );

      // 2. Resume graph to completion
      await tripPlannerGraph.stream(null, { configurable: { thread_id: threadId } });

      // 3. Fetch finalized values
      const graphState = await tripPlannerGraph.getState({ configurable: { thread_id: threadId } });
      const { destination, budget, startDate, endDate, preferences, draftItinerary } = graphState.values;

      // 4. Save to DB under first user or a newly created default user
      let user = await prisma.user.findFirst();
      if (!user) {
        user = await prisma.user.create({
          data: {
            name: "Adventurer Guest",
            email: "guest@tripguru.com",
            password: "default_password_hash",
          },
        });
      }

      const trip = await prisma.trip.create({
        data: {
          userId: user.id,
          destination,
          budget: Number(budget),
          startDate: new Date(startDate),
          endDate: new Date(endDate),
          preferences,
          itinerary: draftItinerary || draft,
          status: "FINALIZED",
          totalEstimatedCost: Number(budget),
        },
      });

      return new Response(JSON.stringify({ success: true, tripId: trip.id }), {
        headers: { "Content-Type": "application/json" },
      });
    } else {
      // If NOT approved (refinement requested):
      // 1. Update graph state with feedback and temporary draft
      await tripPlannerGraph.updateState(
        { configurable: { thread_id: threadId } },
        { isApproved: false, humanFeedback, draftItinerary: draft }
      );

      const encoder = new TextEncoder();

      // 2. Return SSE stream as it reruns draftAgent
      const stream = new ReadableStream({
        async start(controller) {
          const sendEvent = (data: any) => {
            controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
          };

          try {
            sendEvent({ type: "status", message: "Submitting feedback to Lead Planner agent..." });

            // Resume graph run (passing null feeds it forward)
            const eventStream = await tripPlannerGraph.stream(null, {
              configurable: { thread_id: threadId },
            });

            for await (const chunk of eventStream) {
              const nodeNames = Object.keys(chunk);
              for (const nodeName of nodeNames) {
                if (nodeName === "draftAgent") {
                  sendEvent({
                    type: "log",
                    agent: "Lead Planner",
                    message: "Refining and rewriting travel plan JSON based on feedback...",
                  });
                }
              }
            }

            // Get updated draftItinerary
            const graphState = await tripPlannerGraph.getState({ configurable: { thread_id: threadId } });
            const newDraft = graphState.values.draftItinerary;

            sendEvent({
              type: "draft",
              threadId: threadId,
              draft: newDraft,
            });

            controller.close();
          } catch (err: any) {
            console.error("Resume stream error:", err);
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
    }
  } catch (err: any) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
