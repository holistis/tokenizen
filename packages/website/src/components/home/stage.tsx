// A rendered scene on a page: a silent loop that plays by itself, or a still. A reader who asked for less motion gets the still.
// It has no frame: the stylesheet (.stage) lets its edges run into the page, so it reads as part of the site and not as a picture put on it.
export function Stage({ name, alt, moving = false }: { name: string; alt: string; moving?: boolean }) {
  const still = `/media/scenes/${name}.jpg`;
  return (
    <div className="stage">
      {moving ? (
        <>
          <video src={`/media/scenes/${name}.mp4`} poster={still} aria-label={alt} autoPlay muted loop playsInline preload="metadata" className="block aspect-video h-auto w-full motion-reduce:hidden" />
          <img src={still} alt={alt} width={1280} height={720} loading="lazy" decoding="async" className="hidden h-auto w-full motion-reduce:block" />
        </>
      ) : (
        <img src={still} alt={alt} width={1600} height={900} loading="lazy" decoding="async" className="block h-auto w-full" />
      )}
    </div>
  );
}
