# Code signing policy

This policy covers the Windows installer of **Escript AI Desktop**, the
desktop app in [`desktop-windows/`](desktop-windows/README.md).

**Status:** an application to SignPath Foundation for free code signing is
pending. Until it is approved, Escript AI Desktop releases are **not signed**,
and Windows shows a security warning before the installer runs.

Once approved, signed releases will carry this notice:

> Free code signing provided by [SignPath.io](https://about.signpath.io/),
> certificate by [SignPath Foundation](https://signpath.org/).

## What is signed

Only installers built from this repository's source code by the GitHub
Actions workflow
[`.github/workflows/escript-ai-desktop-windows.yml`](.github/workflows/escript-ai-desktop-windows.yml),
from the `main` branch. Nothing built on a personal computer, and nothing
built from another project's code, is signed with the project's certificate.

Releases are published on the
[Releases page](https://github.com/matthewbrutonall/escript-ai/releases).

## Team roles

Escript AI currently has one maintainer.

| Role | Who |
|---|---|
| Committers and reviewers | [Matthew Bruton](https://github.com/matthewbrutonall) (repository owner) |
| Approvers | [Matthew Bruton](https://github.com/matthewbrutonall) |

- **Committers** may change the source code. Changes are proposed as pull
  requests and merged only by, or on the instruction of, the repository owner.
  Some changes are prepared with AI coding assistants; they go through the same
  pull requests and automated tests as any other change.
- **Reviewers:** every change proposed by someone who is not a committer is
  reviewed by a committer before it is merged.
- **Approvers:** every signing request is approved by the repository owner
  before a release is signed.

Everyone with these roles uses multi-factor authentication for GitHub and for
SignPath.

## Privacy policy

This program will not transfer any information to other networked systems
unless specifically requested by the user or the person installing or
operating it.

In detail, for Escript AI Desktop:

- **Your projects stay on your computer.** Page images, transcriptions, layout,
  history and chat are stored on your computer, in the app's local storage and
  in a project folder you choose. They are not uploaded anywhere.
- **Google Gemini is used only when you ask for it.** "Read with AI", "Compare
  models", "Suggest layout" and "Page chat" send the current page image and the
  text needed for that request to Google's Gemini API. Before each request the
  app shows what will be sent, where it goes, and an estimated cost, and nothing
  is sent until you confirm. Google's own terms and privacy policy apply to
  what it receives.
- **Your Gemini API key** is stored in the Windows Credential Manager on your
  computer. It is sent only to Google with your Gemini requests. It is never
  written to project files, exports, or logs.
- **No telemetry, analytics, advertising or automatic update checks.** The app
  does not report usage to anyone, including the project.
- **Microsoft WebView2.** The app displays its window with Microsoft's
  WebView2 component, which is built into current versions of Windows. If it
  is missing, the installer downloads it from Microsoft.

Uninstalling removes the program through Windows **Settings → Apps**. Your
project folders are left in place for you to keep or delete.
