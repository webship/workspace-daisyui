Feature: The components demo site answers and its components work
  As the owner of the demo site
  I want its pages to load daisyUI's style sheet and its components to open and close
  So that a build that came out broken is caught before anything else is tested

  # Placed by the workspace's testing setup as a starting point: it is yours to change. It holds on
  # the pages of daisyUI 5 and on those of 4 (cmd-daisyui-project.sh --daisyui 4).

  @critical
  Scenario: The home page is served
    Given I am on the homepage
    Then the response status code should be 200
    And I should see "Garden Club"

  @critical
  Scenario: A dialog opens and closes
    Given I am on "/dialogs.html"
    When I open the "New planting" dialog
    Then the "New planting" dialog should show "Tulips in the north bed"
    When I close the "New planting" dialog
    Then no dialog should be shown

  Scenario: A panel opens and closes
    Given I am on "/panels.html"
    When I expand the "Compost" panel
    Then the "Compost" panel should be expanded
    When I collapse the "Compost" panel
    Then the "Compost" panel should be collapsed

  Scenario: The dark theme
    Given I am on "/themes.html"
    When I switch the theme to "Dark"
    Then the theme should be "dark"
