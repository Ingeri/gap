export default function Home() {
  return (
    <section className="flex flex-1 items-center justify-center px-6 py-24 sm:py-32">
      <div className="mx-auto max-w-3xl text-center">
        <p className="mb-5 text-xs font-medium uppercase tracking-[0.28em] text-gallery-gold">
          Art, made personal
        </p>
        <h1 className="font-display text-5xl leading-tight font-medium tracking-tight text-gallery-charcoal sm:text-7xl">
          A space for art that stays with you.
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-base leading-7 text-gallery-ink sm:text-lg">
          Golden Art Painting celebrates thoughtful work, creative spaces, and the stories held in every brushstroke.
        </p>
        <div className="mx-auto mt-10 h-px w-16 bg-gallery-gold" aria-hidden="true" />
        <p className="mt-5 text-sm text-gallery-ink">
          Foundation preview <span className="mx-2 text-gallery-gold">·</span> Cream, stone, ink, and gold
        </p>
      </div>
    </section>
  );
}
