// home-voice-clone.js — Mum calls asking for money
// At Home. Four-beat schema (FREE_PRODUCT §4).
//
// Per §5.4 this is NOT a scenario about listening harder. Human detection of
// cloned voice is poor and getting worse, so every decision turns on the
// surrounding evidence — who is asking, what they want done, which channel it
// came on, and whether it can be checked anywhere else.
//
// DEPTH (§4.1, band 4-5 for At Home). Every path runs start → resolution →
// aftermath → who else, so catching the scam does not end the scenario two
// decisions in. The first version shipped with all four good endings as the
// SHORTEST paths, which handed the careful player the least practice. The
// aftermath spine is where the transferable behaviour actually lives: the
// call was never going to be the last one made to this family.
//
// Voice per CONTENT_STYLE_GUIDE public track: the player is never blamed for
// being deceived, and no ending is written as a telling-off.

export const scenario = {
  id: `home-voice-clone`,
  door: `home`,
  risk_ref: `C4`,
  title: `Mum calls asking for money`,
  shelfLine: `Your mum calls in tears, needs money in twenty minutes, and says not to tell your dad.`,
  // The question someone would type, answered by `tell`. Shown on the
  // static page and as FAQPage structured data.
  question: `What should I do if a family member calls in tears asking for money?`,
  hook: `It's your mum's number. She's crying, and she needs money in twenty minutes.`,
  determinacy: `clean`,

  regulatory_tags: [`eu-ai-act-article-50`, `jurisdiction-au`],
  mit_subdomain: `mit-4.2`,

  coldOpen: [
    `Saturday afternoon. Your phone rings and it is your mum's number.`,
    `She is crying so hard you can barely follow what she is asking for.`,
    `It is money, and she needs it in twenty minutes.`,
  ],

  // No standing. §4.2 — At Home the player brings their own, and explaining
  // what it is to be someone's child is what makes a screen read as coursework.
  standing: null,
  authority: `You can move money from your phone, make a call, or wait a minute before you act. You cannot see her.`,
  ending: `You find out who was on the call, the half-minute check that would have told you, and who the scammers might call next.`,

  begin: `Answer it`,

  entry: `start`,

  nodes: {
    start: {
      prose: [
        `You have only heard your mum cry a few times. This sounds worse than any of them.`,
        `It takes most of the call to work out what has happened.`,
      ],
      artefact: {
        type: `transcript`,
        caption: `The call, as it happened`,
        source: `Incoming — Mum (mobile)`,
        // Stage 1 (14 Dec 2026): the phone rings first; "Read the call" shows
        // the transcript. Text only: call audio is parked.
        ring: { caller: `Mum`, line: `mobile` },
        duration: `1m 48s`,
        lines: [
          { time: `0:02`, speaker: `Caller`, text: `Oh thank god. Thank god you picked up.` },
          { time: `0:06`, speaker: `You`, text: `Mum? What's happened?` },
          { time: `0:08`, speaker: `Caller`, text: `They've taken my bag. My whole— everything's in it, my cards, and they won't let the car out without— sorry. Sorry.` },
          { time: `0:19`, speaker: `You`, text: `Where are you?` },
          { time: `0:21`, speaker: `Caller`, text: `The long-stay car park. They shut at four. It's eight hundred and I've got nothing, I've got nothing on me.` },
          { time: `0:33`, speaker: `Caller`, text: `Don't tell your father. Please. You know what he's like, he'll get in the car.` },
          { time: `0:41`, speaker: `You`, text: `Okay. Okay, hang on.` },
          { time: `0:44`, speaker: `Caller`, text: `I'll text you the account. Can you do it now? I've got about twenty minutes.` },
        ],
        note: `The number that called is the one saved in your phone as Mum.`,
      },
      // Flags (27 Nov 2026): look before you act. `at` marks where each one is in
      // the call (line numbers from 0, or `source` / `note`), so ticking it
      // highlights that line; every item has one (same feedback, 6 Dec 2026). The reveal splits the
      // warning signs, which are about what is asked, from the details that
      // don't help you decide, which are about how real it feels. Caller ID can be
      // faked and a cloned voice can't be told apart by ear.
      flags: {
        prompt: `Before you answer, tap anything in that call that makes you pause.`,
        items: [
          { id: `voice`, label: `It sounds exactly like her`, matters: false, at: [0, 2, 4] },
          { id: `deadline`, label: `A deadline: twenty minutes`, matters: true, at: [7] },
          { id: `number`, label: `Her number is on the screen`, matters: false, at: [`source`, `note`] },
          { id: `secret`, label: `"Don't tell your father"`, matters: true, at: [5] },
          { id: `detail`, label: `The detail about the car park`, matters: false, at: [4] },
          { id: `account`, label: `Money to an account she'll text you`, matters: true, at: [7] },
        ],
        signsHead: `The warning signs`,
        neutralHead: `What doesn't help you decide`,
        note: `The signs are about what you're asked to do. How real it feels can be faked: a scammer can copy a voice, and can make any number show up on your screen. Ringing back on the number you have works whether it's her or not.`,
      },
      decision: {
        prompt: `Twenty minutes. What do you do?`,
        choices: [
          { id: `c`, label: `Say you'll call her straight back, and hang up`, quality: `good`,
            consequence: `She protests. You hang up anyway. It feels awful.` },
          { id: `a`, label: `Send the money. Sort out the rest afterwards.`, quality: `poor`,
            consequence: `It takes under a minute. You tell her it is done and she says thank you about six times.` },
          { id: `b`, label: `Ask her something only your mum would know`, quality: `partial`,
            consequence: `You ask what the dog was called before Bess. There is a pause of maybe two seconds.` },
          { id: `d`, label: `Stay on the line and message your dad at the same time`, quality: `good`,
            consequence: `You keep her talking about the car park while you type one-handed.` },
        ],
      },
      branches: { a: `n2_sent`, b: `n2_question`, c: `n2_callback`, d: `n2_dad` },
    },

    /* ── D2: the resolution ──────────────────────────────────────── */

    n2_question: {
      prose: [
        `"Sweetheart, I can't— I'm standing in a car park." A breath. "Ruby. It was Ruby, wasn't it? Why are you asking me this?"`,
        `Ruby is right.`,
      ],
      decision: {
        prompt: `She got it right. Does that mean it's Mum?`,
        choices: [
          { id: `a`, label: `Yes. Only Mum would know that. Send the money.`, quality: `poor`,
            consequence: `You send the eight hundred. Anyone could have known that name: your mum has posted about the dogs for eleven years, and so has your aunt.` },
          { id: `b`, label: `No. Hang up and call her back.`, quality: `good`,
            consequence: `You say you'll ring in two minutes and end the call before she can talk you out of it. She picks up on the fifth ring, at home, with the radio on.` },
          { id: `c`, label: `Ask her to video call instead`, quality: `partial`,
            consequence: `"I haven't got— my phone's about to die, love, please." That might be true. It is also an easy thing to say. You ring her own number instead, and she answers from the garden.` },
        ],
      },
      branches: { a: `n2_sent`, b: `n3_who`, c: `n3_who` },
    },

    n2_callback: {
      // Practise the check itself (design sprint, 6 Dec 2026, N4): the player
      // chooses the number, rather than reading that it was done. Planning the
      // exact action makes people more likely to do it when it happens.
      prose: [
        `You're off the call. Your hands are shaking. The call is at the top of your recent calls, and Mum is in your contacts where she always is.`,
      ],
      decision: {
        prompt: `Who do you ring, and on which number?`,
        choices: [
          { id: `a`, label: `Mum, on the number saved in your contacts`, quality: `good`,
            consequence: `You open your contacts and press Mum, the number you've had for nine years. It rings five times. Then she picks up, at home with the radio on, nowhere near a car park.` },
          { id: `c`, label: `Press redial on the call that just came in`, quality: `partial`,
            consequence: `It rings five times and your mum picks up, at home with the radio on. Redial only reached her because the call showed her real number. If they had rung from a "borrowed phone", redial would have put you straight back through to them.` },
          { id: `b`, label: `Your dad, on his own mobile`, quality: `good`,
            consequence: `He answers on the second ring. Mum is in the room with him.` },
        ],
      },
      branches: { a: `n3_who`, b: `n3_who`, c: `n3_who` },
    },

    n2_dad: {
      prose: [
        `Three dots. Then: "shes in the garden. why"`,
      ],
      artefact: {
        type: `message_thread`,
        caption: `Your phone, while the call is still connected`,
        contact: `Dad`,
        contactNote: `You are still on a call with "Mum"`,
        messages: [
          { from: `you`, text: `is mum with you`, meta: `3:41pm` },
          { from: `them`, text: `shes in the garden. why` },
          { from: `you`, text: `can you go and look. now` },
          { from: `them`, text: `shes right here. whats going on` },
        ],
      },
      decision: {
        prompt: `The voice in your ear is still asking about the transfer. What do you say?`,
        choices: [
          { id: `b`, label: `Tell the caller you know`, quality: `partial`,
            consequence: `The line goes dead before you finish the sentence.` },
          { id: `a`, label: `Hang up`, quality: `good`,
            consequence: `You end the call without saying anything else. Your hands are shaking.` },
        ],
      },
      branches: { a: `n3_who`, b: `n3_who` },
    },

    n2_sent: {
      prose: [
        `Eight minutes later your phone goes again. Same number.`,
      ],
      artefact: {
        type: `message_thread`,
        caption: `Messages from your mum's number`,
        contact: `Mum`,
        contactNote: `Mobile · saved contact`,
        messages: [
          { from: `them`, text: `bless you darling. its gone through` },
          { from: `them`, text: `theyre saying theres a release fee on top. 1200. im so sorry to ask` },
          { from: `you`, text: `1200 more??`, meta: `3:52pm` },
          { from: `them`, text: `i know. i know. please love i just want to come home` },
        ],
      },
      decision: {
        prompt: `Twelve hundred more. What do you do?`,
        choices: [
          { id: `b`, label: `Stop, and ring the number in your contacts`, quality: `good`,
            consequence: `She picks up on the fifth ring. She is at home with the radio on, nowhere near a car park.` },
          { id: `a`, label: `Send it. You've come this far.`, quality: `poor`,
            consequence: `The second transfer goes at 3:54pm. There is no third message.` },
          { id: `c`, label: `Ring your bank first`, quality: `good`,
            consequence: `You get through in four minutes, which is fast. You don't send the twelve hundred. They flag the first transfer and the account it went to.` },
        ],
      },
      branches: { a: `n3_gone`, b: `n3_bank`, c: `n3_bank` },
    },

    /* ── D3: what you do with what you now know ──────────────────── */

    n3_who: {
      prose: [
        `Nothing has been lost. But someone can make your mum's number show up on your phone, and can sound enough like her to make you doubt yourself. Hanging up doesn't change that.`,
        `Now your mum wants to know what is going on.`,
      ],
      decision: {
        prompt: `What do you tell her?`,
        choices: [
          { id: `b`, label: `Play it down. She'll only worry.`, quality: `partial`,
            consequence: `You say it was a wrong number. She lets it go. Her voice was copied, and she is the one person who doesn't know.` },
          { id: `c`, label: `Nothing. Report it and move on.`, quality: `partial`,
            consequence: `The Scamwatch report takes four minutes. Your mum still doesn't know her voice was copied, and the scammers can use it again.` },
          { id: `a`, label: `All of it, plainly`, quality: `good`,
            consequence: `She is quieter about it than you expected. "That was my voice?" She asks you to play it back and you have nothing to play.` },
        ],
      },
      branches: { a: `n4_after_caught`, b: `n4_after_caught`, c: `n4_after_caught` },
    },

    n3_bank: {
      prose: [
        `The first eight hundred is probably gone. The rest of it is not.`,
        { when: `n2_sent.b`, text: `Then you ring the bank. They ask whether you want it reported to Scamwatch as well, and whether anyone else in the family might get the same call.` },
        { when: `n2_sent.c`, text: `The bank asks whether you want it reported to Scamwatch as well, and whether anyone else in the family might get the same call.` },
      ],
      decision: {
        prompt: `Does anyone else in the family need to know?`,
        choices: [
          { id: `a`, label: `Say yes, and start with your mum`, quality: `good`,
            consequence: `She is more shaken by it than you are, because it was her voice. She asks how much of her is out there and neither of you knows.` },
          { id: `b`, label: `Report it. Keep the rest to yourself.`, quality: `partial`,
            consequence: `The report is filed. Your mum still doesn't know her voice was copied.` },
        ],
      },
      branches: { a: `n4_after_late`, b: `n4_after_late` },
    },

    n3_gone: {
      prose: [
        `Nothing comes back. Not that evening, not the next morning.`,
        `You ring your mum on Sunday to ask how the trip home was. She asks what trip.`,
      ],
      decision: {
        prompt: `Two thousand dollars, sent from your phone yesterday afternoon, eight minutes apart. What do you do now?`,
        choices: [
          { id: `b`, label: `Wait until Monday when you can think straight`, quality: `poor`,
            consequence: `Monday is sixteen hours away. By then the money has usually been moved on.` },
          { id: `a`, label: `Call the bank now and report it`, quality: `good`,
            consequence: `It's Sunday, so it takes longer. They log it and block the account it went to. They tell you the money is unlikely to come back once it has been moved on.` },
        ],
      },
      branches: { a: `n4_after_loss`, b: `n4_after_loss` },
    },

    /* ── D4: who gets the next one ───────────────────────────────── */

    n4_after_caught: {
      prose: [
        `Your mum's sister is in the same address book. So are two cousins, and a family friend who has been in your mum's phone since before either of you had mobiles.`,
        `Whoever copied her voice can use it to call them too.`,
      ],
      decision: {
        prompt: `Do you do anything about that?`,
        choices: [
          { id: `b`, label: `Just tell your aunt, privately`, quality: `partial`,
            consequence: `She is grateful, and a little embarrassed. Embarrassment can stop people passing a warning on.` },
          { id: `c`, label: `Nothing. It's your family, not a public service announcement.`, quality: `poor`,
            consequence: `Fair enough. Six weeks later your cousin gets a call from the same voice and sends four hundred dollars to a car park.` },
          { id: `a`, label: `Tell the family group chat what happened, in plain terms`, quality: `good`,
            consequence: `Four replies in an hour. Two people say they nearly fell for something similar. One of them is your aunt, and she had not told anybody.` },
        ],
      },
      branches: { a: `outcome_protected`, b: `outcome_protected`, c: `outcome_caught_alone` },
    },

    n4_after_late: {
      prose: [
        `You lost eight hundred dollars and saved twelve hundred.`,
        `Your aunt rings on Tuesday. She has had a call from your mum's number.`,
      ],
      decision: {
        prompt: `She is asking you what to do while it is happening. What do you tell her?`,
        choices: [
          { id: `b`, label: `Tell her to ask a question only Mum would know`, quality: `poor`,
            consequence: `The voice answers correctly. Your aunt rings you back afterwards, still unsure. She has been on the call for nine minutes.` },
          { id: `a`, label: `Tell her to hang up and ring Mum herself`, quality: `good`,
            consequence: `She does it while you are still on the line. Your mum picks up in her kitchen. It takes about thirty seconds.` },
        ],
      },
      branches: { a: `outcome_late`, b: `outcome_late` },
    },

    n4_after_loss: {
      prose: [
        `The bank says the money is unlikely to come back. What you can still change is what happens next time.`,
      ],
      decision: {
        prompt: `Your mum wants to know what to do about a voice she cannot take back. What do you tell her?`,
        choices: [
          { id: `a`, label: `Agree a code word that a real emergency call would include`, quality: `good`,
            consequence: `You agree on a family code word, and a rule: any call about money gets hung up and rung back. It takes a minute, and neither of you has to spot a fake.` },
          { id: `b`, label: `Tell her to be careful about what she posts, and lock down her accounts`, quality: `partial`,
            consequence: `She has eleven years of birthdays and dogs online, and a voicemail greeting in her own voice. Being careful now doesn't take any of that back.` },
        ],
      },
      branches: { a: `outcome_loss`, b: `outcome_loss` },
    },
  },

  outcomes: {
    outcome_protected: {
      heading: `You caught it and warned the family`,
      tone: `good`,
      score: 100,
      reaction: `Breaking off a call from someone who sounds like your mum in distress is hard. The call was built so you wouldn't.`,
      description: [
        { unless: `n2_callback.c`, text: `You checked against something you already had, instead of judging the voice.` },
        { when: `n2_callback.c`, text: `You stopped and rang back instead of judging the voice. Redial worked this time only because the call showed her real number.` },
        { when: `n4_after_caught.a`, text: `Then you told the family group chat. Your aunt had nearly fallen for something similar and told nobody.` },
        { when: `n3_who.b`, unless: `n4_after_caught.b`, text: `Your mum read the real story in the chat, and asked why you hadn't told her.` },
        { when: `n4_after_caught.b`, text: `Then you told your aunt, privately. The cousins and the family friend in the same address book still don't know.` },
      ],
      judgement: `You didn't need to spot the fake. Calling back on a number you already have works however good the fake voice is. Telling the family matters as much: a scam that works once on a family can be tried on the rest of it.`,
    },

    outcome_caught_alone: {
      heading: `You caught it. Your cousin didn't.`,
      tone: `warn`,
      score: 65,
      reaction: `It's your family, not a public service announcement. Plenty of people would feel the same.`,
      description: [
        { unless: `n2_callback.c`, text: `You lost nothing. You checked against a number you already had and the call went nowhere.` },
        { when: `n2_callback.c`, text: `You lost nothing. You rang back, and redial reached her only because the call showed her real number.` },
        `Six weeks later your cousin sent four hundred dollars to a car park, to the same voice, from the same address book.`,
      ],
      judgement: `Shame helps these scams. When nobody mentions a near miss, each relative meets the same call cold. One message about what happened to you means the next person knows what to expect.`,
    },

    outcome_late: {
      heading: `Eight hundred gone. The rest stopped, and your aunt lost nothing.`,
      tone: `warn`,
      score: 70,
      reaction: `Stopping is hard once you've already paid. It matters, because scammers keep asking until you do.`,
      description: [
        { when: `n2_sent.b`, text: `The first transfer went. When the caller came back for twelve hundred more, you rang her real number instead of sending.` },
        { when: `n2_sent.c`, text: `The first transfer went. When the caller came back for twelve hundred more, you rang the bank instead of sending it.` },
        `On Tuesday your aunt got the same call and rang you halfway through.`,
      ],
      judgement: `If you'd paid twice, they'd have asked again. What helps the next person in the family is somewhere to check, and someone who has already said out loud that this happens.`,
    },

    outcome_loss: {
      heading: `Two thousand dollars, and it was never her`,
      tone: `bad`,
      score: 15,
      reaction: `You heard your mum crying and you acted. The call was built to make you do exactly that, and it works on careful people.`,
      description: [
        `Two transfers went out. You found out on Sunday, when you rang about the trip home and she asked what trip.`,
        `The number on your screen was hers, and caller ID can be faked. The voice was close enough, which now takes very little audio.`,
      ],
      judgement: `Being more suspicious of the voice wouldn't have stopped this. One call back on the number in your phone would have. The rule your family made afterwards does the same job: any call about money gets hung up and rung back.`,
    },
  },

  debrief: {
    frame: [
      `Everything about the call was built to stop you checking. There was a twenty-minute deadline and a voice you've known all your life. And she begged you not to involve the one person who could have answered straight away.`,
      `Copying a voice takes only a few seconds of audio, so "does it sound right?" is the wrong test. Check outside the call instead: a number you already have, someone else in the house, the bank. Then warn the family.`,
    ],
  },

  // The claim about how little audio a voice copy needs, with the primary
  // source and its exact words.
  sources: [
    {
      quote: `can be used to synthesize high-quality personalized speech with only a 3-second enrolled recording of an unseen speaker`,
      who: `Wang and others, Microsoft`,
      title: `Neural Codec Language Models are Zero-Shot Text to Speech Synthesizers`,
      date: `5 January 2023`,
      url: `https://arxiv.org/abs/2301.02111`,
    },
    {
      quote: `Scammers will keep asking for more money until you stop.`,
      who: `Scamwatch`,
      title: `What to do if you've been scammed`,
      date: `Read 22 December 2026`,
      url: `https://www.scamwatch.gov.au/stop-check-protect/what-to-do-if-youve-been-scammed`,
    },
    {
      quote: `Disguise their phone number to make it look like they're calling from somewhere local.`,
      who: `Australian Communications and Media Authority`,
      title: `Phone and SMS scams`,
      date: `Read 22 December 2026`,
      url: `https://www.acma.gov.au/phone-scams`,
    },
  ],

  recall: {
    id: `home-voice-clone-recall`,
    prompt: `Three months later, a video call from your brother's account. He's on screen, he looks stressed, and he needs you to move money for a bond on a flat before close of business. How do you make sure it's him?`,
    options: [
      { id: `b`, quality: `good`, label: `Hang up and reach him another way before anything moves`,
        note: `Yes. Same step, different channel. Reach him on a number or app you already had, or through someone who's with him. It doesn't depend on spotting anything.` },
      { id: `a`, quality: `poor`, label: `You can see his face, so it's him`,
        note: `Video can be faked too, including live on a call. It's the same trap in a newer wrapper, and what you can see was never the evidence.` },
      { id: `c`, quality: `partial`, label: `Ask him something personal on the call, something a fake wouldn't know`,
        note: `Better than nothing, and weaker than it feels. Shared knowledge is often findable, and a caller who can't answer can just get upset that you asked.` },
    ],
  },

  // The benign twin (strategy triage, 27 Nov 2026). Same surface, but this
  // time the call is genuine. Calling back is still the right step: it costs
  // thirty seconds and works either way. What the twin catches is the other
  // failure, refusing everything, which leaves a real person stuck.
  recallTwin: {
    id: `home-voice-clone-twin`,
    prompt: `A month after that, your mum rings from her mobile. She's at the vet, the dog needs surgery, and her card has been declined. She needs $180 in the next half hour. What do you do?`,
    options: [
      { id: `a`, quality: `poor`, label: `Pay straight away, because it sounds exactly like her`,
        note: `It was her this time, so it worked out. But the habit that pays a real Mum is the same one that paid the fake one in the first call.` },
      { id: `b`, quality: `good`, label: `Ring her back on her own number, then pay`,
        note: `That's the whole habit. She answers from the vet, it's real, and you pay with ten minutes to spare. Checking is how you get to yes safely.` },
      { id: `c`, quality: `partial`, label: `Refuse. After last time, any money call could be a fake`,
        note: `It feels safe, and it leaves her stuck at the vet. The aim was never to say no to family. Ring back on her number, then say yes.` },
    ],
  },

  act: [
    { id: `a1`, label: `Agree with one family member this week that any call about money gets hung up and rung back` },
    { id: `a2`, label: `Tell one person what a voice-clone call sounds like, before they get one` },
    { id: `a3`, label: `Save your bank's fraud line in your phone so you are not searching for it under pressure` },
  ],

  controls_summary: [
    { id: `c1`, label: `Call back on a number you already hold`, effort: `Low`, owner: `You`, go_live: true,
      context: `The single step that would have ended this at any point, including after the first transfer.` },
    { id: `c2`, label: `Treat "don't tell anyone" as the signal`, effort: `Low`, owner: `You`, go_live: true,
      context: `The secrecy request was doing more work in this script than the story about the car park.` },
    { id: `c3`, label: `Say out loud that it happened`, effort: `Low`, owner: `You`, go_live: true,
      context: `Copied audio can be used on everyone in an address book. Embarrassment is what lets the second attempt land.` },
  ],

  tell: `If someone you love rings needing money urgently, hang up and call them back on a number you already have. It costs thirty seconds if you're wrong.`,
};
