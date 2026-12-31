# Nexora API — v1

Base URL (production): `https://nexora-kunzmisses-projects.vercel.app/api/v1`

The first release is a public, read-only API foundation. It exposes service metadata only; it does not expose Nexora user accounts, projects, notes, messages, or private GitHub data.

## Endpoints

### GET /

Returns the API name, version, description, and endpoint directory.

Example:
```bash
curl https://nexora-kunzmisses-projects.vercel.app/api/v1
```

### GET /status

Returns the service status and a UTC timestamp.

Example:
```bash
curl https://nexora-kunzmisses-projects.vercel.app/api/v1/status
```

## Responses

Successful responses are JSON and include `ok: true`. Unsupported methods return HTTP 405 with `METHOD_NOT_ALLOWED`.

CORS is enabled for public read-only access. No API key is required for these public metadata endpoints.

## Security and roadmap

Do not put secrets or private user data in public responses. Before adding account, project, or workspace endpoints, Nexora must add server-side authentication, authorization checks, input validation, rate limiting, and secure secret management. This initial release deliberately does not provide write access.
