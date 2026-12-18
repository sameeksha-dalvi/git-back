import { FRAMEWORKS } from "@/constants";

export default function detectFrameworks(
  dependencies: string[],
  devDependencies: string[]
): string[] {
  const packages = [...dependencies, ...devDependencies];

  return [...new Set(
    packages
      .filter((pkg) => pkg in FRAMEWORKS)
      .map((pkg) => FRAMEWORKS[pkg])
  )];
}