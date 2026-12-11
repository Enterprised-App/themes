import { useId, useState } from "react";
import { Icon, type IconName } from "./icon";

const symptoms: { name: string; icon: IconName; title: string; text: string; prepare: string }[] = [
 { name: "Won’t turn on", icon: "laptop", title: "Let’s start with the signs of life.", text: "Does the charging light come on? Can you hear a fan? Tell us what happens when you press the power button, and whether anything changed recently.", prepare: "Have the device model and charger details handy." },
 { name: "Running slowly", icon: "desktop", title: "Slow doesn’t have to be the new normal.", text: "Long startups, frozen apps or a noisy fan can have different causes. Tell us when it slows down and which apps you’re using. We’ll discuss what needs checking.", prepare: "Note when it started and any recent updates or new apps." },
 { name: "Screen or battery", icon: "tool", title: "A familiar device. A fresh start.", text: "A cracked display, flickering screen or a battery that won’t hold charge? Share the exact model so we can discuss compatible parts and availability before arranging a repair.", prepare: "Mention any drops, spills or visible damage. Don’t open the device yourself." },
 { name: "Missing files", icon: "drive", title: "Give your files the best chance.", text: "Stop using the affected drive and avoid installing recovery software on it. Tell us what’s missing and what happened before the files disappeared. Recovery depends on the condition of the drive.", prepare: "Note the drive type and whether you have a recent backup." },
];

export function RepairGuide() {
 const [selected, setSelected] = useState(0);
 const id = useId();
 const item = symptoms[selected];
 return <section className="fix-guide wrap" aria-labelledby={`${id}-heading`}>
  <div className="fix-section-heading"><div><p className="fix-eyebrow">START WITH THE SYMPTOM</p><h2 id={`${id}-heading`}>What’s bothering<br/>your computer?</h2></div><p>You don’t need to know the technical name.<br/>Pick what sounds familiar.</p></div>
  <div className="fix-guide-layout"><div className="fix-symptoms" role="group" aria-label="Device symptoms">{symptoms.map((symptom, i) => <button key={symptom.name} type="button" aria-pressed={selected === i} aria-controls={`${id}-answer`} onClick={() => setSelected(i)}><Icon name={symptom.icon}/><span>{symptom.name}</span><Icon name="arrow"/></button>)}</div>
   <div className="fix-guide-answer" id={`${id}-answer`} aria-live="polite" aria-atomic="true"><div key={selected} className="fix-guide-content"><span className="fix-guide-number">0{selected + 1} / A PLACE TO START</span><h3>{item.title}</h3><p>{item.text}</p><div className="fix-guide-tip"><Icon name="check"/><span>{item.prepare}</span></div><a className="fix-text-link" href="#quote">Tell us about your device <Icon name="arrow"/></a></div></div>
  </div>
 </section>;
}

export function RepairCare() {
 return <section className="fix-care wrap" aria-labelledby="fix-care-heading">
  <div className="fix-care-visual" aria-hidden="true"><div className="fix-care-orbit"/><div className="fix-care-device"><Icon name="laptop"/><span>YOUR EVERYDAY ESSENTIAL</span></div><span className="fix-care-stamp"><Icon name="tool"/> REPAIR / REUSE / REPEAT</span></div>
  <div className="fix-care-copy"><p className="fix-eyebrow">MORE LIFE IN YOUR EVERYDAY TECH</p><h2 id="fix-care-heading">Worth fixing.<br/>Worth understanding.</h2><p>A repair should leave you with a working device and a clear idea of what happened. Here’s how we approach it.</p><ul>{[["A conversation before a commitment", "We discuss the problem, what needs checking and the likely next steps."],["Your approval comes first", "You get a quote before work starts, so you can decide whether the repair makes sense."],["An explanation you can use", "We explain the work in plain language and share relevant care advice."]].map(([title, text]) => <li key={title}><Icon name="check"/><div><h3>{title}</h3><p>{text}</p></div></li>)}</ul></div>
 </section>;
}
