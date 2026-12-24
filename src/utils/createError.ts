// สร้าง error พร้อมรหัสสถานะ เช่น 404, 403
export function createError(status: number, message: string) {
  const error = new Error(message);
  return Object.assign(error, { status });
}