# Postman / Insomnia / Apidog — Nexora API

## Import

1. **Postman:** *Import* → *File* → choose `Nexora-Commerce.postman_collection.json`.
2. **Insomnia:** *Application* → *Preferences* → *Data* → *Import Data* → select the same JSON (or drag-drop).
3. **Apidog:** *Import* → *Postman* → select the file.

## Variables

| Variable         | Example                         |
|-----------------|----------------------------------|
| `base_url`      | `http://localhost:5000/api`     |
| `access_token`  | Paste JWT after login/register  |

Set `access_token` from `POST {{base_url}}/auth/login` response field `data.accessToken`. For cookie-based refresh, use Postman’s cookie jar or call `auth/login` with the same domain.

## Swagger (alternative)

Interactive OpenAPI UI: **`http://localhost:5000/api/docs`** (with backend running).
