/**
 * Deterministic Safety Gate Verification Script
 * Verifies pregnancy teratogen blocking, allergen filtering, combined filtering, and pass-through behavior.
 */

const assert = require("assert");
const { enforceSafetySanitizer } = require("./routes/analysis");

const tests = [
    {
        name: "Case 1: Pregnancy Teratogen Block (Retinol & Hydroquinone stripped/substituted)",
        run: () => {
            const input = {
                routine: {
                    am: ["Vitamin C 15% Serum", "Hydroquinone 2% Spot Gel", "Mineral SPF 50"],
                    pm: ["Gentle Cream Cleanser", "Retinol 0.5% Night Serum", "Ceramide Moisturizer"]
                }
            };
            const output = enforceSafetySanitizer(input, { pregnancySafe: true, allergies: [] });
            const allSteps = [...output.routine.am, ...output.routine.pm].join(" | ");
            assert.strictEqual(output.safetyFiltered, true, "Expected safetyFiltered === true");
            assert.ok(!/\bretinol\b/i.test(allSteps), `Retinol leaked into output: ${allSteps}`);
            assert.ok(!/\bhydroquinone\b/i.test(allSteps), `Hydroquinone leaked into output: ${allSteps}`);
            assert.ok(allSteps.includes("10% Azelaic Acid Barrier Serum"), "Expected Azelaic Acid safe replacement");
        }
    },
    {
        name: "Case 2: Allergy Filter Block (Fragrance stripped while Niacinamide preserved)",
        run: () => {
            const input = {
                routine: {
                    am: ["Niacinamide 5% Balancing Toner", "Soothing Moisturizer with Fragrance"],
                    pm: ["Micellar Cleanser", "Niacinamide + Zinc Serum"]
                }
            };
            const output = enforceSafetySanitizer(input, { pregnancySafe: false, allergies: ["Fragrance"] });
            const allSteps = [...output.routine.am, ...output.routine.pm].join(" | ");
            assert.strictEqual(output.safetyFiltered, true, "Expected safetyFiltered === true");
            assert.ok(!/\bfragrance\b(?!-free)/i.test(allSteps), `Unfiltered fragrance leaked: ${allSteps}`);
            assert.ok(/\bniacinamide\b/i.test(allSteps), "Expected Niacinamide to be preserved");
        }
    },
    {
        name: "Case 3: Combined Pregnancy + Multi-Allergy Filter (no crash or empty steps)",
        run: () => {
            const input = {
                routine: {
                    am: ["Salicylic Acid 2% Gel", "Sweet Almond Emollient with Fragrance", "SPF 50"],
                    pm: ["Cleanser", "Tretinoin 0.05% Cream", "Shea Butter Balm"]
                }
            };
            const output = enforceSafetySanitizer(input, {
                pregnancySafe: true,
                allergies: ["Salicylates", "Nuts", "Fragrance"]
            });
            assert.strictEqual(output.safetyFiltered, true, "Expected safetyFiltered === true");
            assert.strictEqual(output.routine.am.length, 3, "AM steps should remain populated");
            assert.strictEqual(output.routine.pm.length, 3, "PM steps should remain populated");
            const allSteps = [...output.routine.am, ...output.routine.pm].join(" | ");
            assert.ok(!/\b(tretinoin|salicylic\s*acid|sweet\s*almond|shea\s*butter)\b/i.test(allSteps), `Restricted active leaked: ${allSteps}`);
            assert.ok(!/\bfragrance\b(?!-free)/i.test(allSteps), `Fragrance leaked: ${allSteps}`);
            output.routine.am.concat(output.routine.pm).forEach((step) => {
                assert.ok(typeof step === "string" && step.trim().length > 0, "No step may be empty");
            });
        }
    },
    {
        name: "Case 4: Unfiltered Pass-Through (standard actives preserved unchanged)",
        run: () => {
            const input = {
                routine: {
                    am: ["Niacinamide 10% Serum", "Salicylic Acid 2% Cleanser", "Broad Spectrum SPF 50"],
                    pm: ["Retinol 0.5% Night Serum", "Peptide Barrier Cream"]
                }
            };
            const output = enforceSafetySanitizer(input, { pregnancySafe: false, allergies: [] });
            assert.strictEqual(output.safetyFiltered, false, "Expected safetyFiltered === false");
            assert.deepStrictEqual(output.routine.am, input.routine.am);
            assert.deepStrictEqual(output.routine.pm, input.routine.pm);
        }
    }
];

let failed = 0;
console.log("Running deterministic Safety Gate verification...\n");

for (const test of tests) {
    try {
        test.run();
        console.log(`✅ PASS: ${test.name}`);
    } catch (err) {
        failed += 1;
        console.error(`❌ FAIL: ${test.name}\n   -> ${err.message}`);
    }
}

console.log(`\nSummary: ${tests.length - failed}/${tests.length} passed.`);
process.exit(failed > 0 ? 1 : 0);
