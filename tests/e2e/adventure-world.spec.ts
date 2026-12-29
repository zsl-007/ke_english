import { expect, test } from "@playwright/test";
test("3D adventure world supports NPC quests",async({page})=>{await page.goto("/adventure");await expect(page.getByRole("heading",{name:"奇趣英语岛 · 3D 冒险"})).toBeVisible();await expect(page.getByLabel("可探索的3D冒险世界")).toBeVisible();await page.getByRole("button",{name:"前往 Pip"}).click();await expect(page.getByRole("button",{name:"与 Pip 对话 · E"})).toBeVisible({timeout:10000});await page.getByRole("button",{name:"与 Pip 对话 · E"}).click();await expect(page.getByText("Pip 正在向你打招呼。先听一听吧！")).toBeVisible();await expect(page.getByText("Pip asks: How are you?")).not.toBeVisible();await expect(page.getByRole("button",{name:"我很开心"})).toBeVisible();await expect(page.getByRole("button",{name:"🔊 听英语"})).toBeVisible();await page.getByRole("button",{name:"显示英文"}).click();await expect(page.getByText("Pip asks: How are you?")).toBeVisible();await page.getByRole("button",{name:"I'm happy."}).click();await expect(page.getByText(/任务完成/)).toBeVisible();await expect(page.getByText("🪙 5 金币")).toBeVisible();});
test("3D island portals enter the existing learning locations",async({page})=>{
  test.setTimeout(90_000);
  const locations=[{name:"水果镇",path:"/fruit-shop"},{name:"恐龙山谷",path:"/dino-valley"},{name:"方块工坊",path:"/block-workshop"},{name:"鹦鹉邮局",path:"/parrot-post"}];
  for(const location of locations){
    await page.goto("/adventure");
    await page.getByRole("button",{name:new RegExp("快速进入 "+location.name)}).click();
    await page.waitForURL("**"+location.path);
  }});
