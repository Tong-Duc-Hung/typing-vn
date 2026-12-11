export default function Loading() {
  return (
    <div className="mx-auto grid min-h-[40vh] w-full max-w-5xl content-start gap-4 px-4 py-8" aria-busy="true">
      <p className="card p-5 text-sm text-[var(--mute)]" role="status">Đang tải dữ liệu. Vui lòng chờ trong giây lát…</p>
      <div className="grid gap-4 md:grid-cols-2" aria-hidden="true">
        <div className="card min-h-40 animate-pulse" />
        <div className="card min-h-40 animate-pulse" />
      </div>
    </div>
  );
}
