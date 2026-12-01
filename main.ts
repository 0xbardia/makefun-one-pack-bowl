// Entry for make.fun's "One Pack, One Seriously Upgraded Bowl" bounty
// (u-gentle-marten-81-one-pack-one-seriously-upgraded-7cd10af4).
// Writes one complete recipe — a golden curry-coconut upgrade of a single
// pack of instant noodles — to /output/entry.txt, with no trailing
// newline, so the file's length is exactly the recipe's length
// (998 characters, within the 1-1000 gate).
// Fully deterministic: a fixed string, no randomness, no time, no network.
//
// Revision: the first draft verified the written file only by comparing
// the decoded string. This version also checks the raw bytes: the file
// must be exactly the UTF-8 encoding of the recipe, with no trailing
// newline byte, so a future edit introducing a multi-byte character
// cannot silently change what the gate counts. It also checks the
// recipe still contains every section the bounty requires (broth,
// protein, vegetables, egg, toppings, two variations, three tips)
// before writing anything.

import {
  mkdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from "node:fs";

const OUTPUT_DIR = "/output";
const OUTPUT_PATH = `${OUTPUT_DIR}/entry.txt`;

const RECIPE = `GOLDEN CURRY-COCONUT BOWL — 1 pack, 10 minutes, broth so silky you'll forget it's instant.

FOR 1 PACK (keep the sachet): Broth: 200ml coconut milk, 1 tsp curry powder, 1 tsp tomato paste, 1 tsp soy sauce, 1 tsp lime juice, 1/2 tsp sugar. Protein: 80g frozen prawns. Veg: 60g frozen peas, 1 spring onion, sliced. Egg: 1 large egg. Top: 1 tsp chilli oil, 1 tsp sesame.

COOK: 1) Boil 400ml water on high; add noodles + sachet, 2 min. 2) Medium: stir in coconut milk, curry powder, tomato paste, soy, sugar; simmer 2 min. 3) Add prawns + peas, 2 min till pink. 4) Meanwhile fry egg in 1 tsp oil on medium-high, 2 min. 5) Bowl noodles, ladle broth, top with egg, spring onion, chilli oil, sesame, lime.

VARIATIONS: Fiery — swap curry powder for 1 tbsp gochujang + 1 tsp honey. Veggie — swap prawns for 100g fried mushrooms.

TIPS: 1) Undercook noodles 30 sec — they finish in the broth, never soggy. 2) Taste first: sachet + soy is usually salty enough. 3) Eat at once; runny yolk enriches the broth.`;

// Fail loudly instead of producing a bad entry: the gate requires
// UTF-8 text of 1 to 1000 characters, not only whitespace.
if (RECIPE.length < 1 || RECIPE.length > 1000 || RECIPE.trim() === "") {
  throw new Error(
    `Recipe must be 1-1000 non-whitespace characters, got ${RECIPE.length}`,
  );
}

// The bounty requires exact amounts for the broth boost, the protein,
// the vegetables, the egg and the toppings, plus two variations and
// three tips. Refuse to write a recipe that lost one of those sections.
const REQUIRED = [
  "Broth:",
  "Protein:",
  "Veg:",
  "Egg:",
  "Top:",
  "VARIATIONS:",
  "TIPS:",
];
for (const section of REQUIRED) {
  if (!RECIPE.includes(section)) {
    throw new Error(`Recipe is missing required section: ${section}`);
  }
}

mkdirSync(OUTPUT_DIR, { recursive: true });

// Write atomically via a temp file so a partial write can never
// leave a corrupt entry behind, then verify what landed on disk.
const tmpPath = `${OUTPUT_PATH}.tmp`;
writeFileSync(tmpPath, RECIPE, { encoding: "utf8" });
renameSync(tmpPath, OUTPUT_PATH);

// Verify the raw bytes, not just the decoded string: the file must be
// exactly the UTF-8 encoding of the recipe, with no trailing newline.
const expectedBytes = Buffer.from(RECIPE, "utf8");
const writtenBytes = readFileSync(OUTPUT_PATH);
if (!writtenBytes.equals(expectedBytes)) {
  throw new Error("Verification failed: /output/entry.txt bytes do not match");
}
if (writtenBytes.at(-1) === 0x0a || writtenBytes.at(-1) === 0x0d) {
  throw new Error("Verification failed: /output/entry.txt ends with a newline");
}

console.log(
  `Wrote ${writtenBytes.length}-byte (${RECIPE.length}-character) entry to ${OUTPUT_PATH}`,
);
