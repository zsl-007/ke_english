import { expect, test } from "@playwright/test";
test("3D adventure world supports NPC quests",async({page})=>{await page.goto("/adventure");await expect(page.getByRole("heading",{name:"奇趣英语岛 · 3D 冒险"})).toBeVisible();await expect(page.getByLabel("可探索的3D冒险世界")).toBeVisible();await page.getByRole("button",{name:"前往 Pip"}).click();await expect(page.getByRole("button",{name:"与 Pip 对话 · E"})).toBeVisible({timeout:10000});await page.getByRole("button",{name:"与 Pip 对话 · E"}).click();await expect(page.getByText("Pip 正在向你打招呼。先听一听吧！")).toBeVisible();await expect(page.getByText("Pip asks: How are you?" )).not.toBeVisible();await expect(page.getByRole("button",{name:"我很开心"})).toBeVisible();await expect(page.getByRole("button",{name:"🔊 听英语"})).toBeVisible();await page.getByRole("button",{name:"显示英文",exact:true}).click();await expect(page.getByText("Pip asks: How are you?")).toBeVisible();await page.getByRole("button",{name:"I'm happy."}).click();await expect(page.getByText(/任务完成/)).toBeVisible();await expect(page.getByText("🪙 5 金币")).toBeVisible();});
test("3D island portals enter the existing learning locations",async({page})=>{
  test.setTimeout(90_000);
  const locations=[{name:"水果镇",path:"/fruit-shop"},{name:"恐龙山谷",path:"/dino-valley"},{name:"方块工坊",path:"/block-workshop"},{name:"鹦鹉邮局",path:"/parrot-post"}];
  for(const location of locations){
    await page.goto("/adventure");
    await page.getByRole("button",{name:new RegExp("快速进入 "+location.name)}).click();
    await page.waitForURL("**"+location.path);
  }});
test("the three NPC quests complete the island festival and award one bonus",async({page})=>{
  test.setTimeout(90_000);
  const tasks=[{npc:"Pip",answer:"我很开心"},{npc:"Rex",answer:"红色的苹果"},{npc:"Mimi",answer:"在树旁边"}];
  for(const task of tasks){
    await page.goto("/adventure");
    await expect(page.getByRole("heading",{name:"奇趣英语岛 · 3D 冒险"})).toBeVisible();
    await page.getByRole("button",{name:new RegExp("前往 "+task.npc)}).first().click();
    await expect(page.getByRole("button",{name:new RegExp("与 "+task.npc+" 对话") })).toBeVisible({timeout:12000});
    await page.getByRole("button",{name:new RegExp("与 "+task.npc+" 对话") }).click();
    await page.getByRole("button",{name:task.answer}).click();
    await expect(page.getByText(/任务完成/)).toBeVisible();
    await page.getByRole("button",{name:"关闭对话"}).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  }
  await expect(page.getByText("水果节准备完成！额外 10 枚庆典金币已领取。")).toBeVisible();
  await expect(page.getByText("🪙 25 金币")).toBeVisible();
});
test("NPC navigation remains interactive when visiting all friends without reloading",async({page})=>{
  test.setTimeout(90_000);
  await page.goto("/adventure");
  const tasks=[{npc:"Pip",answer:"我很开心"},{npc:"Rex",answer:"红色的苹果"},{npc:"Mimi",answer:"在树旁边"}];
  for(const task of tasks){
    await page.getByRole("button",{name:new RegExp("前往 "+task.npc)}).first().click();
    const interact=page.getByRole("button",{name:new RegExp("与 "+task.npc+" 对话")});
    await expect(interact).toBeVisible({timeout:20000});
    await interact.click();
    await page.getByRole("button",{name:task.answer}).click();
    await expect(page.getByText(/任务完成/)).toBeVisible();
    await page.getByRole("button",{name:"关闭对话"}).click();
  }
  await expect(page.getByText("水果节准备完成！额外 10 枚庆典金币已领取。")).toBeVisible();
  await expect(page.getByText("🪙 25 金币")).toBeVisible();
});

test("Pip's lost invitation hunt can be collected, delivered, and restored",async({page})=>{
  test.setTimeout(120_000);
  await page.goto("/adventure");
  await expect(page.getByRole("heading",{name:"🦜 Pip 的失落邀请函"})).toBeVisible();
  const itemPanel=page.locator(".adventure-invitation-items");
  const itemNames=["蓝色邀请函","黄色丝带","红色邮票"];
  for(const name of itemNames){
    const itemRow=itemPanel.locator(":scope > div").filter({hasText:name});
    const findButton=itemRow.getByRole("button",{name:"前往寻找"});
    await findButton.scrollIntoViewIfNeeded();
    await findButton.click({timeout:15000});
    const pickup=page.getByRole("button",{name:new RegExp("拾取 "+name)});
    await expect(pickup).toBeVisible({timeout:25000});
    await pickup.click();
    await expect(page.getByText(/收集物品/)).toBeVisible();
  }
  await expect(page.getByText("3/3")).toBeVisible();
  await page.getByRole("button",{name:"前往 Pip"}).first().click();
  await expect(page.getByRole("button",{name:"与 Pip 对话 · E"})).toBeVisible({timeout:15000});
  await page.getByRole("button",{name:"与 Pip 对话 · E"}).click();
  await page.getByRole("button",{name:"把物品交给 Pip · 领取 8 金币"}).click();
  await expect(page.getByText("邀请函已经修复并交给 Pip！谢谢你的帮忙。🎉")).toBeVisible();
  await expect(page.getByText("🪙 8 金币")).toBeVisible();
  await page.reload();
  await expect(page.getByText("邀请函修复完成！已获得 8 枚金币。")).toBeVisible();
  await expect(page.getByText("3/3")).toBeVisible();
});
