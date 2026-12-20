# Disaster recovery runbook

> Written to be followed at 3 a.m. by someone who is not calm. Commands are copy-paste complete. Each section says how to confirm it worked.

## 1. Targets
| | Target | Basis |
|---|---|---|
| RTO (time to restore) | <…> | <…> |
| RPO (data we accept losing) | <…> | <backup interval> |

## 2. Infrastructure map
<Which service holds what. Link to SERVICES.md.>

## 3. Database restore
1. <Stop writes — how.>
2. <Restore to a new branch / instance — exact steps.>
3. <Verify row counts on the tables that matter — the query.>
4. <Switch the app over — which variable.>
5. **Confirm**: <what you should see.>

## 4. Bad deploy
<Rollback steps. Note: if the deploy included a schema change, rolling back code alone is not enough — say what else.>

## 5. File / upload loss
<…>

## 6. Auth provider outage
<…>

## 7. Payment drift (provider says X, our database says Y)
<…>

## 8. Using the audit log after the fact
<…>

## 9. Safe migration workflow
<Link to the `db-migration` skill.>

## 10. Who to contact, in order
<…>

## 11. Incident log
### YYYY-MM-DD — <what happened>
- **Impact**: <who, how long, what was lost>
- **Cause**: <the actual mechanism, not "human error">
- **What we changed so it cannot repeat**: <guard, rule, or tool — with file names>

## 12. Rehearsals
| Date | What was rehearsed | Result |
|---|---|---|
| | | |

<!-- §11 is the section that earns the rest. An incident without a "what we changed" line will happen again. -->
