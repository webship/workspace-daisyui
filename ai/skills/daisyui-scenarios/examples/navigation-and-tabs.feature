Feature: The side panel, an accordion and tabs
  The drawer opens with its label and closes with its overlay; an accordion item closes the other; a radio tab shows
  its panel.

  Scenario: The side panel opens and closes
    Given I am on "/side-panel.html"
    When I open the "Garden tools" side panel
    Then the "Garden tools" side panel should show "Watering cans"
    When I click outside the "Garden tools" side panel
    Then no side panel should be shown

  Scenario: Opening an accordion item closes the one that was open
    Given I am on "/panels.html"
    When I expand the "Where are the seeds?" panel
    Then the "Where are the seeds?" panel should be expanded
    And the "When do we meet?" panel should be collapsed

  Scenario: Switching tabs shows each tab's panel
    Given I am on "/tabs.html"
    When I switch to the "South bed" tab
    Then the "South bed" tab should be active
    And the "South bed" tab should show "Tomatoes and basil."
