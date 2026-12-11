"use client";
import Link from "next/link";
import AccuracyRing from "./AccuracyRing";
import "./result-panel.css";

export interface ResultData {
  wpm: number;
  accuracy: number;
  errorCount: number;
  isPassed?: boolean;
  failureReason?: "ERROR_THRESHOLD";
  stars?: number;
  conditions?:
    | { kind: "legacy"; noError: boolean; withinT: boolean; withinTwoThirds: boolean }
    | { kind: "normalized"; accuracy: boolean; targetSpeed: boolean; advancedSpeed: boolean }
    | { kind: "assessment"; completed: boolean; accuracyGate: boolean; precision: boolean; precisionRequirement: string; targetSpeed: boolean; advancedSpeed: boolean };
  tMs?: number;
  noInput?: boolean;
  saved?: boolean;
  errors?: { code: string; expectedWord: string; actualWord: string }[];
}

const CODE: Record<string, string> = {
  E01: "Thiếu ký tự",
  E02: "Thừa ký tự",
  E03: "Sai ký tự",
  E04: "Sai dấu",
  E05: "Sai chữ hoa",
  E06: "Khoảng trắng",
};

const formatNumber = (value: number) =>
  new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 1 }).format(value);

function getSpeedTier(wpm: number): { label: string; pct: number } {
  const pct = Math.max(4, Math.min(100, Math.round((wpm / 90) * 100)));
  if (wpm >= 75) return { label: "Siêu tốc", pct };
  if (wpm >= 55) return { label: "Chuyên nghiệp", pct };
  if (wpm >= 38) return { label: "Thành thạo", pct };
  if (wpm >= 22) return { label: "Cơ bản", pct };
  return { label: "Khởi động", pct };
}

