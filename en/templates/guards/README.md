# Guards

A guard is a test that fails when a **kind** of mistake appears anywhere in the codebase — not a test of one function. You write one after a defect, when "be careful" is the only other way to stop it happening again.

## When to write one
A defect qualifies when all four are true:
1. It passed the static check and the existing tests.
2. The same mistake could be made in another file tomorrow.
3. It can be detected mechanically — by reading the source text, the syntax tree, the file list, or the build output.
4. No existing lint rule covers it. Search first. A maintained rule beats a home-made detector.

## The pattern
The pattern is the same in every language. Only the detector changes.
1. **Detector**: a pure function, `source text → list of offenders`.
2. **Self-test**: feed the detector the exact shape that caused the incident and assert that it is caught. Without this the guard may silently detect nothing.
3. **Sweep**: run the detector over the real tree and assert the list is empty.
4. **Allow-list**: a map of `offender → reason`. Exceptions are possible, but each one is written down.
5. **Header comment**: the date and what happened. The next reader must know why deleting this test is a bad idea.

## In this folder

| File | Works on | How the detector reads the code |
|---|---|---|
| `guard-skeleton.mjs` | A project in any language. It needs Node only to run. | As text, with a pattern. Start here: it is a complete guard with one example rule (a raw SQL UPDATE or DELETE with no WHERE), and you replace `detect()` and `SELF_TEST` with your own. |
| `examples/typescript-drizzle/sql-where-guard.test.ts` | TypeScript, the Vitest test runner and a Drizzle-style query builder. | As a syntax tree, with the TypeScript parser. It is here as an example of a parser-based detector, and it is not portable as it stands. A lint plugin for that query builder offers the same check, so use the plugin if you are on that stack. |

**Text or parser?** Use a text pattern when the mistake is visible in the text itself: a forbidden call, a missing clause in a SQL string, a file in the wrong place. Use your language's parser when the mistake depends on structure, such as which method calls are chained together. Every mainstream language ships or has a parser you can call from a test (`ast` in Python, `go/ast` in Go, Prism or Ripper in Ruby, the TypeScript compiler API). Ask your agent to write the detector with it and keep the other four parts unchanged.

## Other guards from Branchy (ideas, not files)
Branchy is a TypeScript web application, so some of these name web technologies. The kind of mistake behind each one exists in every stack.

| Guard | Incident it came from |
|---|---|
| Stylesheet import order is fixed | A framework upgrade reordered CSS layers; fonts and accent colour changed in production only. |
| Generated file equals its generator's output | Two instruction files kept by hand drifted 60+ lines in six weeks. |
| Test database schema equals the real schema | A column added to the app but not to the test setup broke unrelated tests with a confusing error. |
| Every translation key used in code exists in the source locale | 178 calls with inline defaults showed English in every language. |
| No user-visible string bypasses the translation function | Hard-coded strings survived several manual sweeps. |
| The list of routes in a privileged router is pinned | An admin router had 17 routes and no tests; a new route could ship without a permission check. |
| No recursion in graph walks over user data | A recursive loop detector overflowed the stack at 10,000 rows. |
