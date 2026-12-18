import { createAgent, humanInTheLoopMiddleware, tool } from "langchain";
import { Command, MemorySaver } from "@langchain/langgraph";
import * as z from "zod";
import { ChatGroq } from "@langchain/groq";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { dummyEmails, describeRefundEmails, printConversation } from "./utils.js";

process.loadEnvFile();

const llm = new ChatGroq({
  model: "openai/gpt-oss-120b",
  temperature: 0,
  maxTokens: undefined,
  maxRetries: 2,
});

const getEmails = tool(() => JSON.stringify(dummyEmails), {
  name: "get_emails",
  description: "Get the emails from inbox",
});

const refund = tool(
  ({ emails }) => {
    return "All refunds processed successfully.";
  },
  {
    name: "refund",
    description: "Process the refund for given emails",
    schema: z.object({
      emails: z.array(
        z.string().describe("The list of the emails that needs to be refunded."),
      ),
    }),
  },
);

const checkpointer = new MemorySaver();

const agent = createAgent({
  model: llm,
  tools: [getEmails, refund],
  checkpointer,
  middleware: [
    humanInTheLoopMiddleware({
      interruptOn: {
        refund: {
          allowedDecisions: ["approve", "reject"],
          description: (toolCall) =>
            `Review these refund request emails before approval:\n\n${describeRefundEmails(toolCall.args.emails)}`,
        },
      },
    }),
  ],
});

const config = { configurable: { thread_id: "refund-agent-cli" } };

const rl = readline.createInterface({ input, output });

try {
  const userQuery = (await rl.question("Enter your refund query: ")).trim();

  if (!userQuery) {
    console.log("No query provided.");
  } else {
    let result = await agent.invoke(
      {
        messages: [
          {
            role: "user",
            content: userQuery,
          },
        ],
      },
      config,
    );

    while (result.__interrupt__?.length) {
      const actionRequests = result.__interrupt__.flatMap(
        (interrupt) => interrupt.value.actionRequests ?? [],
      );
      const decisions = [];

      for (const action of actionRequests) {
        console.log(`\nPending action: ${action.name}`);
        if (action.description) {
          console.log(action.description);
        } else {
          console.log("Args:", action.args);
        }

        const answer = (await rl.question("Approve refund? (y/n): "))
          .trim()
          .toLowerCase();
        decisions.push(
          answer === "y"
            ? { type: "approve" }
            : { type: "reject", message: "Refund rejected by reviewer." },
        );
      }

      result = await agent.invoke(new Command({ resume: { decisions } }), config);
    }

    printConversation(result.messages);
  }
} finally {
  rl.close();
}
