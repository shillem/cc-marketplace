export function parseTasks(content) {
  const groups = [];
  const errors = [];

  for (const line of content.split(/\r?\n/)) {
    const heading = line.match(/^##\s+(.+)$/);
    const checkbox = line.match(/^\s*- \[([ xX])\]/);

    if (heading) {
      groups.push({ name: heading[1].trim(), total: 0, pending: 0 });
    } else if (checkbox && groups.length === 0) {
      errors.push(`Task outside a \`## N. Group title\` group: ${line.trim()}`);
    } else if (checkbox) {
      const group = groups.at(-1);
      group.total++;
      if (checkbox[1] === " ") group.pending++;
    }
  }

  for (const { name, total } of groups) {
    if (total === 0)
      errors.push(`Group '${name}' has no checkbox tasks (expected \`- [ ]\` format)`);
  }

  if (groups.length === 0 && errors.length === 0) {
    errors.push("No checkbox tasks found (expected `- [ ]` format)");
  }

  return {
    groups: groups.map(({ name, total, pending }) => ({ name, done: total > 0 && pending === 0 })),
    errors
  };
}
