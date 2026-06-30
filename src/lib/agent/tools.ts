import { ChatGoogleGenerativeAI } from "@langchain/google-genai";

// Initialize Gemini model
const getGeminiClient = () => {
  const apiKey = process.env.GOOGLE_API_KEY;
  if (!apiKey) {
    throw new Error("GOOGLE_API_KEY is not defined in the environment variables.");
  }
  return new ChatGoogleGenerativeAI({
    model: "gemini-2.5-flash",
    apiKey: apiKey,
    temperature: 0.7,
  });
};

/**
 * Searches Tavily API for the given query.
 * Returns the answer or search results text, or throws an error.
 */
export async function searchTavily(query: string): Promise<string> {
  const apiKey = process.env.TAVILY_API_KEY;
  if (!apiKey || apiKey.includes("yourkeyhere")) {
    throw new Error("Tavily API key is missing or default.");
  }

  const response = await fetch("https://api.tavily.com/search", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      api_key: apiKey,
      query: query,
      search_depth: "basic",
      include_answer: true,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Tavily API error: ${response.status} - ${errorText}`);
  }

  const data = await response.json();
  
  // Use the compiled answer if available, or map over results
  if (data.answer) {
    return data.answer;
  }
  
  if (data.results && Array.isArray(data.results)) {
    return data.results
      .map((r: any) => `Title: ${r.title}\nURL: ${r.url}\nContent: ${r.content}`)
      .join("\n\n");
  }

  return JSON.stringify(data);
}

/**
 * Researches a topic using Tavily.
 * If Tavily search fails or keys are missing, falls back to Gemini 2.5 Flash.
 */
export async function researchTopic(query: string, systemPrompt: string): Promise<string> {
  try {
    console.log(`[Agent Tool] Attempting Tavily search for: "${query}"`);
    const results = await searchTavily(query);
    return `Tavily Search Results:\n${results}`;
  } catch (error: any) {
    console.warn(`[Agent Tool] Tavily search failed: ${error.message}. Falling back to Gemini LLM...`);
    try {
      const gemini = getGeminiClient();
      const response = await gemini.invoke([
        { role: "system", content: systemPrompt },
        { role: "user", content: query },
      ]);
      // Content could be a string or array of parts. Ensure it's string.
      const contentStr = typeof response.content === 'string' 
        ? response.content 
        : JSON.stringify(response.content);
      return `Gemini Research Fallback:\n${contentStr}`;
    } catch (llmError: any) {
      console.error(`[Agent Tool] Gemini fallback also failed: ${llmError.message}`);
      return `Error: Research failed. Tavily search failed with: "${error.message}" and Gemini fallback failed with: "${llmError.message}"`;
    }
  }
}
