// O5, "make one call first" (owner, 14 Dec 2026): a new visitor makes one
// quick call on the home page before choosing from the shelf. Stage 3
// benchmark: the first choice took 80 to 95 seconds of reading; the games
// that score best put one short artefact and one tap on the first screen.
//
// A short version of the voice-clone situation with a different caller, so
// the full situation ("Mum calls asking for money") still has its own story.
// The claim about copying a voice matches that situation's sourced debrief
// (a few seconds of audio; Wang and others, 2023). No audio plays: the
// message is shown as text (F6, no synthetic voices of real people).

export const OPENER = {
  scenario: 'home-voice-clone',
  from: 'Sam (mobile)',
  kind: 'Voice message',
  lines: [
    `Hey, it's me. I've lost my wallet and my card's blocked.`,
    `Can you send $400 to my flatmate? I'll text you the account.`,
    `Don't ring, my phone's about to die.`,
  ],
  question: `It sounds exactly like your son. What do you do?`,
  // Order is fixed: the best answer is neither first nor the longest.
  choices: [
    {
      id: 'ask',
      label: `Text back a question only Sam would know`,
      quality: 'partial',
      reaction: `A reply comes fast, with the right answer. It was on his public posts. You still don't know who you're talking to.`,
    },
    {
      id: 'ring',
      label: `Ring Sam on the number in your phone`,
      quality: 'good',
      reaction: `Sam picks up at work. He hasn't lost anything. Someone copied his voice from a video he posted.`,
    },
    {
      id: 'send',
      label: `Send it. It's his voice, so it's him`,
      quality: 'poor',
      reaction: `The money goes to an account you can't trace. Sam rings that night, puzzled. His voice was copied from a video he posted.`,
    },
  ],
  check: `A voice can be copied from a few seconds of audio. Before you send money, ring back on a number you already have.`,
};
