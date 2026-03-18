import { Reporter, TestCase, TestResult } from '@playwright/test/reporter';
import axios, { AxiosError } from 'axios';
import * as fs from 'fs';
import * as path from 'path';
import FormData from 'form-data';
import * as dotenv from 'dotenv';

// Load .env in reporter context (reporters run in a separate process from playwright.config.ts)
dotenv.config({ path: path.resolve(__dirname, '.env') });

// ============================================================================
// TYPES
// ============================================================================

/** Jira API authentication credentials */
interface JiraAuth {
  username: string;
  password: string;
}

/** Jira configuration loaded from environment variables */
interface JiraConfig {
  domain: string;
  auth: JiraAuth;
  projectKey: string;
}

/** Telegram configuration loaded from environment variables */
interface TelegramConfig {
  botToken: string;
  chatId: string;
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Removes ANSI color/escape codes from terminal output.
 * Useful for cleaning raw error messages before sending to Jira or Telegram.
 */
function cleanAnsiCodes(text: string): string {
  return text.replace(/\x1B\[[0-9;]*[a-zA-Z]/g, '');
}

/**
 * Builds an Atlassian Document Format (ADF) description for Jira API v3.
 * ADF is required by Jira Cloud API v3 (plain text descriptions are not supported).
 *
 * @see https://developer.atlassian.com/cloud/jira/platform/apis/document/structure/
 */
function buildAdfDescription(errorLog: string) {
  return {
    type: 'doc',
    version: 1,
    content: [
      {
        type: 'paragraph',
        content: [{ type: 'text', text: 'Bug found by Automation Test.' }],
      },
      {
        type: 'paragraph',
        content: [{ type: 'text', text: 'Error Log:', marks: [{ type: 'strong' }] }],
      },
      {
        type: 'codeBlock',
        attrs: { language: 'text' },
        content: [{ type: 'text', text: errorLog }],
      },
    ],
  };
}

/**
 * Extracts and logs useful error information from Axios errors.
 * Shows HTTP status and response body for API errors, or just the message for network errors.
 */
function logAxiosError(context: string, error: unknown): void {
  const axiosErr = error as AxiosError;
  console.error(`[Reporter] ${context}:`);

  if (axiosErr.response) {
    console.error(`  Status: ${axiosErr.response.status}`);
    console.error(`  Data: ${JSON.stringify(axiosErr.response.data, null, 2)}`);
  } else {
    console.error(`  ${axiosErr.message || error}`);
  }
}

// ============================================================================
// REPORTER CLASS
// ============================================================================

/**
 * Custom Playwright Reporter that automatically:
 * 1. Creates a Jira ticket when a test fails (prevents duplicates)
 * 2. Uploads screenshot & video attachments to the ticket
 * 3. Moves the ticket to the active Sprint (so it appears on the Board)
 * 4. Sends a Telegram notification with error details and Jira link
 *
 * Configuration is loaded from .env file. See .env for required variables.
 */
class MyReporter implements Reporter {
  private jira: JiraConfig = {
    domain: process.env.JIRA_URL || '',
    auth: {
      username: process.env.JIRA_EMAIL || '',
      password: process.env.JIRA_API_TOKEN || '',
    },
    projectKey: process.env.JIRA_PROJECT_KEY || '',
  };

  private telegram: TelegramConfig = {
    botToken: process.env.TELEGRAM_BOT_TOKEN || '',
    chatId: process.env.TELEGRAM_CHAT_ID || '',
  };

  // ---- MAIN HOOK ----

  async onTestEnd(test: TestCase, result: TestResult) {
    // Only process if test has truly failed (not flaky — all retries exhausted)
    if (result.status !== 'failed' || result.retry !== test.retries) {
      return;
    }

    console.log(`[Reporter] Test failed: "${test.title}". Processing bug report...`);

    let issueKey: string | null = null;

    try {
      // Step 1: Check if a ticket already exists (prevent duplicates)
      issueKey = await this.findExistingIssue(test.title);

      if (!issueKey) {
        // Step 2: Create a new ticket
        issueKey = await this.createJiraIssue(test.title, result.error?.message);
        console.log(`[Reporter] New ticket created: ${issueKey}`);

        // Step 3: Move ticket to the active Sprint (so it appears on the Board)
        await this.moveIssueToActiveSprint(issueKey);
      } else {
        console.log(`[Reporter] Ticket already exists: ${issueKey}. Adding new attachments...`);
      }

      // Step 4: Upload attachments (screenshots & videos)
      await this.uploadAttachments(issueKey, result.attachments);
    } catch (error) {
      logAxiosError('Failed during Jira processing', error);
    }

    // Step 5: Send Telegram notification (runs even if Jira partially failed)
    await this.sendTelegramNotification(test.title, result.error?.message, issueKey);
  }

  // ---- JIRA: SEARCH EXISTING TICKET ----

  /**
   * Searches for an existing open ticket with the same test name.
   * Uses JQL to find tickets in the project where:
   * - Summary contains the test title
   * - Status is NOT "Done" (still open/in-progress)
   *
   * @returns The ticket key (e.g. "SCRUM-6") if found, or null
   */
  private async findExistingIssue(testTitle: string): Promise<string | null> {
    const jql = `project = ${this.jira.projectKey} AND summary ~ "${testTitle}" AND statusCategory != Done`;

    const response = await axios.get(`${this.jira.domain}/rest/api/3/search/jql`, {
      params: { jql, maxResults: 1 },
      auth: this.jira.auth,
    });

    const issues = response.data.issues;
    return issues && issues.length > 0 ? issues[0].key : null;
  }

  // ---- JIRA: CREATE TICKET ----

  /**
   * Creates a new Jira ticket with:
   * - Summary prefixed with "[Automation]" for easy identification
   * - Description in ADF format with the error log in a code block
   * - Issue type "Task" (the SCRUM project does not have a "Bug" type)
   *
   * @returns The new ticket key (e.g. "SCRUM-7")
   */
  private async createJiraIssue(testTitle: string, errorMessage?: string): Promise<string> {
    const rawError = String(errorMessage || 'No specific error message.');
    const cleanError = cleanAnsiCodes(rawError);

    const response = await axios.post(
      `${this.jira.domain}/rest/api/3/issue`,
      {
        fields: {
          project: { key: this.jira.projectKey },
          summary: `[Automation] ${testTitle}`,
          description: buildAdfDescription(cleanError),
          issuetype: { name: 'Task' },
        },
      },
      { auth: this.jira.auth },
    );

    return response.data.key;
  }

  // ---- JIRA: AUTO-ASSIGN TO ACTIVE SPRINT ----

  /**
   * Automatically moves a ticket to the active Sprint so it appears on the Jira Board.
   *
   * How it works:
   * 1. Queries all boards for the project → gets the board ID
   * 2. Queries the active sprint for that board → gets the sprint ID
   * 3. Moves the issue into that sprint via Jira Agile API
   *
   * If no active sprint is found, the ticket stays in the Backlog.
   */
  private async moveIssueToActiveSprint(issueKey: string): Promise<void> {
    try {
      // Step 1: Find the board ID for this project
      const boardResponse = await axios.get(`${this.jira.domain}/rest/agile/1.0/board`, {
        params: { projectKeyOrId: this.jira.projectKey },
        auth: this.jira.auth,
      });

      const boards = boardResponse.data.values;
      if (!boards || boards.length === 0) {
        console.warn('[Reporter] No board found for project. Ticket will stay in Backlog.');
        return;
      }

      const boardId = boards[0].id;

      // Step 2: Find the active sprint on this board
      const sprintResponse = await axios.get(
        `${this.jira.domain}/rest/agile/1.0/board/${boardId}/sprint`,
        {
          params: { state: 'active' },
          auth: this.jira.auth,
        },
      );

      const sprints = sprintResponse.data.values;
      if (!sprints || sprints.length === 0) {
        console.warn('[Reporter] No active sprint found. Ticket will stay in Backlog.');
        return;
      }

      const sprintId = sprints[0].id;

      // Step 3: Move the issue to the active sprint
      await axios.post(
        `${this.jira.domain}/rest/agile/1.0/sprint/${sprintId}/issue`,
        { issues: [issueKey] },
        { auth: this.jira.auth },
      );

      console.log(`[Reporter] Moved ${issueKey} to sprint "${sprints[0].name}"`);
    } catch (error) {
      logAxiosError(`Failed to move ${issueKey} to active sprint`, error);
    }
  }

  // ---- JIRA: UPLOAD ATTACHMENTS ----

  /**
   * Uploads test failure attachments (screenshots, videos) to a Jira ticket.
   * The special header "X-Atlassian-Token: no-check" is required by Jira for file uploads.
   */
  private async uploadAttachments(
    issueKey: string,
    attachments: TestResult['attachments'],
  ): Promise<void> {
    for (const attachment of attachments) {
      if (!attachment.path || !fs.existsSync(attachment.path)) {
        continue;
      }

      const form = new FormData();
      form.append('file', fs.createReadStream(attachment.path));

      try {
        await axios.post(`${this.jira.domain}/rest/api/3/issue/${issueKey}/attachments`, form, {
          auth: this.jira.auth,
          headers: {
            ...form.getHeaders(),
            'X-Atlassian-Token': 'no-check',
          },
        });
        console.log(`[Reporter] Uploaded ${attachment.name} to ${issueKey}`);
      } catch (error) {
        logAxiosError(`Failed to upload ${attachment.name} to ${issueKey}`, error);
      }
    }
  }

  // ---- TELEGRAM: SEND NOTIFICATION ----

  /**
   * Sends a formatted notification to Telegram when a test fails.
   * Includes: test name, error details, Jira ticket link, and timestamp.
   */
  private async sendTelegramNotification(
    testTitle: string,
    errorMessage?: string,
    issueKey?: string | null,
  ): Promise<void> {
    if (!this.telegram.botToken || !this.telegram.chatId) {
      console.warn('[Reporter] Telegram credentials not set. Skipping notification.');
      return;
    }

    const jiraLink = issueKey
      ? `\nJira Ticket: ${this.jira.domain}/browse/${issueKey}`
      : '\nFailed to create Jira ticket';

    const cleanError = cleanAnsiCodes(String(errorMessage || 'No error details.')).substring(
      0,
      500,
    );

    const timestamp = new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' });

    const message =
      `*Automation Test Failed*\n\n` +
      `*Test:* ${testTitle}\n` +
      `*Error:*\n\`\`\`\n${cleanError}\n\`\`\`\n` +
      `${jiraLink}\n` +
      `*Time:* ${timestamp}`;

    try {
      await axios.post(`https://api.telegram.org/bot${this.telegram.botToken}/sendMessage`, {
        chat_id: this.telegram.chatId,
        text: message,
        parse_mode: 'Markdown',
      });
      console.log('[Reporter] Telegram notification sent successfully.');
    } catch (error) {
      logAxiosError('Failed to send Telegram notification', error);
    }
  }
}

export default MyReporter;
