<!-- Shared rule (stacks: base). Maintained outside this repository; local edits are overwritten. -->

# Repository boundaries

## Interfaces between parts: only the user changes them

The user's rule (2026-12-03), above every other rule: no agent changes the interface between two parts of the system without the user's explicit word for that exact change. No session may change one, the Coordinator and parent sessions included. The parts are:

- **a contract and everything else:** a public or external function's name, parameters or return values, its events and its errors (the ABI), the EIP-712 types, and which contract calls which with what;
- **a frontend and a backend:** endpoints, request and response DTOs, socket events;
- **microservices:** message patterns, queue names and payloads, and the shared types they exchange;
- **a package and its consumers:** the exported API.

Who does which job across a boundary is part of the interface too. For example, the Exchange takes and checks the price, and a mechanic's `printTicket` only prints the ticket.

Changing an interface means adding, removing or retyping any of the above, or moving a duty from one side to the other. A bug, an audit finding, a "consistency" or "no duplicates" argument, a rule of this kit and an earlier general principle of the user's are **not** the user's word for it. Before such a change:

1. open a `needs-decision` issue that names the interface, what changes on each side, and why;
2. wait for the user's answer.
   Until the user answers, work inside the existing interface, or stop and report.

## Self-contained

This repository is self-contained. Everything an agent needs to work here is in this repository.

- Other systems are external dependencies, described by contract only: service name, env var / base URL, API prefix, port, package name and version.
- Do not read, edit, run or link files of other repositories, and do not assume they are checked out next to this one. Exception: a script of this repository that needs another checkout says so itself; use it as documented, nothing more.
- No relative paths that leave the repository (`../<other repo>/...`) in code comments, docs, rules or task notes.
- A ticket that needs changes in several repositories is done repository by repository, each in its own session. Here, record what the other side must provide (the contract), not how it is implemented there.
