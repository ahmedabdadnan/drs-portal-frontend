export default defineNuxtPlugin(async () => {
  if (process.env.NODE_ENV !== "development") return;
  const { worker } = await import("~/mocks/index");
  await worker.start({ onUnhandledRequest: "bypass" });
});
