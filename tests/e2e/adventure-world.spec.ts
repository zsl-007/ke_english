import { expect, test } from "@playwright/test";

async function waitForIslandReady(page: import("@playwright/test").Page) {
  await expect(page.locator(".adventure-shell")).toHaveAttribute("data-ready", "true", { timeout: 15000 });
}
test("3D adventure world supports NPC quests",async({page})=>{await page.goto("/adventure");await waitForIslandReady(page);await expect(page.getByRole("heading",{name:"奇趣英语岛 · 3D 冒险"})).toBeVisible();await expect(page.getByLabel("可探索的3D冒险世界")).toBeVisible();await page.getByRole("button",{name:"前往 Pip"}).click();await expect(page.getByRole("button",{name:"与 Pip 对话 · E"})).toBeVisible({timeout:10000});await page.getByRole("button",{name:"与 Pip 对话 · E"}).click();await expect(page.getByText("Pip 正在向你打招呼。先听一听吧！")).toBeVisible();await expect(page.getByText("Pip asks: How are you?" )).not.toBeVisible();await expect(page.getByRole("button",{name:"我很开心"})).toBeVisible();await expect(page.getByRole("button",{name:"🔊 听英语"})).toBeVisible();await page.getByRole("button",{name:"显示英文",exact:true}).click();await expect(page.getByText("Pip asks: How are you?")).toBeVisible();await page.getByRole("button",{name:"I'm happy."}).click();await expect(page.getByText(/任务完成/)).toBeVisible();await expect(page.getByText("🪙 5 金币")).toBeVisible();});
test("all four learning locations open inside the 3D island stage and can return",async({page})=>{
  test.setTimeout(90_000);
  const locations=[{name:"水果镇",path:"/fruit-shop",heading:"阳光水果店"},{name:"恐龙山谷",path:"/dino-valley",heading:"恐龙山谷"},{name:"方块工坊",path:"/block-workshop",heading:"方块工坊"},{name:"鹦鹉邮局",path:"/parrot-post",heading:"鹦鹉邮局"}];
  await page.goto("/adventure");await waitForIslandReady(page);
  for(const location of locations){
    const gameMenu=page.getByRole("button",{name:"🎒 游戏菜单"});
    await gameMenu.click();
    await expect(gameMenu).toHaveAttribute("aria-expanded","true");
    const panel=page.locator(".adventure-game-panel");
    await expect(panel).toBeVisible();
    const menu=page.locator(".adventure-game-tabs");
    await expect(menu).toBeVisible();
    await menu.getByRole("button",{name:/地点/}).click();
    await page.locator(".adventure-panel-list > div").filter({hasText:location.name}).getByRole("button",{name:"进入"}).click();
    const frame=page.frameLocator(".adventure-location-overlay iframe");
    await expect(page.locator(".adventure-location-overlay")).toBeVisible();
    await expect(frame.getByRole("heading",{name:new RegExp(location.heading)})).toBeVisible();
    await page.getByRole("button",{name:"返回3D冒险岛"}).click();
    await expect(page.locator(".adventure-location-overlay")).toHaveCount(0);
    await expect(page.getByRole("heading",{name:"奇趣英语岛 · 3D 冒险"})).toBeVisible();
  }
});
test("the three NPC quests complete the island festival and award one bonus",async({page})=>{
  test.setTimeout(90_000);
  const tasks=[{npc:"Pip",answer:"我很开心"},{npc:"Rex",answer:"红色的苹果"},{npc:"Mimi",answer:"在树旁边"}];
  for(const task of tasks){
    await page.goto("/adventure");await waitForIslandReady(page);
    await expect(page.getByRole("heading",{name:"奇趣英语岛 · 3D 冒险"})).toBeVisible();
    await page.getByRole("button",{name:new RegExp("前往 "+task.npc)}).first().click();
    await expect(page.getByRole("button",{name:new RegExp("与 "+task.npc+" 对话") })).toBeVisible({timeout:12000});
    await page.getByRole("button",{name:new RegExp("与 "+task.npc+" 对话") }).click();
    await page.getByRole("button",{name:task.answer}).click();
    await expect(page.getByText(/任务完成/)).toBeVisible();
    await page.getByRole("button",{name:"关闭对话"}).click();
    await expect(page.locator(".adventure-dialog")).toHaveCount(0);
  }
  await page.getByRole("button",{name:"🎒 游戏菜单"}).click();
  await page.locator(".adventure-game-tabs button").filter({hasText:"任务"}).click();
  await expect(page.getByText("水果节准备完成，庆典奖励已领取。")).toBeVisible();
  await expect(page.getByText("🪙 25 金币")).toBeVisible();
});
test("NPC navigation remains interactive when visiting all friends without reloading",async({page})=>{
  test.setTimeout(90_000);
  await page.goto("/adventure");await waitForIslandReady(page);
  const tasks=[{npc:"Pip",answer:"我很开心"},{npc:"Rex",answer:"红色的苹果"},{npc:"Mimi",answer:"在树旁边"}];
  for(const task of tasks){
    await page.getByRole("button",{name:new RegExp("前往 "+task.npc)}).first().click();
    const interact=page.getByRole("button",{name:new RegExp("与 "+task.npc+" 对话")});
    await expect(interact).toBeVisible({timeout:20000});
    await interact.click();
    await page.getByRole("button",{name:task.answer}).click();
    await expect(page.getByText(/任务完成/)).toBeVisible();
    await page.getByRole("button",{name:"关闭对话"}).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  }
  await page.getByRole("button",{name:"🎒 游戏菜单"}).click();
  await page.locator(".adventure-game-tabs button").filter({hasText:"任务"}).click();
  await expect(page.getByText("水果节准备完成，庆典奖励已领取。")).toBeVisible();
  await expect(page.getByText("🪙 25 金币")).toBeVisible();
});

