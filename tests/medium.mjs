import { strict as assert } from "node:assert";
import { labSets } from "../src/challenges.ts";

export async function mediumFlow(p, visit, fits) {
  const width = p.viewportSize().width;
  const mobile = width === 360;
  const label = ["සිංහල මාධ්‍ය", "English Medium (Edexcel syllabus)"];
  async function checkSwitch(english) {
    await p.waitForFunction(
      (en) =>
        document.querySelector("main .medium-toggle")?.dataset.english ===
        String(en),
      english,
    );
    assert.equal(
      await p.locator("nav .medium-toggle").getAttribute("data-english"),
      String(english),
    );
    await fits(p, p.url());
  }
  async function menu(index) {
    if (mobile) await p.locator(".hamburger").click();
    await p.locator("nav .medium-toggle button").nth(index).click();
    if (mobile) await p.keyboard.press("Escape");
  }
  async function draft(medium) {
    await p.waitForSelector("form");
    assert.equal(await p.locator("[name=Medium]").inputValue(), label[medium]);
    await p.fill("[name=student]", "Test Student");
    await p.fill("[name=phone]", "071 000 0000");
    await p.locator("form button").click();
    const message = await p.evaluate(() =>
      new URL(window.draft).searchParams.get("text"),
    );
    assert(message.includes("Medium: " + label[medium]));
    assert(!message.includes("Medium: " + label[1 - medium]));
    assert(
      !(await p.evaluate(() =>
        /Test Student|071 000/.test(
          JSON.stringify([localStorage, sessionStorage, location.href]),
        ),
      )),
    );
    await fits(p, p.url());
    return message;
  }
  await visit(p, "/");
  const doors = p.locator(".door");
  assert.equal(await doors.count(), 2);
  const boxes = await doors.evaluateAll((nodes) =>
    nodes.map((n) => [n.clientWidth, n.clientHeight]),
  );
  assert(
    Math.abs(boxes[0][0] - boxes[1][0]) <= 1 && boxes[0][1] === boxes[1][1],
  );
  await doors.first().click();
  await checkSwitch(false);
  await p.locator(".summary .primary").click();
  await draft(0);
  await visit(p, "/");
  await doors.last().click();
  await p.waitForSelector(".sky-path");
  assert.equal(new URL(p.url()).pathname, "/edexcel");
  for (const stage of [0, 1]) {
    await p.locator(".sky-stop").nth(stage).click();
    await p.waitForFunction(
      (i) =>
        document
          .querySelectorAll(".sky-stop")
          [i].getAttribute("aria-pressed") === "true",
      stage,
    );
    assert.equal(
      await p.locator(".ed-subjects h2").innerText(),
      stage ? "International GCSE" : "iLowerSecondary",
    );
    for (const card of await p.locator(".course").all()) {
      const content = new Set();
      for (const topic of await card.locator(".topics button").all()) {
        await topic.click();
        content.add(await card.locator("p").innerText());
      }
      assert.equal(content.size, 3);
    }
    await fits(p, p.url());
  }
  const gradeChoices = p.locator(".grade-choices button");
  assert.equal(await gradeChoices.count(), 6);
  const samples = new Set();
  const [science, maths] = [
    ["biology", "chemistry", "physics"],
    ["number", "geometry", "algebra"],
  ];
  for (let i = 0; i < 6; i++) {
    await gradeChoices.nth(i).click();
    await p.waitForFunction(
      (index) =>
        document
          .querySelectorAll(".grade-choices button")
          [index]?.getAttribute("aria-pressed") === "true",
      i,
    );
    assert.equal(
      await gradeChoices.nth(i).getAttribute("aria-pressed"),
      "true",
    );
    assert.equal(
      await p
        .locator(".sky-stop")
        .nth(i < 3 ? 0 : 1)
        .getAttribute("aria-pressed"),
      "true",
    );
    assert.equal(await p.locator(".route-note").count(), i < 3 ? 0 : 2);
    for (const [subject, topics] of [science, maths].entries()) {
      const links = p.locator(".course-" + subject + " .course-links a");
      const tryTopic = new URL(
        await links.first().getAttribute("href"),
        p.url(),
      );
      assert.equal(tryTopic.searchParams.get("topic"), topics[i % 3]);
      assert.equal(tryTopic.searchParams.get("stage"), i < 3 ? "0" : "1");
      const join = new URL(await links.last().getAttribute("href"), p.url());
      assert.equal(join.searchParams.get("grade"), String(i));
    }
    samples.add(await p.locator(".ed-method article").nth(1).innerText());
    await fits(p, p.url());
  }
  assert.equal(samples.size, 6);
  await p.reload();
  await p.waitForSelector(".grade-choices button[aria-pressed=true]");
  assert.equal(await gradeChoices.last().getAttribute("aria-pressed"), "true");
  await gradeChoices.nth(3).click();
  await p.waitForSelector(
    ".grade-choices button:nth-child(4)[aria-pressed=true]",
  );
  await p.locator(".course-1 .course-links a").last().click();
  assert.doesNotMatch(await draft(1), /School (maths|science) route/);
  assert.equal(await p.locator("[name=Grade]").inputValue(), "9");
  assert.equal(await p.locator("[name=Subject]").inputValue(), "Mathematics");
  const routes = p.locator(".school-options select");
  assert.equal(await routes.count(), 1);
  await p.selectOption("[name=Subject]", "Science & Mathematics");
  assert.equal(await routes.count(), 2);
  await routes.first().selectOption("Science (Double Award)");
  await routes.last().selectOption("Mathematics A · Higher");
  const combined = await draft(1);
  assert(combined.includes("School science route: Science (Double Award)"));
  assert(combined.includes("School maths route: Mathematics A · Higher"));
  await p.selectOption("[name=Subject]", "Science");
  assert.equal(await routes.count(), 1);
  await routes.first().selectOption("Separate sciences");
  const scienceOnly = await draft(1);
  assert(scienceOnly.includes("School science route: Separate sciences"));
  assert(!scienceOnly.includes("School maths route"));
  await p.selectOption("[name=Grade]", "8");
  assert.equal(await routes.count(), 0);
  assert.doesNotMatch(await draft(1), /School (maths|science) route/);
  await p.selectOption("[name=Grade]", "11");
  assert.equal(await routes.first().inputValue(), "");
  await routes.first().selectOption("Separate sciences");
  await p.selectOption("[name=Medium]", label[0]);
  assert.equal(await routes.count(), 0);
  assert.doesNotMatch(await draft(0), /School (maths|science) route/);
  await p.selectOption("[name=Medium]", label[1]);
  await menu(0);
  await p.waitForSelector(".school-options", { state: "detached" });
  assert.equal(await routes.count(), 0);
  await draft(0);
  await menu(1);
  assert.equal(await routes.first().inputValue(), "");
  assert(
    !(await p.evaluate(() =>
      /Separate sciences|Mathematics A|Double Award/.test(
        JSON.stringify([localStorage, sessionStorage, location.href]),
      ),
    )),
  );
  await visit(p, "/edexcel?stage=1&grade=5");
  await p.locator(".mast .primary").click();
  await draft(1);
  assert.equal(await p.locator("[name=Grade]").inputValue(), "11");
  for (const route of ["/classes", "/journey", "/faq"]) {
    await visit(p, route);
    await checkSwitch(true);
    await p.locator("main .medium-toggle button").first().click();
    await checkSwitch(false);
    await p.reload();
    await checkSwitch(false);
    await menu(1);
    await checkSwitch(true);
    await p.reload();
    await checkSwitch(true);
    if (route === "/journey") {
      await p.locator(".path button").nth(2).click();
      assert.match(
        await p.locator(".grade-card").innerText(),
        /iLowerSecondary/,
      );
      await p.locator(".path button").nth(3).click();
      assert.match(
        await p.locator(".grade-card").innerText(),
        /International GCSE/,
      );
    }
    if (route === "/faq") {
      await p.locator("summary").first().click();
      assert.match(
        await p.locator("details").first().innerText(),
        /International GCSE/,
      );
    }
  }
  await menu(0);
  await visit(p, "/join");
  await draft(0);
  await visit(p, "/edexcel?stage=1");
  await p.locator(".course-0 .topics button").last().click();
  await p.locator(".course-0 .course-links a").first().click();
  await p.waitForSelector(".circuit-model");
  await p.waitForSelector(".task");
  assert.match(
    await p.locator(".levels [aria-pressed=true]").innerText(),
    /International GCSE/,
  );
  await visit(p, "/parents");
  await p.locator("article button").click();
  console.log(
    width,
    "px. Both media, six grade plans, menu persistence, topic cards and optional school routes in enrolment drafts passed.",
  );
}

