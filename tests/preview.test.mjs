import test from "node:test";
import assert from "node:assert/strict";
import { readRequest, readQuestions, userMessage, MAX_STORY_CHARS } from "../netlify/lib/preview.mjs";

const draft = "0123456789abcdef-0123456789";
const story = "She drove four hours to Lancaster because she read about a cheesecake in a magazine. In Austin she sang Sweet Caroline three times in one night.";

test("a valid request keeps whole stories and the names", () => {
  const r = readRequest({ draft, name: " Emma ", event: "Milestone birthday", title: "How well do you know Emma?", stories: [{ prompt: "A funny story", text: story }, { prompt: "Empty", text: "  " }] });
  assert.equal(r.error, undefined);
  assert.equal(r.name, "Emma");
  assert.equal(r.stories.length, 1);
  assert.equal(r.stories[0].text, story);
});

test("bad requests are refused", () => {
  assert.equal(readRequest(null).error, "body");
  assert.equal(readRequest({ draft: "short", name: "Emma", stories: [] }).error, "draft");
  assert.equal(readRequest({ draft, name: "", stories: [] }).error, "name");
  assert.equal(readRequest({ draft, name: "Emma", stories: "x" }).error, "stories");
  assert.equal(readRequest({ draft, name: "Emma", stories: [{ text: "Too short." }] }).error, "short");
});

test("a story that does not fit is left out, never cut", () => {
  const long = "a".repeat(MAX_STORY_CHARS - 100);
  const r = readRequest({ draft, name: "Emma", stories: [{ text: long }, { text: "b".repeat(500) }, { text: "c".repeat(90) }] });
  assert.deepEqual(r.stories.map((s) => s.text.length), [MAX_STORY_CHARS - 100, 90]);
});

test("stories are wrapped as data in the message", () => {
  const m = userMessage({ name: "Emma", event: "Birthday", title: "", stories: [{ prompt: 'Say "hi"', text: story }] });
  assert.match(m, /<stories>\n<story n="1" asked="Say 'hi'">/);
  assert.ok(m.includes(story));
});

test("only well-formed questions pass, and a source must be a real quote", () => {
  const stories = [{ prompt: "", text: story }];
  const good = { question: "How far did Emma drive for cheesecake?", answers: ["20 minutes", "One hour", "Four hours", "She flew"], correct: 2, source: "She drove four  hours to Lancaster" };
  const out = readQuestions({ questions: [
    good,
    { ...good, question: "Invented quote?", source: "She once flew to Paris for a croissant" },
    { ...good, answers: ["A", "B", "C"] },
    { ...good, answers: ["Same", "same", "C", "D"] },
    { ...good, correct: 4 },
    { ...good, question: "" },
  ] }, stories);
  assert.equal(out.length, 2);
  assert.equal(out[0].source, "She drove four hours to Lancaster");
  assert.equal(out[1].source, "");
  assert.deepEqual(readQuestions({}, stories), []);
});

test("at most three questions are returned", () => {
  const q = (n) => ({ question: `Question ${n}?`, answers: ["A", "B", "C", "D"], correct: 0, source: "" });
  assert.equal(readQuestions({ questions: [1, 2, 3, 4, 5].map(q) }, [{ text: story }]).length, 3);
});
