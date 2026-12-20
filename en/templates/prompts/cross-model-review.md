# Cross-model review

Ask a different model to review the full source at a specific commit. Request the conditions that trigger each issue, its impact on users and a way to verify it.

## 1. Package
```bash
git archive --format=zip -o review-$(date +%F)-$(git rev-parse --short HEAD).zip HEAD
```
The commit hash goes in the file name: findings refer to a specific state. Check that no env file or secret is tracked before you send a zip anywhere.

## 2. Request for the reviewing model
```
The attached archive contains the full source of <product type> at commit <hash>.
Review it for data loss, concurrent editing conflicts and exposure of one user’s data to another.
Include other defects with serious consequences for users.

Rank findings by impact. Give the file and line, trigger conditions, user-visible result
and reproduction steps. Distinguish what you confirmed in code from what needs further testing.
```

## 3. Request for the implementing agent
```
Another model reviewed commit <hash>. The findings are attached.
Use docs/REVIEW_RESPONSE_TEMPLATE.md to record reproduction steps and results for each finding.
Fix reproduced defects and leave a test that fails on the previous code.
For findings you could not reproduce, record the conditions tested and any evidence in the code.
Check other paths for the same defect and propose checks that could catch it automatically.
```

## 4. From review to regression check
In Branchy Studio, another model spotted an UPDATE with a missing WHERE clause. The implementing agent inspected the other write paths and added a check for the same defect (chapter 5).
