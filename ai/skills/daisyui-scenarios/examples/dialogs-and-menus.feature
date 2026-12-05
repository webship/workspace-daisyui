Feature: Dialogs and drop-down menus
  A daisyUI dialog is a <dialog>: Escape closes it, and a click on its backdrop when it has one. A <details> menu
  opens and closes with its summary.

  Scenario: A dialog opens with its button and closes with Escape
    Given I am on "/dialogs.html"
    When I open the "New planting" dialog
    Then the "New planting" dialog should show "Tulips in the north bed"
    When I press Escape in the "New planting" dialog
    Then no dialog should be shown

  Scenario: A dialog without a backdrop stays on a click outside
    Given I am on "/dialogs.html"
    When I open the "Lock the shed?" dialog
    And I click outside the "Lock the shed?" dialog
    Then the "Lock the shed?" dialog should be shown
    When I press "Leave it open" in the "Lock the shed?" dialog
    Then the "Lock the shed?" dialog should not be shown

  Scenario: A choice from a menu closes it and changes the page
    Given I am on "/menus.html"
    When I choose "Summer" from the "Season" drop-down menu
    Then the "Season" drop-down menu should not be shown
    And I should see "Chosen: Summer"

  Scenario: The items of a menu, active and disabled
    Given I am on "/menus.html"
    When I open the "Season" drop-down menu
    Then "Spring" should be active in the "Season" drop-down menu
    And "Winter" should be disabled in the "Season" drop-down menu
    When I close the "Season" drop-down menu
    Then no drop-down menu should be shown
