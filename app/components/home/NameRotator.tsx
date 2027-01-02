import { site } from "../../template/config";

/* Names are rendered visually through CSS without duplicating them in the H1
   text that search engines and screen readers index. */
export default function NameRotator({ name }: { name: string }) {
  const names = [...new Set([name, ...site.author.aliases])].slice(0, 3);
  if (names.length === 1) return <b>{name}</b>;
  // Three slots plus a copy of the first name to loop back.
  const track = [name, names[1], names[2] ?? name, name];

  return (
    <span className="name-rotator">
      <span className="sr-only">{names.join(" / ")}</span>
      <span className="name-rotator-track" aria-hidden="true">
        {track.map((name, i) => (
          <b key={`${name}-${i}`} data-name={name} />
        ))}
      </span>
    </span>
  );
}
