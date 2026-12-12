import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import ts from "typescript";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const manifestPath = resolve(root, "dist/custom-elements.json");
const target = resolve(root, "dist/types/react.d.ts");

const cemBin = process.platform === "win32" ? "cem.cmd" : "cem";
const analyzed = spawnSync(cemBin, ["analyze", "--config", "custom-elements-manifest.config.mjs"], {
  cwd: root,
  stdio: "inherit",
  shell: true,
});
if (analyzed.status !== 0) process.exit(analyzed.status ?? 1);

const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
const elements = manifest.modules
  .flatMap((m) => m.declarations ?? [])
  .filter((d) => d.customElement && d.tagName)
  .sort((a, b) => a.tagName.localeCompare(b.tagName));

const config = ts.getParsedCommandLineOfConfigFile(
  resolve(root, "tsconfig.json"),
  {},
  {
    ...ts.sys,
    onUnRecoverableConfigFileDiagnostic: (d) => {
      throw new Error(ts.flattenDiagnosticMessageText(d.messageText, "\n"));
    },
  },
);
const program = ts.createProgram(config.fileNames, config.options);
const checker = program.getTypeChecker();

function detailType(init) {
  if (!init) return "null";
  if (!ts.isObjectLiteralExpression(init)) return "unknown";
  const prop = init.properties.find((p) => p.name?.getText() === "detail");
  if (!prop) return "null";
  const node = ts.isShorthandPropertyAssignment(prop) ? prop.name : prop.initializer;
  return checker.typeToString(
    checker.getTypeAtLocation(node),
    undefined,
    ts.TypeFormatFlags.NoTruncation,
  );
}

const details = new Map();
for (const file of program.getSourceFiles()) {
  if (file.isDeclarationFile || !file.fileName.startsWith(resolve(root, "src"))) continue;
  const visit = (node, owner) => {
    if (ts.isClassDeclaration(node) && node.name) owner = node.name.text;
    if (
      owner &&
      ts.isNewExpression(node) &&
      ts.isIdentifier(node.expression) &&
      node.expression.text === "CustomEvent" &&
      node.arguments?.[0] &&
      ts.isStringLiteralLike(node.arguments[0])
    ) {
      const key = `${owner} ${node.arguments[0].text}`;
      if (!details.has(key)) details.set(key, new Set());
      details.get(key).add(detailType(node.arguments[1]));
    }
    ts.forEachChild(node, (child) => visit(child, owner));
  };
  visit(file);
}

const union = (names) => (names.length ? names.map((n) => JSON.stringify(n)).join(" | ") : "never");

const entries = elements.map((element) => {
  const fields = (element.members ?? [])
    .filter((m) => m.kind === "field" && !m.static && !m.privacy && !m.readonly)
    .map((m) => m.name);
  const owner = (event) => event.inheritedFrom?.name ?? element.name;
  const events = new Map();
  for (const event of element.events ?? []) {
    const types = details.get(`${owner(event)} ${event.name}`);
    events.set(event.name, types ? [...types].join(" | ") : "unknown");
  }
  const eventMap = [...events].map(([name, type]) => `${JSON.stringify(name)}: ${type}`).join("; ");
  return `      ${JSON.stringify(element.tagName)}: HexProps<${element.name}, ${union(fields)}, { ${eventMap} }>;`;
});

const indexFile = program.getSourceFile(resolve(root, "src/index.ts"));
const exported = new Set(
  checker.getExportsOfModule(checker.getSymbolAtLocation(indexFile)).map((s) => s.name),
);
const referenced = new Set(elements.map((e) => e.name));
for (const types of details.values()) {
  for (const type of types) {
    for (const word of type.match(/\b[A-Z]\w*/g) ?? [])
      if (exported.has(word)) referenced.add(word);
  }
}

const source = `import type * as React from "react";
import type {
${[...referenced]
  .sort()
  .map((name) => `  ${name},`)
  .join("\n")}
} from "./index.js";

type HexEvent<E extends HTMLElement, D> = CustomEvent<D> & { readonly currentTarget: E };

type HexProps<E extends HTMLElement, K extends keyof E, Events> = Omit<
  React.DetailedHTMLProps<React.HTMLAttributes<E>, E>,
  K
> &
  Partial<Pick<E, K>> & {
    [N in keyof Events & string as \`on\${N}\`]?: (event: HexEvent<E, Events[N]>) => void;
  };

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
${entries.join("\n")}
    }
  }
}
`;

mkdirSync(dirname(target), { recursive: true });
writeFileSync(target, source);
console.log(`[jsx] ${elements.length} elements typed in dist/types/react.d.ts`);
