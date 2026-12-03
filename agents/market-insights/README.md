# Gold & Silver Market Insights Agent

Cloud service for thadackel/br-collective, built on eve 1.7.0.
The schedule runs Tuesday and Friday at 09:00 America/Chicago. No local computer is required.
Publishing defaults to paused. No model calls, GitHub writes or publication occur until PUBLISHING_ENABLED=true.

## Activation
1. Approve project-scoped Vercel OIDC for this agent to use AI Gateway and Vercel Connect. The attempted explicit team-scoped OIDC change was rejected by automatic approval review and was not applied.
2. Create a Vercel Connect GitHub connector, install it ONLY on thadackel/br-collective, and attach ONLY production on this agent project.
   Required repository permissions: contents read/write, actions read, metadata read. No administration, secrets or workflow write.
3. Set GITHUB_CONNECTOR to the connector UID returned by Vercel; never put provider tokens in source or chat.
4. Enable automatic website deployments for main (root vercel.json). Keep editorial branches and this agent's Git deployments disabled.
5. Set PUBLISHING_ENABLED=true in the agent project's production environment and redeploy after the connections and checks pass.
6. Test one editorial cycle, verify the public article/listing/photo, and inspect Vercel Schedules execution history.

## Behavior
At most one article per scheduled Central calendar day, with a retained editorial/YYYY-MM-DD draft branch.
Sources are live web search plus fetched HTML from approved publishers, at least two publishers, with at least one source from the preceding seven days.
Structured article text is escaped before HTML rendering. Photos come only from the site's existing archive.
An independent editorial check runs before a draft is committed.
The GitHub candidate commit changes only data/pages.json. Website CI must succeed before the exact commit can move main forward.
A concurrent main change stops publication without overwriting work.
Successful publication requires the public article, blog listing and photo to respond successfully.

## Failure and recovery
Failures are recorded in Vercel Logs. Failed drafts remain on their editorial branches.
Vercel schedules do not automatically retry failures. A repeated same-day cycle resumes the saved candidate.
If main changed during review, reconcile the draft manually before retrying. Do not force push.
To pause publishing, set PUBLISHING_ENABLED=false and redeploy. Existing articles remain online.
Model and search usage are billed through the team's AI Gateway; no paid plan upgrade is configured by this project.

## Validation
npm install
npm run typecheck
npm test
npm run build
