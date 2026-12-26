# BuildTrack AI – Complete Student Prototype

A responsive construction and contractor management website with role-based login, project workflow, inventory, labour, BOQ, expenses, invoices and a rule-based AI assistant.

## Run
1. Install Node.js 18+.
2. Extract this ZIP and open the `BuildTrack_AI_Complete` folder in VS Code.
3. Open the terminal in that folder and run:
   ```bash
   npm install
   npm start
   ```
4. Open `http://localhost:3000`.

## Demo login accounts
| Role | Email | Password |
|---|---|---|
| Admin | admin@buildtrack.demo | Admin@123 |
| Contractor | contractor@buildtrack.demo | Contractor@123 |
| Site Engineer | engineer@buildtrack.demo | Engineer@123 |
| Storekeeper | store@buildtrack.demo | Store@123 |
| Client | client@buildtrack.demo | Client@123 |

## Implemented brief requirements
- Projects: client, site, dates, status, manager, budget and progress.
- Work plan: tasks, dependencies, owner, due date, progress, overdue indication.
- BOQ: work item, unit, quantity, rate and automatic amount (quantity × rate).
- Materials: catalogue, stock, reorder level, request and issue; issue checks stock and reduces balance.
- Labour: worker/contractor directory, attendance and calculated daily cost.
- Expenses/billing: project-linked expenses, milestone invoices and simulated payment status.
- Dashboard: project progress, estimated budget, recorded actual expenses, pending tasks and warnings.
- AI feature: clearly labelled rule-based assistant and early warnings using entered data.
- Role-based access: Admin, Contractor, Site Engineer, Storekeeper and Client have different visible sections and API write permissions.
- Responsive layout for desktop and mobile.

## Notes and honest limitations
- Uses a local JSON file (`data/db.json`) for persistence, not PostgreSQL/MySQL.
- Demo authentication uses seeded accounts and in-memory sessions. Passwords are hashed in the seed database; this is a learning prototype, not production-grade authentication.
- Role access is enforced by API routes for the included operations, but this prototype needs a full security review before real use.
- AI is rule-based, not a trained predictive model or external LLM. It does not claim to predict future events with validated accuracy.
- Payments are simulated. Do not enter real financial or personal information.
- Use fictional demo data only. Disclose libraries and AI-generated code to judges.
- For production: use PostgreSQL/MySQL, secure persistent sessions, password reset, audit logs, HTTPS, CSRF protection, stronger validation, backups, automated tests and proper deployment configuration.

## API
`POST /api/login`, `POST /api/logout`, `GET /api/me`, `GET /api/data`, plus authenticated CRUD endpoints for projects, BOQ, materials, material requests/issues, workers, attendance, tasks, expenses and invoices.
