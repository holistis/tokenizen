// A rendered scene on a page: a silent loop that plays by itself, or a still. A reader who asked for less motion gets the still.
const frame = "mx-auto mb-10 block w-full max-w-5xl rounded-2xl border border-border";

export function Stage({ name, alt, moving = false }: { name: string; alt: string; moving?: boolean }) {
  const still = `/media/scenes/${name}.jpg`;
  if (!moving) return <img src={still} alt={alt} width={1600} height={900} loading="lazy" decoding="async" className={`${frame} h-auto`} />;
  return (
    <>
      <video src={`/media/scenes/${name}.mp4`} poster={still} aria-label={alt} autoPlay muted loop playsInline preload="metadata" className={`${frame} aspect-video h-auto motion-reduce:hidden`} />
      <img src={still} alt={alt} width={1280} height={720} loading="lazy" decoding="async" className={`${frame} hidden h-auto motion-reduce:block`} />
    </>
  );
}
