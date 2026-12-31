export function shuffle<T>(values: readonly T[], random: () => number): T[] {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}

/** Shuffles, but never returns the given order itself. */
export function shuffleAway<T>(values: readonly T[], random: () => number): T[] {
  const result = shuffle(values, random);
  const unchanged = result.every((value, index) => value === values[index]);
  return unchanged ? [...result.slice(1), ...result.slice(0, 1)] : result;
}
