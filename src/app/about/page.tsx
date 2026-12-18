import Link from "next/link";
import Reveal from "@/components/motion/Reveal";
import BrushRule from "@/components/motion/BrushRule";

const steps = [
  ["01", "Consultation", "We listen closely, understand the space, and agree on a direction together."],
  ["02", "Surface Prep", "Careful preparation creates the quiet foundation every lasting finish needs."],
  ["03", "Pigments & Finishes", "Color, texture, and materials are layered with intention and a steady hand."],
  ["04", "Final Reveal", "We walk through the finished work together and make sure every detail feels right."],
];

export default function AboutPage() {
  return <div className="flex-1">
    <section className="bg-gallery-charcoal px-6 py-28 text-gallery-cream sm:px-10"><div className="mx-auto max-w-7xl"><Reveal><p className="text-xs uppercase tracking-[0.3em] text-gallery-gold">The studio</p><h1 className="mt-5 max-w-4xl font-display text-6xl leading-tight sm:text-8xl">A painting practice rooted in care.</h1><p className="mt-8 max-w-2xl text-lg leading-8 text-gallery-cream/70">Golden Art Painting brings thoughtful artistry to homes, gathering places, and the objects we choose to live with.</p></Reveal></div></section>
    <section className="mx-auto grid max-w-7xl gap-12 px-6 py-24 sm:px-10 md:grid-cols-[1fr_1.2fr]"><Reveal><p className="text-xs uppercase tracking-[0.25em] text-gallery-gold">Our story</p><h2 className="mt-4 font-display text-5xl">Made with purpose</h2></Reveal><Reveal delay={0.12}><p className="text-lg leading-8 text-gallery-ink">We believe painting can do more than finish a surface. It can change how a room feels, preserve a sense of place, and make everyday moments more considered. Our studio brings the same attention to an architectural finish as to an original work on canvas.</p><p className="mt-6 leading-7 text-gallery-ink">Every project begins with conversation and grows through a close relationship with materials. We value honest craft, a measured pace, and results that feel at home in their setting.</p><BrushRule className="mt-10 w-24" /></Reveal></section>
    <section className="bg-gallery-stone px-6 py-24 sm:px-10"><div className="mx-auto max-w-7xl"><Reveal><p className="text-xs uppercase tracking-[0.25em] text-gallery-gold">How we work</p><h2 className="mt-3 font-display text-5xl">A considered process</h2></Reveal><div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">{steps.map(([number, title, description]) => <Reveal key={number}><div className="border-t border-gallery-gold pt-5"><span className="text-xs tracking-widest text-gallery-gold">{number}</span><h3 className="mt-5 font-display text-3xl">{title}</h3><p className="mt-3 text-sm leading-6 text-gallery-ink">{description}</p></div></Reveal>)}</div></div></section>
    <section className="mx-auto max-w-7xl px-6 py-24 sm:px-10"><Reveal><p className="text-xs uppercase tracking-[0.25em] text-gallery-gold">Studio milestones</p><h2 className="mt-3 font-display text-5xl">Growing through the work</h2><div className="mt-10 grid gap-8 md:grid-cols-3">{[["A practice takes shape", "A commitment to intentional painting and lasting materials."], ["From canvas to space", "The studio expands into murals and architectural finishes."], ["A shared point of view", "Original art and crafted environments come together under one name."]].map(([title, text]) => <div key={title}><BrushRule className="w-14"/><h3 className="mt-5 font-display text-2xl">{title}</h3><p className="mt-2 text-sm leading-6 text-gallery-ink">{text}</p></div>)}</div><Link href="/contact" className="mt-12 inline-block border-b border-gallery-gold pb-2 text-sm">Tell us about your project →</Link></Reveal></section>
  </div>;
}
