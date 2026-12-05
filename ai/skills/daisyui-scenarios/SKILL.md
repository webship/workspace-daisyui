---
name: daisyui-scenarios
description: The phrases of the daisyUI step pack (@webship-js/daisyui-steps) by component, the traps of a framework built on the browser's own controls, and three example features that pass on the components demo site of the Webship Workspace. Use when writing or fixing webship-js scenarios for dialogs, the drawer, drop-down menus, collapses and accordions, tabs, alerts, form states, loading or themes on any site built with daisyUI.
---

# daisyui-scenarios

The step pack [`@webship-js/daisyui-steps`](https://github.com/webship/daisyui-steps) reads the components of any site
built with daisyUI 5 (and 4 where the same step holds), in a container-based (DDEV by default) Webship Workspace or
anywhere else. daisyUI ships no JavaScript: its components are built on the browser's own controls (a `<dialog>`, a
checkbox, radios, a `<details>`, a theme controller), and the steps drive those controls the way a person does and
check what a person sees. Read the installed definitions before you write a phrase:

```bash
grep -hE "^(Given|When|Then)\(" node_modules/@webship-js/daisyui-steps/tests/step-definitions/*.steps.js
```

A project gets the pack with `bash cmd-tools-testing.sh <site>` (a demo site of `cmd-daisyui-project.sh`) or
`bash cmd-tools-testing.sh <site> --add-steps daisyui` (any other site, beside its platform's pack). The pack speaks the
same phrases as the Bootstrap, UIkit, Bulma, Material UI and Headless UI packs: a project loads only one of them.

## The phrases, by component

| Component | Phrases |
| --- | --- |
| Dialog (`<dialog class="modal">`) | `When I open the "New planting" dialog`, `When I open the "..." dialog with the "..." button`, `When I close the "..." dialog`, `When I press Escape in the "..." dialog`, `When I click outside the "..." dialog`, `When I press "Save planting" in the "..." dialog`, `Then the "..." dialog should be shown`, `Then no dialog should be shown` |
| Side panel (the drawer) | `When I open the "Garden tools" side panel`, `When I close the "..." side panel`, `When I click outside the "..." side panel`, `Then the "..." side panel should show "..."` |
| Drop-down menu (`<details class="dropdown">`) | `When I open the "Season" drop-down menu`, `When I choose "Summer" from the "Season" drop-down menu`, `Then "Winter" should be disabled in the "Season" drop-down menu` |
| Panel, accordion (collapse) | `When I expand the "Compost" panel`, `Then the "When do we meet?" panel should be collapsed`, `Then the "Compost" panel should show "..."` |
| Tabs (radio tabs) | `When I switch to the "South bed" tab`, `Then the "North bed" tab should not be active`, `Then the "South bed" tab should show "..."` |
| Alert | `Then I should see a success alert "..."` |
| Form states | `Then the "Email" field should be shown as invalid`, `Then the "Email" field should show the message "..."`, `Then 1 field should be shown as invalid` |
| Loading | `Then I should see a loading spinner`, `When I wait for the loading spinners to disappear`, `Then the "Upload" progress bar should reach 100%` |
| Theme | `When I switch the theme to "Dark"`, `Then the theme should be "dark"` |

webship-js's own steps do the rest: `I press "..."`, `I fill in "..." with "..."`, `I set the viewport to the "xs"
breakpoint`, `the page should have no serious accessibility violations`.

## Traps found on real sites

- **A closed collapse is still "visible" on daisyUI 5**, at a height of 0. The panel steps read a visible area with
  readable text; never check a collapse's body with a plain visibility step.
- **daisyUI lays an invisible input over a collapse's title.** A click on the title lands on that input: the steps click
  it there; a selector-based click on the title text fails with "intercepts pointer events".
- **A `<details>` menu does not close on Escape or on a click outside**, and a checkbox drawer does not close on Escape.
  The pack has no such steps for them, on purpose; close the menu with its summary, the drawer with its overlay.
- **daisyUI's alerts have no close button.** There is no dismiss step.
- **A theme controller changes the colours with CSS (`:has()`) and leaves `data-theme` alone.** `Then the theme should be
  "dark"` reads the checked controller and checks the page's background agrees.
- **daisyUI's coloured text can be hard to read.** `text-success`, `text-error` and `btn-primary` fall under 4.5:1 in some
  themes: the demo's contrast check measured 2.0:1 to 4.1:1. Use neutral colours for small text.
- **daisyUI 4 or 5.** 5 needs Tailwind CSS 4; sites on Tailwind CSS 3 run 4. The markup used here is the same on both.

## Examples

Three features that pass on the components demo site (`bash cmd-daisyui-project.sh <site> --install`), copied into
`tests/features/` of the project:

- `examples/dialogs-and-menus.feature`: a dialog, a dialog without a backdrop, a menu, active and disabled items.
- `examples/navigation-and-tabs.feature`: the side panel, an accordion, tabs.
- `examples/forms-and-feedback.feature`: form states, alerts, a spinner and a progress bar, the dark theme.

## The book

For any automated functional testing in this work (a Gherkin feature, a step definition, choosing a
step, a test run and its failures), read the book *Automated Functional Testing Recipes* first.

- **Where.** Use the first that exists: `.claude/automated-functional-testing-recipes/` in the project,
  `~/.claude/automated-functional-testing-recipes/` (installed by webship/webship-js-ai-agent,
  webship/webship-js-skills or webship/ai-agents), or
  https://github.com/webship/webship-js-ai-agent/tree/2.0.x/automated-functional-testing-recipes
- **How.** Its `README.md` first, then the chapter that matches the task (one file per chapter,
  named by its subject), not the single complete file.
- **Which wins.** The installed webship-js package and the step pack are the source of truth for
  step phrasing. When they differ from the book, follow them and say so.
- **For daisyUI.** Start with `ch08-modal-dialog-testing.md` (dialogs and side panels),
  `ch07-waiting-dynamic-content.md` (why a wait names its signal, never a time),
  `ch13-responsive-mobile-testing.md` (the navigation bar on a narrow screen) and
  `ch21-when-tests-go-bad.md` (flaky, brittle and slow scenarios).
