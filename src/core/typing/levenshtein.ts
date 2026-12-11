import { graphemes } from "./normalize";

export interface SID {
  S: number;                     
  D: number;                          
  I: number;                 
}

   
                                                                                                     
                                                                             
   
/** Tìm phép biến đổi tối thiểu giữa hai từ để tách số lần thay, xóa và chèn. */
export function sid(a: string, b: string): SID {
  const A = graphemes(a);
  const B = graphemes(b);
  const n = A.length;
  const m = B.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = 0; i <= n; i++) dp[i][0] = i;
  for (let j = 0; j <= m; j++) dp[0][j] = j;
  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const c = A[i - 1] === B[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j - 1] + c, dp[i - 1][j] + 1, dp[i][j - 1] + 1);
    }
  }
  let i = n;
  let j = m;
  let S = 0;
  let D = 0;
  let I = 0;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && A[i - 1] === B[j - 1] && dp[i][j] === dp[i - 1][j - 1]) {
      i--;
      j--;
    } else if (i > 0 && j > 0 && dp[i][j] === dp[i - 1][j - 1] + 1) {
      S++;
      i--;
      j--;
    } else if (i > 0 && dp[i][j] === dp[i - 1][j] + 1) {
      D++;
      i--;
    } else {
      I++;
      j--;
    }
  }
  return { S, D, I };
}
