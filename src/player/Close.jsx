// Close — one screen. Why it worked, does it transfer, what to take.
//
// The frame analysis moved here from the debrief so the whole ending is two
// screens rather than five. It leads, because it is the transferable half:
// what made this look legitimate is the thing that shows up again in a
// different disguise.
//
// §4.6 Recall: one item, formative, ungated, never scored. Retrieval practice
//   is the strongest-evidenced mechanic in the research (g≈0.50–0.61), and it
//   sits after the frame so there is something to retrieve.
// §4.7 Act: two to four this-week-sized options inside the authority named at
//   Setup, plus an always-present "none of these fits". A selection, never
//   evidence of behaviour.
// §4.8 The tell: one transferable sentence. Nothing congratulates the player.
//
// Benign twin (27 Nov 2026): when a scenario has one, a second item follows
// the recall answer. Same surface, but the request is genuine, so refusing
// everything is the costly answer. Together the two answers let the existing
// anonymous events show judgement rather than caution alone.
//
// Coming back (27 Nov 2026, reversing the 27 Jul "no return" rule without a
// login): a WhatsApp message to family and a two-week reminder file, both
// made in the browser. Nothing is stored; the share method is the only thing
// counted, as the Privacy page already says.

import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { scenarios } from '../scenarios/index.js';
import { reminderFile, scenarioUrl } from './reminder.js';
import { DoorTile } from '../components/DoorArt/DoorArt.jsx';
import { minutesWords } from '../engine/timing.js';
import { groupSources } from './sources.js';
import s from './Player.module.css';

