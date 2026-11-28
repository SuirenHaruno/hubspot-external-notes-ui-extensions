# HubSpot External Contact Notes

## Project Overview

A portfolio demonstration of two custom HubSpot CRM UI
extensions built using React and TypeScript.

The application demonstrates an architecture for entering
and retrieving external contact notes without creating
native CRM notes or storing note bodies in CRM properties.

## Features

- Custom contact-record app cards
- React and TypeScript
- REST API integration using GET and POST
- External note entry
- Read-only multiline note history
- Unsaved note warnings
- Contact context validation
- Loading and error states
- Duplicate submission protection
- Sanitized error messages
- User-initiated API requests

## Architecture

HubSpot Contact Record
    |
    |-- External Note Entry Card
    |       |
    |       POST -> External API -> External Database
    |
    |-- External Notes History Card
            |
            GET -> External API -> External Database

## Demo Mode

Both cards have demo mode enabled by default.

All endpoints and sample information are fictional.
Simulated saves do not persist, and the history card
displays a separate fictional sample history.

The unsaved-note warning appears inside the card.
It does not intercept browser or CRM navigation.

The external API and database are not included.

## Technology

- HubSpot Developer Platform
- HubSpot UI Extensions SDK
- HubSpot CLI
- React
- TypeScript
- REST APIs

## Installation

Install the HubSpot CLI:

    npm install -g @hubspot/cli@latest

Authenticate a developer test account:

    hs account auth

Install project dependencies:

    hs project install-deps

Upload to a developer test account:

    hs project upload --account=YOUR_TEST_ACCOUNT_ALIAS

Install the private app and add both cards to a contact
record using the HubSpot record customization settings.

This reconstructed example has not been deployed or
integration-tested. Verify SDK and platform compatibility
before use.

## Example API Contract

POST /v1/contact-notes

Request:

    {
      "contactId": 123456,
      "noteText": "Fictional onboarding note."
    }

Response:

    {
      "success": true,
      "noteId": "DEMO-001",
      "savedAt": "2026-01-15T14:00:00Z"
    }

GET /v1/contact-notes/123456

Response:

    {
      "success": true,
      "notes": "Fictional contact history."
    }

## Data Governance and Security

This project is an educational demonstration, not a
production security or compliance solution.

External storage does not mean data never passes through
HubSpot infrastructure. Do not enter real personal,
confidential, medical, or regulated information.

A real backend requires authentication, request signature
validation, authorization, tenant isolation, encryption,
audit controls, safe logging, and idempotent writes.

No company-specific endpoints, credentials, employee
information, or production records are included.

## Disclaimer

This is a reconstructed, anonymized portfolio demonstration
rather than a copy of an employer's production repository.

Confirm publishing rights before sharing or licensing.