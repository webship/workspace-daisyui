Feature: Form states, alerts, loading and the theme
  What a page tells a person, and the theme it is drawn in.

  Scenario: Valid and invalid fields with their messages
    Given I am on "/form.html"
    Then the "Email" field should be shown as invalid
    And the "Email" field should show the message "This email is not valid."
    And the "Member" field should be shown as valid
    And 1 field should be shown as invalid

  Scenario: An alert of each kind
    Given I am on "/alerts.html"
    Then I should see a success alert "The rain barrel is full."
    And I should see an error alert "The greenhouse heater has stopped."

  Scenario: A spinner while an upload fills its bar
    Given I am on "/loading.html"
    When I press "Upload the photos"
    Then I should see a loading spinner
    And the "Upload" progress bar should reach 100%
    When I wait for the loading spinner to disappear
    Then I should not see a loading spinner

  Scenario: The dark theme
    Given I am on "/themes.html"
    When I switch the theme to "Dark"
    Then the theme should be "dark"
