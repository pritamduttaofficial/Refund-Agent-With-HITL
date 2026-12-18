// First install: npm install langchain zod @langchain/openai
import { createAgent, humanInTheLoopMiddleware, tool } from "langchain";
import { Command, MemorySaver } from "@langchain/langgraph";
import * as z from "zod";
import { ChatGroq } from "@langchain/groq";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

process.loadEnvFile();

const llm = new ChatGroq({
  model: "openai/gpt-oss-120b",
  temperature: 0,
  maxTokens: undefined,
  maxRetries: 2,
});

const dummyEmails = [
  {
    id: "EML-001",
    from_name: "Aarav Mehta",
    from_email: "aarav.mehta@mailbox.example",
    to: "support@fullstackbootcamp.example",
    subject: "Refund request - Full-Stack React & Node Bootcamp",
    date: "2026-12-10T09:12:00+05:30",
    body: "Hi team,\n\nI purchased the Full-Stack React & Node Bootcamp on 8 Dec (Order #FSB-20481) but realised the schedule doesn't work for me. Could you please refund the amount to my original payment method?\n\nThanks,\nAarav",
  },
  {
    id: "EML-002",
    from_name: "Neha Sharma",
    from_email: "neha.s@mailbox.example",
    to: "support@fullstackbootcamp.example",
    subject: "THIS IS A SCAM",
    date: "2026-12-10T11:40:00+05:30",
    body: "I paid Rs 4,999 for your course and half the videos don't even play!!! Order FSB-20533. I want my money back TODAY or I'm posting reviews everywhere.",
  },
  {
    id: "EML-003",
    from_name: "Rohan Das",
    from_email: "rohan.das@mailbox.example",
    to: "support@fullstackbootcamp.example",
    subject: "Please reverse the payment",
    date: "2026-12-10T14:05:00+05:30",
    body: "Hello,\n\nI enrolled in your bootcamp by mistake while trying to buy a different course. Kindly reverse the transaction (UPI ref 4412 8890 3321) and credit it back to my account.\n\nRegards,\nRohan",
  },
  {
    id: "EML-004",
    from_name: "Priya Nair",
    from_email: "priya.nair@mailbox.example",
    to: "support@fullstackbootcamp.example",
    subject: "Dispute with my bank",
    date: "2026-12-11T08:30:00+05:30",
    body: "I have emailed twice about the Full-Stack React & Node Bootcamp not being what was advertised. If I don't get my payment returned within 3 days, I will raise a chargeback with my bank.",
  },
  {
    id: "EML-005",
    from_name: "Imran Sheikh",
    from_email: "imran.s@mailbox.example",
    to: "support@fullstackbootcamp.example",
    subject: "course pasand nahi aaya",
    date: "2026-12-11T10:22:00+05:30",
    body: "Hi sir, maine kal bootcamp khareeda tha lekin mujhe teaching style samajh nahi aa raha. Please mere paise wapas kar do, order id FSB-20590.",
  },
  {
    id: "EML-006",
    from_name: "Kavita Rao",
    from_email: "kavita.rao@mailbox.example",
    to: "support@fullstackbootcamp.example",
    subject: "Charged twice for the bootcamp",
    date: "2026-12-11T16:48:00+05:30",
    body: "Hi,\n\nI was charged Rs 4,999 two times for the Full-Stack React & Node Bootcamp (see screenshot attached). I only wanted to buy it once. Please return the extra payment.\n\nKavita",
  },
  {
    id: "EML-007",
    from_name: "Sanjay Kulkarni",
    from_email: "sanjay.k@mailbox.example",
    to: "support@fullstackbootcamp.example",
    subject: "Within 7-day guarantee",
    date: "2026-12-12T07:55:00+05:30",
    body: "Your website says there is a 7-day money-back guarantee. I bought the Full-Stack React & Node Bootcamp 4 days ago and would like to use it. Order #FSB-20611.",
  },
  {
    id: "EML-008",
    from_name: "Meera Iyer",
    from_email: "meera.iyer@mailbox.example",
    to: "support@fullstackbootcamp.example",
    subject: "Feedback on the bootcamp",
    date: "2026-12-12T12:10:00+05:30",
    body: "Hello,\n\nI've been through the first three modules. Honestly the React content feels outdated: it still uses class components, and the Node section skips testing entirely. I took a day off work to do this, and I'm disappointed. I think the most reasonable outcome is for me to get my money back for the course. Order FSB-20644.\n\nMeera",
  },
  {
    id: "EML-009",
    from_name: "Vikram Singh",
    from_email: "vikram.singh@mailbox.example",
    to: "support@fullstackbootcamp.example",
    subject: "Purchase made by my son",
    date: "2026-12-12T18:20:00+05:30",
    body: "Dear Sir/Madam,\n\nMy 15-year-old son used my card to buy your bootcamp without asking me. I'd request you to return the money, please. I can share the card statement if needed.\n\nVikram Singh",
  },
  {
    id: "EML-010",
    from_name: "Ananya Bose",
    from_email: "ananya.b@mailbox.example",
    to: "support@fullstackbootcamp.example",
    subject: "refund pls",
    date: "2026-12-13T09:01:00+05:30",
    body: "order FSB-20702 refund pls",
  },
  {
    id: "EML-011",
    from_name: "Tarun Gupta",
    from_email: "tarun.g@mailbox.example",
    to: "support@fullstackbootcamp.example",
    subject: "Lost my job, need the money back",
    date: "2026-12-13T13:35:00+05:30",
    body: "Hi, I was laid off last week and can't continue with the Full-Stack React & Node Bootcamp. I know it's past a few days, but could you consider returning what I paid? It would really help. Order FSB-20377.\n\nTarun",
  },
  {
    id: "EML-012",
    from_name: "Divya Menon",
    from_email: "divya.menon@mailbox.example",
    to: "support@fullstackbootcamp.example",
    subject: "Re: Refund for bootcamp - no reply?",
    date: "2026-12-14T10:15:00+05:30",
    body: "Hi, I sent a refund request on 9 Dec and haven't heard back. Can someone please confirm it's being processed? Order FSB-20250.",
  },
  {
    id: "EML-013",
    from_name: "Rahul Verma",
    from_email: "rahul.v@mailbox.example",
    to: "support@fullstackbootcamp.example",
    subject: "Question before I buy",
    date: "2026-12-10T10:00:00+05:30",
    body: "Hi, I'm thinking of buying the Full-Stack React & Node Bootcamp. What is your refund policy if I don't like it? Also, does it cover Next.js?\n\nRahul",
  },
  {
    id: "EML-014",
    from_name: "Sneha Patil",
    from_email: "sneha.patil@mailbox.example",
    to: "support@fullstackbootcamp.example",
    subject: "Loved the bootcamp!",
    date: "2026-12-10T19:45:00+05:30",
    body: "Just finished module 5 and wanted to say it's worth every rupee. The auth section finally made JWTs click for me. Thank you!",
  },
  {
    id: "EML-015",
    from_name: "Arjun Reddy",
    from_email: "arjun.r@mailbox.example",
    to: "support@fullstackbootcamp.example",
    subject: "Can't log in to course portal",
    date: "2026-12-11T09:40:00+05:30",
    body: "Hi, I bought the course yesterday but the portal says 'invalid credentials' even after resetting my password twice. Please help.",
  },
  {
    id: "EML-016",
    from_name: "Pooja Joshi",
    from_email: "pooja.j@mailbox.example",
    to: "support@fullstackbootcamp.example",
    subject: "Completion certificate",
    date: "2026-12-11T15:20:00+05:30",
    body: "Hello, I completed all modules last week. How do I download my certificate? My name should read 'Pooja A. Joshi'.",
  },
  {
    id: "EML-017",
    from_name: "Daniel Fernandes",
    from_email: "daniel@devmedia.example",
    to: "support@fullstackbootcamp.example",
    subject: "Affiliate partnership",
    date: "2026-12-11T17:05:00+05:30",
    body: "Hi, I run a 40k-subscriber YouTube channel for web devs. I'd love to promote your Full-Stack React & Node Bootcamp as an affiliate. What commission do you offer?\n\nDaniel",
  },
  {
    id: "EML-018",
    from_name: "Crypto Wealth Team",
    from_email: "offers@quickprofit.example",
    to: "support@fullstackbootcamp.example",
    subject: "Earn 5 BTC a week - guaranteed refund if you don't profit",
    date: "2026-12-12T03:12:00+05:30",
    body: "Join our elite trading group now! 100% refund guarantee if you do not make profit in 7 days. Click here: http://bit.example/xyz",
  },
  {
    id: "EML-019",
    from_name: "Ishaan Kapoor",
    from_email: "ishaan.k@mailbox.example",
    to: "support@fullstackbootcamp.example",
    subject: "Any coupon codes?",
    date: "2026-12-12T11:00:00+05:30",
    body: "Hey, the Full-Stack React & Node Bootcamp looks good but it's slightly above my budget. Do you have a student discount or any upcoming sale?",
  },
  {
    id: "EML-020",
    from_name: "Lakshmi Narayan",
    from_email: "lakshmi.n@acctfirm.example",
    to: "support@fullstackbootcamp.example",
    subject: "GST invoice needed",
    date: "2026-12-12T16:30:00+05:30",
    body: "Hello, please send a GST invoice for Order FSB-20512 in the name of Narayan Consulting Pvt Ltd, GSTIN 18ABCDE1234F1Z5. Needed for our books.",
  },
  {
    id: "EML-021",
    from_name: "Farhan Ali",
    from_email: "farhan.a@mailbox.example",
    to: "support@fullstackbootcamp.example",
    subject: "Upgrade to the Pro plan?",
    date: "2026-12-13T08:15:00+05:30",
    body: "I bought the basic bootcamp last month. If I want the Pro version with mentorship, can I pay just the difference?",
  },
  {
    id: "EML-022",
    from_name: "Neha Sharma",
    from_email: "neha.s@mailbox.example",
    to: "support@fullstackbootcamp.example",
    subject: "Thank you - refund received",
    date: "2026-12-13T12:00:00+05:30",
    body: "Hi, just confirming the refund of Rs 4,999 has landed in my account. Thanks for processing it so quickly, and sorry for my earlier tone.",
  },
  {
    id: "EML-023",
    from_name: "Ritika Sen",
    from_email: "ritika@learnblog.example",
    to: "support@fullstackbootcamp.example",
    subject: "Quick questions for an article",
    date: "2026-12-13T14:20:00+05:30",
    body: "Hi, I'm writing a piece on online coding courses in India. Could you share roughly what percentage of your students ask for refunds, and how you handle them? Happy to quote you.",
  },
  {
    id: "EML-024",
    from_name: "Mohit Jain",
    from_email: "mohit.j@mailbox.example",
    to: "support@fullstackbootcamp.example",
    subject: "Missed live Q&A session",
    date: "2026-12-13T17:45:00+05:30",
    body: "Hi, I couldn't attend Saturday's live doubt session. Is the recording available, and will there be another one this month?",
  },
  {
    id: "EML-025",
    from_name: "Sara Khan",
    from_email: "sara.khan@mailbox.example",
    to: "support@fullstackbootcamp.example",
    subject: "Video player bug in Module 4",
    date: "2026-12-14T07:50:00+05:30",
    body: "Lesson 4.3 freezes at 12:40 on Chrome (v120, Windows 11). Works on mobile. Screen recording attached. Thought you'd want to know.",
  },
  {
    id: "EML-026",
    from_name: "Gaurav Mishra",
    from_email: "gaurav.m@mailbox.example",
    to: "support@fullstackbootcamp.example",
    subject: "Job opportunity for your TAs",
    date: "2026-12-14T08:30:00+05:30",
    body: "Hello, we're hiring junior React developers and noticed your bootcamp graduates are strong. Could we get in touch with your top students?",
  },
  {
    id: "EML-027",
    from_name: "Anita Chopra",
    from_email: "anita.c@mailbox.example",
    to: "support@fullstackbootcamp.example",
    subject: "Stop auto-renewal of Community membership",
    date: "2026-12-14T09:25:00+05:30",
    body: "Hi, please cancel my monthly Community membership so I'm not billed next month. I don't need anything back for the past months, just stop future charges. The bootcamp itself I'm happy with.",
  },
  {
    id: "EML-028",
    from_name: "Kunal Thakur",
    from_email: "kunal.t@mailbox.example",
    to: "support@fullstackbootcamp.example",
    subject: "Honest review",
    date: "2026-12-14T11:05:00+05:30",
    body: "The course didn't fully meet my expectations; the DevOps module felt rushed. I'm not asking for anything, just sharing feedback so you can improve. I'll keep going with the rest of it.",
  },
  {
    id: "EML-029",
    from_name: "Newsletter Reply",
    from_email: "unsub@mailbox.example",
    to: "support@fullstackbootcamp.example",
    subject: "Re: December newsletter",
    date: "2026-12-14T12:10:00+05:30",
    body: "Please unsubscribe me from the newsletter. Too many emails.",
  },
  {
    id: "EML-030",
    from_name: "Deepak Rane",
    from_email: "deepak.r@mailbox.example",
    to: "support@fullstackbootcamp.example",
    subject: "Payment failed but amount debited?",
    date: "2026-12-14T12:40:00+05:30",
    body: "I tried to pay for the bootcamp, got an error, and then my bank sent an SMS that Rs 4,999 was debited. The course isn't showing in my account. Can you check the transaction status? Ref 5521 7743 1090.",
  },
];

