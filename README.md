# GeoQuest

GeoQuest is an Expo React Native travel tracker for recording trips, marking visited countries and cities, viewing progress on maps, and attaching gallery photos to trips.

This public repository is a sanitized mirror of the private source-of-truth repo. It includes the application code and safe setup scaffolding, but it does not include live environment values, signing assets, or private deployment material.

## What GeoQuest Does

- track visited countries and places on an interactive map
- create trips with dates, notes, and transport details
- attach photos to trips and locations
- browse bundled geographic/search data from a local SQLite database
- sync user data through Supabase auth, database, and storage

## Stack

- Expo + React Native + Expo Router
- TypeScript
- Supabase Auth, Database, and Storage
- TanStack Query
- Expo SQLite / Drizzle for bundled geographic and search data

## Prerequisites

- Node.js 20 or newer
- npm
- Expo-compatible Android/iOS tooling if you want native builds
- a Supabase project
- a Google Maps API key if you want map functionality
- Expo Go or an emulator/simulator for local testing

## Platform Support

- Android: supported
- iOS: supported
- Web: supported

The same codebase targets all three, but the setup experience is not identical:

- `npx expo start` is the easiest way to begin local development
- native store-ready builds use EAS Build
- web export/deploy uses Expo web output and your chosen hosting setup

If you only want to inspect the app quickly, start with Expo development on Android, iOS, or web before worrying about EAS builds.

## Important Windows Note

If you are developing on Windows, keep the repository close to the drive root.

Recommended:

- `D:\geoquest`
- `C:\src\geoquest`

Avoid deeply nested paths such as long OneDrive, Desktop, or coursework folders. Native builds can hit Windows path-length limits when Gradle, npm packages, and generated native files stack onto an already long project path.

If you still want to work deeper in the filesystem, enable Windows long paths system-wide first. Even then, keeping the repo near the root is the safer setup.

## Quick Start

1. Create a Supabase project.
2. Get the project URL and anon key from Supabase project settings.
3. Create a Google Maps API key and restrict it for your target platforms.
4. Copy [`.env.example`](./.env.example) to `.env` and fill in your values.
5. Install dependencies with `npm install`.
6. Start the app with `npx expo start`.
7. Open the app in Expo Go, an emulator, a simulator, or the web preview.

If you plan to build binaries in the cloud, set up EAS environment variables after local development is working.

## Local Setup

1. Install dependencies.

```bash
npm install
```

1. Copy `.env.example` to `.env` and fill in your own values.

Required variables:

