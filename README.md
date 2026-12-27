# Midnight Casebook

Twelve illustrated detective mysteries, solved alone or online by up to four friends. Players need only a web link: no install, no account.

## Run it on your own computer

Needs Node.js 22.5 or newer. No Docker, no database.

    npm install
    npm run build
    npm start

Open http://localhost:3000. While changing the code, use `npm run dev` and open http://localhost:5173.

## Put it online with Vercel

1. Push this folder to a GitHub repository.
2. In Vercel, choose **Add New > Project** and import the repository. The settings are already in `vercel.json`.
3. In the project's **Storage** tab, add **Upstash for Redis** in the Singapore region and connect it to Production. This sets `REDIS_URL`.
4. Redeploy, then open `/api/health`. It must say `"storage":"redis"`. If it says `memory`, friends may not find each other's rooms.
5. Share the production address. Preview addresses can ask visitors to sign in to Vercel.

Vercel ends every live connection after 5 minutes on its free plan. The game reconnects by itself and keeps everyone's place. The server region is Singapore (`sin1` in `vercel.json`); keep the database in the same region.

Any host that runs plain Node.js also works: build with `npm install && npm run build`, start with `npm start`. Without `REDIS_URL`, rooms are saved in `data/`.

## How it is built

| Part | What it uses |
| --- | --- |
| `client/` | React and TypeScript, built with Vite. All pictures are drawn in `client/art.ts` |
| `server/app.ts` | Rooms, chat and live updates (Socket.IO) |
| `server/engine.ts` | The rules. Answers stay on the server |
| `server/cases/` | One file for each case |
| `server/*-store.ts` | Where rooms live: a local file, or Redis |
| `api/server.ts` | The same server, as a Vercel Function |

## Tests

    npm test               every case has exactly one answer and can be finished by 1 to 4 players
    npm run test:online    robots play every case over the network (start the game first)
    npm run robot -- CODE  a robot partner joins your room; type "go 5" in the chat to skip to chapter 5

To test as Vercel runs it, start `npm run two-servers`, then run the robots with `URL=http://localhost:3101,http://localhost:3102`, and `npm run test:agree`, which checks that players on different servers always see the same thing.

## Add a case

Copy a file in `server/cases/`, change it, and add it to `server/cases/index.ts`. Give it a cover and a weather effect in `client/art.ts`. Run `npm test`: it says so if the clues allow more than one answer.
