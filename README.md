# Keda Keto

Lokale site: WordPress als headless CMS, Astro als frontend.
Local site: WordPress as a headless CMS, Astro as the frontend.

WordPress: http://localhost:8080
Astro: http://localhost:4321

De wachtwoorden in Docker zijn lokale standaardwaarden. Zet deze stack niet op het internet.
The Docker passwords are local defaults. Do not expose this stack on the internet.

## Nederlands

### WordPress starten

Docker met Compose v2.

```bash
docker compose up -d
```

Open http://localhost:8080 en rond de installatie af. Databasegegevens staan in `docker-compose.yml`.
Wil je ze wijzigen, kopieer dan `.env.example` naar `.env` in deze map.

Gegevens blijven in de volumes `db_data` (MariaDB) en `wp_data` (WordPress-bestanden).
`docker compose down` stopt de containers en laat de volumes staan.
`docker compose down -v` verwijdert de volumes ook.

### Astro starten

Node.js 22.23.4 of nieuwer.

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open http://localhost:4321.

`npm run dev` leest WordPress bij elk verzoek. `npm run build` leest het één keer tijdens de build. Zonder gepubliceerde berichten slaagt de build alsnog en blijft de Verhalen-sectie weg.

### Omgevingsvariabelen

- `WP_URL` in `frontend/.env` — basis-URL van WordPress, zonder slash aan het eind. De app gebruikt `http://localhost:8080` als de variabele ontbreekt. Verplicht zodra WordPress op een andere URL draait.
- `WORDPRESS_PORT` — hostpoort, standaard `8080`, alleen op localhost.
- `MYSQL_DATABASE` — standaard `wordpress`.
- `MYSQL_USER` — standaard `wordpress`.
- `MYSQL_PASSWORD` — standaard `wordpress`.
- `MYSQL_ROOT_PASSWORD` — standaard `wordpressroot`.

De MySQL-variabelen en `WORDPRESS_PORT` zijn optioneel. Wijzig je de poort, zet dan dezelfde oorsprong in `WP_URL`.

### Permalinks en de REST API (eenmalig)

De frontend vraagt `WP_URL/wp-json/wp/v2/posts` op.

Doe dit één keer na de installatie:

1. Ga naar http://localhost:8080/wp-admin
2. Instellingen → Permalinks
3. Kies **Berichtnaam** (niet Gewoon)
4. Klik op **Wijzigingen opslaan**

Opslaan ververst de rewrite-regels. Bij “Gewoon” kan `/wp-json/` een 404 geven. De keuze blijft in het databasevolume staan. Alleen gepubliceerde berichten komen in de lijst; concepten blijven verborgen.

### Netlify

`netlify.toml` bouwt de map `frontend` met Node.js 22 en publiceert de Astro-build (`dist`).

1. Ga naar https://app.netlify.com en log in.
2. Kies **Add new project** → **Import an existing project**.
3. Koppel GitHub als dat gevraagd wordt, en kies de repository **Reinaldo19981/kedaketo**.
4. Zet de productiebranch op **main**. Netlify leest `netlify.toml`. Laat deze waarden staan:
   - Base directory: `frontend`
   - Build command: `npm run build`
   - Publish directory: `dist` (de Astro-map `frontend/dist`; paden in het bestand zijn relatief aan de base directory)
   - Node.js: `22` (`NODE_VERSION`; de nieuwste 22.x, de app vraagt 22.23.4 of nieuwer)
5. Zet de variabele `WP_URL` vóór de eerste deploy. In de import-wizard, of daarna via **Project configuration → Environment variables → Add a variable**. Sleutel: `WP_URL`. Waarde: de basis-URL van WordPress, zonder slash aan het eind. Netlify moet dat adres tijdens de build kunnen bereiken. `http://localhost:8080` werkt alleen op je eigen machine.
6. Deploy de site. Netlify geeft het site-adres; deze repo legt er geen vast.
7. Na een nieuw WordPress-bericht start je een nieuwe deploy. De statische build legt berichten vast op het moment van bouwen. Zonder berichten slaagt de deploy alsnog en toont de homepage de Verhalen-sectie niet.

## English

### Start WordPress

Docker with Compose v2.

```bash
docker compose up -d
```

Open http://localhost:8080 and finish the installer. Database settings are in `docker-compose.yml`.
To change them, copy `.env.example` to `.env` in this directory.

Data stays in the `db_data` volume (MariaDB) and the `wp_data` volume (WordPress files).
`docker compose down` stops the containers and keeps the volumes.
`docker compose down -v` deletes the volumes too.

### Start Astro

Node.js 22.23.4 or newer.

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open http://localhost:4321.

`npm run dev` reads WordPress on each request. `npm run build` reads it once at build time. With no published posts, the build still succeeds and the stories section is left off the homepage.

### Environment variables

- `WP_URL` in `frontend/.env` — WordPress base URL, no trailing slash. The app uses `http://localhost:8080` when the variable is unset. Required once WordPress is on another URL.
- `WORDPRESS_PORT` — host port, default `8080`, bound to localhost only.
- `MYSQL_DATABASE` — default `wordpress`.
- `MYSQL_USER` — default `wordpress`.
- `MYSQL_PASSWORD` — default `wordpress`.
- `MYSQL_ROOT_PASSWORD` — default `wordpressroot`.

The MySQL variables and `WORDPRESS_PORT` are optional. If you change the port, set the same origin in `WP_URL`.

### Permalinks and the REST API (one time)

The frontend requests `WP_URL/wp-json/wp/v2/posts`.

Do this once after installation:

1. Open http://localhost:8080/wp-admin
2. Settings → Permalinks
3. Choose **Post name** (not Plain)
4. Click **Save Changes**

Saving flushes rewrite rules. With “Plain”, `/wp-json/` can 404. The choice stays in the database volume. Only published posts appear; drafts stay hidden.

### Netlify

`netlify.toml` builds the `frontend` directory with Node.js 22 and publishes the Astro build (`dist`).

1. Open https://app.netlify.com and log in.
2. Choose **Add new project** → **Import an existing project**.
3. Connect GitHub if asked, then select the repository **Reinaldo19981/kedaketo**.
4. Set the production branch to **main**. Netlify reads `netlify.toml`. Leave these values:
   - Base directory: `frontend`
   - Build command: `npm run build`
   - Publish directory: `dist` (Astro’s `frontend/dist`; paths in the file are relative to the base directory)
   - Node.js: `22` (`NODE_VERSION`; the latest 22.x, and the app requires 22.23.4 or newer)
5. Set `WP_URL` before the first deploy. In the import wizard, or afterwards under **Project configuration → Environment variables → Add a variable**. Key: `WP_URL`. Value: the WordPress base URL, with no trailing slash. Netlify must be able to reach that address during the build. `http://localhost:8080` only works on your own machine.
6. Deploy the site. Netlify assigns the site address; this repo does not set one.
7. After you publish a new WordPress post, start a new deploy. The static build snapshots posts at build time. With no posts, the deploy still succeeds and the homepage leaves out the stories section.