export default function Close({ scenario, recallAnswer, actChoice, onRecall, onRecallTwin, onAct, onReplay, onShared }) {
  const [copied, setCopied] = useState(false);
  const [twinAnswer, setTwinAnswer] = useState(null);
  const answered = Boolean(recallAnswer);
  const twin = scenario.recallTwin;
  const twinChosen = twin?.options.find((o) => o.id === twinAnswer);
  const link = scenarioUrl(scenario.id);
  const familyText = `${scenario.tell}\n\nTry it (${minutesWords(scenario)}, free): ${link}`;
  // At Home scenarios are sent to family; At Work ones to whoever it suits.
  const whatsappLabel = scenario.door === 'home' ? 'Send to family on WhatsApp' : 'Send on WhatsApp';

  // Answering or skipping unmounts the button that was pressed. Move focus to
  // what appeared in its place (the answer, else the next question, else the
  // tell), so keyboard and screen-reader users keep their place (WCAG 2.4.3).
  const recallRef = useRef(null);
  const twinRef = useRef(null);
  const twinHeadRef = useRef(null);
  const tellRef = useRef(null);
  const focusAfter = (...refs) => requestAnimationFrame(() => refs.find((r) => r.current)?.current.focus());
  const seen = useRef({ recallAnswer, twinAnswer });
  useEffect(() => {
    if (recallAnswer && recallAnswer !== seen.current.recallAnswer) focusAfter(recallRef, twinHeadRef, tellRef);
    if (twinAnswer && twinAnswer !== seen.current.twinAnswer) focusAfter(twinRef, tellRef);
    seen.current = { recallAnswer, twinAnswer };
  }, [recallAnswer, twinAnswer]);

  const answerTwin = (id) => {
    setTwinAnswer(id);
    onRecallTwin?.(id);
  };

  const downloadReminder = () => {
    const blob = new Blob([reminderFile(scenario, new Date())], { type: 'text/calendar' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai-risk-practice-reminder.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    onShared?.('calendar');
  };

  // The person who just finished is the most engaged they will ever be — offer
  // the next one here rather than sending them back to the homepage to hunt.
  const others = scenarios.filter((sc) => sc.id !== scenario.id);
  const otherDoor = others.filter((sc) => sc.door !== scenario.door);
  const sameDoor = others.filter((sc) => sc.door === scenario.door);
  const nextUp = [otherDoor[0], sameDoor[0], otherDoor[1]].filter(Boolean).slice(0, 2);
  const chosen = scenario.recall.options.find((o) => o.id === recallAnswer);

  const shareTell = async () => {
    const text = `${scenario.tell}\n\n— ${scenario.title}, AI Risk Practice\n${window.location.origin}`;
    try {
      if (navigator.share) await navigator.share({ text });
      else {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2400);
      }
      onShared?.('tell');
    } catch { /* dismissed or unavailable; the tell is on screen regardless */ }
  };

  return (
    <article className={`${s.screen} ${s.sheet} ${s.medium}`} tabIndex={-1} aria-labelledby="close-title">
      <div className={s.body}>
        <h1 id="close-title" className={s.beatTitle}>Why this was easy to get wrong</h1>
        {(() => {
          const frame = scenario.debrief.frame;
          const explicit = scenario.debrief.keyLine;
          // Derive a lead line from the first sentence if none is given.
          const first = frame[0] || '';
          const m = first.match(/^(.*?[.!?])(\s+)(.*)$/s);
          const lead = explicit || (m ? m[1] : first);
          const rest = explicit ? frame : (m ? [m[3], ...frame.slice(1)] : frame.slice(1));
          return (
            <>
              <p className={s.keyLine}>{lead}</p>
              <div className={s.proseSoft}>
                {rest.filter(Boolean).map((para, i) => <p key={i}>{para}</p>)}
              </div>
              {scenario.sources?.length > 0 && (
                <ul className={s.sources} aria-label="Sources">
                  {groupSources(scenario.sources).map((src) => (
                    <li key={src.url}>
                      Source: {src.who}, <a href={src.url} target="_blank" rel="noreferrer">{src.title}</a>,
                      {' '}{src.date}: {src.quotes.map((q, i) => <span key={i}>{i > 0 && ' '}&ldquo;{q}&rdquo;</span>)}
                    </li>
                  ))}
                </ul>
              )}
            </>
          );
        })()}

        <section className={s.closeSection}>
          <h2 className={s.sectionHead}>{scenario.recall.prompt}</h2>
          {!answered && (
            <>
              <ul className={s.options}>
                {scenario.recall.options.map((o) => (
                  <li key={o.id}>
                    <button type="button" className={s.option} onClick={() => onRecall(o.id)}>
                      {o.label}
                    </button>
                  </li>
                ))}
              </ul>
              <button type="button" className={s.skip} onClick={() => onRecall('skipped')}>
                Skip this
              </button>
            </>
          )}
          {answered && chosen && (
            <div ref={recallRef} tabIndex={-1}>
              <p className={s.chosen}>{chosen.label}</p>
              <div className={s.prose}><p>{chosen.note}</p></div>
            </div>
          )}
        </section>

        {twin && answered && (
          <section className={s.closeSection}>
            <h2 className={s.sectionHead} ref={twinHeadRef} tabIndex={-1}>{twin.prompt}</h2>
            {!twinAnswer && (
              <>
                <ul className={s.options}>
                  {twin.options.map((o) => (
                    <li key={o.id}>
                      <button type="button" className={s.option} onClick={() => answerTwin(o.id)}>
                        {o.label}
                      </button>
                    </li>
                  ))}
                </ul>
                <button type="button" className={s.skip} onClick={() => answerTwin('skipped')}>
                  Skip this
                </button>
              </>
            )}
            {twinChosen && (
              <div ref={twinRef} tabIndex={-1}>
                <p className={s.chosen}>{twinChosen.label}</p>
                <div className={s.prose}><p>{twinChosen.note}</p></div>
              </div>
            )}
          </section>
        )}

        {/* The check to keep, as a card you can print on A6 (design sprint,
            6 Dec 2026). Printing it prints this card alone (named page). */}
        <section className={s.tellBlock} aria-labelledby="tell-head">
          <h2 id="tell-head" className={s.sectionHead}>The check to keep</h2>
          <div className={s.card}>
            <div className={s.cardHead}>
              <span>AI Risk Practice</span>
              <span>{scenario.title}</span>
            </div>
            <blockquote className={s.tell} ref={tellRef} tabIndex={-1}>{scenario.tell}</blockquote>
            <p className={s.cardFoot}>{link}</p>
          </div>
          <div className={s.shareRow}>
            <a
              className={s.primaryLink}
              href={`https://wa.me/?text=${encodeURIComponent(familyText)}`}
              target="_blank"
              rel="noreferrer"
              onClick={() => onShared?.('whatsapp')}
            >
              {whatsappLabel}
            </a>
            <button type="button" className={s.secondary} onClick={shareTell}>
              {copied ? 'Copied' : 'Share this'}
            </button>
            <button type="button" className={s.secondary} onClick={() => window.print()}>
              Print it as a card
            </button>
            <button type="button" className={s.secondary} onClick={downloadReminder}>
              Add a calendar reminder for two weeks
            </button>
          </div>
        </section>

        <section className={s.closeSection}>
          <h2 className={s.sectionHead}>One thing you could do this week</h2>
          <ul className={s.options}>
            {[...scenario.act, { id: 'none', label: `None of these fits` }].map((a) => (
              <li key={a.id}>
                <button
                  type="button"
                  className={actChoice === a.id ? s.optionChosen : s.option}
                  aria-pressed={actChoice === a.id}
                  onClick={() => onAct(a.id)}
                >
                  {a.label}
                </button>
              </li>
            ))}
          </ul>
        </section>

        {nextUp.length > 0 && (
          <section className={s.nextBlock}>
            <h2 className={s.sectionHead}>Try another</h2>
            <ul className={s.nextList}>
              {nextUp.map((sc) => (
                <li key={sc.id}>
                  <Link to={`/scenario/${sc.id}`} className={s.nextRow} data-door={sc.door}>
                    <DoorTile door={sc.door} className={s.nextTile} />
                    <span className={s.nextText}>
                      <span className={s.nextDoor}>{sc.door === 'home' ? 'At home' : 'At work'}</span>
                      <span className="srOnly">: </span>
                      <span className={s.nextLine}>{sc.shelfLine}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link className={s.allLink} to="/">See all situations</Link>
          </section>
        )}

        <div className={s.closeFoot}>
          <button type="button" className={s.secondary} onClick={onReplay}>Play it differently</button>
          <Link className={s.secondaryLink} to="/about">
            See where to go next
          </Link>
        </div>
      </div>
    </article>
  );
}
