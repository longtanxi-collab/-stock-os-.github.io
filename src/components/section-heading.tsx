type SectionHeadingProps = {
  eyebrow?: string;
  title: string;
  description?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
}: SectionHeadingProps) {
  return (
    <div className="max-w-3xl">
      {eyebrow ? (
        <p className="mb-2 text-sm font-semibold text-teal">{eyebrow}</p>
      ) : null}
      <h2 className="text-2xl font-semibold text-ink sm:text-3xl">{title}</h2>
      {description ? (
        <p className="mt-3 leading-7 text-stone-600">{description}</p>
      ) : null}
    </div>
  );
}
