---
name: show-me
description: "Previews a change before building it: a file tree of new, changed and deleted files and where each goes, a before/after snippet per file, reused helpers and affected callers (TypeScript mapped with scanr), then waits for the user to approve or correct it. Use before building an idea, feature or change, or for 'show me', 'show me first' or 'show me the shape'."
metadata:
  requires:
    bins: [scanr]
---

# Show me

Show the user the **shape** of a change before you build it: which files appear, which change, and what the code in each looks like. The user agrees or corrects; the approved shape becomes the plan for the rest of the task.

## 1. Map the project

Find the project root and stack. Then build a map of what exists, focused on the area the change touches.

- **TypeScript / JavaScript** (a `tsconfig.json` or `package.json` with TS/JS sources): map it with scanr, following [ts-code-scan](references/ts-code-scan.md). Scope every command to the app or package that owns the change, since a monorepo-wide scan is noise. Collect:
  - the outline of the area: what each file declares and what lives inside what;
  - the pattern its files follow, and any file that already breaks it;
  - files that are already too big or tangled, so new code lands next to them, not inside them;
  - code that already does part of the job;
  - the **blast radius**: the callers of every function or type you plan to change, delete or move, and the importers of every file you plan to move or split.
- **Other stacks**: `git ls-files <dir>` for the tree, and `rg` for functions, classes, existing helpers and the callers of anything you change.

Read the closest sibling of each file you plan to add or change, so the snippet copies its patterns. Follow the project's `.agents/references/architecture.md` when it has one.

**Done when:** for every part of the change you can name the folder it belongs in, the sibling file it copies, any existing function it reuses instead of rewriting, and the callers of every function it changes.

## 2. Place the code

Decide placement from the map, not from habit:

- Put new code next to the code it works with, in the layer that already owns that job (service, route, component, hook, util).
- Reuse an existing function, type or helper when one does the job; extend it before adding a near-copy.
- Add a new folder or layer only when no existing one fits, and say why in one line.

**Done when:** every new file has a home that matches an existing pattern, or a one-line reason why it breaks one.

## 3. Show the preview

Post it in chat, in this shape:

````md
**Change:** <one line: what this builds>

```diff
  src/
  ├── services/billing/
! │   ├── billing.service.ts      ~ add refundInvoice()
+ │   └── refund.schema.ts        + input schema for refunds
  └── rpc/
!     ├── billing.ts              ~ add billing.refund procedure
-     └── refund-legacy.ts        - replaced by billing.refund
```

**Reuses:** `findInvoice()` (services/billing/billing.service.ts), `defineError()` (services/errors/errors.service.ts)

**Callers:** `findInvoice()` signature changes → 3 callers in rpc/billing.ts, services/mail/mail-action.receipt.ts

**Health:** `billing.service.ts` HIGH (240 lines), so refunds get their own `billing-action.refund.ts`

**`services/billing/billing.service.ts`** ~ `findInvoice` fails with `InvoiceMissing`; adds `refundInvoice`

Before:
```ts
export const findInvoice = Effect.fn('billing.findInvoice')(function* (id: InvoiceId) {
  return yield* invoices.get(id);
});
```

After:
```ts
export const findInvoice = Effect.fn('billing.findInvoice')(function* (id: InvoiceId) {
  return yield* invoices.get(id).pipe(Effect.catchTag('NotFound', () => Effect.fail(new InvoiceMissing({ id }))));
});

export const refundInvoice = Effect.fn('billing.refundInvoice')(function* (input: RefundInput) {
  const invoice = yield* findInvoice(input.invoiceId);
  return yield* payments.refund(invoice, input.amount);
});
```

**`services/billing/refund.schema.ts`** +
```ts
export const RefundInput = Schema.Struct({ invoiceId: InvoiceId, amount: Money });
```

**Check:** <1–3 decisions the user should confirm, e.g. a new folder, a moved function, a breaking signature>
````

Rules for the preview:

- The tree is a `diff` block, so the chat colours each file by its change: the first column is `+` new, `-` deleted, `!` modified or moved, or a space for an untouched parent folder. After the tree, mark the file again with `+`, `~`, `-` or `→` and a one-line reason.
- The tree shows only touched files and their parent folders.
- One snippet per touched file, showing only the new or changed part, headed by the file path, its mark and a one-line reason:
  - modified file: a **Before:** block with the code as it is today, then an **After:** block with the same span as it will be, both in the file's language (`ts`, `tsx`, `md`) and each 3–15 lines. Both cover the same span, with one or two unchanged lines around the change so the user sees where it sits; use Before and After language blocks instead of a `+`/`-` code diff. A file with changes in several places gets one Before/After pair per place;
  - new file: one block in the file's language, since every line is new;
  - deleted file: one line saying what replaces it.
- Alternatives the user must pick between get one labelled block each (**Option A:**, **Option B:**), so they compare side by side.
- Snippets use the real names, imports and style of the sibling files from step 1.
- **Callers** lists the blast radius of each changed, deleted or moved function; every caller file is in the tree. Leave the line out when nothing existing changes.
- **Health** names only touched files with HIGH findings and how the placement avoids growing them. Leave the line out when there are none.

**Done when:** every touched file is in the tree and has a snippet, every modified file's snippet is a Before and After pair, every reused function is under **Reuses**, and every caller of a changed function is under **Callers**.

## 4. Wait, then build

Stop and wait for the user's reply. A correction means update the map or placement and show the preview again, changed parts only.

Once approved, continue the task as you normally would, with the approved tree as the plan. If the work forces a file or placement the user did not approve, say so in one line before you make it.

After the build, in TypeScript projects, use [ts-code-scan](references/ts-code-scan.md) on the touched folders to review the change by its structure and to find duplicates. A declaration the approved tree did not name needs a one-line reason; a duplicate pair that includes new code is a near-copy you just wrote, so merge it before reporting done.

**Done when:** the user approves the preview, the implementation matches the approved tree (or each deviation is stated in one line), and TypeScript changes pass the post-build structure and duplicate check.
