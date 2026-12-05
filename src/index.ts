/**
 * daisyUI for Webship Workspace: a plugin for daisyUI, the Tailwind CSS plugin of component classes, which any site may use.
 *
 * What the package carries is placed by the installer from the manifest: the builder in the sites
 * folders, its functions, argparse and machine files (the static server it uses off DDEV, and a
 * first feature) under core/scripts/plugins/daisyui/, its AI items (ai/) in the AI folders. The
 * builder serves the components demo site of the step pack (@webship-js/daisyui-steps) in a
 * container, on DDEV, Docker Compose, Podman or Kubernetes, so the pack and a person have a site
 * with every component on it. The pack itself goes into any other project with the core's
 * `cmd-tools-testing.sh <project> --add-steps daisyui`. The dashboard needs nothing drawn for it: the
 * builder is in the Build list because it is a cmd-*-project.sh, the row menus are the core's, the
 * AI items are listed like any other. What register() adds is what the assistant is told.
 *
 * Everything the dashboard is asked for goes through `api`; this package requires nothing from the
 * dashboard's own files, so it can be installed from npm and removed without a trace.
 */

import type { PluginApi } from '@webship.co/workspace-plugin-api';

/** The plugin's name, which its functions are named after. */
export const PLATFORM = 'daisyui';

/** The commands the installer places in every sites folder. */
export const COMMANDS = ['cmd-daisyui-project.sh'];

/** The agents the installer places in the AI Agents folder. */
export const AGENTS = ['daisyui-ui-builder', 'daisyui-tester'];

/** The skill the installer places in the AI Skills folder (a folder each, with its SKILL.md). */
export const SKILLS = ['daisyui-scenarios'];

/** The slash command the installer places in the AI Commands folder. */
export const AI_COMMANDS = ['daisyui-test'];

/** The prompts the installer places in the AI Prompts folder: whole launch commands for a new session. */
export const PROMPTS = ['daisyui-build-and-test', 'daisyui-scenarios-for-a-site'];

/** What the assistant is told about daisyUI in this workspace. */
export function assistantContext(): string {
  return [
    'daisyUI (a plugin, @webship.co/workspace-daisyui): its builder serves the components demo site of the step pack',
    '@webship-js/daisyui-steps in a container, with `bash cmd-daisyui-project.sh <name> --install` from a sites folder',
    '(dev, test, sandboxes, demos): a page for every component (dialogs, the drawer, drop-down menus, collapses and',
    'accordions, tabs, alerts, form states, loading, themes) at https://<name>.ddev.site; `--daisyui 4` serves the same pages on',
    'daisyUI 4, and `--runtime docker`, `podman` or `kubernetes` serves the site there, at the address that runtime gives (the',
    'build prints it). It is static, with daisyUI\'s built style sheet: there is no database and there are no accounts.',
    'daisyUI ships no JavaScript: its components are built on the browser\'s own controls (<dialog>, checkboxes, radios,',
    '<details>), and the pack\'s steps drive those controls and check what a person sees.',
    '`bash cmd-tools-testing.sh <name>` sets up webship-js with the step pack on such a site; on any other project built with',
    'daisyUI, `bash cmd-tools-testing.sh <project> --add-steps daisyui` adds the pack beside the platform\'s own. The pack',
    'shares its phrases with the Bootstrap, UIkit, Bulma, Material UI and Headless UI packs: a project loads only one of them.',
    `For building or checking a UI made with daisyUI, hand over to the agent \`${AGENTS[0]}\`; for testing one, to \`${AGENTS[1]}\`.`,
    `The plugin also places the skill ${SKILLS.map((a) => `\`${a}\``).join(', ')} (the step pack's phrases, by component) in ai-skills/,`,
    `the command ${AI_COMMANDS.map((a) => `\`/${a} <site>\``).join(', ')} in ai-commands/ and the prompts ${PROMPTS.map((a) => `\`${a}\``).join(' and ')} in ai-prompts/.`,
    'Never run node, npm or npx on the host for a project.',
  ].join(' ');
}

export function register(api: PluginApi): void {
  api.addAssistantContext(assistantContext);
}
