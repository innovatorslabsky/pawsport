import { generateLevel, verifyAllRules } from '../src/engine/generator.ts';
import { countSolutions } from '../src/engine/uniqueSolver.ts';
import { solveWithLogic } from '../src/engine/logicSolver.ts';
import { Species, Difficulty } from '../src/engine/types.ts';
import * as fs from 'fs';

interface LevelPlan {
  range: [number, number];
  speciesMix: Species[];
  sizeRange: number[];
  difficulty: Difficulty;
  decoyBones: number;
}

const CAMPAIGN_PLAN: LevelPlan[] = [
  // L1–10: cats only, 5×5 then 6×6, Easy
  { range: [1, 5], speciesMix: ['cat'], sizeRange: [5], difficulty: 'easy', decoyBones: 0 },
  { range: [6, 10], speciesMix: ['cat'], sizeRange: [6], difficulty: 'easy', decoyBones: 0 },

  // L11–18: cats + dogs, 6×6, Easy/Medium
  { range: [11, 14], speciesMix: ['cat', 'dog'], sizeRange: [6], difficulty: 'easy', decoyBones: 0 },
  { range: [15, 18], speciesMix: ['cat', 'dog'], sizeRange: [6], difficulty: 'medium', decoyBones: 0 },

  // L19–25: all three, 6×6 and 7×7, Medium
  { range: [19, 21], speciesMix: ['cat', 'dog', 'rabbit'], sizeRange: [6], difficulty: 'medium', decoyBones: 0 },
  { range: [22, 25], speciesMix: ['cat', 'dog', 'rabbit'], sizeRange: [7], difficulty: 'medium', decoyBones: 0 },

  // L26–50: all three, 7×7, Medium
  { range: [26, 50], speciesMix: ['cat', 'dog', 'rabbit'], sizeRange: [7], difficulty: 'medium', decoyBones: 0 },

  // L51–75: all three, 7×7 and 8×8, Medium/Hard, decoyBones up to 1
  { range: [51, 62], speciesMix: ['cat', 'dog', 'rabbit'], sizeRange: [7], difficulty: 'medium', decoyBones: 1 },
  { range: [63, 75], speciesMix: ['cat', 'dog', 'rabbit'], sizeRange: [8], difficulty: 'hard', decoyBones: 1 },

  // L76–100: all three, 8×8 and 9×9, Hard, decoyBones up to 2
  { range: [76, 88], speciesMix: ['cat', 'dog', 'rabbit'], sizeRange: [8], difficulty: 'hard', decoyBones: 2 },
  { range: [89, 100], speciesMix: ['cat', 'dog', 'rabbit'], sizeRange: [9], difficulty: 'hard', decoyBones: 2 },
];

async function main() {
  console.log('Generating 100 levels according to campaign plan...');
  const allLevels = [];

  let globalSeed = 1000;

  for (const plan of CAMPAIGN_PLAN) {
    const [startId, endId] = plan.range;
    for (let id = startId; id <= endId; id++) {
      const size = plan.sizeRange[(id - startId) % plan.sizeRange.length];
      let found = null;
      let attempts = 0;

      while (!found && attempts < 200) {
        attempts++;
        globalSeed++;
        const lvl = generateLevel(
          globalSeed,
          size,
          id,
          plan.speciesMix,
          plan.difficulty,
          plan.decoyBones,
          3000
        );

        if (lvl) {
          // Double verify
          const u = countSolutions(size, lvl.regions, lvl.species, lvl.bones, 2);
          const l = solveWithLogic(size, lvl.regions, lvl.species, lvl.bones);
          const r = verifyAllRules(size, lvl.regions, lvl.species, lvl.bones, lvl.solution);

          if (u.count === 1 && l.solved && r.valid && l.difficulty === plan.difficulty) {
            found = lvl;
          }
        }
      }

      if (!found) {
        // Fallback with 'any' difficulty matching logic
        console.warn(`Fallback for level ${id} (${plan.difficulty})`);
        while (!found) {
          globalSeed++;
          const lvl = generateLevel(globalSeed, size, id, plan.speciesMix, 'any', plan.decoyBones, 3000);
          if (lvl) {
            const u = countSolutions(size, lvl.regions, lvl.species, lvl.bones, 2);
            const l = solveWithLogic(size, lvl.regions, lvl.species, lvl.bones);
            const r = verifyAllRules(size, lvl.regions, lvl.species, lvl.bones, lvl.solution);
            if (u.count === 1 && l.solved && r.valid) {
              found = lvl;
            }
          }
        }
      }

      console.log(`Generated Level ${id}/${100}: size ${size}, ${found.difficulty}, species: ${found.species.join(',')}, bones: ${found.bones.length}`);
      allLevels.push({
        id: found.id,
        size: found.size,
        seed: found.seed,
        difficulty: found.difficulty,
        regions: found.regions,
        species: found.species,
        bones: found.bones,
        solution: found.solution,
      });
    }
  }

  fs.writeFileSync('src/data/levels.json', JSON.stringify(allLevels, null, 2));
  console.log('Successfully wrote 100 levels to src/data/levels.json!');
}

main().catch(console.error);
