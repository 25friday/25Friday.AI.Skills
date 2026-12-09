# Architect

Before writing code, trace every system the change touches, sketch two genuinely different shapes (types, signatures, module seams), and pick the one where each piece of state has one owner, each task has one way to do it, and callers need to know least.

## Process

1. **Trace first.** Read callers, data shapes, state owners, and existing conventions across every touched module. Name the core data shape and constraints before sketching.
   - **Done when:** every touched module's callers, state owners, and core data shape are named.
2. **Sketch two shapes.** Produce at least two contrasting designs (for example, minimal 1–3 entry-point interface versus caller-optimized or port-based shape) with types, signatures, invariants, error modes, and what stays hidden behind the seam. For a large or contested design, run a parallel bakeoff (the [race lane](race.md) with distinct constraints).
   - **Done when:** at least two contrasting designs specify types, signatures, invariants, error modes, and what stays hidden behind the seam.
3. **Pick one.** Compare candidates on **depth** (leverage at the interface), **locality** (where changes concentrate), and **seam placement**. Recommend one shape or a clean hybrid, and state why.
   - **Done when:** one shape is selected with its rationale on depth, locality, and seam placement.
4. **Keep the shape clean.** Stay in the loop while implementation fills in so pass-through wrappers and leaked state do not creep back. When workarounds repeat, redesign as if the requirement were foundational from day one instead of stacking another adapter or flag.
   - **Done when:** the implemented interfaces match the chosen shape with no pass-through wrappers or stacked workarounds.

## Deep-module principles

- **Deep over shallow:** hide real complexity behind a small interface (fewer methods, simpler parameters). Reject pass-through modules whose interface is nearly as complex as their implementation.
- **The deletion test:** imagine deleting the module. If complexity vanishes, it was indirection. If complexity scatters across callers, it earns its keep.
- **One adapter is hypothetical; two is real:** do not add a port or interface layer unless at least two adapters vary across the seam (for example, production plus an in-memory test adapter, or two real providers).
- **The interface is the test surface:** callers and tests cross the same seam. Accept dependencies rather than constructing them inside, prefer returning results over mutating external state, and replace obsolete shallow unit tests with behavioral tests at the new interface.
- **Internal versus external seams:** a deep module may compose small internal parts for its own tests without exposing them through its external interface.

## Dependencies at a seam

| Dependency kind | Examples | Design and test strategy |
| --- | --- | --- |
| In-process | Pure logic, in-memory state | Merge into one deep module; test through its interface with no adapter |
| Local-substitutable | Local DB stand-in, in-memory FS | Keep the seam internal; test the deepened module against the stand-in |
| Remote owned | Internal APIs, queues, microservices | Define a port at the seam; inject HTTP/queue adapter in prod, in-memory adapter in tests |
| True external | Third-party APIs (Stripe, Twilio) | Inject a narrow port at the seam; supply a mock adapter in tests |

## Vocabulary

Use these terms consistently across design, planning, and review (avoid drifting into "component", "service", "API", or "boundary"):

- **Module:** anything with an interface and an implementation (function, file, class, package, or slice).
- **Interface:** everything a caller must know to use the module correctly (types, invariants, ordering, error modes, config, performance).
- **Implementation:** the code inside a module.
- **Depth:** leverage at the interface — how much behavior callers and tests get per unit of interface they must learn.
- **Seam:** the location where a module's interface lives and behavior can vary without editing callers.
- **Adapter:** a concrete implementation that satisfies an interface at a seam.
- **Leverage:** caller benefit from depth (one implementation serving many call sites and tests).
- **Locality:** maintainer benefit from depth (changes, bugs, and verification stay in one place).
