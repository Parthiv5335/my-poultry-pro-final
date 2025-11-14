
/**
 * computeGCSimpleFixed
 * Inputs: housedBirds, totalSoldWeightKg, totalFeedBags, medicineTotal
 * Fixed defaults: chick=28/bird, admin=2/bird, feed=40/kg (2000 per 50kg bag),
 *                 fixedRaising=6.5/kg, threshold=85/kg, TDS default 1%
 */
export function computeGCSimpleFixed({
  housedBirds = 0,
  totalSoldWeightKg = 0,
  totalFeedBags = 0,
  medicineTotal = 0,
  // optional overrides (if you want different defaults)
  chickPerBird = 28,
  adminPerBird = 2,
  feedPricePerKg = 40,        // default 2000/50
  fixedRaisingPerKg = 6.5,
  profitThresholdPerKg = 85,
  tdsPercent = 1              // 1 => 1%
} = {}) {
  const H = Number(housedBirds) || 0;
  const W = Number(totalSoldWeightKg) || 0;
  const bags = Number(totalFeedBags) || 0;
  const med = Number(medicineTotal) || 0;

  const feedKg = bags * 50.0;

  // Totals
  const chickTotal = chickPerBird * H;
  const feedTotal = feedPricePerKg * feedKg;
  const adminTotal = adminPerBird * H;
  const fixedRaisingTotal = fixedRaisingPerKg * W;

  // Per-kg contributions
  const chickPerKg = W > 0 ? chickTotal / W : 0;
  const feedPerKg = W > 0 ? feedTotal / W : 0;
  const adminPerKg = W > 0 ? adminTotal / W : 0;
  const medicinePerKg = W > 0 ? med / W : 0;

  const productionCostPerKg = chickPerKg + feedPerKg + adminPerKg + medicinePerKg;

  // Efficiency
  const gap = Math.max(profitThresholdPerKg - productionCostPerKg, 0);
  const efficiencyBonusPerKg = gap > 0 ? gap / 2 : 0;

  const finalRaisingPerKg = fixedRaisingPerKg + efficiencyBonusPerKg;

  // Totals
  const totalReceivableBeforeTds = finalRaisingPerKg * W;
  const totalReceivableAfterTds = totalReceivableBeforeTds * (1 - Number(tdsPercent) / 100);

  // rounding helper
  const r2 = (n: number) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;

  return {
    inputs: {
      housedBirds: H,
      totalSoldWeightKg: W,
      totalFeedBags: bags,
      feedKg: r2(feedKg),
      medicineTotal: r2(med)
    },

    totals: {
      chickTotal: r2(chickTotal),
      feedTotal: r2(feedTotal),
      adminTotal: r2(adminTotal),
      fixedRaisingTotal: r2(fixedRaisingTotal)
    },

    perKg: {
      chickPerKg: r2(chickPerKg),
      feedPerKg: r2(feedPerKg),
      adminPerKg: r2(adminPerKg),
      medicinePerKg: r2(medicinePerKg),
      productionCostPerKg: r2(productionCostPerKg),
      efficiencyBonusPerKg: r2(efficiencyBonusPerKg),
      finalRaisingPerKg: r2(finalRaisingPerKg)
    },

    receivable: {
      beforeTds: r2(totalReceivableBeforeTds),
      afterTds: r2(totalReceivableAfterTds),
      tdsPercent: Number(tdsPercent)
    }
  };
}