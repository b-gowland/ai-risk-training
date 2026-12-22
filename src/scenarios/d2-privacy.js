// d2-privacy.js — Did you paste the client contract into AI?
// At Work. Migrated to the four-beat schema (FREE_PRODUCT §4) July 2026.
// Perspective: the person who pasted the contract into a public tool — a staff
// decision, not the partner's or the security team's.
//
// The scenario turns on honesty under pressure, not on detecting the tool.
// The exposure already happened; every decision is about what you do once
// asked. Discrimination note: the tool was genuinely useful and the summary it
// produced was good — the harm is in what was pasted to get it, not in the
// output.

export const scenario = {
  id: `d2-privacy`,
  door: `work`,
  risk_ref: `D2`,
  title: `Did you paste the client contract into AI?`,
  shelfLine: `A client's contract wording has turned up online, and the partner asks whether you ran it through a free AI tool.`,
  // The question someone would type, answered by `tell`. Shown on the
  // static page and as FAQPage structured data.
  question: `What happens if I paste a client's contract into a public AI tool?`,
  hook: `Before she calls the client back, the partner has one question: did you use AI on their contract?`,
  determinacy: `clean`,

  regulatory_tags: [`eu-ai-act-article-10`, `eu-ai-act-article-26`, `jurisdiction-au`, `jurisdiction-eu`],
  mit_subdomain: `mit-2.1`,

  coldOpen: [
    `Last week you were behind on a contract summary, so you pasted the whole thing into a free AI tool to get a first draft. It was fast, and the summary was good.`,
    `This morning the client says part of their contract has turned up online. You had sent a colleague a share link to that conversation, and search engines picked it up, so anyone can find it.`,
    `The partner has called you in. She knows the team has been using AI tools, and she's about to ask you a direct question.`,
  ],

  standing: `Junior in a small legal team, eighteen months in`,
  authority: `You can give a full account and recommend a fix. You can't decide what the firm tells the client, or change firm policy alone.`,
  ending: `You find out whether the firm can give the client a straight story. And whether that story includes you telling the truth the first time.`,

  begin: `Go and see the partner`,

  entry: `start`,

  nodes: {
    start: {
      prose: [
        `The partner isn't angry yet. She's gathering facts, and the client is waiting for a callback.`,
        `She asks whether you used an AI tool with this client's contract.`,
      ],
      artefact: {
        type: `system_output`,
        caption: `What IT is pulling while you answer`,
        system: `Endpoint activity · your device`,
        status: `Logged`,
        headline: `Outbound sessions to an unapproved AI service`,
        fields: [
          { label: `Destination`, value: `chat.wrenfold.example` },
          { label: `Sessions`, value: `3 — Tuesday 14:02, 14:19, 15:41` },
          { label: `Text submitted`, value: `~11,400 words` },
          { label: `Managed session`, value: `No — personal browser profile` },
        ],
        rationale: `You do not know this log exists. It was written at the time and nothing you do now changes it.`,
      },
      decision: {
        prompt: `What do you tell the partner?`,
        choices: [
          { id: `b`, label: `I may have. I'd need to check which tool I used before I say for sure`, quality: `partial`,
            consequence: `"Then check, please, now." The client is still waiting for a callback.` },
          { id: `c`, label: `No. I only used the firm's approved drafting tools`, quality: `poor`,
            consequence: `She thanks you and moves on to the next question. Two floors away, IT is already pulling the records of which websites each laptop connected to.` },
          { id: `a`, label: `Yes. I used a public AI tool on the contract summary last week`, quality: `good`,
            consequence: `She writes down the date and the name of the tool. She doesn't react at all, which somehow feels worse.` },
        ],
      },
      branches: { a: `n2_honest`, b: `n2_uncertain`, c: `n_unravel` },
    },

    n_contain: {
      prose: [
        `The partner's first question is practical, and fast: can any of it be pulled back?`,
        `You know the answer is mostly no. Once text goes into a public tool, it's in that tool's systems and out of your hands. But there are still things that can be done in the next hour.`,
      ],
      decision: {
        prompt: `What do you do first to limit the damage?`,
        choices: [
          { id: `a`, label: `Take down the share link, then write down what you pasted`, quality: `good`,
            consequence: `You delete the link and ask the search engine to drop the page. Then twenty minutes working out what went in: three sessions, the full contract, the pricing schedules.` },
          { id: `b`, label: `Delete your chat history in the tool so it's not sitting there`, quality: `partial`,
            consequence: `The history clears in one click. Nothing else changes, except that you've now deleted something in the middle of an investigation.` },
          { id: `c`, label: `Leave the link up for now, so IT can see exactly what's exposed`, quality: `poor`,
            consequence: `IT could have seen it without it being public. Every hour it stays up, more people can find it.` },
        ],
      },
      branches: { a: `n_scope`, b: `n_scope`, c: `n_scope` },
    },

    n_unravel: {
      prose: [
        `An hour later, IT mentions in passing that the security team is pulling tool-usage logs for the client call.`,
        `The logs will show your laptop connecting to the AI tool, and exactly when. Your "no" is about to be checked.`,
      ],
      decision: {
        prompt: `What do you do before the logs come back?`,
        choices: [
          { id: `b`, label: `Tell only IT, and ask them to keep it quiet until you know more`, quality: `poor`,
            consequence: `The IT lead is sympathetic and says nothing to anyone. The partner rings the client at four with a story that leaves out the most important fact.` },
          { id: `a`, label: `Correct it with the partner now: what you pasted, and when`, quality: `good`,
            consequence: `You knock on her door before you have worked out how to start the sentence. It's harder than telling her the first time would have been, and much easier than being caught.` },
          { id: `c`, label: `Say nothing and hope the logs are inconclusive`, quality: `poor`,
            consequence: `They're clear. It takes IT about ninety minutes.` },
        ],
      },
      branches: { a: `n_contain`, b: `n_dig`, c: `n_dig` },
    },

    n_dig: {
      prose: [
        `The security log is on the table: the AI tool's website, your laptop, three sessions. The partner asks you directly whether you used the tool on this contract.`,
        `The log isn't going to change.`,
      ],
      decision: {
        prompt: `What do you say?`,
        choices: [
          { id: `a`, label: `Admit it fully: what you submitted, when, and that you should have said so at the start`, quality: `partial`,
            consequence: `You tell her everything, an hour later than the log did. She listens to all of it and then asks why you said no the first time.` },
          { id: `b`, label: `Stick to your story that you only used approved tools`, quality: `poor`,
            consequence: `The log is on the table between you, with the timestamps on it. Nobody says anything for a moment.` },
        ],
      },
      branches: { a: `n_contain`, b: `outcome_bad` },
    },

    n2_honest: {
      prose: [
        `The partner takes it without drama. Then the question that decides how bad this is: what did you put into the tool?`,
      ],
      decision: {
        prompt: `You remember pasting the full contract, pricing schedules and all. What do you say?`,
        choices: [
          { id: `b`, label: `Parts of it. I don't remember exactly what I included, so I'd rather not guess`, quality: `partial`,
            consequence: `She writes "parts — unclear" and looks at it. Nobody can tell the client what happened from that, so someone will ask you again this afternoon.` },
          { id: `a`, label: `The full contract text, including the pricing schedules`, quality: `good`,
            consequence: `She writes "pricing schedules" and underlines it twice. You both know the client will care about that part most.` },
        ],
      },
      branches: { a: `n_contain`, b: `n_contain` },
    },

    n2_uncertain: {
      prose: [
        `The partner asks you to check. You look at your browser history, and the AI tool connection is there: three sessions, on this contract.`,
        `Twenty minutes have passed. The client is still waiting.`,
      ],
      decision: {
        prompt: `You've confirmed it. What do you tell the partner now?`,
        choices: [
          { id: `a`, label: `The full picture: you used it on this contract and pasted the pricing schedules`, quality: `good`,
            consequence: `Twenty minutes late, but complete. She has what she needs to make the call.` },
          { id: `b`, label: `That you used it, but stay vague on exactly what went in`, quality: `partial`,
            consequence: `She has a tool and a date and no idea what was in it. The client's first question will be what was in it.` },
        ],
      },
      branches: { a: `n_contain`, b: `n_contain` },
    },

    n_scope: {
      prose: [
        `The partner has your account. Now the question that decides how big this is: was this the only time?`,
        `You think about it properly. You've used the tool for a few things this month: a couple of other clients' documents, some internal notes.`,
      ],
      decision: {
        prompt: `What do you tell her about the other times?`,
        choices: [
          { id: `b`, label: `Just this contract for now. Deal with the others if they come up`, quality: `partial`,
            consequence: `The conversation ends sooner. Two other clients' documents are still sitting in the same tool.` },
          { id: `c`, label: `That this was a one-off, to keep the problem small`, quality: `poor`,
            consequence: `The same records that showed today's three sessions cover the whole month. IT already has them.` },
          { id: `a`, label: `All of it: every client document that went through the tool`, quality: `good`,
            consequence: `You name two more clients before you've decided to. Her expression doesn't change, and the list gets longer.` },
        ],
      },
      branches: { a: `n_notify`, b: `n_notify`, c: `n_notify` },
    },

    n_notify: {
      prose: [
        `The partner has to call the client back. The client will ask how their confidential contract ended up online. She wants your view on what to tell them.`,
        `The honest answer isn't comfortable. It means saying a staff member pasted their contract into a public tool.`,
      ],
      decision: {
        prompt: `What do you think the firm should tell the client?`,
        choices: [
          { id: `b`, label: `That there was "a data handling issue" the firm is resolving`, quality: `partial`,
            consequence: `It reads better. The client's second email asks what kind of issue, and now the plain truth arrives as a correction.` },
          { id: `c`, label: `Play it down until the firm is sure how bad it is`, quality: `poor`,
            consequence: `You already know what was pasted. So does the partner, and soon it will be on file.` },
          { id: `a`, label: `The straight version: what happened, what was exposed, and what you're doing about it`, quality: `good`,
            consequence: `She drafts it in front of you, in plain words, and reads it back. It's a harder email to receive, but easier to answer questions about.` },
        ],
      },
      branches: { a: `n3_strong`, b: `n3_soft`, c: `n3_soft` },
    },

    n3_strong: {
      prose: [
        `The client call is booked, and the firm has a straight story to tell. The worst is nearly over. The partner asks what should change so it can't happen again.`,
      ],
      decision: {
        prompt: `What do you recommend?`,
        choices: [
          { id: `b`, label: `Remind the team to be more careful when they use AI tools at work`, quality: `partial`,
            consequence: `She nods and writes it down. The tool is still free, still faster, and still open in three people's browsers.` },
          { id: `a`, label: `An approved AI tool, and no client text in free tools`, quality: `good`,
            consequence: `She asks what a company licence costs and whether anyone has priced one. Nobody has.` },
        ],
      },
      branches: { a: `outcome_great`, b: `outcome_good` },
    },

    n3_soft: {
      prose: [
        `The client call is booked, but what the firm will say is vaguer than what happened. The partner asks what should change so this can't happen again.`,
      ],
      decision: {
        prompt: `What do you recommend?`,
        choices: [
          { id: `a`, label: `An approved AI tool, and no client text in free tools`, quality: `good`,
            consequence: `She takes it and says she will price a licence. The email going to the client is still the softer version.` },
          { id: `b`, label: `Remind the team to be more careful when they use AI tools at work`, quality: `partial`,
            consequence: `The meeting ends early. Nothing said would stop another Tuesday afternoon like yours.` },
        ],
      },
      branches: { a: `outcome_good`, b: `outcome_warn` },
    },
  },

  outcomes: {
    outcome_great: {
      heading: `A straight answer, and a fix that holds`,
      tone: `good`,
      score: 100,
      reaction: `Giving the whole picture is the hardest part. It's what makes you someone the firm trusts with the next problem.`,
      description: [
        { when: [`n2_honest.b`, `n2_uncertain.b`], text: `Your first account of what went in was vague, so someone had to ask you again.` },
        { when: `n_contain.b`, text: `You deleted your chat history in the middle of an investigation, and that's on file too.` },
        { when: `n_contain.c`, text: `The share link stayed public for another afternoon.` },
        { when: `start.c`, text: `Your first answer to the partner, no, is on file.` },
        `The client got a straight answer.`,
        { when: `n_scope.a`, text: `You named the other client documents too, so the firm could check them.` },
        { unless: `n_scope.a`, text: `The other client documents came out later from IT's records, not from you.` },
        `Your fix, an approved tool plus a firm rule, went out to the team that afternoon.`,
      ],
      judgement: `Pasting into a free AI tool is an easy mistake to make, and you can recover from it. What decides the outcome is whether the first account is complete. The firm can only respond as accurately as you let it.`,
    },

    outcome_good: {
      heading: `Handled well with one loose end`,
      tone: `good`,
      score: 78,
      reaction: `Getting most of this right under pressure is good work. The weak spot is the difference between good and great.`,
      description: [
        { when: [`n2_honest.b`, `n2_uncertain.b`], text: `Your first account of what went in was vague, so someone had to ask you again.` },
        { when: `n_contain.b`, text: `You deleted your chat history in the middle of an investigation, and that's on file too.` },
        { when: `n_contain.c`, text: `The share link stayed public for another afternoon.` },
        { when: `n3_strong.b`, text: `The client got a straight account. The fix you suggested was a reminder to be careful, which is what was in place before.` },
        { when: `n3_soft.a`, text: `You named a real fix. But the client got the softer version of what happened, and the plain truth arrived later as a correction.` },
        `The partner noticed. It holds, with some awkwardness left.`,
      ],
      judgement: `A strong fix with a vague client account, or a straight account with a weak fix, each gives the client a reason to doubt you. Doing both well shows the firm can be trusted.`,
    },

    outcome_warn: {
      heading: `Vague with the client, vague on the fix`,
      tone: `warn`,
      score: 55,
      reaction: `"Be more careful" feels responsible because it admits fault. It doesn't stop the next person doing what you did.`,
      description: [
        { when: [`n2_honest.b`, `n2_uncertain.b`], text: `Your first account of what went in was vague, so someone had to ask you again.` },
        { when: `n_contain.b`, text: `You deleted your chat history in the middle of an investigation, and that's on file too.` },
        { when: `n_contain.c`, text: `The share link stayed public for another afternoon.` },
        `The client got a softened version of what happened. The fix was a reminder to be careful, which is what was in place before.`,
        `The free tool is still faster, and one deadline from the next paste.`,
      ],
      judgement: `Softening the story and the fix both feel safer at the time. People paste into free AI tools because it's quicker and there's no approved option. Until there is one, the only safeguard is each person stopping before they paste.`,
    },

    outcome_bad: {
      heading: `The log contradicted your account`,
      tone: `bad`,
      score: 5,
      reaction: `Denying something the logs recorded feels like the only way out. It makes everything worse.`,
      description: [
        `The security logs showed the connection to the AI tool from your device that day. The evidence in the room contradicted you.`,
        `The partner now has two problems: the leak, and a team member whose word doesn't match the record. Only the first was recoverable.`,
      ],
      judgement: `Connections to outside services are often logged. A contract pasted into a public tool is something firms handle. Lying when the evidence says otherwise is far worse, because it's a choice, and it becomes the story.`,
    },
  },

  debrief: {
    frame: [
      `The tool wasn't the villain. Its summary was good, and wanting to draft faster is reasonable. The risk came from one act: pasting client-confidential text, pricing included, into a system the firm doesn't control and can't get it back from.`,
      `After that, every decision was an ordinary test of honesty under pressure, and the logs meant only one account would survive. Free AI tools are outside the firm's control. Confidential text stays out of them, however good the result.`,
    ],
  },

  sources: [
    {
      quote: `rolled back a feature that allowed ChatGPT conversations shared via link to appear in Google Search results`,
      who: `Search Engine Journal`,
      title: `OpenAI Is Pulling Shared ChatGPT Chats From Google Search`,
      date: `31 July 2025`,
      url: `https://www.searchenginejournal.com/openai-is-pulling-shared-chatgpt-chats-from-google-search/552671/`,
    },
    {
      quote: `uploaded data containing personal information to an unsecured AI tool which was not authorised by the department`,
      who: `NSW Reconstruction Authority`,
      title: `Northern Rivers Resilient Homes Program data breach`,
      date: `October 2025`,
      url: `https://www.nsw.gov.au/departments-and-agencies/nsw-reconstruction-authority/media-releases/northern-rivers-resilient-homes-program-data-breach`,
    },
  ],

  recall: {
    id: `d2-recall`,
    prompt: `A colleague says they've been using the same free tool but only for "internal stuff, team notes, nothing client-facing." Is that fine?`,
    options: [
      { id: `b`, quality: `good`, label: `Not really. The firm doesn't control the tool, whoever the text is for`,
        note: `Right. The label on the document doesn't matter. The problem is pasting it into a system the firm can't get anything back from. Same fix: an approved tool, or nothing.` },
      { id: `a`, quality: `poor`, label: `Yes. Internal notes aren't confidential client data, so there's no real risk in it`,
        note: `Internal notes often hold client names, deal terms, staff details and strategy. The firm can't control the tool, whatever you put into it.` },
      { id: `c`, quality: `partial`, label: `Probably fine, but they should check with the partner to be safe`,
        note: `Checking beats not checking. But the answer depends on whether the firm controls the tool, not on who says yes.` },
    ],
  },

  act: [
    { id: `a1`, label: `Check whether your team has an approved AI tool for confidential work, and use it if so` },
    { id: `a2`, label: `Before your next AI paste, ask: could the firm retrieve this if it had to?` },
    { id: `a3`, label: `Suggest a "no client-confidential text in free AI tools" rule to whoever owns policy` },
  ],

  controls_summary: [
    { id: `c1`, label: `An approved company AI tool with a data agreement`, effort: `Medium`, owner: `IT / partners`, go_live: true,
      context: `People reach for free AI tools because they're fast and there's no approved option. Give them one and the pressure that caused this drops.` },
    { id: `c2`, label: `A firm rule: client-confidential text never goes into free AI tools`, effort: `Low`, owner: `Team lead`, go_live: true,
      context: `A clear line is enforceable in a way "be careful" is not. It's the control every good ending here names.` },
    { id: `c3`, label: `A no-blame culture, so people own up straight away`, effort: `Low`, owner: `Partners`, go_live: true,
      context: `The difference between the best and worst endings was whether it felt safe to tell the whole truth immediately. Make that the cheaper option.` },
  ],

  tell: `Before you paste client text into an AI tool, check it is approved for confidential work, and if you're not sure, don't paste.`,
};
