# Playwright Web Automation - TypeScript

This repository contains a comprehensive web automation test suite built using **Playwright**, **TypeScript**, and the **Page Object Model (POM)** architectural pattern.

## 🚀 Features

- **Page Object Model (POM)**: Organized and maintainable structure.
- **TypeScript**: Type-safe test scripts and page objects.
- **Automated Reporting**:
  - **Jira Integration**: Automatically creates bug tickets on test failure, uploads screenshots/videos, and moves them to the active Sprint.
  - **Telegram Notifications**: Real-time alerts to Telegram with error logs and Jira ticket links.
- **Reporting**: Detailed HTML reports and custom reporter.
- **Data Driven**: Environment variable management using `dotenv`.
- **API Utilities**: Includes `axios` for potential API-level interactions.

## 📁 Project Structure

```text
├── .github/              # GitHub Actions workflows
├── pages/               # Page Object classes
│   ├── BasePage.ts      # Common methods for all pages
│   ├── HomePage.ts      # Home page interactions
│   ├── LoginPage.ts     # Login functionality
│   ├── SignupPage.ts    # Signup flow
│   ├── ProductsPage.ts  # Product listing and interactions
│   └── NavigationComponent.ts # Shared navigation links
├── tests/               # Test specification files
│   ├── login.spec.ts    # Login tests
│   ├── signup.spec.ts   # Registration tests
│   ├── products.spec.ts # Product-related tests
│   └── navigation.spec.ts # UI navigation verification
├── playwright.config.ts  # Playwright configuration
├── my-report.ts         # Custom reporter implementation
└── package.json         # Project dependencies and scripts
```

## 🛠️ Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v16 or newer)
- npm (distributed with Node.js)

### Installation

1. Clone the repository:

   ```bash
   git clone <your-repository-url>
   cd playwright-webautomation-typescript
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Install Playwright browsers:
   ```bash
   npx playwright install
   ```

## 🧪 Running Tests

A variety of scripts are provided in `package.json` for flexible test execution:

| Command                 | Description                                    |
| ----------------------- | ---------------------------------------------- |
| `npm test`              | Run all tests in headless mode                 |
| `npm run test:headed`   | Run all tests in headed mode (visible browser) |
| `npm run test:positive` | Run tests tagged with `@positive`              |
| `npm run test:negative` | Run tests tagged with `@negative`              |
| `npm run test:edge`     | Run tests tagged with `@edge`                  |
| `npm run test:login`    | Run login tests only                           |
| `npm run test:signup`   | Run signup tests only                          |
| `npm run test:report`   | View the last test execution report            |

## 📊 Reporting & Integrations

The project uses a custom Playwright reporter (`my-report.ts`) to automate the bug-tracking workflow:

### 🛠️ Jira Integration

When a test fails (and all retries are exhausted), the reporter:

1. **Prevents Duplicates**: Searches for existing open tickets with the same test name.
2. **Auto-Creation**: Creates a new ticket with the project key (e.g., `SCRUM`) and `[Automation]` prefix.
3. **Rich Context**: Attaches the full error log in Jira's ADF (Atlassian Document Format).
4. **Media Upload**: Automatically uploads screenshots and videos from the failed test.
5. **Board Management**: Automatically moves the ticket to the **Active Sprint** so it appears on the Scrum Board immediately.

### 📢 Telegram Notifications

Receive instant alerts on your mobile or desktop:

- **Instant Alerts**: Sends a message to a Telegram Bot/Group on every failure.
- **Detailed Logs**: Includes the test title, a snippet of the error message, and the exact timestamp.
- **Direct Link**: Provides a direct URL to the corresponding Jira ticket for quick triage.

### 🔑 Environment Configuration

To enable these integrations, ensure your `.env` file contains:

```env
# Jira Configuration
JIRA_URL=https://your-domain.atlassian.net
JIRA_EMAIL=your-email@example.com
JIRA_API_TOKEN=your-api-token
JIRA_PROJECT_KEY=SCRUM

# Telegram Configuration
TELEGRAM_BOT_TOKEN=your-bot-token
TELEGRAM_CHAT_ID=your-chat-id
```

## 📊 Viewing Local Reports

Test results are automatically recorded and can be viewed using:

```bash
npm run test:report
```

The project also includes a custom reporter implemented in `my-report.ts` for specialized reporting needs.
