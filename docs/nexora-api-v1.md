# Nexora API — v1

Base URL: `https://nexora-kunzmisses-projects.vercel.app/api/v1`

Nexora API v1 now reads real Nexora workspace data. Authenticated endpoints use the signed-in user's Supabase access token and execute database queries under that user's Row Level Security (RLS) permissions. No service-role key is used by these routes.

## Public endpoints

### GET /

Returns the API name, version, authentication model, and endpoint directory.

### GET /status

Returns the service status and a UTC timestamp.

## Authenticated endpoints

Send the current user's access token in the HTTP header:

```http
Authorization: Bearer YOUR_SUPABASE_ACCESS_TOKEN
```

### GET /me

Returns the authenticated user's ID, email, public Nexora profile fields, and plan entitlement.

### GET /projects

Returns up to 100 projects the authenticated user is allowed to see, including projects they own, team projects, and accepted invitations, according to the existing RLS policies.

### GET /projects/{id}/tasks

Returns up to 200 tasks for the specified project UUID. Access is restricted by the project's existing RLS rules.

### GET /notes

Returns up to 100 notes visible to the authenticated user under the existing RLS rules.

## Examples

```bash
curl https://nexora-kunzmisses-projects.vercel.app/api/v1
curl https://nexora-kunzmisses-projects.vercel.app/api/v1/status
curl https://nexora-kunzmisses-projects.vercel.app/api/v1/me \
  -H "Authorization: Bearer YOUR_SUPABASE_ACCESS_TOKEN"
curl https://nexora-kunzmisses-projects.vercel.app/api/v1/projects \
  -H "Authorization: Bearer YOUR_SUPABASE_ACCESS_TOKEN"
```

## Response and errors

Successful responses are JSON and include `ok: true`. Common HTTP errors:

- `401 AUTH_REQUIRED` — no bearer token was supplied.
- `401 INVALID_TOKEN` — the token is invalid or expired.
- `400 INVALID_PROJECT_ID` — the project ID is not a valid UUID.
- `405 METHOD_NOT_ALLOWED` — the endpoint only supports GET.
- `500 INTERNAL_ERROR` — the request could not be completed.

CORS permits browser clients to send the Authorization header. All authenticated database reads are scoped by the caller's token and RLS. The API does not expose a list of all users or admin-only records.

## Current limitations

This release is read-only and uses a user's existing Nexora sign-in token. It does not yet issue independent developer API keys, OAuth client credentials, or write scopes. Never share an access token: it grants access as the signed-in user until it expires. Do not place tokens in URLs, public code, or shared screenshots.
