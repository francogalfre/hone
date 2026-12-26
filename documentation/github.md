# GitHub App

Hone opens pull requests through a GitHub App that the user owns. Setup takes about two minutes. Security rules are in [security.md](./security.md), variables in [environment.md](./environment.md).

## What the app asks for

- Repository permissions: **contents** (write) and **pull requests** (write). GitHub adds read access to metadata on its own.
- Event: **pull request**. Hone does nothing with events yet, it only verifies the signature of each delivery at `/api/github`.
- The app is private: only its owner can install it.
- It acts only on the repositories chosen at install time.

## Steps

Before you start, Hone must be deployed with `HONE_PASSWORD` set, and you need a Vercel access token whose scope includes the team that owns Hone. Create one at https://vercel.com/account/tokens. The token must belong to someone who can edit the production environment variables of the Hone project. A read only role can pass Hone's check and still fail at the write in step 4, which uses up the GitHub code and forces you to delete the app and start again.

1. Open `https://<your Hone production address>/github` and sign in with `HONE_PASSWORD`. GitHub sends you back to the production address and the state cookie only exists on the address that served the page, so on any other address (a preview deployment, a deployment URL) the page shows a link to the production address instead of the form.
2. Choose a personal account, or an organization and type its name. Press **Continue**.
3. Press **Create the app on GitHub**. GitHub shows the app already filled in. Name it and press **Create GitHub App**. Names are unique across GitHub, so pick your own.
4. GitHub brings you back to `/github`. Paste the Vercel access token and press **Save credentials**. Hone writes `GITHUB_APP_ID`, `GITHUB_APP_PRIVATE_KEY` and `GITHUB_WEBHOOK_SECRET` to its own Vercel project as sensitive variables for production and preview. The token is used once and never stored.
5. Redeploy Hone in Vercel. Variables only reach new deployments. Until you redeploy, `/github` still offers the setup even though the credentials are saved. Do not start it again.
6. Press **Install the app**, choose **Only select repositories** and pick your agent's repository.

## When something goes wrong

- **A wrong token** keeps the page open. Paste another token, nothing was spent.
- **GitHub refused the code.** The code works once and lives one hour. Open `/github` and start again.
- **Saving the variables failed after GitHub created the app.** The credentials are not recoverable. Delete the app in GitHub (Settings, Developer settings, GitHub Apps) and start again.
- **To make a second app,** delete the three variables in Vercel and redeploy. Once a deployment has read them, `/github` offers no way to create another.
- **Check the webhook:** in the app's settings on GitHub, open Advanced and redeliver any recent delivery. A `204` answer means the signature is right.
- **Delivery size:** `/api/github` reads at most 4 MiB per delivery and checks the signature over the raw bytes. GitHub documents a 25 MB cap, but Vercel Functions accept 4.5 MB, so a larger delivery never reaches Hone. Pull request events are far smaller.
