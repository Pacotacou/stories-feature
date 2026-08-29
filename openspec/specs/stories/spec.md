# stories Specification

## Purpose

A client-side Stories feature that lets a user post ephemeral image stories that disappear from the browser after 24 hours, with a full-screen viewer and optional swipe navigation.

## Requirements

### Requirement: Stories rail with add button
The system SHALL display a horizontal rail of the user's stories at the top of the page, followed by a "+" button for adding a new story. Stories that have already been viewed SHALL be visually distinguished from unviewed ones. When there are no stories, the rail SHALL show only the "+" button and invite the user to add their first story.

#### Scenario: Rail renders when stories exist
- **WHEN** the page loads and the user has stored stories
- **THEN** the system displays each story as a circular thumbnail in the rail in upload order

#### Scenario: Rail renders when no stories exist
- **WHEN** the page loads and the user has no stored stories
- **THEN** the system displays the "+" button alone with an empty-state invitation to add a story

#### Scenario: Viewed stories are distinguished
- **WHEN** the user has viewed a story since it was posted
- **THEN** the system renders that story with a dimmed border, while unviewed stories keep the accent ring

### Requirement: User can add a story
The system SHALL let the user select a local image file through the "+" button. The selected image SHALL be loaded, scaled down to fit within a maximum of 1080 x 1920 pixels while preserving aspect ratio, and encoded as base64. The system SHALL store the base64 data together with the time it was posted, then immediately refresh the rail.

#### Scenario: Valid image upload
- **WHEN** the user selects an image equal to or smaller than 1080 x 1920 pixels
- **THEN** the system stores it unchanged (or downscaled only if it exceeds the limit) with its upload timestamp and shows it in the rail

#### Scenario: Oversized image upload
- **WHEN** the user selects an image larger than 1080 x 1920 pixels
- **THEN** the system scales it down to fit within 1080 x 1920 pixels, preserving aspect ratio, before storing it

#### Scenario: Non-image file selected
- **WHEN** the user selects a file that is not a supported image
- **THEN** the system rejects the selection and shows an error message explaining that an image is required

### Requirement: Stories expire after 24 hours
The system SHALL consider a story expired when 24 hours have elapsed since it was posted. Expired stories SHALL be removed from storage and from the rail. The system SHALL check for expired stories when the page loads and while the page is open.

#### Scenario: Expiry on page load
- **WHEN** the page loads and any stored story is older than 24 hours
- **THEN** the system removes those stories from storage and renders the rail without them

#### Scenario: Expiry while page is open
- **WHEN** the page remains open and a story reaches its 24-hour age
- **THEN** the system removes the story from storage and the rail within a short interval without requiring a reload

#### Scenario: Story shown in viewer before expiry
- **WHEN** the user is viewing a story and it reaches its 24-hour age
- **THEN** the system closes the viewer for the expired story and removes it from storage and the rail

### Requirement: Full-screen story viewer with optional navigation
The system SHALL open a full-screen viewer when the user clicks a story thumbnail. The viewer SHALL display the story image, the remaining time until expiry, and controls to close and to move to the previous or next story. The user SHALL be able to navigate between stories with swipe gestures and arrow keys as well as with the on-screen controls. Navigating past the last story SHALL close the viewer. When a story has been viewed, the system SHALL mark it as viewed in the rail.

#### Scenario: Opening the viewer
- **WHEN** the user clicks a story thumbnail
- **THEN** the viewer opens full-screen showing that story, its expiry countdown, and navigation and close controls

#### Scenario: Swiping and keyboard navigation
- **WHEN** the user swipes toward the previous or next story, or presses an arrow key while the viewer is open
- **THEN** the system moves to and displays the corresponding story without closing the viewer

#### Scenario: Advancing past the last story
- **WHEN** the user advances while viewing the most recently posted story
- **THEN** the system marks the story as viewed and closes the viewer

#### Scenario: Closing the viewer
- **WHEN** the user clicks the close control, presses Escape, or reaches the end of the stories
- **THEN** the viewer closes and the user returns to the page with the rail visible

### Requirement: Client-side only and responsive
The system SHALL run entirely in the browser without a server, persisting stories only in `localStorage`. The layout SHALL adapt to narrow screens so the rail and viewer remain usable on mobile and desktop.

#### Scenario: Works without a network
- **WHEN** the user posts, views, or expires stories while offline
- **THEN** the feature functions identically using only browser storage and local processing

#### Scenario: Responsive on mobile
- **WHEN** the page is rendered on a narrow screen
- **THEN** the rail remains horizontally scrollable, the "+" control stays visible, and the viewer fills the viewport