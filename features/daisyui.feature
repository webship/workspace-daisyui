Feature: The daisyUI plugin on the dashboard
  Once the plugin is activated and installed, the sites folders offer the daisyUI builder, each
  AI folder lists the items of its kind the plugin ships, and the Plugins page lists the plugin
  with what it ships.

  # Settings lists every plugin that was added; the package and what the plugin ships are on its own page.
  Scenario: Settings lists the plugin, and its own page names its package and what it ships
    Given I am on "/settings"
     Then I should see "daisyUI"
     When I go to "/settings/plugin/daisyui"
     Then I should see "@webship.co/workspace-daisyui"
      And I should see "cmd-daisyui-project.sh"
      And I should see "daisyui-ui-builder"

  Scenario: A sites folder offers the daisyUI builder
    Given I am on "/dev"
     Then "option[value='cmd-daisyui-project.sh']" should be attached

  # The AI folders are searched by name: with every plugin on, a folder lists more than one page of items.
  Scenario: The AI Agents folder lists the agents the plugin ships
    Given I am on "/ai-agents?q=daisyui-"
     Then I should see "daisyui-ui-builder"
      And I should see "daisyui-tester"

  Scenario: The AI Skills folder lists the skill the plugin ships
    Given I am on "/ai-skills?q=daisyui-scenarios"
     Then I should see "daisyui-scenarios"

  Scenario: The AI Commands folder lists the command the plugin ships
    Given I am on "/ai-commands?q=daisyui-test"
     Then I should see "daisyui-test"

  Scenario: The AI Prompts folder lists the prompts the plugin ships
    Given I am on "/ai-prompts?q=daisyui-"
     Then I should see "daisyui-build-and-test"
      And I should see "daisyui-scenarios-for-a-site"
