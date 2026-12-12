# AI usage record

## Assistance used

OpenAI Codex inspected the TerraTrail repository, implemented requested milestone batches, ran automated checks, investigated failures, and drafted project documentation. It used the supplied milestone plan to scope the work. The plan was supplied as a project document. Its authoring tools have not been confirmed here.

OpenAI's built-in image generation tool created the fictional tropical coastline used as decorative artwork on Home and Login. It is stored in [the app assets](assets/coastal-hero.jpg).

The same built-in tool generated the [AtlasKeeps icon](assets/atlaskeeps-icon.png). Prompt: “Square full-bleed 1024 app icon for AtlasKeeps, a premium country discovery and travel journal. Uniform very dark midnight indigo (#182344) background extends to all corners, with a central minimalist ivory open atlas shaped as a horizon map, one softly luminous mint-teal (#64E4CB) compass needle above and a small coral-orange (#FFAD92) bookmark integrated into lower-right page. Clean bold geometric vector-like flat shapes, sharply readable at 32 pixels, centered glyph occupies about 60 percent of tile with generous safe margins, subtle dimensional lighting only within the mark, no words or initials, no gradients on the background, no borders, no rounded tile drawn into the image.” The resulting artwork was resized for the launcher and padded for the [Android adaptive foreground](assets/atlaskeeps-adaptive.png).

The student provided the initial repository and README, selected which milestones to implement, and retained control over review, testing, staging, commits and pushes. Codex ran the automated checks recorded in [development status](docs/DEVELOPMENT_STATUS.md). The student’s own device verification and approval of this record are pending.

Codex reviewed the Cloveleaf source archive and screenshots supplied by the student for design reference. It used general ideas about photo-backed forms, navigation and journal access to refine TerraTrail with its existing travel assets and independently implemented screen changes.

## Student correction applied during development

- **Initial suggestion** — Codex suggested the commit subject `chore: configure TypeScript and ESLint`.
- **Student feedback** — Use the description without the `chore:` prefix. The student also supplied the preferred Git command sequence using `git add .`, `git status`, `git commit -m`, and `git push origin main` in that order.
- **Change and reason** — Later milestone handoffs use a plain feature description and the student’s command sequence so the student can review and run those commands manually.
- **Verification** — The local Git log contains unprefixed subjects, including `save journal photos and improve responsive layouts`. This is a correction to AI-generated handoff text.

Student review pending. Confirm this account of the work and add any other AI assistance or corrections you personally made before submission.
