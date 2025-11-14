import type { GCResult, GCSettings } from '../types';

interface GCInputs {
  housedBirds: number;
  totalSoldWeight: number;
  totalFeedBags: number;
  medicineTotal: number;
  settings: Omit<GCSettings, 'id' | 'ownerPhone'>;
}

export function calculateGC({
  housedBirds,
  totalSoldWeight,
  totalFeedBags,
  medicineTotal,
  settings,
}: GCInputs): GCResult {
  // Use settings from input, with defaults to prevent division by zero
  const chickRate = settings.chickRate || 28;
  const feedCostPerKg = settings.feedCostPerKg || 40;
  const bagWeightKg = settings.bagWeightKg || 50;
  const adminRate = settings.adminRate || 2;
  const fixedRaisingCost = settings.fixedRaisingCost || 6.5;
  const profitThreshold = settings.profitThreshold || 85;
  const tdsPercent = settings.tdsPercent || 1;

  const totalFeedKg = totalFeedBags * bagWeightKg;

  // 1. Chick total
  const chickTotal = housedBirds * chickRate;

  // 2. Feed total cost
  const feedTotalCost = feedCostPerKg * totalFeedKg;

  // 3. chick_cost_per_kg
  const chickCostPerKg = totalSoldWeight > 0 ? chickTotal / totalSoldWeight : 0;
  
  // 4. feed_cost_per_kg
  const feedCostPerKgCalc = totalSoldWeight > 0 ? feedTotalCost / totalSoldWeight : 0;
  
  // 5. admin_cost_per_kg
  const adminCostPerKg = totalSoldWeight > 0 ? (housedBirds * adminRate) / totalSoldWeight : 0;
  
  // 6. medicine_cost_per_kg
  const medicineCostPerKg = totalSoldWeight > 0 ? medicineTotal / totalSoldWeight : 0;
  
  // 7. total_cost_per_kg
  const totalCostPerKg = chickCostPerKg + feedCostPerKgCalc + adminCostPerKg + medicineCostPerKg;
  
  // 8. threshold_diff
  const thresholdDiff = profitThreshold - totalCostPerKg;
  
  // 9. efficiency_bonus_per_kg
  const efficiencyBonusPerKg = Math.max(0, thresholdDiff / 2);
  
  // 10. final_raising_cost_per_kg
  const finalRaisingCostPerKg = fixedRaisingCost + efficiencyBonusPerKg;
  
  // 11. total_receivable
  const totalReceivable = finalRaisingCostPerKg * totalSoldWeight;
  
  // 12. bank_amount_after_tds
  const bankAmountAfterTds = totalReceivable * (1 - tdsPercent / 100);

  const round = (n: number, decimals = 2) => {
      const factor = Math.pow(10, decimals);
      return Math.round((n + Number.EPSILON) * factor) / factor;
  }

  return {
    chickTotal: round(chickTotal),
    feedTotalCost: round(feedTotalCost),
    chickCostPerKg: round(chickCostPerKg, 3),
    feedCostPerKg: round(feedCostPerKgCalc, 3),
    adminCostPerKg: round(adminCostPerKg, 3),
    medicineCostPerKg: round(medicineCostPerKg, 3),
    totalCostPerKg: round(totalCostPerKg, 3),
    thresholdDiff: round(thresholdDiff, 3),
    efficiencyBonusPerKg: round(efficiencyBonusPerKg, 4),
    finalRaisingCostPerKg: round(finalRaisingCostPerKg, 4),
    totalReceivable: round(totalReceivable),
    bankAmountAfterTds: round(bankAmountAfterTds),
    inputs: {
      housedBirds,
      totalSoldWeight,
      totalFeedBags,
      medicineTotal,
    },
  };
}