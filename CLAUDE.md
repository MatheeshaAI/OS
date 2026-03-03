# CLAUDE.md — AI Assistant Guide for OS

This file provides context and conventions for AI assistants (e.g., Claude Code) working in this repository.

---

## Project Overview

**Repository:** MatheeshaAI/OS
**Author:** MatheeshaAI <matheeshasarathchandra@gmail.com>
**Status:** Early bootstrap — project is being initialized.

The project is named **OS** and is currently in its earliest stage. Only a minimal `README.md` exists. As the project grows, this file should be kept up-to-date to reflect the actual architecture, tooling, and conventions.

---

## Repository Structure

```
OS/
├── CLAUDE.md       # This file — AI assistant guidance
└── README.md       # Project description (minimal, expand as project grows)
```

As source code, build systems, and tests are added, update this tree accordingly.

---

## Git Workflow

### Branch Naming

- Feature branches: `feature/<short-description>`
- Bug fixes: `fix/<short-description>`
- AI-driven branches: `claude/<task-id>` (created automatically by Claude Code sessions)
- Main integration branch: `master`

### Commit Messages

Write clear, imperative commit messages:

```
Add initial kernel entry point
Fix page fault handler null dereference
Refactor memory allocator for alignment correctness
```

- Subject line: ≤ 72 characters, imperative mood, no trailing period
- Body (optional): explain *why*, not just *what*, separated by a blank line

### Push Rules

- Always push to the correct feature branch: `git push -u origin <branch>`
- Never force-push to `master` without explicit permission
- Claude Code sessions push to branches prefixed with `claude/`

---

## Development Workflow

Since no build system exists yet, these are the conventions to adopt as files are added:

### Adding Source Files

1. Read existing files before editing to understand context.
2. Keep changes minimal and focused on the task at hand.
3. Do not add files unless they are necessary for the current task.

### Build System (TBD)

When a build system is introduced (e.g., Makefile, CMake, Meson), document the key commands here:

```bash
# Example — update when build system is added
make            # Build the project
make clean      # Remove build artifacts
make test       # Run tests
```

### Testing (TBD)

Document test commands and test file locations when a test framework is set up.

---

## Code Conventions

Establish and document language-specific conventions here as code is added. Typical guidelines for a systems/OS project:

### C / Assembly (if applicable)

- Follow Linux kernel style as a baseline: 1-tab indentation (hard tabs), 80-column soft limit.
- Use `snake_case` for variables and functions.
- Use `UPPER_SNAKE_CASE` for macros and constants.
- Prefer explicit type widths (`uint32_t`, `uint64_t`) over `int` / `long`.
- All public APIs must have a header declaration.
- Comment non-obvious logic; do not comment self-evident code.

### Rust (if applicable)

- Run `rustfmt` before committing (`cargo fmt`).
- Lint with `cargo clippy -- -D warnings`.
- Use `#![deny(unsafe_code)]` in safe modules; isolate `unsafe` with a clear comment explaining why it is necessary.

### General

- No trailing whitespace.
- Newline at end of file.
- Do not commit commented-out code.

---

## AI Assistant Instructions

When working in this repository, follow these rules:

1. **Read before editing.** Always read the relevant file(s) before making changes.
2. **Stay minimal.** Only change what is necessary to complete the task; avoid refactoring unrelated code.
3. **No speculative features.** Do not add functionality that was not requested.
4. **Update CLAUDE.md** whenever significant new structure, tooling, or conventions are introduced.
5. **No force-push to master.** Confirm with the user before any destructive git operations.
6. **Commit on the correct branch.** All Claude Code work goes to the `claude/<task-id>` branch specified at session start.
7. **Security first.** Do not introduce command injection, unsafe deserialization, hardcoded secrets, or other OWASP top-10 vulnerabilities.

---

## Known Limitations / Future Work

- [ ] Define project purpose and scope in `README.md`
- [ ] Choose a primary implementation language
- [ ] Set up a build system
- [ ] Add a basic test harness
- [ ] Define directory layout (e.g., `src/`, `include/`, `tests/`, `docs/`)
- [ ] Add a `LICENSE` file
- [ ] Add a `CONTRIBUTING.md`

---

*Last updated: 2026-03-03*
