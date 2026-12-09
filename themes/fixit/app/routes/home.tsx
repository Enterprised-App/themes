import { Link, useLoaderData } from "react-router";
import { useStore } from "@enterprised/commerce";
import { homeMetaFor, leadsOf, serviceHref, cityHref, businessLd, ldJson } from "@enterprised/commerce/leads";
import { loader } from "@enterprised/commerce/leads/routes/home";
import { LeadForm } from "../components/lead-form";
import { Icon, serviceIcon } from "../components/icon";
import { RepairGuide, RepairCare } from "../components/repair-guide";
import { theme } from "../theme";
export { loader };
export const meta = homeMetaFor(theme.name);

function Device() {
 return <div className="fix-device" role="img" aria-label="Illustration of a laptop ready for repair">
  <div className="fix-device-label"><span>THE REPAIR DESK</span><span>01 / LAPTOP</span></div>
  <svg viewBox="0 0 580 400" fill="none" aria-hidden="true">
   <defs><linearGradient id="case" x1="100" y1="80" x2="450" y2="360" gradientUnits="userSpaceOnUse"><stop stopColor="#535551"/><stop offset="1" stopColor="#1d211e"/></linearGradient><linearGradient id="deck" x1="100" y1="300" x2="420" y2="370" gradientUnits="userSpaceOnUse"><stop stopColor="#caccc4"/><stop offset="1" stopColor="#7f847b"/></linearGradient></defs>
   <ellipse cx="295" cy="352" rx="220" ry="17" fill="#222" opacity=".08"/>
   <rect x="103" y="65" width="374" height="252" rx="15" fill="url(#case)" stroke="#60645d"/>
   <rect x="115" y="78" width="350" height="222" rx="5" fill="#e0e5d6"/>
   <circle cx="290" cy="71" r="2" fill="#93998b"/>
   <path d="M115 234C180 120 227 319 318 175C365 102 416 128 465 175V300H115Z" fill="#c4cdb5"/><path d="M115 267C200 192 220 335 335 239C381 200 416 211 465 246V300H115Z" fill="#adbba0"/>
   <rect x="196" y="129" width="188" height="108" rx="9" fill="#f9faf4"/><circle cx="220" cy="153" r="4" fill="#f46a36"/><path d="M233 153H301" stroke="#70766a" strokeWidth="3"/><path d="m266 182 15 15 31-31" stroke="#27382b" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round"/><path d="M244 217H336" stroke="#a6ad9d" strokeWidth="3"/>
   <path d="M103 312H477L532 346C535 351 529 357 522 357H57C49 357 45 350 50 346Z" fill="url(#deck)" stroke="#8b9087"/><path d="M127 318H453L478 336H102Z" fill="#42483f"/>
   {[0,1,2].map(i=><path key={i} d={`M${122-i*8} ${323+i*5}H${458+i*7}`} stroke="#9ca393"/>)}
   {Array.from({length:17},(_,i)=><path key={i} d={`M${134+i*18} 319L${123+i*19.2} 335`} stroke="#9ca393"/>)}
   <path d="M250 340H332L340 350H241Z" fill="#b5b9ae" stroke="#81877b"/><path d="M52 351H530" stroke="#d1d4ca"/>
  </svg>
  <div className="fix-device-note"><span className="fix-cross">+</span><span>A little care.<br/><strong>A lot more life.</strong></span><span className="fix-note-arrow">↗</span></div>
 </div>;
}
export default function Home() {
 const store=useStore(); const {origin}=useLoaderData<typeof loader>(); const {services,cities}=leadsOf(store);
 return <>
  <script type="application/ld+json" dangerouslySetInnerHTML={{__html:ldJson(businessLd(store,origin,cities.map(c=>c.name)))}}/>
  <section className="fix-hero wrap"><div className="fix-hero-copy"><p className="fix-eyebrow"><span/> GOOD TECH DESERVES A SECOND LIFE</p><h1>{store.tagline??store.name}</h1><p className="fix-intro">{store.intro}</p><div className="fix-actions"><a className="lead-btn" href="#quote">{store.leads?.cta??"Get in touch"}<Icon name="arrow"/></a><a className="fix-text-link" href="#services">Explore services <Icon name="down"/></a></div><p className="fix-hero-foot">A clear quote before any repair begins.</p></div><Device/></section>
  {store.highlights?.length ? <section className="fix-promises wrap" aria-label="Our approach">{store.highlights.map((h,i)=><div key={h.title}><span className="fix-index">0{i+1}</span><div><h2>{h.title}</h2><p>{h.text}</p></div></div>)}</section>:null}
  {services.length>0 && <section className="fix-services wrap" id="services"><div className="fix-section-heading"><div><p className="fix-eyebrow">WHAT WE CAN HELP WITH</p><h2>Small glitches.<br/>Big fixes.</h2></div><p>Broken screen, missing files, or a slow startup?<br/>Start with the problem. We’ll help with the next step.</p></div><div className="fix-service-grid">{services.map((s,i)=><Link to={serviceHref(s)} key={s.slug} className="fix-service"><div className="fix-service-top"><span className="fix-service-symbol" aria-hidden="true"><Icon name={serviceIcon(s.slug)}/></span><span className="fix-index">0{i+1}</span></div><h3>{s.name}</h3><p>{s.text}</p><span className="fix-service-link">Explore service <Icon name="arrow"/></span></Link>)}</div></section>}
  <RepairGuide/>
  <section className="fix-process"><div className="wrap"><div className="fix-section-heading"><div><p className="fix-eyebrow">LESS HASSLE. MORE HELP.</p><h2>Back to what matters.</h2></div><a className="fix-text-link" href="#quote">Let’s get it fixed <Icon name="arrow"/></a></div><div className="fix-steps">{[["Tell us what’s up","Share the brand, model and symptoms. Not sure what’s wrong? That’s fine too."],["Know the plan","We’ll confirm what needs checking, explain the options and quote before work starts."],["Leave it with us","Once you approve, we’ll arrange the repair and explain what was fixed."]].map(([title,text],i)=><div key={title}><span>0{i+1}</span><h3>{title}</h3><p>{text}</p></div>)}</div></div></section>
  <RepairCare/>
  <section className="fix-contact wrap"><div><p className="fix-eyebrow">LET’S TALK TECH</p><h2>Something<br/>not working?<br/><span>We’re on it.</span></h2><p>Tell us the model and what’s going wrong.<br/>We’ll call to discuss the repair and availability.</p>{cities.length>0 && <div id="areas" className="fix-areas"><h3>At your doorstep in</h3><div>{cities.map(c=><Link key={c.slug} to={cityHref(c)}>{c.name} <Icon name="arrow"/></Link>)}</div></div>}</div><LeadForm id="quote"/></section>
  {store.faqs?.length ? <section className="fix-faq wrap"><div><p className="fix-eyebrow">A FEW THINGS TO KNOW</p><h2>Good questions.</h2></div><div>{store.faqs.map(f=><details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}</div></section>:null}
 </>;
}
