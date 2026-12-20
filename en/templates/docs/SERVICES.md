# External services

> Every outside service the product depends on, why, and what stops when it is down. Update together with `.env.example` and any security allow-list you keep (CSP, CORS) whenever a service is added or removed.

## 0. At a glance
| # | Service | Role | If it is down |
|---|---|---|---|
| 1 | <Host> | App server | Whole site |
| 2 | <Database> | All persistent data | Everything after login |
| 3 | <Auth provider> | Sign-in, sessions | Nobody can log in |
| | | | |

## 1. <Service name>
- **Used for**: <one sentence>
- **Config in repo**: <files>
- **Environment variables**: <names only — never values>
- **Code that depends on it**: <files>
- **Dashboard tasks only the owner can do**: <list>
- **Operational notes**: <limits, billing model, the thing that surprised you once>

<!-- Repeat §1 per service. Names of variables only. If a value ever lands in this file, rotate it. -->
