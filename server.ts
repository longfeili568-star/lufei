import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

// For parsing JSON bodies
const app = express();
app.use(express.json());

// In-Memory Global Configuration synchronized from the web UI
const activeProxyConfig = {
  endpoint: "https://maas-api.cn-huabei-1.xf-yun.com/v2",
  modelId: "xopqwen36v35b"
};

// 1. Test MaaS Endpoint
app.post("/api/test-maas", async (req, res) => {
  const { endpoint, modelId, apiKey, apiSecret, authMode } = req.body;

  if (!endpoint || !modelId || !apiKey) {
    res.status(400).json({ error: "Required fields are missing: endpoint, modelId, apiKey" });
    return;
  }

  // Determine standard bearer token representation
  let bearerToken = apiKey;
  if (authMode === "combine" && apiSecret) {
    bearerToken = `${apiKey}:${apiSecret}`;
  } else if (authMode === "secret" && apiSecret) {
    bearerToken = apiSecret;
  }

  const cleanEndpoint = endpoint.replace(/\/+$/, "");
  const targetUrl = `${cleanEndpoint}/chat/completions`;

  const payload = {
    model: modelId,
    messages: [
      { role: "user", content: "Hi! Please output 'Connection Successful' followed by a 1-sentence friendly greeting." }
    ],
    max_tokens: 100,
    temperature: 0.7,
    stream: false
  };

  try {
    console.log(`Testing Xunfei MaaS at ${targetUrl} for model ${modelId}`);
    
    const response = await fetch(targetUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${bearerToken}`
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorText = await response.text();
      res.status(response.status).json({
        success: false,
        status: response.status,
        statusText: response.statusText,
        error: errorText || "HTTP Error connecting to Xunfei MaaS"
      });
      return;
    }

    const data = await response.json();

    // Dynamically store the verified parameters as the active route target
    activeProxyConfig.endpoint = endpoint;
    activeProxyConfig.modelId = modelId;

    res.json({
      success: true,
      data,
      usedToken: bearerToken.substring(0, 4) + "..." + bearerToken.substring(bearerToken.length - 4)
    });
  } catch (error: any) {
    console.error("Test MaaS Error:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Internal server error connecting to Xunfei MaaS"
    });
  }
});

// 2. Anthropic Messages Proxy API (/api/v1/messages)
// Claude Code will query this endpoint. It translates Anthropic format -> OpenAI format -> Xunfei Qwen MaaS
app.post("/api/v1/messages", async (req, res) => {
  // Extract token from multiple possible Anthropic/OpenAI client headers
  let extractedToken = "";
  if (req.headers["x-api-key"]) {
    extractedToken = req.headers["x-api-key"] as string;
  } else if (req.headers["anthropic-api-key"]) {
    extractedToken = req.headers["anthropic-api-key"] as string;
  } else if (req.headers.authorization) {
    extractedToken = req.headers.authorization.replace(/^Bearer\s+/i, "");
  }

  // Handle case where some tools pass token wrapped in double quotes
  if (extractedToken && extractedToken.startsWith('"') && extractedToken.endsWith('"')) {
    extractedToken = extractedToken.slice(1, -1);
  }

  // Generate standard Bearer token for onward request to Xunfei MaaS
  const onwardAuthHeader = extractedToken ? (extractedToken.startsWith("Bearer ") ? extractedToken : `Bearer ${extractedToken}`) : "";

  // Read config from body if custom, or from custom headers if client specified them. Fall back to the active UI state.
  const targetEndpoint = (req.headers["x-maas-endpoint"] as string) || activeProxyConfig.endpoint;
  const targetModel = (req.headers["x-maas-model"] as string) || activeProxyConfig.modelId;

  const {
    model,
    messages,
    system,
    max_tokens,
    temperature,
    stream
  } = req.body;

  // 1. Transform Messages
  const openaiMessages: any[] = [];
  if (system) {
    openaiMessages.push({ role: "system", content: system });
  }

  if (Array.isArray(messages)) {
    messages.forEach((msg: any) => {
      // Anthropic messages can have content as array of blocks or string
      let contentStr = "";
      if (typeof msg.content === "string") {
        contentStr = msg.content;
      } else if (Array.isArray(msg.content)) {
        contentStr = msg.content
          .map((c: any) => (c.type === "text" ? c.text : ""))
          .join("\n");
      }
      openaiMessages.push({
        role: msg.role === "assistant" ? "assistant" : "user",
        content: contentStr
      });
    });
  }

  // Model ID mapping: use client-supplied model if specified and not a generic claude name, fallback to active config
  let modelToUse = targetModel;
  if (model && !model.startsWith("claude-")) {
    modelToUse = model;
  }

  const openaiPayload = {
    model: modelToUse,
    messages: openaiMessages,
    max_tokens: max_tokens || 4096,
    temperature: temperature !== undefined ? temperature : 0.7,
    stream: !!stream
  };

  const cleanEndpoint = targetEndpoint.replace(/\/+$/, "");
  const targetUrl = `${cleanEndpoint}/chat/completions`;

  try {
    const response = await fetch(targetUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": onwardAuthHeader // Forward the correctly resolved Bearer authorization
      },
      body: JSON.stringify(openaiPayload)
    });

    if (!response.ok) {
      const errText = await response.text();
      res.status(response.status).send(errText);
      return;
    }

    // Handle Stream Translation
    if (stream) {
      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");

      const reader = response.body?.getReader();
      const decoder = new TextDecoder("utf-8");
      
      if (!reader) {
        res.status(500).send("Response body is not readable");
        return;
      }

      // Send initial content block start as Anthropic expects
      const echoedModel = model || "claude-3-5-sonnet-20241022";
      res.write(`data: ${JSON.stringify({ type: "message_start", message: { id: "msg_proxy_" + Date.now(), type: "message", role: "assistant", model: echoedModel, usage: { input_tokens: 0, output_tokens: 0 } } })}\n\n`);
      res.write(`data: ${JSON.stringify({ type: "content_block_start", index: 0, content_block: { type: "text", text: "" } })}\n\n`);

      let buffer = "";
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        // Save the last partial line back to the buffer
        buffer = lines.pop() || "";

        for (const line of lines) {
          const cleanLine = line.trim();
          if (cleanLine.startsWith("data:")) {
            const dataStr = cleanLine.substring(5).trim();
            if (dataStr === "[DONE]") {
              continue;
            }

            try {
              const parsed = JSON.parse(dataStr);
              const deltaContent = parsed.choices?.[0]?.delta?.content || "";
              if (deltaContent) {
                // Wrap in Anthropic delta message
                const anthropicChunk = {
                  type: "content_block_delta",
                  index: 0,
                  delta: {
                    type: "text_delta",
                    text: deltaContent
                  }
                };
                res.write(`data: ${JSON.stringify(anthropicChunk)}\n\n`);
              }
            } catch (err) {
              // Ignore invalid JSON chunks (e.g. metadata)
            }
          }
        }
      }

      // Finish streaming gracefully
      res.write(`data: ${JSON.stringify({ type: "content_block_stop", index: 0 })}\n\n`);
      res.write(`data: ${JSON.stringify({ type: "message_delta", delta: { stop_reason: "end_turn", stop_sequence: null }, usage: { output_tokens: 0 } })}\n\n`);
      res.write(`data: ${JSON.stringify({ type: "message_stop" })}\n\n`);
      res.end();
    } else {
      // Non-stream Translation
      const openaiData = await response.json();
      const textChoice = openaiData.choices?.[0]?.message?.content || "";
      const promptTokens = openaiData.usage?.prompt_tokens || 0;
      const completionTokens = openaiData.usage?.completion_tokens || 0;

      const echoedModel = model || "claude-3-5-sonnet-20241022";
      const anthropicData = {
        id: "msg_proxy_" + Date.now(),
        type: "message",
        role: "assistant",
        model: echoedModel,
        content: [
          {
            type: "text",
            text: textChoice
          }
        ],
        stop_reason: "end_turn",
        stop_sequence: null,
        usage: {
          input_tokens: promptTokens,
          output_tokens: completionTokens
        }
      };

      res.json(anthropicData);
    }
  } catch (error: any) {
    console.error("Messages Proxy Error:", error);
    res.status(500).json({ error: error.message || "Proxy internal error" });
  }
});

// 3. OpenAI Completions Proxy API (/api/v1/chat/completions)
// Cline or standard clients will query this. Exposes standard, correctly channeled header authorization
app.post("/api/v1/chat/completions", async (req, res) => {
  const authHeader = req.headers.authorization || "";
  const targetEndpoint = (req.headers["x-maas-endpoint"] as string) || activeProxyConfig.endpoint;

  const cleanEndpoint = targetEndpoint.replace(/\/+$/, "");
  const targetUrl = `${cleanEndpoint}/chat/completions`;

  try {
    const response = await fetch(targetUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": authHeader
      },
      body: JSON.stringify(req.body)
    });

    if (!response.ok) {
      const errText = await response.text();
      res.status(response.status).send(errText);
      return;
    }

    if (req.body.stream) {
      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");

      const reader = response.body?.getReader();
      const decoder = new TextDecoder("utf-8");
      
      if (!reader) {
        res.status(500).send("Stream unreadable");
        return;
      }

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        res.write(decoder.decode(value));
      }
      res.end();
    } else {
      const jsonData = await response.json();
      res.json(jsonData);
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message || "OpenAI proxy failed" });
  }
});

async function startServer() {
  const PORT = 3000;

  // Mount Vite dev server or serve build directory
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
