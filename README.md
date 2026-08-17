# Personal Work & Life

A private, local-only personal workspace for Google Chrome.

## Run locally

```bash
npm install
npm run dev
```

Open the localhost address shown by Vite in Google Chrome. On first use, select a dedicated data folder. The app writes `personal-work-life-data.json` there and saves a complete backup into its `backups` subfolder.

## Data recovery

- Use **Data & Settings → Create backup** before large changes.
- Use **Restore backup** to replace the current data with a selected backup file.
- If Chrome no longer has folder permission, use **Choose or reconnect folder**. Reconnecting never deletes the folder's data.

## Verify

```bash
npm run check
npm run test:e2e
```

The app does not use accounts, cloud storage, remote services, or application-initiated network requests.

