import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";
import { spawn } from "node:child_process";
import { homedir } from "node:os";
import { join } from "node:path";

// Thin adapter: every rule lives in the shared guard. This file only passes Pi's shell
// commands to guard.sh and maps its allow/ask/deny back to Pi.
const guardPath = join(homedir(), ".agents", "hooks", "guard.sh");
const timeoutMs = 10_000;

type Decision = { decision: "allow" | "ask" | "deny"; reason: string };

function runGuard(command: string): Promise<Decision> {
	return new Promise((done) => {
		let stdout = "";
		const child = spawn(guardPath, ["--runtime", "pi"], { stdio: ["pipe", "pipe", "ignore"] });
		const timer = setTimeout(() => {
			child.kill("SIGKILL");
			done({ decision: "deny", reason: "guard timed out" });
		}, timeoutMs);
		child.stdout.setEncoding("utf8").on("data", (chunk: string) => (stdout += chunk));
		child.on("error", (error) => done({ decision: "deny", reason: `guard could not run: ${error.message}` }));
		child.on("close", () => {
			clearTimeout(timer);
			try {
				done(JSON.parse(stdout.trim().split("\n").pop() ?? "") as Decision);
			} catch {
				done({ decision: "deny", reason: "guard gave no answer" });
			}
		});
		child.stdin.end(JSON.stringify({ tool_name: "Bash", tool_input: { command } }));
	});
}

async function refusal(command: string, ctx: ExtensionContext): Promise<string | undefined> {
	const result = await runGuard(command);
	if (result.decision === "allow") return undefined;
	if (result.decision === "ask" && ctx.hasUI) {
		if (await ctx.ui.confirm("Guard: run this command?", `${result.reason}\n\n${command}`)) return undefined;
		return `Blocked by user: ${result.reason}`;
	}
	return `Blocked by guard: ${result.reason}`;
}

export default function (pi: ExtensionAPI) {
	pi.on("tool_call", async (event, ctx) => {
		const command = (event.input as { command?: unknown })?.command;
		if (event.toolName !== "bash" || typeof command !== "string") return;
		const reason = await refusal(command, ctx);
		if (reason) return { block: true, reason };
	});

	pi.on("user_bash", async (event, ctx) => {
		const reason = await refusal(event.command, ctx);
		if (reason) return { result: { output: reason, exitCode: 2, cancelled: false, truncated: false } };
	});
}
