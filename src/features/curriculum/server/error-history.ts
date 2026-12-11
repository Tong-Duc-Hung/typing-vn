import type { ErrorCode as PrismaErrorCode } from "@/generated/prisma/enums";

export const ERROR_CODE_LABELS: Record<PrismaErrorCode, string> = {
  E01: "Thiếu dấu / ký tự",
  E02: "Thừa ký tự",
  E03: "Sai ký tự",
  E04: "Sai dấu",
  E05: "Sai chữ hoa",
  E06: "Dấu cách",
};

export type ErrorCode = PrismaErrorCode;