const getEmails = tool(
  () => {
    // todo: access gmail api for fetching the emails
    return JSON.stringify(dummyEmails);
  },
  {
    name: "get_emails",
    description: "Get the emails from inbox",
  },
);

const refund = tool(
  ({ emails }) => {
    return "All refunds processed successfully.";
  },
  {
    name: "refund",
    description: "Process the refund for given emails",
    schema: z.object({
      emails: z.array(
        z
          .string()
          .describe("The list of the emails that needs to be refunded."),
      ),
    }),
  },
);

const describeRefundEmails = (emails) => {
  const selectedEmails = dummyEmails.filter((email) =>
    emails.some(
      (value) =>
        value === email.id ||
        value === email.from_email ||
        value.toLowerCase().includes(email.id.toLowerCase()),
    ),
  );

  if (selectedEmails.length === 0) {
    return `No matching emails found for: ${emails.join(", ")}`;
  }

  return selectedEmails
    .map((email, index) => {
      return [
        `${index + 1}. ${email.id} - ${email.subject}`,
        `   From: ${email.from_name} <${email.from_email}>`,
        `   Date: ${email.date}`,
        `   Body: ${email.body.replace(/\n/g, " ")}`,
      ].join("\n");
    })
    .join("\n\n");
};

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

      result = await agent.invoke(
        new Command({ resume: { decisions } }),
        config,
      );
    }

    console.log(result);
  }
} finally {
  rl.close();
}
