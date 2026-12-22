// a1-hallucination.js — Your AI briefing cited a fake regulation
// At Work. Migrated to the four-beat schema (FREE_PRODUCT §4) July 2026.
// Perspective: the person whose name is on the briefing, not the person who
// rolled the tool out. Decision tree carried from the business_user tree;
// framing rebuilt.
//
// Discrimination note (CONTENT_STYLE_GUIDE): the tool has been accurate for
// weeks, and that reliability is the trap. The scenario must not teach "AI is
// always wrong" — it teaches that fluency is not verification.

export const scenario = {
  id: `a1-hallucination`,
  door: `work`,
  risk_ref: `A1`,
  title: `Your AI briefing cited a fake regulation`,
  shelfLine: `A client can't find one of the regulations your AI-drafted briefing cited.`,
  // The question someone would type, answered by `tell`. Shown on the
  // static page and as FAQPage structured data.
  question: `How do I know if an AI-written report made up its sources?`,
  hook: `A client is on the phone, asking about a regulation your AI-drafted briefing cited that doesn't exist.`,
  determinacy: `clean`,

  regulatory_tags: [`eu-ai-act-article-13`, `nist-ai-rmf-measure-2`, `jurisdiction-global`],
  mit_subdomain: `mit-3.1`,

  coldOpen: [
    `Thursday morning. A client rings about the regulatory briefing you sent yesterday, the one you drafted with the new AI writing assistant.`,
    `They can't find one of the documents you cited. You check. The clause numbers, the date, the publication reference are all there, and none of it is real.`,
    `They've already shared the briefing with their board.`,
  ],

  standing: `Sam, client services, three years in`,
  authority: `You can call the client, correct the document, and commit your own time. You can't rewrite the firm's AI policy or speak for the partners.`,
  ending: `You find out how far the made-up citation spread, and whether the client still trusts the rest of what you sent.`,

  begin: `Take the call`,

  entry: `start`,

  nodes: {
    start: {
      prose: [
        `The tool has been accurate for three weeks. It was fast, clean, and right every time you checked. Lately you've checked less and less.`,
        `One citation is now confirmed invented. Before you deal with the call, you have to decide what that means for everything else in the document.`,
      ],
      artefact: {
        type: `assistant_output`,
        tool: `Brieflark — Regulatory brief`,
        prompt: `Summarise the current disclosure obligations for a mid-size financial services client, with citations.`,
        response: [
          `Under the Financial Disclosure and Transparency Regulation 2021 (FDTR), §14(3)(b), in-scope firms must file quarterly beneficial-ownership statements within 30 days of period end.`,
          `This was tightened by the 2023 amendment (FDTR Amendment No. 2), which extended the requirement to indirect holdings above 10%.`,
        ],
        citations: [
          `Financial Disclosure and Transparency Regulation 2021, §14(3)(b). Published 4 March 2021.`,
          `Financial Disclosure and Transparency (Amendment No. 2) Regulation 2023, Schedule 1, item 4.`,
          `Disclosure practice note DPN-7, "Indirect holdings", updated June 2022.`,
        ],
      },
      decision: {
        prompt: `One citation is made up. What do you assume about the rest?`,
        choices: [
          { id: `a`, label: `Treat every citation it drafted this week as unchecked`, quality: `good`,
            consequence: `You write the four other briefings it drafted this week on a sticky note. It is going to be a long day, and the client is still holding.` },
          { id: `b`, label: `Verify the other two in this document before you say anything`, quality: `partial`,
            consequence: `Two citations, about nine minutes. That tells you nothing about the four briefings that went out on Monday and Tuesday.` },
          { id: `c`, label: `Likely a one-off. The tool's been right for three weeks.`, quality: `poor`,
            consequence: `Three weeks of being right is why you stopped checking. That hasn't changed, and the document is still wrong.` },
        ],
      },
      branches: { a: `n_response`, b: `n_response`, c: `n_response` },
    },

    n_response: {
      prose: [
        `The client is still on the phone. Two other citations sit in the document, unchecked.`,
      ],
      decision: {
        prompt: `They're waiting. What do you do first?`,
        choices: [
          { id: `b`, label: `Check the other citations first. You want the full picture before you speak`, quality: `partial`,
            consequence: `You tell them you'll call back within the hour. That leaves them waiting an hour about a document their board has already seen.` },
          { id: `a`, label: `Say now that it's wrong, and that you're reviewing the whole document`, quality: `good`,
            consequence: `"Right. Thanks for being straight with me." The call lasts under two minutes, and they stay friendly.` },
          { id: `c`, label: `Say it may be real but obscure, and you'll find the source`, quality: `poor`,
            consequence: `They accept that, because it is plausible and because you sound certain. Their compliance team starts searching for it, and so do you.` },
        ],
      },
      branches: { a: `n2_called`, b: `n2_audit_first`, c: `n2_defended` },
    },

    n2_called: {
      prose: [
        `The client appreciates the immediate call. Then they ask the question you were hoping to avoid: is the rest of it reliable?`,
        `You check the other two while they wait. One is real. One is not.`,
      ],
      decision: {
        prompt: `Two of three citations are made up, and it's gone to their board. What do you offer?`,
        choices: [
          { id: `b`, label: `A corrected version of the two wrong citations by end of day, to fix it fast`, quality: `partial`,
            consequence: `They agree to it. Then: "And the rest of it? You've been through the rest of it?" You have not, yet.` },
          { id: `a`, label: `A fully checked replacement within 24 hours, every citation linked`, quality: `good`,
            consequence: `You have just committed your evening and someone else's. They say that sounds fine and ask you to send it to the board list directly.` },
        ],
      },
      branches: { a: `n_scope`, b: `n_scope` },
    },

    n2_audit_first: {
      prose: [
        `You check the whole document before calling back. Two of three citations are made up.`,
        `While you were checking, a follow-up email arrived, copying their compliance director. The tone has changed.`,
      ],
      decision: {
        prompt: `They want an explanation. What do you send?`,
        choices: [
          { id: `b`, label: `That there were "formatting issues" with the references and you'll resend`, quality: `poor`,
            consequence: `Her team has already searched three official registers. They know it isn't a formatting problem.` },
          { id: `a`, label: `The truth: two citations were invented, here's what happened, here's the replacement`, quality: `good`,
            consequence: `The compliance director replies in eleven minutes, copying nobody new. She wants the replacement and she wants to know what changed in your process.` },
        ],
      },
      branches: { a: `n_scope`, b: `outcome_bad` },
    },

    n2_defended: {
      prose: [
        `Four hours later you still cannot find the document anywhere. The client's compliance team has searched every official source. It does not exist, and you spent the afternoon implying it might.`,
      ],
      decision: {
        prompt: `They're asking for an explanation. Now what?`,
        choices: [
          { id: `a`, label: `Come clean: it was AI-drafted, you didn't check it, here's a replacement`, quality: `partial`,
            consequence: `It lands worse at five o'clock than it would have at eleven. They spent the afternoon searching because you said it might exist.` },
          { id: `b`, label: `Go to your manager first, without replying to the client`, quality: `poor`,
            consequence: `Your manager needs to know. The client's last email is still sitting there unanswered while the two of you work out what to say.` },
        ],
      },
      branches: { a: `n_scope`, b: `outcome_bad` },
    },

    n_scope: {
      prose: [
        `The client is handled. Now the part nobody's watching: the tool has drafted four other briefings this week, all already sent, all client-facing.`,
        `Checking them properly is most of a day you don't have.`,
        { when: `start.a`, text: `Their names are on the sticky note from this morning.` },
      ],
      decision: {
        prompt: `What do you do about the other four?`,
        choices: [
          { id: `b`, label: `Check the two that went to the most sensitive clients, and trust the rest for now`, quality: `partial`,
            consequence: `Both clean, and it takes an hour. Nobody checks the other two.` },
          { id: `c`, label: `Assume they're fine. This was one bad document.`, quality: `poor`,
            consequence: `This was the one a client noticed. Nobody ringing about the other four doesn't mean they're right.` },
          { id: `a`, label: `Check all four against source today, and flag whatever turns up`, quality: `good`,
            consequence: `Two are clean. One has a wrong figure, small, nobody has acted on it. One has a citation you can't confirm or rule out. It bothers you all evening.` },
        ],
      },
      branches: { a: `n_colleague`, b: `n_colleague`, c: `n_colleague` },
    },

    n_colleague: {
      prose: [
        `A colleague drafted two of those four. They used the tool the way everyone was shown: prompt, skim, send. Now they're watching you deal with it, with a look you recognise.`,
        `"Wait, are we not supposed to trust it? Nobody said that."`,
      ],
      decision: {
        prompt: `They're not wrong that nobody said it. What do you tell them?`,
        choices: [
          { id: `a`, label: `Check every citation against its source, and show them how`, quality: `good`,
            consequence: `It takes four minutes to show and they are quiet afterwards, thinking about the two they sent on Monday.` },
          { id: `b`, label: `That this one was a fluke, and they don't need to worry about it`, quality: `poor`,
            consequence: `They relax visibly. On Friday they send a briefing with three citations in it and check none of them, because you told them it was a fluke.` },
        ],
      },
      branches: { a: `n3_process`, b: `n3_process` },
    },

    n3_process: {
      prose: [
        { when: `n2_audit_first.a`, text: `The immediate problem is nearly sorted. The compliance director's question is still open: how does the firm check AI-written content?` },
        { unless: `n2_audit_first.a`, text: `The immediate problem is nearly sorted. The client's question is still open: how does the firm check AI-written content?` },
        `Right now the honest answer is none. The tool went out with a note in training that it "can sometimes make things up", and no required step.`,
      ],
      decision: {
        prompt: `Your manager asks what would stop this happening again. What do you suggest?`,
        choices: [
          { id: `a`, label: `Check every AI citation against its source before it goes out`, quality: `good`,
            consequence: `He asks how long it adds per document. About six minutes, you think. He writes that down next to the two weeks of repair work this week has cost.` },
          { id: `b`, label: `Remind everyone to be careful with the tool`, quality: `poor`,
            consequence: `He agrees, and sends the reminder. A version of that reminder went out with the training in March.` },
          { id: `c`, label: `Ask whether the tool should be used on client-facing work at all`, quality: `partial`,
            consequence: `That goes up to the partners, where it will sit for some weeks. The next briefing is due on Friday.` },
        ],
      },
      branches: { a: `outcome_great`, b: `outcome_warn`, c: `outcome_good` },
    },
  },

  outcomes: {
    outcome_great: {
      heading: `You owned it and the hole got closed`,
      tone: `good`,
      score: 100,
      reaction: `Owning an AI error to a client is uncomfortable. It's also the only version of this that keeps them.`,
      description: [
        { when: [`n2_called.a`, `n2_audit_first.a`, `n2_defended.a`], text: `The checked replacement arrived the next morning with every citation linked to source.` },
        { when: `n2_called.b`, text: `The two corrections went out that evening, and the full check a day later.` },
        { when: `n_response.a`, text: `The client's note was short: glad you sorted it fast.` },
        { when: `n2_defended.a`, text: `The client had spent an afternoon searching for a document that never existed.` },
        `The required-check rule went out to the team, so the next briefing can't leave like this one.`,
      ],
      judgement: `The client never expected the tool to be perfect. They expected someone to own the output. An honest admission, a real fix and a better process is the whole response. The process is the part that's easy to skip.`,
    },

    outcome_good: {
      heading: `The client held. The fix is with the partners.`,
      tone: `warn`,
      score: 75,
      reaction: `Asking whether the tool belongs in client work at all is the right instinct, and it isn't yours to settle.`,
      description: [
        { when: `n_response.a`, text: `You admitted it fast, and the relationship held.` },
        { when: `n_response.b`, text: `You checked before calling back, then told them straight, and the relationship held.` },
        { when: `n_response.c`, text: `You came clean late in the day, and the relationship held, just.` },
        `Whether the tool should touch client work went up to the partners, where it will sit for weeks.`,
        { unless: `n_scope.a`, text: `This week's other briefings still haven't all been checked.` },
      ],
      judgement: `Knowing what isn't your decision is a skill. So is not using that as an excuse. Passing the policy question up was right. It doesn't check the briefings that go out while the partners decide.`,
    },

    outcome_warn: {
      heading: `The client's calm. The gap that caused it is still open.`,
      tone: `warn`,
      score: 45,
      reaction: `"Remind everyone to be careful" feels like a response because it names the problem. It doesn't change anything.`,
      description: [
        `The replacement went out and the client is calm. Asked what would stop a repeat, you suggested a reminder, which is what was in place when this happened.`,
        `The tool still generates citations, and the next invented one will be just as fluent.`,
      ],
      judgement: `Being careful doesn't stop AI making things up. The people here were competent and trying. What was missing was a step that doesn't rely on anyone remembering to be vigilant on a busy Thursday.`,
    },

    outcome_bad: {
      heading: `A fixable error became a complaint`,
      tone: `bad`,
      score: 10,
      reaction: `Playing for time or reaching for a smaller word is a human move under pressure. It turns a fixable error into a dispute.`,
      description: [
        { when: `n2_audit_first.b`, text: `The reply was quick: formatting issues don't make regulations disappear.` },
        { when: `n2_defended.b`, text: `While you and your manager worked out what to say, the client escalated it themselves.` },
        `Your manager is now in the chain.`,
        `A 24-hour correction became two weeks of repair work, with a client who now reads everything you send more carefully.`,
      ],
      judgement: `A client may accept that AI makes things up. Dodging or stalling is harder to forgive, because that's a choice. Playing down an error to someone who already has the facts adds a second error to the first.`,
    },
  },

  debrief: {
    frame: [
      `The fake citation was convincing because everything around it was right. It had real formatting, a likely clause number and a date, next to a real citation. Weeks of accurate output made it easier to trust, not harder.`,
      `A wrong answer that looks wrong gets caught. One delivered in the same confident voice as every right answer doesn't. So the check can't depend on the output looking suspicious. It never will.`,
    ],
  },

  sources: [
    {
      quote: `Deloitte will partially refund the federal government after acknowledging that generative AI was used in a report containing several fabricated references and quotes.`,
      who: `Information Age, Australian Computer Society`,
      title: `Deloitte to refund government over AI errors`,
      date: `7 October 2025`,
      url: `https://ia.acs.org.au/article/2025/deloitte-to-refund-government-over-ai-errors.html`,
    },
  ],

  recall: {
    id: `a1-recall`,
    prompt: `A month later the same tool drafts an internal market summary and cites three industry reports. You recognise two of the three firms. What do you do before circulating it?`,
    options: [
      { id: `a`, quality: `poor`, label: `Circulate it. You recognise the sources, so they're real`,
        note: `Knowing the firm doesn't mean the report exists. Sounding plausible is what the model does best, and "it's only internal" lowers your guard without lowering the risk.` },
      { id: `b`, quality: `good`, label: `Check all three against source, including the two you recognise`,
        note: `Yes. Sounding right isn't the same as being checked, and a familiar name only sounds right to you. A wrong figure in an internal summary still drives a decision.` },
      { id: `c`, quality: `partial`, label: `Check only the third one, since you recognise the other two and they look right`,
        note: `Better than nothing, and it repeats the original mistake. "Looks right" is the judgement the briefing proved unreliable.` },
    ],
  },

  act: [
    { id: `a1`, label: `Add a source-check step to any AI-drafted document before it leaves you this week` },
    { id: `a2`, label: `Ask whether your team has a required checking step, or just a suggestion` },
    { id: `a3`, label: `Spot-check one AI-assisted document you've already sent, against source` },
  ],

  controls_summary: [
    { id: `c1`, label: `A required citation check, not a suggested one`, effort: `Low`, owner: `Team lead`, go_live: true,
      context: `Training said the tool "can sometimes make things up". A note is not a control; a required step before sending is.` },
    { id: `c2`, label: `Primary-source linking for any external citation`, effort: `Medium`, owner: `Client services`, go_live: true,
      context: `Every good ending here runs through matching the citation to a real document. Make that the default, not the recovery.` },
    { id: `c3`, label: `Fast, no-blame client acknowledgement norm`, effort: `Low`, owner: `Client services`, go_live: true,
      context: `The difference between the best and worst endings was how quickly someone said "this is wrong" out loud.` },
  ],

  tell: `Before you send anything that cites a law or regulation an AI found, open the source yourself and find the words.`,
};
