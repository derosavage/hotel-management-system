type StatCardProps = {
  label: string;
  value: string;
  accent?: string;
};

export function StatCard({ label, value, accent = "var(--accent)" }: StatCardProps) {
  return (
    <article className="card stat-card" style={{ borderColor: accent }}>
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}
