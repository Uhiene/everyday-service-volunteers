export function formatNaira(amount: number) {
  return `₦${amount.toLocaleString("en-NG", { maximumFractionDigits: 0 })}`;
}

export function getCampaignAmounts(raisedAmount: number, goalAmount: number) {
  const rawProgress = goalAmount > 0 ? (raisedAmount / goalAmount) * 100 : 0;

  return {
    progress: rawProgress,
    visualProgress: Math.min(Math.max(rawProgress, 0), 100),
    stillNeeded: Math.max(goalAmount - raisedAmount, 0),
  };
}
