"use client";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto grid min-h-[40vh] w-full max-w-3xl content-center gap-4 px-4 py-8">
      <section className="card grid gap-3 p-6" role="alert">
        <h1 className="text-xl font-bold">Không thể tải nội dung</h1>
        <p className="text-sm text-[var(--mute)]">
          Đã xảy ra lỗi khi kết nối hoặc xử lý dữ liệu. Vui lòng thử lại hoặc tải lại trang sau.
        </p>
        {error.digest && <small className="text-[var(--mute)]">Mã lỗi: {error.digest}</small>}
        <button type="button" className="btn w-fit" onClick={reset}>Thử tải lại</button>
      </section>
    </div>
  );
}
