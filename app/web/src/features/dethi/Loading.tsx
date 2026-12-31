export function Loading({ label }: { label: string }) {
  return (
    <div className="dt-loading" role="status" data-testid="dt-loading">
      <span className="dt-sr">{label}</span>
      <div />
      <div />
      <div />
    </div>
  );
}
