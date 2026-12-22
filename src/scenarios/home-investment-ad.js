// home-investment-ad.js — An investment ad from a TV money presenter
// At Home. Four-beat schema (FREE_PRODUCT §4). Built 15 Dec 2026, the second
// pick of the broadened analysis of next scenarios (MIT subdomain 4.3,
// fraud, scams and targeted manipulation; investment scams are the largest
// scam loss in Australia, and AI-made videos of public figures now front
// many of them, per ASIC, July 2026).
//
// Per VISION, this is NOT a spot-the-deepfake scenario. People can't
// reliably tell a good fake video from a real one, so nothing turns on how
// the video looks. Every decision turns on the check that works either way:
// never invest from an ad, a video or a call; look the company up yourself on
// the regulator's register.
//
// INVENTED NAMES (F6). Bev Halloran, her show, Quorvex Capital, Leon and
// Terry are invented. No real person's face or voice is used or described as
// real; the "video" is a caption transcript, never an image. Domains are
// .example.
//
// The withdrawal fee in the last act is the standard ending of these scams
// (a "tax" or "release fee" to get money out); the twin is a genuine ad from
// your own super fund, where the same check gets you to yes.

export const scenario = {
  id: `home-investment-ad`,
  door: `home`,
  title: `An investment ad from a TV money presenter`,
  shelfLine: `A money presenter you've watched for years says in a video ad that she's put her own savings into a new platform.`,
  question: `Is an investment ad with a famous person in it real?`,
  hook: `A money presenter you trust says in a video ad that her savings earn 2.5% a month.`,
  determinacy: `clean`,

  regulatory_tags: [`jurisdiction-au`, `jurisdiction-global`],
  mit_subdomain: `mit-4.3`,

  coldOpen: [
    `Sunday night, scrolling on the couch. Your savings have sat in the bank all year earning almost nothing.`,
    `A video starts playing in your feed. It's Bev Halloran from the TV money show, in what looks like her studio.`,
    `She says she's put her own savings into a new platform.`,
  ],

  standing: null,
  authority: `You can click, search, look the company up, or scroll past. You can't tell from the video whether Bev ever said any of it.`,
  ending: `You find out who was behind the ad, how you could have checked in five minutes, and who else in your family saw it.`,

  begin: `Read the captions`,

  entry: `start`,

  nodes: {
    start: {
      prose: [
        `You've watched Bev on Tuesday nights for years. She's the one who told you to check your super fees.`,
      ],
      artefact: {
        type: `transcript`,
        caption: `The ad, with captions on`,
        source: `Sponsored video · Quorvex Capital`,
        duration: `0:58`,
        lines: [
          { time: `0:01`, speaker: `Bev Halloran`, text: `I get asked every week where I keep my own money. So I'll tell you.` },
          { time: `0:09`, speaker: `Bev Halloran`, text: `For the last year I've used a platform called Quorvex. It uses AI to trade for you.` },
          { time: `0:18`, speaker: `Bev Halloran`, text: `It's paid me a steady 2.5% every month. Every month, without fail.` },
          { time: `0:27`, speaker: `Bev Halloran`, text: `The banks don't want you to know about this, which is why I'm telling you here.` },
          { time: `0:38`, speaker: `Bev Halloran`, text: `You can start with just $250. They're only taking 500 new members this month.` },
          { time: `0:50`, speaker: `Bev Halloran`, text: `Tap the link, leave your number, and their team will call you.` },
        ],
        note: `The link under the video goes to quorvex-invest.example.`,
      },
      flags: {
        prompt: `Before you decide, tap anything in that ad that makes you stop and think.`,
        items: [
          { id: `face`, label: `It looks and sounds just like Bev`, matters: false, at: [0, 1] },
          { id: `return`, label: `2.5% a month, every month`, matters: true, at: [2] },
          { id: `sponsored`, label: `It's a paid ad from Quorvex, not from her show`, matters: true, at: [`source`] },
          { id: `year`, label: `She says she's used it for a year`, matters: false, at: [1] },
          { id: `secret`, label: `"The banks don't want you to know"`, matters: true, at: [3] },
          { id: `limit`, label: `Only 500 places this month`, matters: true, at: [4] },
          { id: `call`, label: `Leave your number and they'll call you`, matters: true, at: [5, `note`] },
        ],
        signsHead: `The warning signs`,
        neutralHead: `These don't prove the offer is real`,
        note: `The signs are about what's offered and how. How real it looks can be faked: a video of a well-known face can be made with AI. Looking the company up yourself works whether the video is real or not.`,
      },
      decision: {
        prompt: `What do you do?`,
        choices: [
          { id: `c`, label: `Search for Bev and the platform to see if it's real`, quality: `partial`,
            consequence: `Page one is full of results. Most of them are glowing.` },
          { id: `a`, label: `Tap the link and leave your number to find out more`, quality: `poor`,
            consequence: `The form asks for your name, mobile and email. It thanks you, and says Leon from the team will call.` },
          { id: `b`, label: `Look Quorvex up on ASIC's register yourself`, quality: `good`,
            consequence: `You type ASIC's website in yourself, not from a link, and search for the name.` },
        ],
      },
      branches: { a: `n2_callback`, b: `n2_register`, c: `n2_search` },
    },

    n2_search: {
      prose: [
        `There's a news story about Bev's "secret income" on a site that looks like a newspaper, and hundreds of five-star reviews.`,
        `Halfway down page two, someone on a forum says they put in $40,000 and can't get it out.`,
      ],
      artefact: {
        type: `document`,
        caption: `What the search turned up`,
        filename: `Search results: Bev Halloran Quorvex`,
        lines: [
          { text: `Bev Halloran reveals the income stream the banks tried to ban`, heading: true },
          `dailynewsroom.example · 3 days ago · "I was sceptical too," says the TV money expert.`,
          { text: `Quorvex reviews: 4.8 out of 5 from 2,310 reviews`, heading: true },
          `quorvex-reviews.example · "Paid out every month, like Bev said."`,
          { text: `Anyone else unable to withdraw from Quorvex?`, heading: true },
          `forum post · "Put in $40k. Now they want a fee to release it."`,
        ],
      },
      decision: {
        prompt: `One bad post against a news story and two thousand reviews. What do you do?`,
        choices: [
          { id: `b`, label: `Look Quorvex up on ASIC's register yourself`, quality: `good`,
            consequence: `You type ASIC's website in yourself, not from a link, and search for the name.` },
          { id: `a`, label: `The story and the reviews look solid. Sign up with $250.`, quality: `poor`,
            consequence: `You sign up on the website and pay $250 by card. A dashboard opens with your name on it.` },
        ],
      },
      branches: { a: `n3_dashboard`, b: `n2_register` },
    },

    n2_callback: {
      prose: [
        `Leon rings at nine the next morning. He's friendly, he knows the ad, and he says Bev is "a big supporter".`,
        `He suggests you start with $250 "just to see how it works", and texts you a link to set up your account.`,
      ],
      decision: {
        prompt: `Leon is waiting on the line. What do you say?`,
        choices: [
          { id: `a`, label: `Put in the $250 to try it`, quality: `poor`,
            consequence: `You pay by card while he's on the line. He talks you through the dashboard.` },
          { id: `c`, label: `Ask him for the company's licence number`, quality: `partial`,
            consequence: `He reads it out straight away, without a pause, and says you're welcome to check it.` },
          { id: `b`, label: `Tell him you'll check first, and hang up`, quality: `good`,
            consequence: `He says the places are filling fast. You hang up anyway, and look Quorvex up on ASIC's register.` },
        ],
      },
      branches: { a: `n3_dashboard`, b: `n2_register`, c: `n2_register` },
    },

    n2_register: {
      prose: [
        { when: [`n2_callback.c`], text: `You look the number up on ASIC's register yourself. It belongs to a real company in Brisbane with a different name. Scammers borrow real numbers.` },
        `Quorvex is missing from the register of licensed companies, and it's on the regulator's investor alert list, added three weeks ago.`,
        `It took five minutes. Whatever the video showed, Quorvex has no licence to take your money.`,
      ],
      decision: {
        prompt: `You're not putting money in. What about the ad?`,
        choices: [
          { id: `b`, label: `Comment under the ad to warn people`, quality: `partial`,
            consequence: `Your comment is gone within the hour. Theirs are still there.` },
          { id: `c`, label: `Scroll past. You didn't fall for it.`, quality: `partial`,
            consequence: `It's in your feed again on Tuesday, and on Wednesday.` },
          { id: `a`, label: `Report the ad to the platform and to Scamwatch`, quality: `good`,
            consequence: `It takes three minutes. The ad is still up two days later, but now it's in the system.` },
        ],
      },
      branches: { a: `n_terry`, b: `n_terry`, c: `n_terry` },
    },

    n3_dashboard: {
      prose: [
        `Two weeks later the dashboard says your $250 is now $312. Leon rings to say well done.`,
        `To get the "premium" returns Bev talks about, he says, you need to put in $10,000 by Friday.`,
      ],
      decision: {
        prompt: `$312 on the screen. What do you do?`,
        choices: [
          { id: `b`, label: `Put in the $10,000. It's working.`, quality: `poor`,
            consequence: `You move it from your savings that afternoon. The dashboard updates within minutes.` },
          { id: `a`, label: `Try to take out the $312 first`, quality: `good`,
            consequence: `You press "withdraw". A message says your request is being processed.` },
        ],
      },
      branches: { a: `n4_fee`, b: `outcome_lost_big` },
    },

    n4_fee: {
      prose: [
        `Leon rings back. Before they can release your $312, you need to pay $600 in "capital gains tax".`,
        `Tax doesn't work like that. You don't pay it to the company holding your money to get your money out.`,
      ],
      decision: {
        prompt: `$600 to get $312 back. What do you do?`,
        choices: [
          { id: `b`, label: `Pay the $600 so you can get your money out`, quality: `poor`,
            consequence: `You pay it. Three days later there's a "processing fee" as well.` },
          { id: `a`, label: `Stop paying, ring your bank's fraud line, and report it`, quality: `good`,
            consequence: `The bank blocks the card and starts a dispute for the $250. They tell you Quorvex is on the regulator's alert list.` },
        ],
      },
      branches: { a: `outcome_got_out`, b: `outcome_lost_big` },
    },

    n_terry: {
      prose: [
        `At lunch the next Sunday, your uncle Terry is in a good mood. He's in Quorvex. He put in $20,000 after seeing Bev's ad, and it's up 12%.`,
        `He shows you the dashboard on his phone.`,
      ],
      decision: {
        prompt: `What do you say to Terry?`,
        choices: [
          { id: `c`, label: `Say nothing. It's his money, and it's going up.`, quality: `poor`,
            consequence: `You pass the potatoes. He tells the table about it twice more.` },
          { id: `b`, label: `Tell him straight that it's a scam`, quality: `partial`,
            consequence: `He goes quiet, then says he can see his money right there. He says he'll take some out to prove you wrong.` },
          { id: `a`, label: `Show him the regulator's warning, and ask him to try taking some money out`, quality: `good`,
            consequence: `He reads it twice. Then he presses "withdraw" on $5,000, to see.` },
        ],
      },
      branches: { a: `n_terry_fee`, b: `n_terry_fee`, c: `outcome_terry_alone` },
    },

    n_terry_fee: {
      prose: [
        `Terry rings on Tuesday. Before they release anything, Quorvex wants 15% of his balance in "tax" first: $3,360.`,
        `He's angry and embarrassed, and he still half wants to pay it.`,
      ],
      decision: {
        prompt: `What do you tell him?`,
        choices: [
          { id: `b`, label: `Help him pay it, so he can get the $22,400 out`, quality: `poor`,
            consequence: `He pays the $3,360. The next email asks for a "release fee".` },
          { id: `c`, label: `Tell him to wait and see if they drop the fee`, quality: `poor`,
            consequence: `He waits. Leon rings every day with a new deadline.` },
          { id: `a`, label: `Don't pay. Ring his bank's fraud line together, then report it.`, quality: `good`,
            consequence: `You sit with him for the call. The bank stops the payment he'd set up and opens a case.` },
        ],
      },
      branches: { a: `outcome_caught`, b: `outcome_terry_paid`, c: `outcome_terry_waited` },
    },
  },

  outcomes: {
    outcome_caught: {
      heading: `Five minutes on the register, and Terry stopped paying`,
      tone: `good`,
      score: 100,
      reaction: `Telling your uncle his money is gone is a hard conversation. You had it with the warning in your hand.`,
      description: [
        `You checked the register before any money moved, and Quorvex was on the alert list.`,
        { when: `start.a`, text: `Quorvex still has your name, mobile and email from the form. Don't take their calls.` },
        `Terry's $20,000 may not come back. But he didn't pay the $3,360, and the bank is on it.`,
      ],
      judgement: `The video was built so you couldn't tell. The check didn't need you to: a company that takes investments needs a licence, and the register shows it. The fee to withdraw is how these scams end.`,
    },

    outcome_terry_waited: {
      heading: `Your money stayed put, and Terry is still waiting`,
      tone: `warn`,
      score: 55,
      reaction: `Waiting sounds cautious. To Leon it sounds like a customer still in play.`,
      description: [
        `Your money never moved.`,
        { when: `start.a`, text: `Quorvex still has your name, mobile and email from the form. Don't take their calls.` },
        `Terry is still taking Leon's calls, each with a new deadline. Every day he waits is a day the bank can't act on it.`,
      ],
      judgement: `A fee to release your own money means it's a scam. Don't wait for it to drop. Ring the bank's fraud line straight away and report it.`,
    },

    outcome_got_out: {
      heading: `$250 lost, and $10,000 kept`,
      tone: `warn`,
      score: 60,
      reaction: `Testing the withdrawal before putting in more was the smart move, even though the money was already in.`,
      description: [
        `You trusted the ad enough to put in $250. The bank may get some of it back.`,
        `When they asked for a fee to get it out, you stopped, and the $10,000 stayed in your savings.`,
      ],
      judgement: `Check before any money moves: the register takes five minutes, and it works on the first day. A fee to withdraw is the sign it was never an investment.`,
    },

    outcome_terry_alone: {
      heading: `Your money stayed put. Terry's on his own.`,
      tone: `bad`,
      score: 30,
      reaction: `It's his money, and nobody likes telling a relative they've been fooled.`,
      description: [
        `You knew Quorvex was on the alert list. Terry didn't.`,
        { when: `start.a`, text: `Quorvex still has your name, mobile and email from the form. Don't take their calls.` },
        `When the "tax" to withdraw arrives, he'll face it alone, and he may well pay it.`,
      ],
      judgement: `These ads run for weeks and reach whole families. Showing someone the regulator's warning gives them something to check for themselves, which works better than your opinion.`,
    },

    outcome_terry_paid: {
      heading: `Terry paid the fee, and then another`,
      tone: `bad`,
      score: 25,
      reaction: `Paying to get $22,400 back feels like the only way to rescue it.`,
      description: [
        `The $3,360 "tax" led straight to a "release fee".`,
        { when: `start.a`, text: `Quorvex still has your name, mobile and email from the form. Don't take their calls.` },
        `Nothing has come out, and nothing will. The bank can do less the longer it goes.`,
      ],
      judgement: `A fee to release your own money is the last stage of the scam, not a way out of it. Stop paying, ring the bank's fraud line, and report it.`,
    },

    outcome_lost_big: {
      heading: `The numbers on the dashboard weren't real`,
      tone: `bad`,
      score: 10,
      reaction: `The dashboard showed your money growing, and that's what it was built to do.`,
      description: [
        { when: [`n3_dashboard.b`], text: `You moved $10,000 from your savings. A week later the dashboard stopped loading and Leon's number rang out.` },
        { when: [`n4_fee.b`], text: `You paid $600 to release $312, then a "processing fee". None of it came back.` },
        `The numbers were made up from the start.`,
      ],
      judgement: `Never invest from an ad, a video or a call. Look the company up on the regulator's register yourself, before any money moves. If it isn't there, walk away.`,
    },
  },

  debrief: {
    frame: [
      `Everything in the ad was built for trust. There was a face you know and a small first step. The video was likely made with AI, and nothing in it would have told you.`,
      `The check doesn't depend on the video. Anyone offering investments in Australia needs a licence, or to be authorised by someone who has one, and ASIC's register shows it. If the company isn't there, walk away. Being there doesn't make it a good investment.`,
    ],
  },

  // The claims about fake celebrity endorsements and the licence check,
  // with the primary source and its exact words (fetched 15 Dec 2026).
  sources: [
    {
      quote: `scammers are increasingly using fake celebrity endorsements of prominent economists and financial commentators`,
      who: `Australian Securities and Investments Commission (ASIC)`,
      title: `ASIC warning: Pump and dump scammers intensify use of fake celebrity endorsements (26-157MR)`,
      date: `July 2026`,
      url: `https://asic.gov.au/about-asic/news-centre/find-a-media-release/2026-releases/26-157mr-asic-warning-pump-and-dump-scammers-intensify-use-of-fake-celebrity-endorsements`,
    },
    {
      quote: `Use website address information on the Professional Register Search to verify legitimate Australian financial services licensees.`,
      who: `Australian Securities and Investments Commission (ASIC)`,
      title: `ASIC warning: Pump and dump scammers intensify use of fake celebrity endorsements (26-157MR)`,
      date: `July 2026`,
      url: `https://asic.gov.au/about-asic/news-centre/find-a-media-release/2026-releases/26-157mr-asic-warning-pump-and-dump-scammers-intensify-use-of-fake-celebrity-endorsements`,
    },
    {
      quote: `In Australia, companies or people offering investments must have an AFS licence or be authorised by someone who does.`,
      who: `Moneysmart, ASIC`,
      title: `Check before you invest`,
      date: `Read 22 December 2026`,
      url: `https://moneysmart.gov.au/check-and-report-scams/check-before-you-invest`,
    },
  ],

  recall: {
    id: `home-investment-ad-recall`,
    prompt: `A friend messages you on social media: she doubled her money on a crypto platform in a month, and sends you the link. What do you do first?`,
    options: [
      { id: `b`, quality: `partial`, label: `Ask her how she found it`,
        note: `Fair to ask, but her account could have been taken over, and a friend who's been fooled will sound sure too.` },
      { id: `a`, quality: `poor`, label: `Try a small amount, since she's a friend`,
        note: `A small first deposit is exactly how these start, and a friend's name is the new celebrity face.` },
      { id: `c`, quality: `good`, label: `Look the platform up on the register yourself, and ring her on her number`,
        note: `Yes. The register shows whether the platform is licensed, and a call tells you whether it's really her. Neither needs you to judge the link.` },
    ],
  },

  // The benign twin: a genuine ad. The same check gets you to yes, which is
  // what separates judgement from refusing every ad.
  recallTwin: {
    id: `home-investment-ad-twin`,
    prompt: `An ad from your own super fund invites members to a free online talk about retiring, with the fund's own staff. What do you do?`,
    options: [
      { id: `a`, quality: `poor`, label: `Tap the ad and register. It's your fund.`,
        note: `It was real this time. But tapping through from an ad is the habit Quorvex relied on.` },
      { id: `c`, quality: `good`, label: `Log in to your fund's website yourself and find the talk there`,
        note: `Yes. It's there, so you book it. Going in your own way is how you get to yes.` },
      { id: `b`, quality: `partial`, label: `Ignore it. Any money ad could be a fake.`,
        note: `It feels safe, and you miss a free talk from your own fund. Check your own way, then say yes.` },
    ],
  },

  act: [
    { id: `a1`, label: `Bookmark ASIC's register search, so you never reach it from a link` },
    { id: `a2`, label: `Tell one older relative: a famous face in an investment ad proves nothing` },
    { id: `a3`, label: `Report the next investment ad with a famous face in it` },
  ],

  controls_summary: [
    { id: `c1`, label: `Look the company up on the register yourself`, effort: `Low`, owner: `You`, go_live: true,
      context: `It takes five minutes and doesn't depend on judging the video, the reviews or the person on the phone.` },
    { id: `c2`, label: `Treat a fee to withdraw as the end of the story`, effort: `Low`, owner: `You`, go_live: true,
      context: `Real investments don't charge tax up front to release your money. Stop, ring the bank's fraud line and report it.` },
    { id: `c3`, label: `Tell the people who saw the same ad`, effort: `Low`, owner: `You`, go_live: true,
      context: `The same ad reaches whole families. The regulator's warning, shown not told, is what changed Terry's mind.` },
  ],

  tell: `Never invest from an ad, a video or a call. Look the company up yourself on the financial regulator's register first, and walk away if it isn't there.`,
};
