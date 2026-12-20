#!/usr/bin/env bash
# Decides, from a PR's comments, whether Claude should review a commit.
# Used by .github/workflows/claude-review.yml; tested by test-decide.sh.
#
#   decide.sh status COMMENTS_JSON HEAD_SHA NOW_EPOCH  -> reviewed | claimed | open
#   decide.sh winner COMMENTS_JSON HEAD_SHA NOW_EPOCH  -> id of the comment that owns HEAD
#   decide.sh publish REVIEW_JOB_RESULT REVIEW_FILE HEAD_SHA CURRENT_HEAD -> post | superseded | retry
#
# publish: a commit is marked reviewed ONLY when the review job succeeded,
# wrote a review that starts with a verdict, and the PR head has not moved.
# A moved head is "superseded"; anything else (failure, cancellation,
# missing or empty output) is "retry" and leaves the commit unreviewed.
#
# COMMENTS_JSON is a JSON array of issue comments ({id, user.login, created_at, body}).
# Rules (agreed in phort6n2/claude#161):
# - Only comments by phort6n2 (Claude and Codex both post as Matt) or
#   github-actions[bot] count, so a stranger cannot fake a marker.
# - A review marker for HEAD means "reviewed", forever.
# - A claim marker for HEAD counts only while under 3 hours old; an older
#   claim is abandoned and never blocks or wins.
# - The status check and the election use exactly the same filter.
set -euo pipefail
if [ "$1" = publish ]; then
  result=$2 review=$3 head=$4 current=$5
  if [ "$current" != "$head" ]; then echo superseded
  elif [ "$result" = success ] && [ -s "$review" ] && sed -n '1p' "$review" | grep -qiE '^\**verdict:\**[[:space:]]+\**(ready|changes needed|blocked)([[:space:][:punct:]]|$)'; then echo post
  else echo retry; fi
  exit 0
fi
cmd=$1 file=$2 head=$3 now=$4
jq -r --arg h "$head" --argjson now "$now" --arg cmd "$cmd" '
  def trusted: .user.login == "phort6n2" or .user.login == "github-actions[bot]";
  def review: .body | contains("<!-- claude-review sha=" + $h + " -->");
  def claim: (.body | contains("<!-- claude-claim sha=" + $h + " -->"))
             and ((.created_at | fromdateiso8601) > ($now - 10800));
  [ .[] | select(trusted) ] as $c
  | if $cmd == "status" then
      if any($c[]; review) then "reviewed"
      elif any($c[]; claim) then "claimed"
      else "open" end
    elif $cmd == "winner" then
      ([ $c[] | select(review or claim) | .id ] | min) // "none"
    else error("unknown command " + $cmd) end
' "$file"
