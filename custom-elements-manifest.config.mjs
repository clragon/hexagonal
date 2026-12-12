function dispatchedEvents(ts, node) {
  const names = [];
  const visit = (child) => {
    if (
      ts.isNewExpression(child) &&
      ts.isIdentifier(child.expression) &&
      child.expression.text === "CustomEvent" &&
      child.arguments?.[0] &&
      ts.isStringLiteralLike(child.arguments[0])
    ) {
      names.push(child.arguments[0].text);
    }
    ts.forEachChild(child, visit);
  };
  ts.forEachChild(node, visit);
  return names;
}

const fieldEvents = {
  name: "hex-field-events",
  analyzePhase({ ts, node, moduleDoc }) {
    if (!ts.isClassDeclaration(node) || !node.name) return;
    const declaration = moduleDoc.declarations?.find((d) => d.name === node.name.text);
    if (!declaration) return;
    declaration.events ??= [];
    for (const name of dispatchedEvents(ts, node)) {
      if (declaration.events.some((e) => e.name === name)) continue;
      declaration.events.push({ name, type: { text: "CustomEvent" } });
    }
  },
};

export default {
  globs: ["src/components/*.ts", "src/shared/*.ts"],
  outdir: "dist",
  litelement: true,
  plugins: [fieldEvents],
};
