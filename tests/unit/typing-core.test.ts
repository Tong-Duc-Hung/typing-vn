import assert from "node:assert/strict";
import { test } from "node:test";
import { InputTracker } from "../../src/core/typing/inputTracker";
import { classify } from "../../src/core/typing/classify";
import { canon, graphemes } from "../../src/core/typing/normalize";
import { scoreFinal, tokenize, TypingSession } from "../../src/core/typing/session";

test("Giữ đúng khoảng trắng giữa các từ và cuối dòng khi chấm văn bản", () => {
  assert.deepEqual(tokenize(" \nxin \tchào\n"), {
    units: ["xin", "chào"],
    seps: [" \t"],
    trail: "\n",
  });
});

test("Nhận diện dấu tiếng Việt dù được nhập bằng ký tự Unicode tổ hợp", () => {
  assert.deepEqual(graphemes("e\u0301"), ["é"]);
  assert.equal(canon("hòa"), canon("hoà"));
});

test("Gõ đúng toàn bộ bài không phát sinh lỗi và đạt độ chính xác 100%", () => {
  const result = scoreFinal("xin chào", "xin chào", 60_000);
  assert.deepEqual(
    {
      n: result.n,
      matched: result.matched,
      mistakeUnits: result.mistakeUnits,
      errorCount: result.errorCount,
      accuracy: result.accuracy,
      wpm: result.wpm,
      noInput: result.noInput,
    },
    { n: 8, matched: 8, mistakeUnits: 0, errorCount: 0, accuracy: 100, wpm: 1.6, noInput: false },
  );
});

test("Phân loại đúng lỗi thừa, thiếu, dính từ và tách từ", () => {
  const cases = [
    { target: "xin chào", typed: "xinn chào", code: "E02", S: 0, D: 0, I: 1 },
    { target: "xin chào", typed: "xin", code: "E01", S: 0, D: 5, I: 0 },
    { target: "xin chào", typed: "xinchào", code: "E06", S: 0, D: 1, I: 0 },
    { target: "xin", typed: "x in", code: "E06", S: 0, D: 0, I: 1 },
  ] as const;

  for (const expected of cases) {
    const result = scoreFinal(expected.target, expected.typed, 60_000);
    assert.equal(result.errorCount, 1, `${expected.target} / ${expected.typed}`);
    assert.equal(result.errors[0].code, expected.code);
    assert.deepEqual({ S: result.S, D: result.D, I: result.I }, {
      S: expected.S,
      D: expected.D,
      I: expected.I,
    });
  }
});

test("Phân biệt lỗi dấu, chữ hoa và khoảng trắng; chấp nhận cách đặt dấu tương đương", () => {
  assert.equal(classify("bàn", "ban"), "E04");
  assert.equal(classify("Ba", "ba"), "E05");
  assert.equal(classify("xin chào", "xin  chào"), "E06");
  assert.equal(classify("hòa", "hoà"), null);
});

test("Lỗi đã chốt vẫn được ghi nhận dù người dùng sửa từ ở lần nhập sau", () => {
  const session = new TypingSession("xin chào");
  session.commit("xinn ");
  session.commit("xin chào ");

  const result = session.finalizeCommitted(60_000);
  assert.equal(result.errorCount, 1);
  assert.equal(result.errors[0].actualWord, "xinn");
  assert.equal(result.errors[0].code, "E02");
  assert.equal(result.accuracy, 87.5);
});

test("Bài tính giờ chỉ tính phần đã chốt và dùng đủ thời lượng quy định", () => {
  const session = new TypingSession("xin chào");
  session.commit("xin ");

  const result = session.finalizeTimed(30_000);
  assert.equal(result.n, 4);
  assert.equal(result.matched, 4);
  assert.equal(result.accuracy, 100);
  assert.equal(result.wpm, 1.6);
});

test("Chỉ kết thúc sớm khi tỷ lệ lỗi vượt quá ngưỡng 30%", () => {
  const target = "abcdefghij";
  const thresholdSession = new TypingSession(target);
  thresholdSession.commit("abcXXXghij ");

  assert.equal(thresholdSession.hasExceededErrorRate(0.3), false);
  assert.equal(thresholdSession.hasExceededErrorRate(0.29), true);
});

test("Lượt chưa nhập không bị tính thành tốc độ vô hạn hoặc số liệu không hợp lệ", () => {
  const result = new TypingSession("xin").finalizeCommitted(0);
  assert.equal(result.noInput, true);
  assert.equal(result.n, 0);
  assert.equal(result.accuracy, 0);
  assert.equal(result.wpm, 0);
  assert.ok(Number.isFinite(result.accuracy));
  assert.ok(Number.isFinite(result.wpm));
});

test("Chưa tới từ cuối hoặc nhập quá số từ thì không được tự động hoàn thành", () => {
  const session = new TypingSession("xin chào");
  assert.deepEqual(session.tryFinish("xin chào"), { ok: true, kind: "auto" });
  assert.deepEqual(session.tryFinish("xin"), { ok: false, reason: "NOT_REACHED_END", missingTail: 1 });
  assert.deepEqual(new TypingSession("xin").tryFinish("xin chào"), {
    ok: false,
    reason: "TOO_MANY_WORDS",
  });
});

