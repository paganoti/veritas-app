import { test as base } from "@playwright/test";

export const memberTest = base.extend({
  storageState: async ({}, use, testInfo) => {
    const session = process.env.PLAYWRIGHT_MEMBER_STATE;
    testInfo.skip(!session, "Defina PLAYWRIGHT_MEMBER_STATE com a sessão de uma conta de teste.");
    await use(session);
  },
});