// Play through every item via its rendered controls. The independent key is in challenges.ts.
export async function challengeFlow(p, visit, fits) {
  let wins = 0;
  for (const [subject, slug] of ["science", "maths"].entries()) {
    await visit(p, "/brain-lab");
    await p.locator(".lab-links a").nth(subject).click();
    await p.waitForSelector(".task-options");
    assert.equal(new URL(p.url()).pathname, "/brain-lab/" + slug);
    for (const stage of [0, 1]) {
      await p.locator(".levels button").nth(stage).click();
      await p.waitForFunction(
        (i) =>
          document
            .querySelectorAll(".levels button")
            [i]?.getAttribute("aria-pressed") === "true",
        stage,
      );
      for (const [index, q] of labSets[subject][stage].entries()) {
        await p.waitForFunction(
          (text) => document.querySelector(".task h2")?.textContent === text,
          q.prompt,
        );
        const isCircuit = ["series", "parallel", "resistor"].includes(q.kind);
        if (index % 8 === 0) {
          await fits(p, slug);
          const wrong = p
            .locator(".task-options button")
            .filter({ hasText: q.options[1] })
            .first();
          await wrong.click();
          if (isCircuit) await p.locator(".test-circuit").click();
          await p.waitForSelector(".feedback.try");
          assert.equal(
            await p.evaluate(() => Number(localStorage.getItem("pi.petals"))),
            wins,
          );
        }
        const answer = p.getByRole("button", { name: q.answer, exact: true });
        if (index % 8 === 0) await answer.click();
        else await answer.evaluate((el) => el.click());
        if (isCircuit)
          await p.locator(".test-circuit").evaluate((el) => el.click());
        await p.waitForSelector(".feedback.win");
        await p.waitForFunction(
          (n) => Number(localStorage.getItem("pi.petals")) === n,
          ++wins,
        );
        assert.equal(await p.locator(".reason").textContent(), q.why);
        await fits(p, slug);
        if (index < 23)
          await p.locator(".board>.primary").evaluate((el) => el.click());
      }
    }
  }
  assert.equal(wins, 96);
  assert.match(await p.locator(".score").innerText(), /Full Bloom × 12/);
  await visit(p, "/parents");
  await p.locator("article button").click();
  console.log(
    p.viewportSize().width,
    "px.",
    wins,
    "challenge wins passed across both stages.",
  );
}
