import assert from "node:assert/strict";
import { test } from "node:test";
import {
  CommandSet,
  createWordSession,
  normalizeErrorWords,
} from "../../src/features/games/domain/words/engine";
import type { BankEntry } from "../../src/features/games/domain/words/bank";
import { matchTyped } from "../../src/features/games/domain/words/profile";

const testBank: Record<string, BankEntry> = {
  ba: { word: "ba", len: 2, syllables: 1, marks: 0, tones: 0, keys: 2, cx: 2, theme: "unit-test", key: "ba" },
  ca: { word: "ca", len: 2, syllables: 1, marks: 0, tones: 0, keys: 2, cx: 2, theme: "unit-test", key: "ca" },
  "hòa": { word: "hòa", len: 3, syllables: 1, marks: 0, tones: 1, keys: 4, cx: 4.5, theme: "unit-test", key: "hoà" },
  "hoà": { word: "hoà", len: 3, syllables: 1, marks: 0, tones: 1, keys: 4, cx: 4.5, theme: "unit-test", key: "hoà" },
};

test("Khi gõ từ tiếng Việt, nhận đúng tiền tố, dấu đang nhập, từ hoàn chỉnh và lỗi thật", () => {
  assert.deepEqual(matchTyped("tiếng", "tie"), { state: "ok", prog: 3 });
  assert.deepEqual(matchTyped("tiếng", "tieng"), { state: "pending", prog: 5 });
  assert.deepEqual(matchTyped("tiếng", "tiếng"), { state: "complete", prog: 5 });
  assert.deepEqual(matchTyped("tiếng", "to"), { state: "bad", prog: 1 });
});

test("Chấp nhận hai cách đặt dấu thanh tương đương khi so khớp từ", () => {
  assert.deepEqual(matchTyped("hòa", "hoà"), { state: "complete", prog: 3 });
});

test("Gộp các cách viết tương đương và bỏ mục không hợp lệ trong danh sách từ cần luyện", () => {
  const result = normalizeErrorWords([
    { word: "HÒA", count: 2 },
    { word: "hoà", count: 3 },
    { word: "a", count: 5 },
    { word: "mưa", count: 0 },
  ]);
  assert.deepEqual(result, [{ word: "hòa", count: 5 }]);
});

test("Bốn lệnh hiển thị trong Typing Survival gọi đúng hành động", () => {
  const commands = new CommandSet();
  assert.deepEqual(commands.words(), {
    ATTACK: "công",
    SHIELD: "thủ",
    UP: "lên",
    DOWN: "xuống",
  });
  assert.equal(commands.resolve("công"), "ATTACK");
  assert.equal(commands.resolve("THỦ"), "SHIELD");
  assert.equal(commands.resolve("lên"), "UP");
  assert.equal(commands.resolve("xuống"), "DOWN");
  assert.equal(commands.resolve("cong"), null);
  assert.equal(commands.resolve("xuố"), null);
});

test("Không đưa ra từ đang xuất hiện hoặc từ trùng cách viết trong cùng màn", () => {
  const session = createWordSession({
    game: "DEFENSE",
    difficulty: "EASY",
    level: 0,
    base: [testBank["hòa"], testBank["hoà"], testBank.ca],
    rng: () => 0,
  });
  const pick = session.next({ active: ["hoà"] });
  assert.equal(pick.word, "ca");
});

test("Ưu tiên từ chưa dùng khi vẫn còn lựa chọn hợp lệ", () => {
  const session = createWordSession({
    game: "DEFENSE",
    difficulty: "EASY",
    level: 0,
    base: [testBank.ba, testBank.ca],
    rng: () => 0,
  });
  const first = session.next();
  const second = session.next();
  assert.deepEqual([first.word, second.word], ["ba", "ca"]);
});

test("Vẫn cấp được từ để tiếp tục chơi khi kho chỉ có một từ", () => {
  const session = createWordSession({
    game: "DEFENSE",
    difficulty: "EASY",
    level: 0,
    base: [testBank.ba],
    rng: () => 0,
  });
  const first = session.next();
  const second = session.next();
  assert.deepEqual([first.word, second.word], ["ba", "ba"]);
});
