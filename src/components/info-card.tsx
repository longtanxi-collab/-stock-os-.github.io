type InfoCardProps = {
  title: string;
  description: string;
  tone?: "teal" | "coral" | "amber";
};

const toneClasses = {
  teal: "border-teal/20 bg-teal/5 text-teal",
  coral: "border-coral/20 bg-coral/5 text-coral",
  amber: "border-amber-500/25 bg-amber-50 text-amber-700",
};

export function InfoCard({
  title,
  description,
  tone = "teal",
}: InfoCardProps) {
  return (
    <article className="rounded-lg border border-line bg-white p-5 shadow-sm">
      <div
        className={`mb-4 h-2 w-14 rounded-md border ${toneClasses[tone]}`}
        aria-hidden="true"
      />
      <h3 className="text-lg font-semibold text-ink">{title}</h3>
      <p className="mt-3 leading-7 text-stone-600">{description}</p>
    </article>
  );
}