- `EXPO_PUBLIC_WEB_URL`
- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_KEY`
- `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY`

Optional values for EAS builds:

- `EXPO_OWNER`
- `EXPO_EAS_PROJECT_ID`
- `EXPO_ANDROID_PACKAGE` defaults to `com.anonymous.geoquest`

Optional values for public store links:

- `EXPO_PUBLIC_APP_STORE_URL`
- `EXPO_PUBLIC_PLAY_STORE_URL`

1. Start the app.

```bash
npx expo start
```

## External Services Setup

### Supabase

You need a Supabase project for authentication, backend data, and storage.

At minimum:

- create a Supabase project
- copy the project URL into `EXPO_PUBLIC_SUPABASE_URL`
- copy the anon key into `EXPO_PUBLIC_SUPABASE_KEY`
- configure the auth providers you plan to use
- make sure your database schema and storage buckets match what the app expects

GeoQuest does not ship public SQL migrations in this mirror, so you need to provision the backend yourself.

Minimum backend objects expected by the app:

- tables: `profiles`, `countries`, `trips`, `trip_images`
- view: `v_unique_places`
- functions: `delete_user_account`, `switch_disputed_territory`, `switch_uk_mode`
- storage buckets: `avatars`, `trip-images`

Auth flows implemented in the app:

- email/password
- Google OAuth
- Facebook OAuth
- anonymous guest sign-in

Practical setup notes:

- use [database.types.ts](./database.types.ts) as the contract for the expected Supabase table and view shape
- set row-level security policies so each signed-in user can only read and mutate their own rows in `profiles`, `countries`, `trips`, and `trip_images`
- make sure the storage policies for `avatars` and `trip-images` align with the same ownership model
- if you do not want Google, Facebook, or anonymous auth in your fork, remove or replace those flows in the app rather than leaving the buttons enabled against an unconfigured backend

Relevant docs:

- [Supabase docs](https://supabase.com/docs)
- [Supabase project settings](https://supabase.com/dashboard)

### Google Maps

The app expects a Google Maps key in `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY`.

Use a restricted key. For example:

- restrict Android usage by package name and SHA certificate fingerprint
- restrict iOS usage by bundle identifier if needed
- restrict web usage by allowed referrers if you use the web build

Relevant docs:

- [Google Maps Platform credentials](https://console.cloud.google.com/apis/credentials)
- [Expo maps ecosystem docs](https://docs.expo.dev/versions/latest/)

## Environment Variables

`EXPO_PUBLIC_*` variables are inlined into client-facing code and should be treated as public.

Use these values:

- `EXPO_PUBLIC_WEB_URL`: your local or deployed web URL used for links and redirects
- `EXPO_PUBLIC_SUPABASE_URL`: your Supabase project URL
- `EXPO_PUBLIC_SUPABASE_KEY`: your Supabase anon key
- `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY`: a restricted Google Maps key for your app
- `EXPO_PUBLIC_SUPPORT_EMAIL`: public support contact shown in the app
- `EXPO_PUBLIC_APP_STORE_URL`: optional public App Store link
- `EXPO_PUBLIC_PLAY_STORE_URL`: optional public Play Store link

For EAS builds only:

- `EXPO_OWNER`: your Expo account owner
- `EXPO_EAS_PROJECT_ID`: your Expo project ID
- `EXPO_ANDROID_PACKAGE`: optional Android package override for your own variant

If you use EAS environment variables, remember that anything consumed by `app.config.ts` must be readable during config resolution. In practice that means plain text or sensitive visibility, not secret.

## EAS Builds

EAS is Expo Application Services, used here for cloud builds and related release workflows.

Use EAS when you want:

- Android or iOS binaries from cloud builders
- environment-specific cloud configuration
- reproducible preview and production build profiles

For this project, make sure the EAS environment contains every variable needed by `app.config.ts`. If a variable is missing there, the build can fail before native compilation even starts.

This public mirror does not ship a ready-to-use `eas.json` file. If you want cloud builds for your own fork, create your own EAS project, add your own `eas.json`, and point it at your own environment variables and package identifiers.

## Bundled Geodata

GeoQuest ships with a bundled `geodata.db` SQLite database under `assets/geodata/`.

- on first run, the app copies that database into Expo SQLite storage
- in development, the app downloads the bundled DB through Metro using a custom route so large binary transfers do not hang
- in production builds, the DB is extracted from the bundled app assets

The first launch can take noticeably longer because of this copy step. Expect a short wait while the roughly 50 MB database is copied into place.

## Useful Scripts

- `npm run lint` runs Expo ESLint.
- `npm run errors` runs TypeScript with `--noEmit`.
- `npm run bundle-analyze` exports an iOS bundle asset map for bundle-size inspection.

## Project Shape

- `app/`: Expo Router screens and navigation layout
- `components/`: shared UI, map/gallery UI, and modals
- `context/`: auth and theme providers
- `queries/`: TanStack Query read hooks
- `mutations/`: TanStack Query write hooks with optimistic updates
- `services/`: Supabase and data-access operations
- `hooks/`: theme, domain, and UX hooks
- `utils/`: sanitization, date helpers, and error utilities

## Data Sources

The bundled geographic/search data in this project is derived from public datasets, including:

- [Natural Earth](https://www.naturalearthdata.com/)
- [mledoze/countries](https://github.com/mledoze/countries)
- [GeoNames downloads](https://download.geonames.org/)

If you redistribute or regenerate the bundled data, review the upstream licenses and attribution requirements for the specific files you use.

## Troubleshooting

### Build Fails Because Environment Variables Are Missing

- confirm the variables exist in the correct EAS environment
- if you created an `eas.json` in your fork, make sure the build profile selects the correct environment there
- if the variable is read in `app.config.ts`, do not mark it as secret
- verify the names match exactly; EAS does not guess or alias variable names

### Supabase Connection Or Auth Setup Fails

- verify `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_KEY`
- confirm you are using the anon key, not a service-role key in client code
- check that the auth providers you want are enabled in Supabase
- confirm your schema, policies, functions, view, and storage buckets are set up for the app
- compare your backend objects against `database.types.ts` if requests fail because a table, column, or view is missing

### App Cannot Load The Local Database

- let the first launch finish; the bundled DB copy can take time
- restart Metro if the development asset server got into a bad state
- verify `assets/geodata/geodata.db` exists and is included in the Expo asset plugin config
- if development download still hangs, restart Expo and try again from a short local path

### Windows Native Build Fails In Deep Folders

- move the repo closer to the drive root
- remove overly deep parent folders
- retry after regenerating native artifacts if needed

### Android App Links Do Not Verify

- the shipped `public/.well-known/assetlinks.json` in the public mirror is an example, not a production-ready file
- replace the placeholder package name and certificate fingerprint with values from your own app
- keep your `EXPO_ANDROID_PACKAGE`, App Links host, and final assetlinks file consistent

### Lint Or Typecheck Fails On First Clone

- run `npm install` again if dependencies are incomplete
- run `npm run lint` and `npm run errors` separately to isolate the failure
- if the issue is in an existing generated asset file, confirm whether it is already a known repository issue rather than a setup mistake

## Notes

- Avatar and gallery images are stored in Supabase Storage and resolved through signed URLs.
- This mirror intentionally excludes private deployment credentials, signing artifacts, and internal documentation.
