# OKIEDOC+ Doctor Dashboard Sails API

This folder contains the Sails.js REST API backend for the Expo doctor dashboard.

## Run

```bash
npm install
npm start
```

The API runs at:

```text
http://localhost:1337/api
```

## Notes

- Data is in-memory for class demo/testing, stored in `api/services/store.js`.
- Routes are explicit in `config/routes.js`.
- The Expo app reads `EXPO_PUBLIC_API_BASE_URL`; if unset, it defaults to `http://localhost:1337/api`.
- For a real deployment, replace the in-memory store with Sails models/datastores.
