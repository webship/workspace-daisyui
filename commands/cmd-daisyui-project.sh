#!/usr/bin/env bash

# workspace-name: daisyUI (components demo site)

# Installed by the daisyUI plugin (plugins.sh --install daisyui); __WORKSPACE__ is the workspace it was installed into.
#
# Serve the components demo site of the daisyUI step pack in a container, at the project's address
# (https://<name>.ddev.site on DDEV): a page for every component, with daisyUI's own built style sheet,
# its components built on the browser's own controls. With --install the site is checked once it is served.
# A static site: it has no database and no accounts. DDEV by default; --runtime docker, podman or
# kubernetes serves it there.

# Bootstrap.
# Find the workspace tooling from this script, so a fresh clone needs no setup.
WORKSPACE_SCRIPTS="${WORKSPACE_SCRIPTS:-$(cd "$(dirname "${BASH_SOURCE[0]}")/../core/scripts" && pwd)}";
source ${WORKSPACE_SCRIPTS}/bootstrap.sh || exit 1 ;

# Load workspace settings.
eval $(parse_yaml ${WORKSPACE_CONFIG}/workspace.__WORKSPACE__.settings.yml);

# Where the demo site comes from: the step pack's repository, its branch, and the version of daisyUI to
# serve (5, or 4 for the pages of daisyUI 4).
site_source="https://github.com/webship/daisyui-steps.git";
site_source_ref="2.0.x";
site_daisyui_version="5";

# Distribution.
distribution_name="daisyui";
distribution_title="daisyUI";
distribution_webroot="site";

ARGPARSE_DESCRIPTION="Build a ${distribution_title} project in __WORKSPACE__"
# The args file comes with the plugin: core/scripts/plugins/daisyui/ is where plugins.sh --install puts it.
source ${WORKSPACE_SCRIPTS}/plugins/daisyui/args/arg-daisyui.sh || exit 1 ;

shift $#;

daisyui_build ;
