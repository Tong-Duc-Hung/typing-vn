import { alignUnits } from "./align";
import { canon, graphemes, nfc } from "./normalize";
import { tokenize } from "./session";

   
                                                                                 
                                                                                                          
                                                                                
   
export type UnitState = "ok" | "bad" | "missing" | "active" | "pending";
export interface DisplayUnit {
  text: string;
  state: UnitState;
                                               
  prefix: number;
                                                                  
  off: boolean;
                                                                    
  sep: string;
}

/** Tạo trạng thái hiển thị theo từng từ, kể cả tiền tố đang gõ và từ sai. */
export function displayState(target: string, typed: string): DisplayUnit[] {
  const tp = tokenize(nfc(target));
  const xp = tokenize(nfc(typed));
  const endsWs = /\s$/u.test(typed) && xp.units.length > 0;
  const committed = endsWs ? xp.units : xp.units.slice(0, -1);
  const partial = endsWs ? "" : (xp.units[xp.units.length - 1] ?? "");
  const al = alignUnits(tp.units, committed, "freeTail");
  const state: UnitState[] = tp.units.map(() => "pending");
  for (const op of al.ops) {
    if (op.kind === "match") state[op.t] = "ok";
    else if (op.kind === "sub" || op.kind === "split") state[op.t] = "bad";
    else if (op.kind === "merge") (state[op.t] = "bad"), (state[op.t + 1] = "bad");
    else if (op.kind === "del") state[op.t] = "missing";
  }
  let prefix = 0;
  let off = false;
  if (al.endT < tp.units.length) {
    state[al.endT] = "active";
    if (partial) {
      const t = graphemes(canon(tp.units[al.endT]));
      const p = graphemes(canon(partial));
      while (prefix < p.length && prefix < t.length && p[prefix] === t[prefix]) prefix++;
      off = prefix < p.length;
    }
  }
  return tp.units.map((text, i) => ({ text, state: state[i], prefix: state[i] === "active" ? prefix : 0, off: state[i] === "active" && off, sep: i < tp.seps.length ? tp.seps[i] : "" }));
}
