export const resourceKinds = [
  "funding",
  "dataset",
  "equipment",
  "lab_access",
  "cloud_credits",
  "mentorship",
  "expertise",
] as const;

export type ResourceKind = (typeof resourceKinds)[number];

export function labelResourceKind(kind: string) {
  const label = kind.replaceAll("_", " ");
  return label.charAt(0).toUpperCase() + label.slice(1);
}
