type SuffixOrder =
  | { kind: "stable"; revision: number }
  | { kind: "release" }
  | { kind: "prerelease"; identifiers: string[] };

interface ParsedMarketVersion {
  base: [number, number, number];
  suffix: SuffixOrder;
}

function parseMarketVersion(raw: string): ParsedMarketVersion | null {
  const withoutBuild = raw.trim().split("+")[0]?.trim() ?? "";
  const match = withoutBuild.match(/^v?(\d+)(?:\.(\d+))?(?:\.(\d+))?(.*)$/i);
  if (!match) return null;

  const base: [number, number, number] = [
    Number(match[1]),
    Number(match[2] ?? 0),
    Number(match[3] ?? 0),
  ];
  const rest = match[4] ?? "";

  if (rest === "") {
    return { base, suffix: { kind: "release" } };
  }

  const stableMatch = rest.match(/^-stable\.(\d+)$/i);
  if (stableMatch) {
    return {
      base,
      suffix: { kind: "stable", revision: Number(stableMatch[1]) },
    };
  }

  if (rest.startsWith("-") && rest.length > 1) {
    return {
      base,
      suffix: { kind: "prerelease", identifiers: rest.slice(1).split(".") },
    };
  }

  return null;
}

function suffixRank(suffix: SuffixOrder): number {
  switch (suffix.kind) {
    case "prerelease":
      return 0;
    case "release":
      return 1;
    case "stable":
      return 2;
  }
}

function comparePrereleaseIdentifiers(left: string[], right: string[]): number {
  const limit = Math.max(left.length, right.length);
  for (let index = 0; index < limit; index += 1) {
    const a = left[index];
    const b = right[index];
    if (a === undefined) return -1;
    if (b === undefined) return 1;

    const aNumeric = /^\d+$/.test(a);
    const bNumeric = /^\d+$/.test(b);
    if (aNumeric && bNumeric) {
      const diff = Number(a) - Number(b);
      if (diff !== 0) return diff > 0 ? 1 : -1;
      continue;
    }
    if (aNumeric !== bNumeric) {
      return aNumeric ? -1 : 1;
    }
    if (a !== b) {
      return a > b ? 1 : -1;
    }
  }
  return 0;
}

/**
 * Reports whether a market catalog version is newer than an installed version.
 *
 * Komari Stable treats `-stable.N` as a maintenance revision above the plain
 * upstream base version (`1.4.19-stable.8` > `1.4.19-stable.5` > `1.4.19`).
 */
export function isMarketVersionNewer(candidate: string, installed: string): boolean {
  const next = parseMarketVersion(candidate);
  const current = parseMarketVersion(installed);
  if (!next || !current) {
    return candidate.trim() !== installed.trim();
  }

  for (let index = 0; index < next.base.length; index += 1) {
    if (next.base[index] !== current.base[index]) {
      return next.base[index] > current.base[index];
    }
  }

  const nextRank = suffixRank(next.suffix);
  const currentRank = suffixRank(current.suffix);
  if (nextRank !== currentRank) {
    return nextRank > currentRank;
  }

  if (next.suffix.kind === "stable" && current.suffix.kind === "stable") {
    return next.suffix.revision > current.suffix.revision;
  }

  if (next.suffix.kind === "prerelease" && current.suffix.kind === "prerelease") {
    return comparePrereleaseIdentifiers(next.suffix.identifiers, current.suffix.identifiers) > 0;
  }

  return false;
}