test("Pip's lost invitation hunt can be collected, delivered, and restored",async({page})=>{
  test.setTimeout(120_000);
  await page.goto("/adventure");await waitForIslandReady(page);
  await page.getByRole("button",{name:"🎒 游戏菜单"}).click();
  await page.locator(".adventure-game-tabs button").filter({hasText:"任务"}).click();
  const itemNames=["蓝色邀请函","黄色丝带","红色邮票"];
  for(let index=0;index<itemNames.length;index++){
    const name=itemNames[index];
    const itemPanel=page.locator(".adventure-game-panel-body .adventure-panel-list").last();
    const itemRow=itemPanel.locator(":scope > div").filter({hasText:name});
    await itemRow.getByRole("button",{name:"前往"}).click();
    const pickup=page.getByRole("button",{name:new RegExp("拾取 "+name)});
    await expect(pickup).toBeVisible({timeout:25000});
    await pickup.click();
    await page.getByRole("button",{name:"🎒 游戏菜单"}).click();
    await page.locator(".adventure-game-tabs button").filter({hasText:"任务"}).click();
    await expect(page.locator(".adventure-panel-story").filter({hasText:"支线：Pip 的失落邀请函"}).locator("strong")).toHaveText(`${index+1}/3`);
  }
  await page.getByRole("button",{name:"🎒 游戏菜单"}).click();
  await page.locator(".adventure-game-tabs").getByRole("button",{name:/任务/}).click();
  const pipQuest=page.locator(".adventure-game-panel-body .adventure-panel-list").first().locator(":scope > div").filter({hasText:"Pip"});
  await pipQuest.getByRole("button",{name:"前往"}).click();
  await expect(page.getByRole("button",{name:"与 Pip 对话 · E"})).toBeVisible({timeout:15000});
  await page.getByRole("button",{name:"与 Pip 对话 · E"}).click();
  await page.getByRole("button",{name:"把物品交给 Pip · 领取 8 金币"}).click();
  await expect(page.getByText("邀请函已经修复并交给 Pip！谢谢你的帮忙。🎉")).toBeVisible();
  await expect(page.getByText("🪙 8 金币")).toBeVisible();
  await page.goto("/adventure");await waitForIslandReady(page);
  await expect(page.getByRole("heading",{name:"奇趣英语岛 · 3D 冒险"})).toBeVisible();
  await page.getByRole("button",{name:"🎒 游戏菜单"}).click();
  const restoredPanel=page.locator(".adventure-game-panel");
  await expect(restoredPanel).toBeVisible();
  const restoredMenu=page.locator(".adventure-game-tabs");
  await expect(restoredMenu).toBeVisible();
  await restoredMenu.getByRole("button",{name:/任务/}).click();
  await expect(page.getByText("邀请函修复完成，获得 8 金币。")).toBeVisible();
  await expect(page.getByText("3/3")).toBeVisible();
});


