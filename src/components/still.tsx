/** A scene as a picture, with its own crop for phones. The 3D fades in over it. */
export function Still({ name, alt, first = false }: { name: string; alt: string; first?: boolean }) {
  return (
    <picture>
      <source media="(max-width: 640px)" srcSet={`/images/${name}-phone.webp`} />
      <img
        className="still"
        src={`/images/${name}.webp`}
        alt={alt}
        width={1800}
        height={1125}
        fetchPriority={first ? "high" : undefined}
        loading={first ? undefined : "lazy"}
        decoding={first ? undefined : "async"}
      />
    </picture>
  );
}
