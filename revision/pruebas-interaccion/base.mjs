export default async ({page, shot, name}) => ({h: await page.evaluate(() => document.documentElement.scrollHeight)});
