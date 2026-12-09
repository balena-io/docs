# Organization

## Available Fields

| Field |
| :--- |
| `id` |
| `created_at` |
| `name` |
| `handle` |
| `company_name` |
| `website` |
| `industry` |
| `billing_account_code` |
| `should_accept__service_agreement` |
| `accepted_current__service_agreement` |


---
## Examples 

### Get all organizations associated with authenticated user

```bash
GET "https://api.balena-cloud.com/v7/organization" \
-H "Content-Type: application/json" \
-H "Authorization: Bearer <AUTH_TOKEN>" 
```

### Get organization by ID

```bash
GET "https://api.balena-cloud.com/v7/organization(<ID>)" \
-H "Content-Type: application/json" \
-H "Authorization: Bearer <AUTH_TOKEN>" 
```

### Get organization by handle

Uniquely identifies an organization. Handles are currently automatically generated and read-only.

```bash
GET "https://api.balena-cloud.com/v7/organization(handle='<HANDLE>')" \
-H "Content-Type: application/json" \
-H "Authorization: Bearer <AUTH_TOKEN>" 
```

### Get organization by handle along with its fleets and devices

```bash
GET "https://api.balena-cloud.com/v7/organization(handle='<HANDLE>')?\$expand=application(\$expand=owns__device)" \
-H "Content-Type: application/json" \
-H "Authorization: Bearer <AUTH_TOKEN>" 
```

### Get the service agreement status of an organization

```bash
GET "https://api.balena-cloud.com/v7/organization(handle='<HANDLE>')?\$expand=should_accept__service_agreement(\$select=id,was_published_on__date),accepted_current__service_agreement(\$select=id,was_published_on__date)" \
-H "Content-Type: application/json" \
-H "Authorization: Bearer <AUTH_TOKEN>" 
```

### Create an organization and accept the current service agreement

Set accepted_current__service_agreement to the ID of the current service agreement. You can find it by using the "Get the latest service agreement" example of the Service Agreement resource, or from the should_accept__service_agreement field of an existing organization that has not yet accepted it. Providing any other than the current service agreement will result in a 400 error. Note: Creating an organization and accepting a service agreement requires authenticating with a user session token (JWT). It does not work with API keys, which will result in a 401 error.

```bash
POST "https://api.balena-cloud.com/v7/organization" \
-H "Content-Type: application/json" \
-H "Authorization: Bearer <AUTH_TOKEN>" \
--data '{
    "name": "<NAME>",
    "accepted_current__service_agreement": <SERVICE_AGREEMENT_ID>
}'
```

