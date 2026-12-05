Feature: A daisyUI demo site on Docker Compose, Podman and Kubernetes
  The builder serves on DDEV by default, and with --runtime on Docker Compose, Podman or a Kubernetes cluster. A site
  served there has the row a DDEV project has: its state, its own address and the runtime's menu, and the plugin's
  static server serves its pages.

  # Each scenario drives a real site of that runtime, built with cmd-daisyui-project.sh --runtime: the first running one
  # the workspace holds. Without one it is skipped, with the reason. In the plugin's CI the Docker Compose site is the
  # one the manifest's featuresSite builds: ci-daisyui.

  @needs-runtime-docker @needs-platform-daisyui
  Scenario: A daisyUI demo site served on Docker Compose runs at its own address, with the DOCKER menu
    Given I am on the folder of the "docker" site
     Then the row of the "docker" site should show "Running"
      And the row of the "docker" site should link to the address of its runtime
      And the address of the "docker" site should answer
      And the row of the "docker" site should carry the "DOCKER" menu and no DDEV menu

  @needs-runtime-docker @needs-platform-daisyui
  Scenario: The site on Docker Compose is the demo, with daisyUI's style sheet
    Given I am on the folder of the "docker" site
     When I open "/" on the "docker" site
     Then "link[href*='daisyui']" should be attached within 30 seconds
      And I should see "Garden Club"

  @needs-runtime-podman @needs-platform-daisyui
  Scenario: A daisyUI demo site served on Podman runs at its own address, with the PODMAN menu
    Given I am on the folder of the "podman" site
     Then the row of the "podman" site should show "Running"
      And the row of the "podman" site should link to the address of its runtime
      And the address of the "podman" site should answer
      And the row of the "podman" site should carry the "PODMAN" menu and no DDEV menu

  @needs-runtime-kubernetes @needs-platform-daisyui
  Scenario: A daisyUI demo site served on Kubernetes runs at the address of its node, with the K8S menu
    Given I am on the folder of the "kubernetes" site
     Then the row of the "kubernetes" site should show "Running"
      And the row of the "kubernetes" site should link to the address of its runtime
      And the address of the "kubernetes" site should answer
      And the row of the "kubernetes" site should carry the "K8S" menu and no DDEV menu
