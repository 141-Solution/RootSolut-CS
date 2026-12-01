import type { GedcomDataset } from "./gedcom-parser";

/** Length of the longest parent → child chain in the tree (= number of generations). */
export function countGenerations(data: GedcomDataset): number {
  const familyById = new Map(data.families.map((f) => [f.id, f]));
  const personById = new Map(data.persons.map((p) => [p.id, p]));
  const depth = new Map<string, number>();

  // Iterative DFS with memoisation; the "visiting" marker guards against cycles in faulty files.
  const VISITING = -1;
  const ancestorsDepth = (startId: string): number => {
    const stack: { id: string; parents: string[]; i: number; best: number }[] = [];
    const parentsOf = (id: string) => {
      const p = personById.get(id);
      if (!p) return [];
      return p.familiesAsChild.flatMap((fid) => {
        const f = familyById.get(fid);
        return [f?.husbandId, f?.wifeId].filter((x): x is string => Boolean(x && personById.has(x)));
      });
    };
    stack.push({ id: startId, parents: parentsOf(startId), i: 0, best: 0 });
    depth.set(startId, VISITING);
    while (stack.length) {
      const top = stack[stack.length - 1];
      if (top.i < top.parents.length) {
        const pid = top.parents[top.i++];
        const known = depth.get(pid);
        if (known === undefined) {
          depth.set(pid, VISITING);
          stack.push({ id: pid, parents: parentsOf(pid), i: 0, best: 0 });
        } else if (known !== VISITING) {
          top.best = Math.max(top.best, known);
        }
      } else {
        stack.pop();
        const d = top.best + 1;
        depth.set(top.id, d);
        if (stack.length) stack[stack.length - 1].best = Math.max(stack[stack.length - 1].best, d);
      }
    }
    return depth.get(startId)!;
  };

  let max = 0;
  for (const p of data.persons) {
    const d = depth.get(p.id);
    max = Math.max(max, d !== undefined && d !== VISITING ? d : ancestorsDepth(p.id));
  }
  return max;
}
