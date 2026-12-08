// Modified for Codex Companion for Antigravity. See NOTICE for port details.
export function parseArgs(argv, config = {}) {
  const valueOptions = new Set(config.valueOptions ?? []);
  const booleanOptions = new Set(config.booleanOptions ?? []);
  const aliasMap = config.aliasMap ?? {};
  const options = Object.create(null);
  const positionals = [];
  let passthrough = false;

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];

    if (passthrough) {
      positionals.push(token);
      continue;
    }

    if (token === "--") {
      passthrough = true;
      continue;
    }

    if (!token.startsWith("-") || token === "-") {
      positionals.push(token);
      continue;
    }

    const long = token.startsWith("--");
    const separator = long ? token.indexOf("=") : -1;
    const rawKey = token.slice(long ? 2 : 1, separator < 0 ? undefined : separator);
    const inlineValue = separator < 0 ? undefined : token.slice(separator + 1);
    const key = aliasMap[rawKey] ?? rawKey;

    if (booleanOptions.has(key)) {
      options[key] = inlineValue !== "false";
      continue;
    }

    if (valueOptions.has(key)) {
      if (key === "cwd" && (token !== "--cwd" || Object.hasOwn(options, key))) {
        throw new Error("Pass --cwd exactly once, with its absolute directory as a separate argument.");
      }
      const nextValue = inlineValue ?? argv[index + 1];
      if (nextValue === undefined || nextValue === "--") {
        throw new Error(`Missing value for ${token}`);
      }
      options[key] = nextValue;
      if (inlineValue === undefined) index += 1;
      continue;
    }

    throw new Error(`Unknown option: ${token}. Place literal text after --.`);
  }

  return { options, positionals };
}
