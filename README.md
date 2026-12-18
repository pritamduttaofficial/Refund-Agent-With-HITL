# AI Refund Agent with Human-in-the-Loop

A LangChain agent that reads support emails, identifies refund requests, and asks a human to approve or reject refunds before the `refund` tool is executed.

## What this project does

The agent can:

- Read a natural-language refund query from the terminal
- Fetch mock support emails through the `get_emails` tool
- Decide which emails need a refund
- Pause before calling the `refund` tool
- Show the matching emails in a readable format for review
- Ask the human reviewer to approve or reject the refund
- Resume execution based on the reviewer's decision
- Print only the user and AI conversation messages at the end

## Prerequisites

- Node.js 22 or later is recommended
- pnpm
- A Groq API key

## Setup

Install dependencies:

```bash
pnpm install
```

Create a `.env` file in the project root:

```env
GROQ_API_KEY=your_groq_api_key_here
```

The `.env` file is already ignored by Git. Do not commit your API key.

## Run the project

From the project root:

```bash
node index.js
```

You will be prompted to enter a refund query, for example:

```text
Find all refund requests and refund the valid ones.
```

The agent may then show a pending refund action. Review the displayed emails and answer:

```text
Approve refund? (y/n):
```

- `y` approves the refund and allows the `refund` tool to run.
- Any other input rejects the refund and sends the rejection back to the agent.
