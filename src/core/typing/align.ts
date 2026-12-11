import { canon } from "./normalize";

export type OpKind = "match" | "sub" | "del" | "ins" | "merge" | "split";
export interface Op {
  kind: OpKind;
                                                                                    
  t: number;
                                                       
  x: number;
}
export interface Alignment {
  ops: Op[];
  cost: number;
                                                                                                  
  endT: number;
}
                                                                                                         
export type AlignMode = "freeTail" | "anchorEnd";

   
                                                                                                             
                                                                                      
   
/** Căn chỉnh từ đích với từ đã gõ, có xét thao tác gộp và tách ký tự tiếng Việt. */
export function alignUnits(T: string[], X: string[], mode: AlignMode): Alignment {
  const cT = T.map(canon);
  const cX = X.map(canon);
  const ops: Op[] = [];
  let i = 0;
  let j = 0;
  let cost = 0;

  while (i < T.length && j < X.length) {
    if (cT[i] === cX[j]) {
      ops.push({ kind: "match", t: i, x: j });
      i++;
      j++;
    } else if (i + 1 < T.length && cT[i] + cT[i + 1] === cX[j]) {
      ops.push({ kind: "merge", t: i, x: j });
      i += 2;
      j++;
      cost++;
    } else if (j + 1 < X.length && cT[i] === cX[j] + cX[j + 1]) {
      ops.push({ kind: "split", t: i, x: j });
      i++;
      j += 2;
      cost++;
    } else if (
      mode === "anchorEnd" &&
      T.length - i > X.length - j &&
      cT.slice(i + 1).includes(cX[j])
    ) {
      ops.push({ kind: "del", t: i, x: j });
      i++;
      cost++;
    } else {
      ops.push({ kind: "sub", t: i, x: j });
      i++;
      j++;
      cost++;
    }
  }

  const endT = i;
  if (mode === "anchorEnd") {
    while (i < T.length) {
      ops.push({ kind: "del", t: i, x: j });
      i++;
      cost++;
    }
  }
  return { ops, cost, endT: mode === "anchorEnd" ? i : endT };
}