export default function ResultPanel({
  r,
  actions,
  title = "Kết quả luyện tập",
  description,
  context = "Luyện tập",
  hint = "Lỗi chỉ được tính khi chốt từ; lỗi sửa trước khi chốt không ảnh hưởng kết quả.",
  note,
}: {
  r: ResultData;
  actions: React.ReactNode;
  title?: string;
  description?: string;
  context?: string;
  hint?: string;
  note?: string;
}) {
  const stars = r.stars ?? 0;
  const heroTone =
    r.isPassed === false || r.failureReason === "ERROR_THRESHOLD"
      ? "is-fail"
      : r.stars !== undefined
        ? stars >= 2
          ? "is-pass"
          : "is-warn"
        : r.isPassed === true
          ? "is-pass"
          : "is-info";

  const statusPill =
    r.failureReason === "ERROR_THRESHOLD"
      ? "Vượt ngưỡng lỗi"
      : r.isPassed === false
        ? "Chưa đạt"
        : r.stars !== undefined
          ? `${stars}/3 sao`
          : r.isPassed === true
            ? "Đạt yêu cầu"
            : "Đã hoàn thành";

  const headline =
    r.failureReason === "ERROR_THRESHOLD"
      ? "Bài dừng sớm do vượt ngưỡng lỗi"
      : r.isPassed === false
        ? "Chưa đạt yêu cầu"
        : r.stars !== undefined
          ? stars >= 2
            ? `Hoàn thành xuất sắc · ${stars}/3 sao`
            : `Hoàn thành · ${stars}/3 sao`
          : r.isPassed === true
            ? "Hoàn thành bài luyện"
            : title;

  const subline =
    r.failureReason === "ERROR_THRESHOLD"
      ? "Số lỗi vượt quá 30% tổng ký tự. Hãy chậm lại một chút để giữ độ chính xác ổn định."
      : r.isPassed === false
        ? "Độ chính xác cần đạt tối thiểu 90% để hoàn thành bài luyện này."
        : description ?? "Phân tích tốc độ, độ chính xác và các từ cần lưu ý trong lượt gõ vừa rồi.";

  const accTone = r.accuracy >= 95 ? "mint" : r.accuracy >= 85 ? "amber" : "coral";
  const cpm = Math.round(r.wpm * 5);
  const tier = getSpeedTier(r.wpm);

  const conditionItems =
    r.conditions?.kind === "legacy"
      ? [
          { label: "Không có lỗi khi chốt", ok: r.conditions.noError },
          { label: "Trong thời gian quy định", ok: r.conditions.withinT },
          { label: "Trong 2/3 thời gian", ok: r.conditions.withinTwoThirds },
        ]
      : r.conditions?.kind === "normalized"
        ? [
            { label: "Độ chính xác yêu cầu", ok: r.conditions.accuracy },
            { label: "Tốc độ mục tiêu", ok: r.conditions.targetSpeed },
            { label: "Tốc độ nâng cao", ok: r.conditions.advancedSpeed },
          ]
        : r.conditions?.kind === "assessment"
          ? [
              { label: "Độ chính xác tối thiểu 95%", ok: r.conditions.accuracyGate },
              { label: r.conditions.precisionRequirement || "Độ chính xác đạt chuẩn", ok: r.conditions.precision },
              { label: "Thời gian / tốc độ mục tiêu", ok: r.conditions.targetSpeed },
              { label: "Tốc độ vượt chuẩn và độ chính xác đạt chuẩn", ok: r.conditions.advancedSpeed },
            ]
        : null;

  return (
    <section className="rp-bento" aria-live="polite">
      
      <article className={`rp-spotlight ${heroTone}`}>
        <div className="rp-spot-top">
          <span className="rp-chip-main">{title}</span>
          <span className={`rp-pill-status ${heroTone}`}>{statusPill}</span>
          <span className={`rp-pill-save${r.saved === false ? " is-unsaved" : ""}`}>
            <i aria-hidden="true" />
            {r.saved === false ? "Chưa lưu" : "Đã lưu"}
          </span>
        </div>

        <div className="rp-spot-head">
          <h1>{headline}</h1>
          <p>{subline}</p>
        </div>

        {r.stars !== undefined && (
          <div className="rp-star-ribbon" aria-label={`${stars} trên 3 sao`}>
            <div className="rp-stars">
              {[0, 1, 2].map((idx) => (
                <span key={idx} className={idx < stars ? "is-earned" : ""}>★</span>
              ))}
            </div>
            <div className="rp-star-copy">
              <strong>{stars >= 2 ? "Mở khóa cấp tiếp theo" : "Cần tối thiểu 2 sao"}</strong>
              <span>{r.conditions?.kind === "assessment"
                ? !r.conditions.completed
                  ? "Cần hoàn thành bài và đạt độ chính xác từ 95% mới được xét sao."
                  : !r.conditions.accuracyGate
                    ? "Cần đạt độ chính xác từ 95% mới được xét sao."
                    : !r.conditions.precision
                      ? `Chưa đạt chuẩn sao chính xác: ${r.conditions.precisionRequirement}. Tốc độ không thể thay thế điều kiện này.`
                      : stars >= 2
                        ? "Đạt từ 2/3 sao để mở khóa cấp tiếp theo."
                        : "Đã đạt chuẩn chính xác; cần thêm tiêu chí tốc độ để đạt tối thiểu 2/3 sao."
                : stars >= 2
                  ? "Đạt từ 2/3 sao để mở khóa cấp tiếp theo."
                  : "Thử lại để cải thiện số sao của bạn."}</span>
            </div>
          </div>
        )}

        {r.noInput ? (
          <div className="rp-empty-stage">
            <strong>Chưa có nội dung được nhập</strong>
            <span>Hãy bắt đầu gõ ở lượt tiếp theo để hệ thống đo tốc độ và độ chính xác.</span>
          </div>
        ) : (
          <div className="rp-hero-stage">
            <div className="rp-wpm-hero">
              <small>TỐC ĐỘ THỰC (NET WPM)</small>
              <div className="rp-wpm-number">
                <strong className="mono">{formatNumber(r.wpm)}</strong>
                <span>WPM</span>
              </div>
              <div className="rp-wpm-meta">
                <span className="rp-tier-badge">{tier.label}</span>
                <span className="mono">≈ {cpm} ký tự/phút</span>
              </div>
            </div>

            <div className="rp-ring-wrap">
              <AccuracyRing value={r.accuracy} size={136} tone={accTone} />
            </div>
          </div>
        )}

        <div className="rp-action-dock">
          <div className="rp-actions-row">{actions}</div>
        </div>
      </article>

      
      <div className="rp-analytics">
        
        {!r.noInput && (
          <div className="rp-stat-strip">
            <article className="rp-kpi is-blue">
              <small>Tốc độ thực</small>
              <strong className="mono">{formatNumber(r.wpm)} <em>WPM</em></strong>
              <div className="rp-kpi-bar"><i style={{ width: `${tier.pct}%` }} /></div>
              <span>Mức {tier.label.toLowerCase()}</span>
            </article>

            <article className={`rp-kpi is-${accTone}`}>
              <small>Độ chính xác</small>
              <strong className="mono">{formatNumber(r.accuracy)}%</strong>
              <div className="rp-kpi-bar"><i style={{ width: `${Math.min(100, Math.round(r.accuracy))}%` }} /></div>
              <span>{r.accuracy >= 95 ? "Rất chuẩn xác" : r.accuracy >= 90 ? "Đạt chuẩn" : "Cần giảm lỗi"}</span>
            </article>

            <article className={`rp-kpi ${r.errorCount === 0 ? "is-mint" : "is-coral"}`}>
              <small>Lỗi khi chốt</small>
              <strong className="mono">{r.errorCount} <em>lỗi</em></strong>
              <div className="rp-kpi-bar"><i style={{ width: `${r.errorCount === 0 ? 100 : Math.min(100, r.errorCount * 12)}%` }} /></div>
              <span>{r.errorCount === 0 ? "Không mắc lỗi nào" : "Đã ghi nhận chi tiết"}</span>
            </article>

            <article className="rp-kpi is-indigo">
              <small>Nhịp gõ ước tính</small>
              <strong className="mono">{cpm} <em>CPM</em></strong>
              <div className="rp-kpi-bar"><i style={{ width: `${Math.min(100, Math.round((cpm / 420) * 100))}%` }} /></div>
              <span>Ký tự chuẩn mỗi phút</span>
            </article>
          </div>
        )}

        
        {conditionItems && (
          <section className="rp-panel rp-criteria-panel" aria-label="Tiêu chí đạt sao">
            <div className="rp-panel-head">
              <h2>Tiêu chí đánh giá bài tổng kết</h2>
              <span className="rp-head-tag">{conditionItems.filter((i) => i.ok).length}/{conditionItems.length} tiêu chí đạt</span>
            </div>
            <div className="rp-criteria-grid">
              {conditionItems.map((item) => (
                <div key={item.label} className={`rp-crit-card ${item.ok ? "is-ok" : "is-no"}`}>
                  <span className="rp-crit-icon" aria-hidden="true">{item.ok ? "✓" : "✕"}</span>
                  <div>
                    <strong>{item.label}</strong>
                    <small>{item.ok ? "Đã đạt" : "Chưa đạt"}</small>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        
        <section className="rp-panel rp-errors-panel" aria-label="Phân tích lỗi đã ghi nhận">
          <div className="rp-panel-head">
            <div className="rp-panel-title">
              <h2>Phân tích lỗi đã ghi nhận</h2>
              <span className={`rp-count-pill${(r.errors?.length ?? 0) === 0 ? " is-clean" : ""}`}>
                {(r.errors?.length ?? 0) === 0 ? "0 lỗi" : `${r.errors?.length} từ sai`}
              </span>
            </div>
            <span className="rp-context-chip">{context}</span>
          </div>

          {r.errors && r.errors.length > 0 ? (
            <div className="rp-diff-grid">
              {r.errors.map((error, index) => (
                <div key={`${error.code}-${index}`} className="rp-diff-card">
                  <div className="rp-diff-words mono">
                    <span className="rp-diff-exp" title="Từ đúng">{error.expectedWord || "∅"}</span>
                    <span className="rp-diff-arrow" aria-hidden="true">→</span>
                    <span className="rp-diff-act" title="Bạn đã gõ">{error.actualWord || "Bỏ sót"}</span>
                  </div>
                  <span className="rp-diff-tag">{CODE[error.code] ?? error.code}</span>
                </div>
              ))}
            </div>
          ) : r.errorCount === 0 ? (
            <div className="rp-perfect-box">
              <span className="rp-perfect-emblem" aria-hidden="true">✓</span>
              <div>
                <strong>Phiên gõ hoàn hảo — Không mắc lỗi nào</strong>
                <p>Mọi từ bạn chốt đều khớp hoàn toàn với văn bản mẫu. Duy trì nhịp ổn định này ở bài tiếp theo nhé!</p>
              </div>
            </div>
          ) : (
            <div className="rp-perfect-box is-neutral">
              <span className="rp-perfect-emblem" aria-hidden="true">i</span>
              <div>
                <strong>Đã ghi nhận {r.errorCount} lỗi trong lượt này</strong>
                <p>Lượt luyện này không lưu bảng đối chiếu từng từ sai riêng lẻ.</p>
              </div>
            </div>
          )}

          <footer className="rp-panel-foot">
            <span className="rp-foot-dot" aria-hidden="true" />
            <p>{note ?? hint}</p>
          </footer>
        </section>
      </div>
    </section>
  );
}

export const LinkBtn = ({ href, children, ghost }: { href: string; children: React.ReactNode; ghost?: boolean }) => (
  <Link href={href} className={`btn ${ghost ? "ghost" : ""}`}>{children}</Link>
);
