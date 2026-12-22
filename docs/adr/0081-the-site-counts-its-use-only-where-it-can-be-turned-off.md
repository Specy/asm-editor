---
status: accepted
date: 2026-12-22
---

# The site counts its use only where it can be turned off

Nothing said how the site is used or when it fails: a problem reached the makers only as a GitHub issue, which needs an account many students do not have and publishes their browser under their name. We decided that the site counts how it is used, reports its own errors and has a form to write in, through the two servers the maker's other apps already use, the Collector and the feedback service of specy.app, with their shared client (`@specy/specy-client`).

What a page may send is one function, `pagePolicy` (`lib/telemetry/pagePolicy.ts`), read by all three parts:

| Page                                                              | Usage counts | Error reports | Form |
| ----------------------------------------------------------------- | ------------ | ------------- | ---- |
| An ordinary page, the exam builder and the embed builder included | yes          | yes           | yes  |
| An exam session                                                   | no           | yes           | no   |
| Any page inside a frame                                           | no           | yes           | no   |

- **Counts stay where the person can turn them off.** "Send usage counts" is in the editor's Settings and on `/privacy`. A student handed an exam, or a visitor of a site that embeds the editor, can reach neither, and a browser keeps a frame's storage apart, so a choice made on the site could not be read there. A lecture counts the runs of its own Playgrounds, which tell it of them (`EMBED_RUN_MESSAGE`).
- **An exam has no form.** Its page locks as soon as it loses the focus, as choosing a file would make it. An error screen there shows the code of its report to quote.
- **A person's own mistakes are not errors.** A Build that fails on their code, a Testcase that fails and a program that crashes are never reported, since their messages quote the code. An error screen's error and an Emulator that did not load are.
- **Nothing sent holds the code, a file's name, a Project's name or id, or a page's query**, which carries a shared program, an exam or an embed. A Project goes with a message only when the person ticks it.
- **A build given no addresses sends nothing** and shows no form, switch or Privacy page, so a fork, a pull request's preview and a local build are as they were, with GitHub's issue filled in on an error screen.

## Considered options

- **Counting everywhere, exams and embeds included.** It would say how many exams are taken and how often an embed is opened, of people who could not refuse.
- **Keeping GitHub as the way to report a problem.** It stays for whoever wants a public issue, and is offered when the form cannot send. The form carries more to work with and needs no account.
- **An analytics product.** Another company would receive the data, and its script would have to be allowed on every page.

## Consequences

- How many students take an exam, or open an embed, is not known; how many exam and embed links are made is.
- `/privacy` says all of this to the reader, and changes with what is sent. It leaves out the AI assistant while `AI_FEATURES_ENABLED` is off.
- The deploy uploads the build's source maps to a private bucket once the addresses are set, so that a report's stack can be read.
