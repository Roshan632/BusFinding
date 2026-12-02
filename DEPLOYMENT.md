# Deployment

The API is configured for Render and the Vite client for Vercel. The Render service uses the existing PostgreSQL database; the blueprint does not create or migrate a database.

## 1. Prepare PostgreSQL

If the database is new, run `server/sql/schema.sql` once in the Supabase SQL Editor before starting the API. The API applies its incremental schema changes on startup.

Keep the PostgreSQL connection string private. In Render, use the Supabase connection string with SSL enabled (`DATABASE_SSL=true`). If the direct database host is unreachable from Render, use Supabase's session pooler connection string.

## 2. Deploy the API to Render

1. Push this repository to GitHub.
2. In Render, create a **Blueprint** from the repository. Render will read `render.yaml` and create the `nepal-transit-api` web service.
3. Set `DATABASE_URL` in the service's environment to the PostgreSQL connection string.
4. Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in Render. The service-role key is used only by the API to remove replaced verification images; never put it in Vercel or client code.
5. After the first deploy, check `https://<render-service>.onrender.com/api/health`. It should return a healthy response with the database connected.
6. Optionally add `ADMIN_NAME`, `ADMIN_EMAIL`, and a strong `ADMIN_PASSWORD` to the Render environment to create the initial admin account.

Render generates `JWT_SECRET` from the blueprint. Do not replace it with a committed or publicly shared value.

## 3. Deploy the client to Vercel

1. Import the same GitHub repository into Vercel.
2. Set the project **Root Directory** to `client`; use `npm run build` as the build command and `dist` as the output directory.
3. Add these environment variables for Production (and Preview if needed):
   - `VITE_API_URL`: `https://<render-service>.onrender.com/api`
   - `VITE_SUPABASE_URL`: the existing Supabase project URL
   - `VITE_SUPABASE_ANON_KEY`: the project's public anon key
4. Deploy and copy the production Vercel URL.
5. Set Render's `CLIENT_URL` to that exact Vercel origin (for example, `https://your-app.vercel.app`), then redeploy the API. Use comma-separated origins if you also need a custom domain.

The Vercel rewrite supports direct navigation to client-side routes. The API base URL includes `/api`; the live map's Socket.IO connection uses the same Render host automatically.

Never put `DATABASE_URL`, `JWT_SECRET`, or the Supabase service-role key in Vercel or in client code. Only the Supabase anon key belongs in the Vite client environment.

Verification uploads are restricted in the client to JPG, PNG, or WebP images up to 5 MB each. Set the Supabase `documents` bucket's allowed MIME types and maximum file size to the same values; storage-side limits also apply to uploads that bypass the client.
