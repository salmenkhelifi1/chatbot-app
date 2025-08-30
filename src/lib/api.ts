import { WebhookResponse } from '@/types';

const WEBHOOK_URL = 'https://n8n.iwilltravelto.com/webhook/ask-ai-assistant';

export class ApiService {
  private static instance: ApiService;

  private constructor() {}

  public static getInstance(): ApiService {
    if (!ApiService.instance) {
      ApiService.instance = new ApiService();
    }
    return ApiService.instance;
  }

  /**
   * Send a message to the n8n webhook and get AI response
   */
async sendMessage(question: string, sessionId?: string): Promise<WebhookResponse> {
  try {
    const response = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        question,      // match n8n
        sessionId,     // match n8n
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    return {
      response: data.output || data.response || data.message || "Sorry, I couldn't get a valid response.",
      success: true,
    };
  } catch (error) {
    console.error('Error sending message to webhook:', error);

    return {
      response: "Sorry, I'm having trouble connecting. Please try again later.",
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}


  /**
   * Test webhook connectivity
   */
  async testConnection(): Promise<boolean> {
    try {
      const response = await this.sendMessage('Hello, this is a connection test.');
      return response.success;
    } catch (error) {
      console.error('Webhook connection test failed:', error);
      return false;
    }
  }
}

export const apiService = ApiService.getInstance();
