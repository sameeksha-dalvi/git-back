import { TOOLS } from "@/constants";

export default function detectTools(
  dependencies: string[],
  devDependencies: string[]
): string[] {
  const packages = [...dependencies, ...devDependencies];

  return [
    ...new Set(
      packages
        .filter((pkg) => pkg in TOOLS)
        .map((pkg) => TOOLS[pkg])
    ),
  ];
}