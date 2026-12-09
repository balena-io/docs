# Service Agreement

## Available Fields

| Field |
| :--- |
| `id` |
| `created_at` |
| `was_published_on__date` |
| `is_required_for_existing_organizations_after__date` |
| `attachment` |


---
## Examples 

### Get the latest service agreement

```bash
GET "https://api.balena-cloud.com/v7/service_agreement?\$top=1&\$select=id,was_published_on__date,attachment&\$filter=was_published_on__date%20le%20now()&\$orderby=was_published_on__date%20desc" \
-H "Content-Type: application/json" \
-H "Authorization: Bearer <AUTH_TOKEN>" 
```

### Get all service agreements

```bash
GET "https://api.balena-cloud.com/v7/service_agreement?\$select=id,was_published_on__date,attachment&\$orderby=was_published_on__date%20desc" \
-H "Content-Type: application/json" \
-H "Authorization: Bearer <AUTH_TOKEN>" 
```

