// Compares src/messages/en with src/messages/vi: missing keys, extra keys,
// invalid messages and different parameters. Run: npm run i18n:check
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { TYPE, parse } from "@formatjs/icu-messageformat-parser";

const MESSAGES_DIR = path.join(import.meta.dirname, "../src/messages");
const SOURCE = "en";
const TARGETS = ["vi"];

function flatten(tree, prefix, result = new Map()) {
  for (const [key, value] of Object.entries(tree)) {
    const fullKey = `${prefix}.${key}`;
    if (typeof value === "string") result.set(fullKey, value);
    else flatten(value, fullKey, result);
  }
  return result;
}

function readMessages(locale) {
  const dir = path.join(MESSAGES_DIR, locale);
  const messages = new Map();
  for (const file of readdirSync(dir).filter((f) => f.endsWith(".json"))) {
    const tree = JSON.parse(readFileSync(path.join(dir, file), "utf8"));
    flatten(tree, path.basename(file, ".json"), messages);
  }
  return messages;
}

/** Names of the {params} and <tags> of a message. */
function collectParams(elements, names = new Set()) {
  for (const element of elements) {
    if (element.type === TYPE.literal || element.type === TYPE.pound) continue;
    names.add(
      element.type === TYPE.tag ? `<${element.value}>` : `{${element.value}}`,
    );
    if (element.type === TYPE.tag) collectParams(element.children, names);
    for (const option of Object.values(element.options ?? {})) {
      collectParams(option.value, names);
    }
  }
  return names;
}

const problems = [];

function paramsOf(locale, key, message) {
  try {
    return [...collectParams(parse(message))].sort().join(" ");
  } catch (error) {
    problems.push(`${locale}: ${key} is not a valid message: ${error.message}`);
    return null;
  }
}

const source = readMessages(SOURCE);
const sourceParams = new Map(
  [...source].map(([key, message]) => [key, paramsOf(SOURCE, key, message)]),
);

for (const locale of TARGETS) {
  const target = readMessages(locale);

  for (const key of source.keys()) {
    if (!target.has(key)) problems.push(`${locale}: missing ${key}`);
  }
  for (const [key, message] of target) {
    if (!source.has(key)) {
      problems.push(`${locale}: ${key} does not exist in ${SOURCE}`);
      continue;
    }
    const expected = sourceParams.get(key);
    const actual = paramsOf(locale, key, message);
    if (expected !== null && actual !== null && expected !== actual) {
      problems.push(
        `${locale}: ${key} uses "${actual}", ${SOURCE} uses "${expected}"`,
      );
    }
  }
}

if (problems.length > 0) {
  console.error(problems.join("\n"));
  console.error(`\n${problems.length} problem(s) in the message files`);
  process.exit(1);
}
console.log(`${source.size} messages, ${TARGETS.join(", ")} complete`);
