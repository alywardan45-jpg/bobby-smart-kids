export function SkeletonCard() {
  return (
    <div
      aria-hidden="true"
      className="bobby-skeleton flex flex-col overflow-hidden"
      style={{
        aspectRatio: '3 / 4',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--line)',
        backgroundColor: 'var(--surface-2)',
      }}
    />
  );
}

export function SkeletonGrid({ count = 8 }: { count?: number }) {
  return (
    <div
      aria-busy="true"
      className="grid gap-4"
      style={{
        gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
      }}
    >
      {Array.from({ length: count }, (_, idx) => (
        <SkeletonCard key={idx} />
      ))}
    </div>
  );
}
