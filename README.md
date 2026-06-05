# Mini CRM de Prospeccion en Notion

CLI local para crear y gestionar un CRM simple en Notion usando la API REST oficial.

## Requisitos

- Node.js 24+
- Un token de Notion en `NOTION_API_KEY`
- Una pagina de Notion compartida con la integracion en `NOTION_PARENT_PAGE_ID`

```powershell
Copy-Item .env.example .env
npm.cmd install
npm.cmd run setup -- --excel "C:\Users\XYZ\Downloads\prospección_webs (1).xlsx"
```

El comando `setup` crea las bases `Prospección` e `Interacciones`, configura vistas y guarda los IDs no secretos en `.notion-crm.json`.

## Comandos

```powershell
npm.cmd run crm -- setup --excel "C:\Users\XYZ\Downloads\prospección_webs (1).xlsx"
npm.cmd run crm -- create-lead --json '{"nombreNegocio":"Clinica Demo","sector":"salud","contacto":"3415551234","canal":"whatsapp","valorPotencial":200000}'
npm.cmd run crm -- update-status --name "Clinica Demo" --estado "interesado"
npm.cmd run crm -- log-interaction --name "Clinica Demo" --canal "whatsapp" --tipo "mensaje" --resultado "positivo" --resumen "Pidio propuesta"
npm.cmd run crm -- priority-leads --limit 10
npm.cmd run crm -- apply-rules
```

## Variables

- `NOTION_API_KEY`: token secreto de Notion.
- `NOTION_PARENT_PAGE_ID`: ID o URL de la pagina padre donde crear el CRM.
- `NOTION_API_VERSION`: por defecto `2026-03-11`.

El token no se guarda en archivos del proyecto. `.notion-crm.json` contiene solo IDs de bases y data sources.
