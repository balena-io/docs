# Service Agreement Acceptance

## Available Fields

| Field |
| :--- |
| `id` |
| `created_at` |
| `organization` |
| `accepted__service_agreement` |
| `was_accepted_on__date` |
| `was_accepted_by__user` |


---
## Examples 

### Get all service agreements accepted by an organization

```bash
GET "https://api.balena-cloud.com/v7/service_agreement_acceptance?\$filter=organization%20eq%20<ORGANIZATION_ID>" \
-H "Content-Type: application/json" \
-H "Authorization: Bearer <AUTH_TOKEN>" 
```

### Accept the current service agreement for an existing organization

To find the SERVICE_AGREEMENT_ID use the "Get the latest service agreement" example of the Service Agreement resource, or the should_accept__service_agreement field of the organization. Note: Accepting a service agreement requires authenticating with a user session token (JWT). It does not work with API keys, which will result in a 401 error.

```bash
POST "https://api.balena-cloud.com/v7/service_agreement_acceptance" \
-H "Content-Type: application/json" \
-H "Authorization: Bearer <AUTH_TOKEN>" \
--data '{
    "organization": <ORGANIZATION_ID>,
    "accepted__service_agreement": <SERVICE_AGREEMENT_ID>
}'
```

