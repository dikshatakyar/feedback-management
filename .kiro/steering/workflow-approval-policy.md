# Workflow Approval Policy

For this project, all workflows must pause after each step and wait for explicit user approval before proceeding to the next step.

## Required Pattern

- Step 1 → pause → user approves → Step 2 → pause → user approves → Step 3
- Each step must complete and present its results before the next step begins
- User must have the opportunity to review, approve, or request changes after every step

## Prohibited Patterns

- **Automatic loops** (implement-review-implement without user approval between iterations)
- **Multi-step sequences** without pauses between steps
- **Review-driven iteration** without user approval of fixes
- Any pattern where steps execute back-to-back without user intervention

## Allowed Exceptions

- The initial `create-workflow` step may run automatically to generate the plan
- Steps that are purely mechanical (e.g., cleanup, file moves) may note this in their design but should still pause for confirmation

## Implementation Guidelines

When designing workflows for this workspace:

1. **Prefer sequential steps over loops:** Instead of `repeat { implement → review }`, use `implement → pause → review → pause → fix (if needed) → pause`
2. **Make pauses explicit:** Each step should end with a notification asking "Review the results. Approve to continue?"
3. **Show full context at each pause:** User should see what was done, what will happen next, and have clear options to proceed or adjust
4. **Budget for user time:** Assume pauses may last hours or days; design steps to be resumable

## Rationale

- **Educational project:** User is learning both the codebase and AI integration; seeing each step builds understanding
- **Tight feedback loop:** User can course-correct before too much work is done in the wrong direction
- **Full control:** No automated decisions without user seeing and approving them first
- **Trust building:** User can verify each change matches expectations before moving forward

## Example: Good Workflow Design

```yaml
steps:
  - name: analyze-requirements
    agent: wf-planner
    # Pauses after completion for user review

  - name: implement-changes
    agent: wf-coder
    # Pauses after completion for user review

  - name: review-implementation
    agent: wf-code-reviewer
    # Pauses after completion for user to decide: ship, iterate, or abandon
```

## Example: Bad Workflow Design (Don't Do This)

```yaml
steps:
  - name: implement-loop
    type: repeat
    maxIterations: 3
    children:
      - implement
      - review
    # User never sees intermediate iterations; only gets final result
```

---

**Note:** This policy applies to all workflows in this workspace. The workflow-creator agent should read this file and design all workflow steps accordingly.
