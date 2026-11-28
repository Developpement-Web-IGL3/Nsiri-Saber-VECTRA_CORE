# Vectra Core API

## Initial system administrator

Set `SYSTEM_ADMIN_EMAIL` and `SYSTEM_ADMIN_PASSWORD` in the root `.env` file. Use a password of at least 12 characters. After the API image is built and the database migrations are applied, run:

```sh
docker compose exec api npm run db:seed:admin
```

The seed can be run again to rotate the password of the same system administrator. It refuses to promote an existing non-admin user or take an existing `system-admin` username. No administrator password is stored in source control.