test("parrot post includes richer real-life reply scenarios", async ({ page }) => {
  await page.goto("/parrot-post");
  const scenarios = [
    { situation: "一只新鸟搬到了隔壁树屋。你们第一次见面，想友好地打招呼。", prompt: "A new bird has moved into the tree next door. You meet for the first time. What is a friendly way to start?", answer: "Hello!" },
    { situation: "表哥来玩了一下午，现在要回家了。你应该说什么？", prompt: "Your cousin is going home after a fun visit. What can you say as they leave?", answer: "Goodbye!" },
    { situation: "Mimi 帮你把很重的包裹搬到了邮局。你想表达感谢。", prompt: "Mimi helped you carry a heavy parcel to the post office. Show that you appreciate her help.", answer: "Thank you!" },
    { situation: "邮箱旁边没有空袋子了。你想礼貌地请 Rex 递给你一个。", prompt: "The mailbox is full. Ask Rex to pass you an empty bag in a polite way.", answer: "Please." },
    { situation: "你不小心把一点水洒在 Pip 的信件旁边。你应该先说什么？", prompt: "You accidentally spill a little water near Pip's letters. What should you say first?", answer: "Sorry!" },
    { situation: "Rex 刚刚在雨里待了一会儿。你想关心他的状态，应该问什么？", prompt: "Rex stayed outside in the rain. You want to check how he feels. Which question should you ask?", answer: "How are you?" },
    { situation: "你和 Pip 找回了丢失的邀请函。你想告诉 Pip 自己很开心。", prompt: "You and Pip found the missing invitation. Tell Pip how you feel about the good news.", answer: "I am happy!" },
    { situation: "Mimi 问你今天怎么样。你感觉很好，想回答她。", prompt: "Mimi asks, “How are you today?” You feel well and want to answer her.", answer: "I am fine!" },
  ];
  const openingReplies = ["Hello!", "Goodbye!", "Thank you!", "Please.", "Sorry!", "How are you?", "I am happy!", "I am fine!"];
  for (const reply of openingReplies) {
    await page.getByRole("button", { name: "显示题目" }).click();
    await page.getByRole("button", { name: reply, exact: true }).click();
    await expect(page.getByText(/回信送达/)).toBeVisible();
    await page.getByRole("button", { name: "下一封邮件" }).click();
  }

  for (let index = 0; index < scenarios.length; index += 1) {
    const scenario = scenarios[index];
    await expect(page.getByText(scenario.situation)).toBeVisible();
    await page.getByRole("button", { name: "显示题目" }).click();
    await expect(page.getByText(`“${scenario.prompt}”`)).toBeVisible();
    await page.getByRole("button", { name: scenario.answer, exact: true }).click();
    await expect(page.getByText(/回信送达/)).toBeVisible();
    if (index < scenarios.length - 1) {
      await page.getByRole("button", { name: "下一封邮件" }).click();
    }
  }
});


test("equipped market decoration is rendered in the 3D island scene", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("ke-english.progress.v1", JSON.stringify({
      version: 1, coins: 8, completedOrders: 0, learningEvents: [],
      walletTransactions: [{ id: "activity_reward:market-shift:morning-rush", amount: 8, type: "activity_reward", referenceId: "market-shift:morning-rush", createdAt: "2026-12-29T00:00:00.000Z" }],
      ownedPetIds: [],
    }));
    localStorage.setItem("ke-english.equipped-decoration.v1", "market_awning_sunrise");
  });
  await page.goto("/adventure");await waitForIslandReady(page);
  await expect(page.getByText("已装备：晨光遮阳棚")).toBeVisible();
  await expect.poll(() => page.locator("canvas").evaluate((canvas) =>
    (canvas as HTMLCanvasElement & { getVisibleDecorationId?: () => string | null }).getVisibleDecorationId?.() ?? null
  )).toBe("market_awning_sunrise");
});
