// Chạy một lần khi máy chủ khởi động: dịch sẵn (chạy nền) những chữ còn thiếu bản dịch.
export async function register() {
    if (process.env.NEXT_RUNTIME !== "nodejs") return;
    const { scheduleWarm } = await import("./lib/i18n/server/translator");
    scheduleWarm(15_000);
}