test("Có thể xác nhận chốt bài khi bỏ sót từ ở giữa và tính từ đó là lỗi thiếu", () => {
  const session = new TypingSession("xin chào bạn");
  assert.deepEqual(session.tryFinish("xin bạn"), { ok: false, reason: "NEEDS_CONFIRM", missing: 1 });
  assert.deepEqual(session.tryFinish("xin bạn", { confirmMissing: true }), { ok: true, kind: "manual" });
  assert.equal(session.reachedEnd("xin bạn"), true);
  assert.equal(session.reachedEnd("xin chào"), false);
  assert.deepEqual(
    new TypingSession("ff jj fj jf fff jjj ffj fjj jff jjf fjf jfj ffjj jjff fjfj jfjf fjjf jffj fffj jjjf fjjj jfff")
      .tryFinish("f jjj zx jf fff jjj ffj fjj jff jjf fjf jfj ffjj jjff fjfj jfjf fjjf jffj"),
    { ok: false, reason: "NOT_REACHED_END", missingTail: 1 },
  );

  const tracker = new InputTracker({ target: "xin chào bạn", multiline: false });
  assert.deepEqual(tracker.handle({ type: "input", value: "xin bạn", t: 1 }), [
    { kind: "started", t: 1 },
    { kind: "autoFinishRequest", t: 1 },
  ]);

  const result = session.finalize("xin bạn", 60_000);
  assert.equal(result.errorCount, 1);
  assert.equal(result.errors[0].code, "E01");
  assert.equal(result.errors[0].expectedWord, "chào");
  assert.equal(result.errors[0].actualWord, "");

  const committedSession = new TypingSession("xin chào bạn");
  committedSession.commit("xin bạn ");
  const committedResult = committedSession.finalizeCommitted(60_000);
  assert.equal(committedResult.errorCount, 1);
  assert.equal(committedResult.errors[0].code, "E01");
  assert.equal(committedResult.errors[0].expectedWord, "chào");
  assert.equal(committedResult.errors[0].actualWord, "");
});

test("Không nhận từ sai là từ bị bỏ qua khi số từ đã gõ vẫn đủ bằng số từ của đề", () => {
  const session = new TypingSession("ff jj fj jf fff jjj ffj");
  const typed = "f jjj zx jf fff jjj ffj";

  assert.deepEqual(session.tryFinish(typed), { ok: true, kind: "manual" });
  const result = session.finalize(typed, 60_000);
  assert.equal(result.errorCount, 3);
  assert.deepEqual(result.errors.map(({ expectedWord, actualWord }) => [expectedWord, actualWord]), [
    ["ff", "f"],
    ["jj", "jjj"],
    ["fj", "zx"],
  ]);
});

test("Giữ ba lỗi đầu khi phát lại từng lần chốt của bài có các từ lặp", () => {
  const target = "ff jj fj jf fff jjj ffj fjj jff jjf fjf jfj ffjj jjff fjfj jfjf fjjf jffj fffj jjjf fjjj jfff";
  const typed = "f jjj zx jf fff jjj ffj fjj jff jjf fjf jfj ffjj jjff fjfj jfjf fjjf jffj fffj jjjf fjjj jfff";
  const session = new TypingSession(target);

  const words = typed.split(" ");
  for (let index = 0; index < words.length - 1; index += 1) {
    session.commit(`${words.slice(0, index + 1).join(" ")} `);
  }
  const result = session.finalize(typed, 60_000);

  assert.equal(result.errorCount, 3);
  assert.deepEqual(result.errors.map(({ expectedWord, actualWord }) => [expectedWord, actualWord]), [
    ["ff", "f"],
    ["jj", "jjj"],
    ["fj", "zx"],
  ]);
});

test("Bắt đầu tính giờ khi có chữ và chỉ chốt từ sau khi nhập dấu cách", () => {
  const tracker = new InputTracker({ target: "xin chào", multiline: false });
  assert.deepEqual(tracker.handle({ type: "input", value: "xinn", t: 10 }), [{ kind: "started", t: 10 }]);
  assert.deepEqual(tracker.handle({ type: "input", value: "xin", t: 20 }), []);
  assert.deepEqual(tracker.handle({ type: "input", value: "xin ", t: 30 }), [
    { kind: "commit", text: "xin ", t: 30 },
  ]);
  assert.equal(tracker.startedAt, 10);
});

test("Phím Enter trong lúc bộ gõ tiếng Việt đang ghép dấu không kết thúc bài sớm", () => {
  const tracker = new InputTracker({ target: "hòa", multiline: true });
  assert.deepEqual(tracker.handle({ type: "compositionstart", t: 1 }), []);
  assert.deepEqual(tracker.handle({ type: "input", value: "hoà", t: 2 }), [{ kind: "started", t: 2 }]);
  assert.deepEqual(tracker.handle({ type: "keydown", key: "Enter", isComposing: true, t: 3 }), []);
  assert.deepEqual(tracker.handle({ type: "compositionend", value: "hoà", t: 4 }), [
    { kind: "autoFinish", text: "hoà", t: 4 },
  ]);
});

test("Enter xuống dòng trong bài nhiều dòng và yêu cầu chốt đúng phím tắt", () => {
  const singleLine = new InputTracker({ target: "xin", multiline: false });
  assert.deepEqual(singleLine.handle({ type: "keydown", key: "Enter", t: 2 }), [
    { kind: "preventDefault" },
    { kind: "finishRequest", t: 2 },
  ]);

  const multiline = new InputTracker({ target: "xin chào", multiline: true });
  assert.deepEqual(multiline.handle({ type: "keydown", key: "Enter", t: 3 }), []);
  assert.deepEqual(multiline.handle({ type: "keydown", key: "Enter", ctrlKey: true, t: 4 }), [
    { kind: "preventDefault" },
    { kind: "finishRequest", t: 4 },
  ]);
});
