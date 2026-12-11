"use client";
import { useEffect, useRef, useState } from "react";
import { sanitizeCustomText } from "@/core/typing";
import { api } from "@/lib/client";
import { extractText } from "@/lib/extract";
import PageHeading from "@/components/PageHeading";
import ResultPanel, { type ResultData } from "@/features/typing/ui/ResultPanel";
import TypingSurface, { type FinishPayload } from "@/features/typing/ui/TypingSurface";

type Mode = "CUSTOM_TEXT" | "WEAKNESS";
interface Weak { word: string; count: number; errorCode: string }
interface WeakResponse { words: Weak[]; total: number; groupCounts: Record<string, number>; hiddenWords: string[] }
interface RecentText { id: string; title: string; preview: string; text: string; chars: number }
type WeakGroup = "all" | "E01" | "E02" | "E03" | "E04" | "E05" | "E06" | "hidden";
const ERROR_GROUPS: { id: WeakGroup; label: string; hint: string; icon: string }[] = [
  { id: "all", label: "Tất cả", hint: "Mọi loại lỗi", icon: "▦" },
  { id: "E01", label: "Thiếu ký tự", hint: "Bỏ sót chữ hoặc từ", icon: "↙" },
  { id: "E02", label: "Thừa ký tự", hint: "Gõ thêm chữ hoặc từ", icon: "↗" },
  { id: "E03", label: "Thay thế", hint: "Gõ nhầm ký tự", icon: "↔" },
  { id: "E04", label: "Sai dấu", hint: "Dấu tiếng Việt", icon: "◌" },
  { id: "E05", label: "Sai chữ hoa", hint: "Hoa và thường", icon: "T" },
  { id: "E06", label: "Dấu cách", hint: "Khoảng trắng", icon: "·" },
];

