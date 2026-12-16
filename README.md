# RepoIQ

RepoIQ is a web app that helps developers manage and understand their codebases visually and easily. By showing the codebase as a map of folders, files, functions, classes and the imports between them, the app makes it easy to look up how your code works.

# Product Vision Statement

For developers who have to work in large or unfamiliar codebases, RepoIQ turns a GitHub repo into a map you can actually explore. Instead of opening file after file to figure out where something is defined or what calls what, you can see how the files, functions and classes connect, search for what you need, and jump straight to the code.

# Some features in our MVP

- **Codebase Visualization:** Displays codebases by turning GitHub repositories into maps of folders, files, functions and classes.
- **Relationship Mapping:** Illustrates connections between components to show how code is structured.
- **Search:** Has a search tool to locate files, functions and classes.
- **Feature Discovery:** Allows developers to find where certain logic and features are implemented.
- **Source Code Navigation:** Links open the file on GitHub at the exact line where a function or class starts.

RepoIQ currently reads JavaScript files only (`.js`, `.jsx`, `.mjs` and `.cjs`). Very large repositories are not supported yet.

---

# Team Members

- [Mariam Shafey](https://github.com/st6rgazing)
- [Asia Berger](https://github.com/maomao274)
- [Aditi Adhikari](https://github.com/AditiAdhikari05)
- [Justin Sun](https://github.com/jjs10109)

---

# History

There is no worse feeling than spending hours looking through 100 files trying to figure out how an API call is handled. This tool is by developers, for developers, and is meant to be a quality-of-life upgrade for working with large codebases. The student with the original idea for the project unfortunately is not on the project; however, all of our team members see this as a worthwhile project to develop.

---

# Contributing

You can see how to contribute to the project [here](CONTRIBUTING.md).

---

# Getting Started

Follow these steps to run RepoIQ on your own computer.

## Prerequisites

- [Git](https://git-scm.com/downloads)
- [Node.js](https://nodejs.org/) version 22, which also installs npm

## Install

Clone the repository and go into the project folder:

```bash
git clone https://github.com/agile-students-fall2026/generic-mern-stack-project-repoiq.git
cd generic-mern-stack-project-repoiq
```

The front end and the back end each have their own `package.json`, so install the dependencies in both folders:

```bash
cd front-end
npm install
cd ../back-end
npm install
cd ..
```

## Set Up the Environment

The back end needs a `back-end/.env` file to connect to the database. Copy the example file:

```bash
cp back-end/.env.example back-end/.env
```

Then open `back-end/.env` and fill in the three values:

- `MONGODB_URI` is the connection string for the team's MongoDB Atlas database. Ask the team on Discord for it.
- `JWT_SECRET` is a long random string that the back end uses to sign login tokens. You can create one with this command:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

- `GITHUB_TOKEN` is a GitHub personal access token. It lets the back end make 5,000 GitHub requests an hour instead of 60, which large repositories need. Create one under [GitHub token settings](https://github.com/settings/tokens). It needs no extra permissions for public repositories.

MongoDB Atlas only accepts connections from approved IP addresses, so ask a team member with Atlas access to add yours under **Network Access**.

Never commit `back-end/.env`. It is already listed in `.gitignore`.

## Start the App

Open two terminals in the project folder.

In the first terminal, start the back end:

```bash
cd back-end
node server.js
```

You should see `Connected to MongoDB` and `Server running on port 3000`.

In the second terminal, start the front end:

```bash
cd front-end
npm run dev
```

Then open [RepoIQ in your browser](http://localhost:5173). The front end sends every `/api` request to the back end on port 3000, so keep both terminals running.

## Build

To build the front end, run this from the `front-end` folder:

```bash
npm run build
```

This creates a `dist` folder. The back end serves this folder, so after building, you can start only the back end with `node server.js` and open [RepoIQ on port 3000](http://localhost:3000).

## Test

To run the back-end tests, run this from the `back-end` folder:

```bash
npm test
```

This runs the Mocha and Chai tests and prints a c8 coverage report. The tests use a temporary MongoDB database in memory, so you don't need a `.env` file to run them. The first run downloads MongoDB once, which can take about a minute.

To check the front-end code for lint errors, run this from the `front-end` folder:

```bash
npm run lint
```

## Deployment

RepoIQ is live at [http://138.197.145.242](http://138.197.145.242).

Every push to `main` is built, tested and deployed automatically by GitHub Actions (see `.github/workflows/ci.yml`). The workflow builds a Docker image and runs it on our DigitalOcean server.

The server reads its settings from `/root/generic-mern-stack-project-repoiq/back-end/.env`, which must contain the same three values as above.
