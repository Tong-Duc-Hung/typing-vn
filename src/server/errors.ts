                                                                                               
/** Lỗi nghiệp vụ mang HTTP status và mã ổn định để API trả về cho client. */
export class AppError extends Error {
  constructor(public status: number, public code: string, message: string) {
    super(message);
  }
}
