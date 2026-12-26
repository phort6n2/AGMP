#!/usr/bin/env bash
# Synthetic cases for decide.sh. Run: bash .github/claude-review/test-decide.sh
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
H=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
NOW=$(date -u -d '2026-12-20T12:00:00Z' +%s)
tmp=$(mktemp -d); fails=0
c() { # id login created_at body
  jq -n --argjson id "$1" --arg u "$2" --arg t "$3" --arg b "$4" '{id:$id,user:{login:$u},created_at:$t,body:$b}'; }
check() { # name cmd expected comment-objects...
  local name=$1 cmd=$2 want=$3; shift 3
  printf '%s\n' "$@" | jq -s . > "$tmp/c.json"
  got=$(bash "$here/decide.sh" "$cmd" "$tmp/c.json" "$H" "$NOW")
  if [ "$got" = "$want" ]; then echo "ok   $name"; else echo "FAIL $name: want $want, got $got"; fails=$((fails+1)); fi
}
CLAIM="Claude review in progress for $H.
<!-- claude-claim sha=$H -->"
REVIEW="Verdict: Ready
<!-- claude-review sha=$H -->"
OTHER="Verdict: Ready
<!-- claude-review sha=bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb -->"

# The silent cases first: nothing must block a review that is owed.
check "no comments: open"                    status open
check "review of another commit: open"       status open  "$(c 1 phort6n2 2026-12-20T11:00:00Z "$OTHER")"
check "stranger's fake review: open"         status open  "$(c 1 mallory 2026-12-20T11:00:00Z "$REVIEW")"
check "stranger's fake claim: open"          status open  "$(c 1 mallory 2026-12-20T11:59:00Z "$CLAIM")"
check "expired claim (3h+): open"            status open  "$(c 1 github-actions[bot] 2026-12-20T08:59:00Z "$CLAIM")"
check "claim edited to failure text: open"   status open  "$(c 1 github-actions[bot] 2026-12-20T11:59:00Z "Claude review of $H did not complete.")"
# Then the blocking cases.
check "review by Matt's account: reviewed"   status reviewed "$(c 1 phort6n2 2026-12-01T00:00:00Z "$REVIEW")"
check "review by the bot: reviewed"          status reviewed "$(c 1 github-actions[bot] 2026-12-20T11:00:00Z "$REVIEW")"
check "fresh claim: claimed"                 status claimed  "$(c 1 github-actions[bot] 2026-12-20T11:59:00Z "$CLAIM")"
# Election.
check "only my claim wins"                   winner 5 "$(c 5 github-actions[bot] 2026-12-20T11:59:00Z "$CLAIM")"
check "earlier fresh claim beats mine"       winner 3 "$(c 3 phort6n2 2026-12-20T11:58:00Z "$CLAIM")" "$(c 5 github-actions[bot] 2026-12-20T11:59:00Z "$CLAIM")"
check "expired claim never wins (retry)"     winner 5 "$(c 3 github-actions[bot] 2026-12-20T08:00:00Z "$CLAIM")" "$(c 5 github-actions[bot] 2026-12-20T11:59:00Z "$CLAIM")"
check "stranger's earlier claim never wins"  winner 5 "$(c 3 mallory 2026-12-20T11:58:00Z "$CLAIM")" "$(c 5 github-actions[bot] 2026-12-20T11:59:00Z "$CLAIM")"
check "existing review wins over a claim"    winner 2 "$(c 2 phort6n2 2026-12-01T00:00:00Z "$REVIEW")" "$(c 5 github-actions[bot] 2026-12-20T11:59:00Z "$CLAIM")"
check "nothing owns it: none"                winner none "$(c 3 phort6n2 2026-12-20T11:00:00Z "$OTHER")"
# Publish: only a complete, successful review of the current head is posted.
pub() { # name expected result file current
  got=$(bash "$here/decide.sh" publish "$3" "$4" "$H" "$5")
  if [ "$got" = "$2" ]; then echo "ok   $1"; else echo "FAIL $1: want $2, got $got"; fails=$((fails+1)); fi
}
printf 'Verdict: Ready, one line why.\nFindings...\n' > "$tmp/good.md"
printf 'Findings without a verdict\n' > "$tmp/noverdict.md"
: > "$tmp/empty.md"
pub "failed review job: retry"       retry      failure   "$tmp/good.md"  "$H"
pub "cancelled review job: retry"    retry      cancelled "$tmp/good.md"  "$H"
pub "skipped review job: retry"      retry      skipped   "$tmp/good.md"  "$H"
pub "missing output: retry"          retry      success   "$tmp/none.md"  "$H"
pub "empty output: retry"            retry      success   "$tmp/empty.md" "$H"
pub "output without verdict: retry"  retry      success   "$tmp/noverdict.md" "$H"
pub "head moved: superseded"         superseded success   "$tmp/good.md"  bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb
pub "complete review of head: post"  post       success   "$tmp/good.md"  "$H"
printf 'Verdict:\n' > "$tmp/incomplete.md"
pub "bare verdict header: retry"     retry      success   "$tmp/incomplete.md" "$H"
for line in '**Verdict: Ready**' '**Verdict:** Changes needed' 'Verdict: Blocked' 'verdict: ready' 'Verdict: Changes needed — details'; do
  printf '%s\n' "$line" > "$tmp/verdict.md"
  pub "$line: post" post success "$tmp/verdict.md" "$H"
done
for line in 'Verdict: Maybe' 'Verdict: Ready-ish' 'Verdict: Readyish' 'Verdict:Ready'; do
  printf '%s\n' "$line" > "$tmp/verdict.md"
  pub "$line: retry" retry success "$tmp/verdict.md" "$H"
done
printf '\nVerdict: Ready\n' > "$tmp/verdict.md"
pub "blank first line: retry" retry success "$tmp/verdict.md" "$H"
rm -rf "$tmp"
[ "$fails" -eq 0 ] && echo "all decide.sh cases passed" || { echo "$fails failed"; exit 1; }
