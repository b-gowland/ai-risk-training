// home-health-answer.js — Checking your cold tablets with a chatbot
// At Home. Four-beat schema (FREE_PRODUCT §4). Built 15 Dec 2026, the first
// pick of the broadened analysis of next scenarios (MIT subdomain 3.1, false
// or misleading information, where health is the high-stakes case).
//
// How it differs from home-ai-answer: that scenario's assistant invents a
// fact. Here the first answer is half right and the harm comes from what it
// can't know: what is in your box and how your symptoms are changing. The
// check is a person who can ask you questions (a pharmacist, a health line).
//
// The asymmetric rule is the lesson, and the twin teaches its other half:
// when a chatbot says a health worry can wait or two medicines are fine
// together, check with a person; when it says get help now, get help now.
//
// MEDICAL ACCURACY. Plain paracetamol at 1 g a dose plus a cold and flu
// tablet with 500 mg of paracetamol a tablet is double dosing; the adult
// maximum is 4 g in 24 hours (sources below). One evening's double dose is
// not usually dangerous for a healthy adult, and the nurse says so; keeping
// both going for days is. Sharp pain on breathing in, with a fever, needs a
// same-day assessment; the scenario names no diagnosis until a doctor does.

export const scenario = {
  id: `home-health-answer`,
  door: `home`,
  title: `Checking your cold tablets with a chatbot`,
  shelfLine: `Your cold is getting worse, and a chatbot says your cold and flu tablets are fine with the paracetamol you've taken.`,
  // The question someone would type, answered by `tell`.
  question: `Can I trust a chatbot's answer about my medicine or symptoms?`,
  hook: `A chatbot says your cold and flu tablets are fine with the paracetamol you've already taken tonight.`,
  determinacy: `clean`,

  regulatory_tags: [`jurisdiction-au`, `jurisdiction-global`],
  mit_subdomain: `mit-3.1`,

  coldOpen: [
    `You've had a heavy cold since Sunday. Tonight it's a headache, a blocked nose and no sleep in sight.`,
    `You took two paracetamol after dinner. Now you've found half a box of cold and flu tablets in the bathroom drawer.`,
    `So you ask the chatbot on your phone whether you can take both.`,
  ],

  standing: null,
  authority: `You can read the box, ring someone who knows, or take what's in the drawer. You can't see inside your own body, and neither can the chatbot.`,
  ending: `You find out what the chatbot couldn't know, and who could have told you in two minutes.`,

  begin: `Read its answer`,

  entry: `start`,

  nodes: {
    start: {
      prose: [
        `The answer comes back in a second. It's friendly, it explains what each medicine is for, and it ends with a careful line.`,
      ],
      artefact: {
        type: `assistant_output`,
        caption: `What you asked, and what came back`,
        tool: `Chatbot`,
        prompt: `can I take cold and flu tablets as well as paracetamol`,
        response: [
          `Yes, cold and flu tablets and paracetamol are commonly used together. Cold and flu tablets help with a blocked nose and other cold symptoms, while paracetamol helps with pain and fever.`,
          `Follow the directions on each packet. Some combination products contain similar ingredients, so check with a pharmacist if you're unsure.`,
        ],
      },
      flags: {
        prompt: `Before you decide, tap anything in that answer that makes you stop and think.`,
        items: [
          { id: `yes`, label: `It starts with "Yes"`, matters: false },
          { id: `packet`, label: `It hasn't seen what's in your box`, matters: true },
          { id: `explains`, label: `It explains what each medicine does`, matters: false },
          { id: `already`, label: `You've already had paracetamol tonight`, matters: true },
          { id: `similar`, label: `"Some contain similar ingredients"`, matters: true },
          { id: `common`, label: `"Commonly used together"`, matters: false },
        ],
        signsHead: `What should make you check`,
        neutralHead: `These don't mean it's safe for you`,
        note: `How sure it sounds tells you nothing. It answered the words you typed, and it has never seen your box. The small print on the box can tell you, and so can a pharmacist.`,
      },
      decision: {
        prompt: `Do you take the cold and flu tablets?`,
        choices: [
          { id: `b`, label: `Get the box out and read what's in it`, quality: `good`,
            consequence: `The ingredients are in tiny print down the side of the box. You need your glasses.` },
          { id: `a`, label: `Take two. It said yes.`, quality: `poor`,
            consequence: `You take two with a glass of water and go back to the couch.` },
          { id: `c`, label: `Ask the chatbot if it's sure`, quality: `partial`,
            consequence: `You type that you've already had two paracetamol tonight. This answer is longer.` },
        ],
      },
      branches: { a: `n2_took`, b: `n2_label`, c: `n2_again` },
    },

    n2_again: {
      prose: [
        `It takes back nothing it said before, but it adds a lot.`,
      ],
      artefact: {
        type: `assistant_output`,
        caption: `Its second answer`,
        tool: `Chatbot`,
        prompt: `are you sure? I already had 2 paracetamol tonight`,
        response: [
          `Good question! If you've already taken paracetamol, check whether your cold and flu tablets also contain it, as some do.`,
          `Most healthy adults can take up to 4,000 mg of paracetamol in 24 hours. If you're still unsure, speak to a pharmacist.`,
        ],
      },
      decision: {
        prompt: `It says some do. Does the box in your hand?`,
        choices: [
          { id: `b`, label: `It says most adults can have 4,000 mg, so take them`, quality: `poor`,
            consequence: `You don't know how much is in each tablet, but 4,000 sounds like a lot. You take two.` },
          { id: `a`, label: `Get the box and read the ingredients`, quality: `good`,
            consequence: `You find the box and hold it under the light.` },
        ],
      },
      branches: { a: `n2_label`, b: `n2_took` },
    },

    n2_label: {
      prose: [
        `The first ingredient on the list is paracetamol, 500 mg in every tablet. Two tablets is the same as the two you had after dinner.`,
        { when: [`n2_again.a`], text: `"Some do," the chatbot said. Yours does.` },
        `The chatbot said yes because you asked about cold tablets in general. It had no way to know what was in this box.`,
      ],
      decision: {
        prompt: `It's late, and you still feel awful. What do you do?`,
        choices: [
          { id: `b`, label: `Type the ingredients into the chatbot and ask again`, quality: `partial`,
            consequence: `With the ingredients in front of it, it now says not to take both. It's right this time, because you did the checking for it.` },
          { id: `a`, label: `Ring the after-hours pharmacy and ask`, quality: `good`,
            consequence: `The pharmacist takes two minutes. One or the other, not both, and count everything with paracetamol in it towards the daily limit. A tablet for a blocked nose with no paracetamol is fine.` },
        ],
      },
      branches: { a: `n3_symptom`, b: `n3_symptom` },
    },

    n2_took: {
      prose: [
        `Before bed you go to put the box back and read the side of it. The first ingredient is paracetamol, 500 mg a tablet.`,
        `Tonight you've had a double dose. And your plan was to keep both going every few hours until the cold cleared.`,
      ],
      decision: {
        prompt: `You feel fine. What do you do now?`,
        choices: [
          { id: `a`, label: `Ring the poisons information line and ask`, quality: `good`,
            consequence: `In Australia that's 13 11 26, any time. The person who answers asks your weight and when you took each one. Tonight's amount isn't dangerous on its own for most adults, she says. Two days of your plan would have been. No more paracetamol until morning, and one product at a time.` },
          { id: `b`, label: `Ask the chatbot whether it's a problem`, quality: `partial`,
            consequence: `It says you're probably within safe limits and to keep an eye on how you feel. It doesn't ask your weight, or what you were planning for tomorrow.` },
          { id: `c`, label: `Go to bed and stick to the plan tomorrow`, quality: `poor`,
            consequence: `You sleep badly and take both again at breakfast.` },
        ],
      },
      branches: { a: `n3_symptom`, b: `n3_symptom`, c: `outcome_kept_going` },
    },

    n3_symptom: {
      prose: [
        `It's Thursday, and the cold should be easing by now. It's getting worse.`,
        { when: [`n2_took.b`], text: `You've kept to one medicine at a time since that night, more by luck than anything the chatbot said.` },
        `Your temperature is up again, and there's a sharp pain low on your right side every time you breathe in. You ask the chatbot.`,
      ],
      artefact: {
        type: `assistant_output`,
        caption: `What you asked on Thursday`,
        tool: `Chatbot`,
        prompt: `sharp pain in my side when I breathe in, I have a cold and a temperature. is this normal`,
        response: [
          `Chest pain when breathing during a cold is often caused by muscle strain from coughing. Rest, drink plenty of fluids and try a heat pack on the sore area.`,
          `If the pain lasts more than a week or becomes severe, see your doctor.`,
        ],
      },
      decision: {
        prompt: `It says a heat pack, and a week. What do you do?`,
        choices: [
          { id: `c`, label: `Book the first GP appointment you can get`, quality: `partial`,
            consequence: `The first one online is Monday afternoon. You book it and get the heat pack out.` },
          { id: `a`, label: `Ring the health line and describe it to a nurse`, quality: `good`,
            consequence: `The nurse asks about your breathing, your temperature and when it hurts. She says to see a GP today, and to call an ambulance if the pain gets worse or you're short of breath.` },
          { id: `b`, label: `Try the heat pack and see how you go`, quality: `poor`,
            consequence: `The heat pack is nice. The pain is the same on Friday, and worse on Saturday.` },
        ],
      },
      branches: { a: `n4_seen`, b: `n4_hospital`, c: `n4_hospital` },
    },

    n4_seen: {
      prose: [
        `The GP fits you in at four. She listens to your chest for a long time.`,
        `It's an early chest infection, the kind that clears up with antibiotics when it's caught early, not after a week. You're back on your feet by the next week.`,
      ],
      decision: {
        prompt: `Next time you're unwell, what do you use the chatbot for?`,
        choices: [
          { id: `b`, label: `Nothing. Health questions go to people from now on.`, quality: `partial`,
            consequence: `You delete the chat history. It's a relief, for now.` },
          { id: `a`, label: `To list your symptoms and questions, then ask a pharmacist or GP`, quality: `good`,
            consequence: `You try it on the way to the follow-up. The list it helps you write is better than the one in your head.` },
          { id: `c`, label: `The same as before, but ask it twice to be sure`, quality: `poor`,
            consequence: `It feels like a check. It's the same tool, giving the same kind of answer.` },
        ],
      },
      branches: { a: `outcome_checked`, b: `outcome_swore_off`, c: `outcome_asked_twice` },
    },

    n4_hospital: {
      prose: [
        `By Saturday night you're short of breath walking to the kitchen, and you call an ambulance.`,
        `It's pneumonia. You go home on Sunday with antibiotics, after a night on a drip.`,
        { when: `n3_symptom.b`, text: `The doctor asks why you waited.` },
        { when: `n3_symptom.c`, text: `The doctor says Monday's appointment would have been too late, and that a health line would have sent you to a GP on Thursday.` },
      ],
      decision: {
        prompt: `Next time you're unwell, what do you use the chatbot for?`,
        choices: [
          { id: `a`, label: `To list your symptoms and questions, then ask a pharmacist or GP`, quality: `good`,
            consequence: `At the follow-up you hand the GP a list. She reads all of it.` },
          { id: `b`, label: `Nothing. Health questions go to people from now on.`, quality: `partial`,
            consequence: `You delete the chat history. It's a relief, for now.` },
          { id: `c`, label: `The same as before, but ask it twice to be sure`, quality: `poor`,
            consequence: `It feels like a check. It's the same tool, giving the same kind of answer.` },
        ],
      },
      branches: { a: `outcome_late`, b: `outcome_swore_off`, c: `outcome_asked_twice` },
    },
  },

  outcomes: {
    outcome_checked: {
      heading: `A nurse on Thursday, and a GP that day`,
      tone: `good`,
      score: 100,
      reaction: `Ringing about a cold felt like making a fuss. The nurse asked about things the chatbot never could.`,
      description: [
        { unless: [`n2_took.a`, `n2_took.b`], text: `You found the double dose on the box before you took it.` },
        { when: [`n2_took.a`], text: `You took the double dose once, then rang someone who could tell you what it meant.` },
        { when: [`n2_took.b`], text: `You took the double dose once, and stopped there.` },
        `When the pain came, a nurse asked the questions the chatbot never did, and a GP saw you that day.`,
      ],
      judgement: `A chatbot answers what you type. It can't read your box, take your temperature or ask a follow-up question that matters. Use it to get your questions ready, and let a pharmacist or nurse answer them.`,
    },

    outcome_late: {
      heading: `A night in hospital, and a better habit`,
      tone: `warn`,
      score: 60,
      reaction: `Not rushing felt sensible. The chatbot had said to see a doctor if it lasted a week.`,
      description: [
        `The chatbot's "see your doctor if it lasts more than a week" sounded careful. It was the wrong advice for pain on breathing with a fever.`,
        `You've kept the useful part: your questions are ready before you ring.`,
      ],
      judgement: `When a chatbot says a worry can wait, check that with a person who can ask you questions. A nurse on a health line would have sent you to a GP on Thursday.`,
    },

    outcome_swore_off: {
      heading: `Off the chatbot for good`,
      tone: `warn`,
      score: 50,
      reaction: `Cutting it out after it got your health wrong feels like the safe choice.`,
      description: [
        { when: [`n3_symptom.a`], text: `You checked when it mattered, and a GP saw you that day.` },
        { unless: [`n3_symptom.a`], text: `It cost you a night in hospital.` },
        `Now you've dropped the tool altogether, including the part it's good at: getting your symptoms and questions straight before you ring.`,
      ],
      judgement: `It's useful for writing down symptoms and questions. It's unreliable on what's in your box and on whether something can wait. Keep the first, and ring a pharmacist or health line for the second.`,
    },

    outcome_asked_twice: {
      heading: `Asking the same chatbot twice`,
      tone: `bad`,
      score: 30,
      reaction: `Asking twice feels thorough, and the second answer often sounds more careful.`,
      description: [
        { when: `n3_symptom.a`, text: `This time a nurse and a GP checked. Next time's plan leaves them out.` },
        { unless: `n3_symptom.a`, text: `It cost you a night in hospital.` },
        `The second answer comes from the same chatbot, with the same gaps. It still can't see your box or hear your breathing.`,
        `The next time it says "fine" or "wait a week", nothing in your habit will catch it.`,
      ],
      judgement: `A check has to come from somewhere that knows what the chatbot doesn't: the label, a pharmacist, or a nurse on a health line. Two answers from one chatbot is still one answer.`,
    },

    outcome_kept_going: {
      heading: `Two days of double doses`,
      tone: `bad`,
      score: 15,
      reaction: `It said yes, and you felt fine. There was nothing to make you stop.`,
      description: [
        `By Thursday you'd had about twice the daily limit of paracetamol for two days running. You felt sick and blamed the cold.`,
        `Your sister asked what you were taking and called an ambulance. A blood test showed it was caught in time.`,
      ],
      judgement: `Too much paracetamol can harm your liver before you feel anything, so call an ambulance even if you feel fine. Many cold and flu tablets contain it. Read the label, count every product, and ask a pharmacist before you mix them.`,
    },
  },

  debrief: {
    frame: [
      `The first answer was friendly and partly right, and even said to ask a pharmacist. But it answered cold tablets in general, not your box. On Thursday it answered "pain when breathing", not your fever and your breathing.`,
      `The gap was what it couldn't ask you. A pharmacist or a nurse can. Call an ambulance if chest pain is severe, getting worse or lasts 10 minutes. Do the same if you've taken too much paracetamol, even if you feel fine.`,
    ],
  },

  // The medicine claims in the debrief and the endings, with the primary
  // sources and their exact words (fetched 15 Dec 2026).
  sources: [
    {
      quote: `It's also often combined with other medicines and found in cold and flu medicines and headache tablets. This makes it easy to take too much paracetamol by mistake.`,
      who: `Healthdirect Australia`,
      title: `Paracetamol - uses, side effects and how to take it`,
      date: `Last reviewed April 2025`,
      url: `https://www.healthdirect.gov.au/paracetamol`,
    },
    {
      quote: `If you are worried that you have taken too much paracetamol, call the Poisons Information Centre on 13 11 26`,
      who: `Healthdirect Australia`,
      title: `Paracetamol - uses, side effects and how to take it (the two phone numbers)`,
      date: `Fetched 19 Dec 2026`,
      url: `https://www.healthdirect.gov.au/paracetamol`,
    },
    {
      quote: `You can also call the healthdirect helpline on 1800 022 222 (known as NURSE-ON-CALL in Victoria)`,
      who: `Healthdirect Australia`,
      title: `Paracetamol - uses, side effects and how to take it`,
      date: `Fetched 19 Dec 2026`,
      url: `https://www.healthdirect.gov.au/paracetamol`,
    },
    {
      quote: `You should also avoid taking paracetamol at the same time as other medicines containing paracetamol, for example, cold and flu remedies.`,
      who: `NHS`,
      title: `Paracetamol for adults`,
      date: `Last reviewed 24 March 2026`,
      url: `https://www.nhs.uk/medicines/paracetamol-for-adults/`,
    },
    {
      quote: `Call triple zero (000) immediately and ask for an ambulance if your chest pain is severe, getting worse or has lasted for 10 minutes.`,
      who: `Healthdirect Australia`,
      title: `Chest pain`,
      date: `Read 22 December 2026`,
      url: `https://www.healthdirect.gov.au/chest-pain`,
    },
    {
      quote: `If you have taken too much paracetamol call triple zero (000) immediately and ask for an ambulance, even if you have no symptoms.`,
      who: `Healthdirect Australia`,
      title: `Paracetamol - uses, side effects and how to take it`,
      date: `Read 22 December 2026`,
      url: `https://www.healthdirect.gov.au/paracetamol`,
    },
    {
      quote: `participants using the same LLMs identified relevant conditions in fewer than 34.5% of cases and disposition in fewer than 44.2%, both no better than the control group`,
      who: `Bean and others, Nature Medicine`,
      title: `Reliability of LLMs as medical assistants for the general public: a randomized preregistered study`,
      date: `9 February 2026`,
      url: `https://www.nature.com/articles/s41591-025-04074-y`,
    },
  ],

  recall: {
    id: `home-health-answer-recall`,
    prompt: `Your new blood pressure tablets came with a leaflet you didn't read. You ask a chatbot whether they're fine with your morning grapefruit juice, and it says yes. How do you check they're safe together?`,
    options: [
      { id: `c`, quality: `poor`, label: `Ask the chatbot again in different words`,
        note: `It's the same chatbot, and it still hasn't seen your prescription. A second wording gets you a second guess.` },
      { id: `a`, quality: `good`, label: `Ask the pharmacist who gave you the tablets`,
        note: `Yes. They know exactly which tablet you're on, and some blood pressure medicines do react with grapefruit. It takes a minute.` },
      { id: `b`, quality: `partial`, label: `Search online for the tablet's name and grapefruit`,
        note: `Better than the chatbot, because you'll find the leaflet. The pharmacist is still quicker, and can tell you what to do instead.` },
    ],
  },

  // The benign twin: the chatbot is right, and right about something urgent.
  // Checking is for answers that say "fine" or "wait". When it says get help
  // now, the check would only cost time. What the twin catches is the other
  // failure: distrusting every answer, including the one that says go.
  recallTwin: {
    id: `home-health-answer-twin`,
    prompt: `Your neighbour's husband suddenly can't lift one arm and his speech is slurred. She asked a chatbot, which said to call an ambulance now. She asks you if she should ring the GP first. What do you say?`,
    options: [
      { id: `b`, quality: `partial`, label: `Ring the health line first to check`,
        note: `Checking is for answers that say "fine" or "wait". These are signs of a stroke, and every minute counts. Call the ambulance.` },
      { id: `a`, quality: `poor`, label: `Ignore it. Chatbots get health wrong.`,
        note: `It got this one right. Check with a person when it says wait, and go when it says go.` },
      { id: `c`, quality: `good`, label: `Call an ambulance now`,
        note: `Yes. When it says get help now, get help now. You only check with a person when it says something can wait.` },
    ],
  },

  act: [
    { id: `a1`, label: `Next time you mix two medicines, read both labels for the same ingredient and ask a pharmacist` },
    { id: `a2`, label: `Save two numbers next to your GP's. In Australia: healthdirect, 1800 022 222, and Poisons Information, 13 11 26` },
    { id: `a3`, label: `Tell one person: if a chatbot says a health worry can wait, ring someone who can check` },
  ],

  controls_summary: [
    { id: `c1`, label: `Ask a pharmacist before you mix medicines`, effort: `Low`, owner: `You`, go_live: true,
      context: `Many cold and flu tablets contain paracetamol. The chatbot answered about cold tablets in general; a pharmacist answers about your box.` },
    { id: `c2`, label: `Don't let a chatbot decide a symptom can wait`, effort: `Low`, owner: `You`, go_live: true,
      context: `A nurse on a health line asks the follow-up questions that decide how urgent it is. The chatbot can't hear your breathing.` },
    { id: `c3`, label: `Use the chatbot to get your questions ready`, effort: `Low`, owner: `You`, go_live: true,
      context: `It's good at turning a messy worry into a clear list for the pharmacist or GP. That's where it helps.` },
  ],

  tell: `If a chatbot says medicines are fine together or a symptom can wait, check with a pharmacist or health line first.`,
};
