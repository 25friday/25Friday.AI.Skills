#!/bin/bash
# guard.sh: pre-execution guard shared by Claude Code, Codex, Cursor, Grok and Pi.
#
#   guard.sh --runtime claude|codex|cursor|grok|pi < hook-json
#
# The rules live in guard.config.ts; `bun guard.ts` compiles them to guard.json next to
# this file. This file holds only the logic: split the command line, match each command,
# reply in the runtime's format. Claude Code, Grok and Pi have a real approval prompt;
# elsewhere ask becomes deny.

export PATH=/usr/bin:/bin:/usr/sbin:/sbin:/opt/homebrew/bin:/usr/local/bin
set -f  # words are matched as text; never expand globs
RUNTIME=generic; [ "${1:-}" = --runtime ] && RUNTIME=${2:-generic}
POLICY=${GUARD_POLICY:-$(dirname "$0")/guard.json}
LEVEL=allow REASON=""

# The strongest decision wins: deny over ask over allow.
flag() { [ "$LEVEL" = deny ] || [ "$LEVEL:$1" = ask:ask ] || { LEVEL=$1; REASON=$2; }; }

emit() {
  case $RUNTIME in
    claude|grok|pi) ;;
    *) [ "$LEVEL" = ask ] && LEVEL=deny REASON="$REASON (needs human approval; run it yourself or ask the user)" ;;
  esac
  case $RUNTIME:$LEVEL in
    pi:*)
      jq -nc --arg d "$LEVEL" --arg r "$REASON" '{decision: $d, reason: $r}'
      [ "$LEVEL" = deny ] && exit 2 ;;
    claude:ask|grok:ask)
      jq -nc --arg r "guard: $REASON" \
        '{hookSpecificOutput: {hookEventName: "PreToolUse", permissionDecision: "ask", permissionDecisionReason: $r}}' ;;
    *:deny) echo "Blocked by guard: $REASON" >&2; exit 2 ;;
    cursor:allow) echo '{"permission":"allow"}' ;;
  esac
  exit 0
}

INPUT=$(cat)
jq -e 'type == "object"' >/dev/null 2>&1 <<<"$INPUT" || { flag deny "malformed hook input"; emit; }
CMD=$(jq -r '(.tool_input // .toolInput // {}) as $t | $t.command // $t.cmd // .command // ""' <<<"$INPUT")
[ -n "$CMD" ] || emit
[ -r "$POLICY" ] || { flag deny "guard policy $POLICY is missing; run bun guard.ts"; emit; }

RULE_LEVEL=() RULE_RE=() RULE_REASON=()
while IFS=$'\x1f' read -r level re reason; do
  RULE_LEVEL+=("$level"); RULE_RE+=("$re"); RULE_REASON+=("$reason")
done < <(jq -r '.rules[] | [.level, .regex, .reason] | join("\u001f")' "$POLICY")

# One command per line: split on && || ; | and newlines.
parts=${CMD//&&/$'\n'}; parts=${parts//||/$'\n'}; parts=${parts//;/$'\n'}; parts=${parts//|/$'\n'}
while IFS= read -r part; do
  part=${part#"${part%%[![:space:]]*}"}
  # Drop wrappers and VAR=value settings in front: `sudo FOO=1 dropdb x` checks `dropdb x`.
  while [[ $part =~ ^(sudo|env|command|[A-Za-z_][A-Za-z0-9_]*=[^ ]*)\ +(.*)$ ]]; do part=${BASH_REMATCH[2]}; done
  for i in "${!RULE_RE[@]}"; do
    [[ $part =~ ${RULE_RE[i]} ]] && flag "${RULE_LEVEL[i]}" "${RULE_REASON[i]}"
  done
done <<<"$parts"
emit
