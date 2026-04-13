import fs from "node:fs/promises";
import path from "node:path";
import vm from "node:vm";

const workspaceRoot = process.cwd();
const sourcePath = path.join(workspaceRoot, "components", "financial-autopilot.jsx");
const dbPath = path.join(workspaceRoot, "data", "autopilot-db.json");

type AutopilotState = {
  users: unknown[];
  externalSignals: unknown[];
};

function extractBlock(source: string, token: string, closer: string) {
  const start = source.indexOf(token);
  if (start === -1) {
    throw new Error(`Could not find ${token}`);
  }

  const fromStart = source.slice(start);
  const end = fromStart.indexOf(closer);
  if (end === -1) {
    throw new Error(`Could not close block for ${token}`);
  }

  return fromStart.slice(0, end + closer.length);
}

async function loadSeedState(): Promise<AutopilotState> {
  const source = await fs.readFile(sourcePath, "utf8");
  const colorBlock = extractBlock(source, "const C = {", "};");
  const signalBlock = extractBlock(source, "const EXTERNAL_SIGNALS = [", "];");
  const usersBlock = extractBlock(source, "const DEMO_USERS = [", "];");

  const script = `
${colorBlock}
${signalBlock}
${usersBlock}
({ users: DEMO_USERS, externalSignals: EXTERNAL_SIGNALS })
`;

  const result = vm.runInNewContext(script, {}, { timeout: 1000 }) as AutopilotState;
  return result;
}

export async function readAutopilotState(): Promise<AutopilotState> {
  try {
    const raw = await fs.readFile(dbPath, "utf8");
    return JSON.parse(raw) as AutopilotState;
  } catch {
    const seeded = await loadSeedState();
    await writeAutopilotState(seeded);
    return seeded;
  }
}

export async function writeAutopilotState(state: AutopilotState) {
  await fs.mkdir(path.dirname(dbPath), { recursive: true });
  await fs.writeFile(dbPath, `${JSON.stringify(state, null, 2)}\n`, "utf8");
}