export default function PracticeClient({ initialTab = "CUSTOM_TEXT" }: { initialTab?: Mode }) {
  const [tab] = useState<Mode>(initialTab);
  const [textSource, setTextSource] = useState<"paste" | "file">("paste");
  const [recentTexts, setRecentTexts] = useState<RecentText[]>([]);
  const [fileName, setFileName] = useState("");
  const [fileSize, setFileSize] = useState("");
  const [draft, setDraft] = useState("");
  const [target, setTarget] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>("CUSTOM_TEXT");
  const [note, setNote] = useState("");
  const [res, setRes] = useState<ResultData | null>(null);
  const [run, setRun] = useState(0);
  const [weak, setWeak] = useState<WeakResponse | null>(null);
  const [page, setPage] = useState(1);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [weakGroup, setWeakGroup] = useState<WeakGroup>("all");
  const [weakSearch, setWeakSearch] = useState("");
  const [categorySearch, setCategorySearch] = useState("");
  const [categoryOpen, setCategoryOpen] = useState(false);
  const categoryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("typing-vn-recent-texts");
      if (saved) setRecentTexts(JSON.parse(saved) as RecentText[]);
    } catch {
      setRecentTexts([]);
    }
  }, []);

  useEffect(() => {
    if (tab !== "WEAKNESS") return;
    let active = true;
    const params = new URLSearchParams({ page: String(page), pageSize: "30" });
    if (weakGroup !== "all" && weakGroup !== "hidden") params.set("group", weakGroup);
    if (weakSearch.trim()) params.set("q", weakSearch.trim());
    api<WeakResponse & { allTotal?: number; page?: number }>(`/api/practice/weakness?${params.toString()}`)
      .then((data) => {
        if (!active) return;
        setWeak(data);
        if (data.page && data.page !== page) setPage(data.page);
      })
      .catch((e) => { if (active) setNote(e.message); });
    return () => { active = false; };
  }, [tab, page, weakGroup, weakSearch]);

  useEffect(() => {
    function closeCategory(event: MouseEvent) {
      if (!categoryRef.current?.contains(event.target as Node)) setCategoryOpen(false);
    }
    document.addEventListener("mousedown", closeCategory);
    return () => document.removeEventListener("mousedown", closeCategory);
  }, []);

  async function reloadWeakWords() {
    try {
      const params = new URLSearchParams({ page: String(page), pageSize: "30" });
      if (weakGroup !== "all" && weakGroup !== "hidden") params.set("group", weakGroup);
      if (weakSearch.trim()) params.set("q", weakSearch.trim());
      const data = await api<WeakResponse & { allTotal?: number; page?: number }>(`/api/practice/weakness?${params.toString()}`);
      setWeak(data);
      if (data.page && data.page !== page) setPage(data.page);
    } catch (e) {
      setNote((e as Error).message);
    }
  }

  async function restoreHidden(words: string[] | null) {
    try {
      await api("/api/practice/weakness", { method: "PATCH", body: { words } });
      await reloadWeakWords();
    } catch (e) {
      setNote((e as Error).message);
    }
  }

  async function hideWords(words: string[]) {
    try {
      await api("/api/practice/weakness", { method: "PATCH", body: { words, hidden: true } });
      setPicked((current) => {
        const next = new Set(current);
        words.forEach((word) => next.delete(word));
        return next;
      });
      await reloadWeakWords();
    } catch (e) {
      setNote((e as Error).message);
    }
  }

  const san = sanitizeCustomText(draft);

  async function onFile(f: File | undefined) {
    if (!f) return;
    setNote("");
    try {
      const extracted = await extractText(f);
      setFileName(f.name);
      setFileSize(f.size < 1024 * 1024 ? `${(f.size / 1024).toFixed(1)} KB` : `${(f.size / (1024 * 1024)).toFixed(1)} MB`);
      setDraft(extracted);
    } catch (e) {
      setFileName("");
      setFileSize("");
      setNote((e as Error).message);
    }
  }
  function start(text: string, m: Mode) {
    setRes(null);
    setMode(m);
    setTarget(text);
    if (m === "CUSTOM_TEXT") {
      const entry: RecentText = { id: crypto.randomUUID(), title: text.split("\n")[0].slice(0, 38) || "Văn bản không tiêu đề", preview: text.replace(/\s+/g, " ").slice(0, 92), text, chars: [...text].length };
      const next = [entry, ...recentTexts.filter((item) => item.text !== text)].slice(0, 5);
      setRecentTexts(next);
      try {
        window.localStorage.setItem("typing-vn-recent-texts", JSON.stringify(next));
      } catch {
        // Không để lỗi lưu lịch sử làm gián đoạn lượt luyện tập.
      }
    }
    setRun((n) => n + 1);
  }
  async function onFinish(f: FinishPayload) {
    try {
      setRes(await api<ResultData>("/api/results/practice", { body: { mode, content: target, durationMs: f.durationMs, commitLog: f.commitLog, commitTimes: f.commitTimes, finalText: f.finalText, confirmedMissing: f.confirmedMissing } }));
      if (mode === "WEAKNESS") await reloadWeakWords();
    } catch (e) {
      setNote((e as Error).message);
    }

  }

  const visibleWeakWords = weak?.words ?? [];
  const allWeakTotal = (weak as (WeakResponse & { allTotal?: number }) | null)?.allTotal ?? weak?.total ?? 0;
  const groupItems = weak ? ERROR_GROUPS.map((group) => ({ ...group, count: group.id === "all" ? allWeakTotal : weak.groupCounts[group.id] ?? 0 })) : [];
  const selectedWeakWords = [...picked].map((word) => {
    const found = weak?.words.find((item) => item.word === word);
    return found ?? { word, errorCode: "E03" as const, count: 0 };
  });
  const visibleWordKeys = visibleWeakWords.map((word) => word.word);
  const visibleSelectedCount = visibleWordKeys.filter((word) => picked.has(word)).length;
  const isVisibleGroupSelected = visibleWordKeys.length > 0 && visibleSelectedCount === visibleWordKeys.length;
  const toggleVisibleGroup = () => setPicked((current) => {
    const next = new Set(current);
    if (isVisibleGroupSelected) visibleWordKeys.forEach((word) => next.delete(word));
    else visibleWordKeys.forEach((word) => next.add(word));
    return next;
  });

  if (target !== null) {
    return (
      <div className="grid gap-4">
        {!res && <TypingSurface key={run} target={target} multiline={target.includes("\n")} displayMode={mode === "WEAKNESS" ? "arc" : "paragraph"} allowPause title={mode === "WEAKNESS" ? "Luyện từ hay gõ sai" : "Luyện văn bản tự chọn"} onFinish={onFinish} />}
        {note && <p role="alert" style={{ color: "var(--coral)" }}>{note}</p>}
        {res && <ResultPanel
          r={res}
          title="Kết quả luyện tập"
          context={mode === "WEAKNESS" ? "Luyện tập lỗi sai" : "Luyện văn bản tự chọn"}
          note={mode === "WEAKNESS"
            ? "Lượt luyện này được ghi nhận riêng; các lỗi đã chốt cũng được thêm vào danh sách ôn tập."
            : "Các lỗi đã chốt trong lượt luyện này sẽ được thêm vào mục Luyện tập lỗi sai."}
          actions={<><button className="btn" onClick={() => start(target, mode)}>Làm lại</button><button className="btn ghost" onClick={() => { setTarget(null); setRes(null); }}>Quay lại</button></>}
        />}
      </div>
    );
  }

  return (
    <div className="practice-page-content grid gap-5">
      <PageHeading
        eyebrow="LUYỆN TẬP VĂN BẢN"
        title={tab === "CUSTOM_TEXT" ? "Luyện văn bản tùy chọn" : "Luyện tập lỗi sai"}
        description={tab === "CUSTOM_TEXT" ? "Nhập hoặc dán đoạn văn bản bạn muốn luyện gõ." : "Tập trung vào những từ bạn thường xuyên gõ sai để tiến bộ nhanh hơn."}
        icon="⌨"
      />
      {tab === "CUSTOM_TEXT" ? (
        <section id="custom-text" className="practice-dashboard">
          <div>
          <div className="practice-editor-toolbar">
          <div className="practice-choice-grid">
            <button type="button" className={`practice-choice-card ${textSource === "paste" ? "is-active" : ""}`} onClick={() => setTextSource("paste")}>
              <span className="practice-choice-icon">▣</span><span className="practice-choice-copy"><strong>Nhập/dán văn bản</strong></span>
            </button>
            <button type="button" className={`practice-choice-card ${textSource === "file" ? "is-active" : ""}`} onClick={() => setTextSource("file")}>
              <span className="practice-choice-icon">↥</span><span className="practice-choice-copy"><strong>Nhập từ file</strong></span>
            </button>
          </div>
          <button type="button" className="practice-clear-button" onClick={() => { setDraft(""); setFileName(""); setFileSize(""); }}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18M8 6V4h8v2m3 0-.9 14H5.9L5 6m4 4v6m6-6v6" /></svg><span>Xóa nội dung</span></button>
          </div>
          <div className="practice-dashboard-editor">
            {textSource === "paste" ? (
              <label className={`practice-editor-field ${san.text ? "has-content" : ""}`}><span className="practice-editor-label"><span>Nội dung văn bản</span><span className={san.text ? "practice-input-status is-ready" : "practice-input-status"}>{san.text ? "✓ Đã nhập" : "Chưa có nội dung"}{san.text && <small>{[...san.text].length.toLocaleString("vi-VN")} ký tự</small>}</span></span>
                <textarea className="input mono practice-editor" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Dán văn bản tiếng Việt bạn muốn luyện vào đây…" autoFocus />
              </label>
            ) : (
              <label className="practice-dropzone" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); void onFile(e.dataTransfer.files[0]); }}>
                <span className={`practice-dropzone-icon ${fileName ? "is-ready" : ""}`}>{fileName ? "✓" : "↥"}</span><strong>{fileName || "Kéo thả file vào đây"}</strong><span>{fileName ? `${fileSize} · ${[...san.text].length.toLocaleString("vi-VN")} ký tự · Bấm để chọn file khác` : "hoặc bấm để chọn TXT, DOCX, PDF"}</span>
                <input type="file" accept=".txt,.docx,.pdf" onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ""; void onFile(file); }} aria-label="Chọn tệp" />
                <small>File được đọc ngay trên trình duyệt · PDF ảnh chưa hỗ trợ OCR</small>
              </label>
            )}
          </div>
          <section className="card grid gap-3 p-5">
          <p className="practice-section-label">XÁC NHẬN NỘI DUNG LUYỆN</p>
          <p className="mute text-sm">Văn bản sau khi chuẩn hóa: {[...san.text].length.toLocaleString("vi-VN")} ký tự.</p>
          {san.error === "TOO_LONG" && <p role="alert" style={{ color: "var(--coral)" }}>Văn bản vượt quá 20.000 ký tự. Hãy rút gọn.</p>}
          {san.warnShort && <p style={{ color: "var(--amber)" }}>Văn bản rất ngắn.</p>}
          {note && <p role="alert" style={{ color: "var(--coral)" }}>{note}</p>}
          {san.text && !san.error && (
            <details open><summary className="cursor-pointer text-sm font-semibold">Xem và xác nhận nội dung sẽ luyện</summary>
              <pre className="mono mt-2 max-h-48 overflow-auto whitespace-pre-wrap rounded-xl p-3 text-sm" style={{ background: "var(--bg)" }}>{san.text}</pre>
            </details>
          )}
          <button type="button" className="practice-start-button" disabled={!!san.error || !san.text} onClick={() => start(san.text, "CUSTOM_TEXT")}>▶ &nbsp; {san.text ? "Bắt đầu luyện tập" : "Nhập nội dung để bắt đầu"}</button>
          </section>
          </div>
          {recentTexts.length > 0 && <section className="practice-recent"><div className="practice-recent-heading"><div><span className="practice-section-label">VĂN BẢN GẦN ĐÂY</span><p>Tiếp tục luyện lại nội dung bạn đã dùng.</p></div></div><div className="practice-recent-list">{recentTexts.map((item) => <button type="button" key={item.id} onClick={() => { setDraft(item.text); setTextSource("paste"); }}><strong>{item.title}</strong><span>{item.preview}</span><small>{item.chars.toLocaleString("vi-VN")} ký tự <b>→</b></small></button>)}</div></section>}
        </section>
      ) : (
        <section id="weakness" className="weakness-shell grid gap-3">
          {!weak ? <p className="mute">Đang tải…</p> : weak.total === 0 && weak.hiddenWords.length === 0 ? (
            <div className="practice-empty-state">
              <div className="practice-empty-icon" aria-hidden="true">
                <svg viewBox="0 0 48 48" fill="none">
                  <path d="M12 9.5h24a3 3 0 0 1 3 3v23a3 3 0 0 1-3 3H12a3 3 0 0 1-3-3v-23a3 3 0 0 1 3-3Z" />
                  <path d="M15.5 16h17M15.5 22h11M15.5 28h7" />
                  <path d="m28 30 3 3 6-7" />
                </svg>
              </div>
              <span className="practice-section-label">KHU VỰC LUYỆN LỖI SAI</span>
              <h2>Chưa có từ nào cần luyện</h2>
              <p>Từ bạn gõ sai trong bài học, bài kiểm tra và các lượt luyện sẽ tự động xuất hiện ở đây để bạn ôn lại.</p>
              <a className="btn practice-empty-action" href="/roadmap"><span aria-hidden="true">→</span> Đi đến lộ trình</a>
              <small>Hoàn thành một lượt có lỗi để bắt đầu xây dựng danh sách ôn tập.</small>
            </div>
          ) : (
            <>
              <div className="weakness-steps" aria-label="Các bước luyện lỗi sai">
                <div className="weakness-step is-active"><b>1</b><span><strong>Chọn nhóm lỗi</strong><small>Chọn một nhóm hoặc tất cả</small></span></div>
                <div className={`weakness-step ${picked.size > 0 ? "is-active" : ""}`}><b>2</b><span><strong>Chọn từ</strong><small>Tích các từ bạn muốn luyện</small></span></div>
                <div className={`weakness-step ${picked.size > 0 ? "is-active" : ""}`}><b>3</b><span><strong>Tạo bài luyện</strong><small>Xem lại và bắt đầu luyện tập</small></span></div>
              </div>
              <div className="weakness-filter-bar" ref={categoryRef}>
                {(["all", "E01", "E03"] as WeakGroup[]).map((id) => {
                  const group = groupItems.find((item) => item.id === id);
                  if (!group || (id !== "all" && group.count === 0)) return null;
                  return (
                    <button type="button" key={id} className={`weakness-filter-tab ${weakGroup === id ? "is-active" : ""}`} onClick={() => { setWeakGroup(id); setPage(1); setPicked(new Set()); setCategoryOpen(false); }}>
                      <span aria-hidden="true">{group.icon}</span>
                      <strong>{group.label}</strong>
                      <b>{group.count}</b>
                    </button>
                  );
                })}
                {(() => {
                  const secondaryActive = ["E02", "E04", "E05", "E06", "hidden"].includes(weakGroup);
                  const activeGroup = weakGroup === "hidden"
                    ? { label: "Đang ẩn", icon: "⊘", count: weak.hiddenWords.length }
                    : groupItems.find((item) => item.id === weakGroup);
                  return (
                    <div className="weakness-category-menu">
                      <button type="button" className={`weakness-filter-tab weakness-more-tab ${secondaryActive ? "is-active" : ""}`} aria-expanded={categoryOpen} onClick={() => setCategoryOpen((open) => !open)}>
                        <span aria-hidden="true">{secondaryActive ? activeGroup?.icon : "▦"}</span>
                        <strong>{secondaryActive ? activeGroup?.label : "Danh mục khác"}</strong>
                        <b>{secondaryActive ? activeGroup?.count : ["E02", "E04", "E05", "E06", "hidden"].reduce((sum, id) => sum + (id === "hidden" ? weak.hiddenWords.length : weak.groupCounts[id] ?? 0), 0)}</b>
                        <svg className="weakness-more-chevron" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                          <path d="m7 10 5 5 5-5" />
                        </svg>
                      </button>
                      {categoryOpen && (
                        <div className="weakness-category-popover">
                          <label className="weakness-category-search">
                            <span aria-hidden="true">⌕</span>
                            <input value={categorySearch} onChange={(event) => setCategorySearch(event.target.value)} placeholder="Tìm nhóm lỗi hoặc trạng thái..." />
                          </label>
                          <div className="weakness-category-list">
                            {groupItems.filter((group) => ["E02", "E04", "E05", "E06"].includes(group.id) && group.count > 0 && group.label.toLowerCase().includes(categorySearch.trim().toLowerCase())).map((group) => (
                              <button type="button" key={group.id} className={weakGroup === group.id ? "is-active" : ""} onClick={() => { setWeakGroup(group.id); setPage(1); setPicked(new Set()); setCategoryOpen(false); setCategorySearch(""); }}>
                                <span aria-hidden="true">{group.icon}</span><strong>{group.label}</strong><b>{group.count}</b>
                              </button>
                            ))}
                            {"đang ẩn tự ẩn khôi phục".includes(categorySearch.trim().toLowerCase()) && (
                              <button type="button" className={`weakness-hidden-option ${weakGroup === "hidden" ? "is-active" : ""}`} onClick={() => { setWeakGroup("hidden"); setPage(1); setPicked(new Set()); setCategoryOpen(false); setCategorySearch(""); }}>
                                <span aria-hidden="true">⊘</span>
                                <span><strong>Đang ẩn</strong><small>Tự ẩn khi gõ đúng, tự khôi phục khi gõ sai</small></span>
                                <b>{weak.hiddenWords.length}</b>
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
              <div className="weakness-builder">
                <section className="weakness-picker">
                    <div className="weakness-builder-heading">
                      <div><h2>{weakGroup === "hidden" ? "Danh sách từ đang ẩn" : "Chọn từ để luyện"}</h2><p>{weakGroup === "hidden" ? "Các từ đã thành thạo sẽ tạm ẩn khỏi bài luyện mặc định." : `${weak.total} từ từ lịch sử lỗi của bạn. Chọn một hoặc nhiều từ để tạo bài luyện.`}</p></div>
                      {weakGroup !== "hidden" && <button type="button" className="btn ghost weakness-inline-action" onClick={toggleVisibleGroup}>{isVisibleGroupSelected ? "Bỏ nhóm này" : "Chọn tất cả"}</button>}
                      {weakGroup === "hidden" && <button type="button" className="btn ghost weakness-inline-action" disabled={weak.hiddenWords.length === 0} onClick={() => void restoreHidden(null)}>Khôi phục tất cả</button>}
                    </div>
                    {weakGroup === "hidden" && <div className="weakness-hidden-notice">Các từ này tự động ẩn sau khi gõ đúng thành thạo. Gõ sai ở bài khác sẽ tự khôi phục.</div>}
                    <div className="weakness-picker-toolbar">
                      <label className="weakness-search"><span aria-hidden="true">⌕</span><input value={weakSearch} onChange={(event) => { setWeakSearch(event.target.value); setPage(1); }} placeholder={weakGroup === "hidden" ? "Tìm từ đang ẩn..." : "Tìm từ (ví dụ: j, đfkk, …)"} aria-label="Tìm từ" /></label>
                      {weakGroup !== "hidden" && <span className="weakness-page-hint">Trang {page}/{Math.max(1, Math.ceil(weak.total / 30))}</span>}
                    </div>
                    {weakGroup === "hidden" ? (
                      <div className="weakness-hidden-list">
                        {weak.hiddenWords.filter((word) => word.toLocaleLowerCase().includes(weakSearch.toLocaleLowerCase())).map((word) => (
                          <div className="weakness-hidden-card" key={word}>
                            <span className="mono">{word}</span>
                            <button type="button" onClick={() => void restoreHidden([word])}>↶ Khôi phục</button>
                          </div>
                        ))}
                        {weak.hiddenWords.filter((word) => word.toLocaleLowerCase().includes(weakSearch.toLocaleLowerCase())).length === 0 && <div className="weakness-empty-list">Không có từ đang ẩn phù hợp.</div>}
                      </div>
                    ) : (
                      <>
                        <div className="weakness-word-list">{visibleWeakWords.map((w) => (
                          <div key={w.word} className={`weakness-word-card ${picked.has(w.word) ? "is-picked" : ""}`}>
                            <button type="button" className="weakness-word-select" aria-pressed={picked.has(w.word)} onClick={() => setPicked((s) => { const n = new Set(s); n.has(w.word) ? n.delete(w.word) : n.add(w.word); return n; })}>
                              <span className="weakness-word-check" aria-hidden="true" />
                              <span className="mono weakness-word-text">{w.word}</span>
                              <span className={`weakness-error-badge error-${w.errorCode.toLowerCase()}`}>{ERROR_GROUPS.find((group) => group.id === w.errorCode)?.label}</span>
                              <span className="mute weakness-word-count">×{w.count}</span>
                            </button>
                            <button type="button" className="weakness-hide-word" title={`Ẩn ${w.word}`} aria-label={`Ẩn ${w.word}`} onClick={() => void hideWords([w.word])}>⊘</button>
                          </div>
                        ))}
                        {visibleWeakWords.length === 0 && <div className="weakness-empty-list">Không tìm thấy từ nào phù hợp.</div>}</div>
                        <div className="weakness-pagination"><button className="btn ghost" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>←</button><span>Hiển thị {weak.total === 0 ? 0 : (page - 1) * 30 + 1}–{Math.min(page * 30, weak.total)} của {weak.total} từ</span><button className="btn ghost" disabled={page * 30 >= weak.total} onClick={() => setPage((p) => p + 1)}>→</button></div>
                      </>
                    )}
                </section>
                <aside className="weakness-selected-panel">
                    <div className="weakness-builder-heading"><div><h2>Từ đã chọn <b className="weakness-selected-pill">{picked.size}</b></h2><p>Các từ sẽ được đưa vào bài luyện.</p></div><button type="button" className="weakness-remove-all" disabled={picked.size === 0} onClick={() => setPicked(new Set())}>Xóa tất cả</button></div>
                    <div className="weakness-selected-list">{selectedWeakWords.map((w) => <div className="weakness-selected-item" key={w.word}><span className="weakness-drag-handle">⁙</span><strong className="mono">{w.word}</strong>{w.count > 0 && <span className={`weakness-error-badge error-${w.errorCode.toLowerCase()}`}>{ERROR_GROUPS.find((group) => group.id === w.errorCode)?.label}</span>}{w.count > 0 && <small>×{w.count}</small>}<button type="button" aria-label={`Bỏ ${w.word}`} onClick={() => setPicked((s) => { const n = new Set(s); n.delete(w.word); return n; })}>×</button></div>)}</div>
                    <div className="weakness-selected-actions"><button className="btn weakness-start-button" disabled={picked.size === 0} onClick={() => start([...picked].join(" "), "WEAKNESS")}>▶ &nbsp; {picked.size > 0 ? `Tạo bài luyện (${picked.size})` : "Chọn từ để luyện"} <span>›</span></button><button type="button" className="btn ghost" disabled={picked.size === 0} onClick={() => setPicked(new Set())}>♙ &nbsp; Bỏ chọn</button></div>
                </aside>
              </div>
            </>
          )}
          {note && <p role="alert" style={{ color: "var(--coral)" }}>{note}</p>}
        </section>
      )}
    </div>
  );
}
