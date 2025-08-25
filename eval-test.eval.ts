import fs from "node:fs";
import { openai } from "@ai-sdk/openai";
import { anthropic } from "@ai-sdk/anthropic";
import { streamText } from "ai";
import { evalite } from "evalite";
import { Factuality } from "autoevals";
import { parse } from "yaml";

const cookbook = fs
  .readFileSync("TanStack-Start-React-Cookbook.md", "utf8")
  .toString();

const SYSTEM_PROMPT = `You are an expert TanStack Start React developer. Use the following comprehensive documentation as your reference when generating code:

${cookbook}

Write code for TanStack Start to satisfy the following request.

- Follow the patterns and examples shown in the documentation above
- Use the exact imports and API calls demonstrated in the cookbook
- Only return the code, no other text
- Ensure the code follows TanStack Start best practices`;

const data = fs
  .readdirSync("llm-tests")
  .filter((file) => file.endsWith(".yaml"))
  .map((file) =>
    parse(fs.readFileSync(`llm-tests/${file}`, "utf8").toString())
  );

evalite("gpt-4o-mini", {
  data: async () => data,
  task: async (input) => {
    const result = streamText({
      model: openai("gpt-4o-mini"),
      system: SYSTEM_PROMPT,
      prompt: input,
    });

    return await result.text;
  },
  scorers: [Factuality],
});

evalite("gpt-4o", {
  data: async () => data,
  task: async (input) => {
    const result = streamText({
      model: openai("gpt-4o-mini"),
      system: SYSTEM_PROMPT,
      prompt: input,
    });

    return await result.text;
  },
  scorers: [Factuality],
});

evalite("claude-3-5-sonnet", {
  data: async () => data,
  task: async (input) => {
    const result = streamText({
      model: anthropic("claude-3-5-sonnet-latest"),
      system: SYSTEM_PROMPT,
      prompt: input,
    });
    return await result.text;
  },
  scorers: [Factuality],
});
