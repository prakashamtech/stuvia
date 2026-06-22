/**
 * Comprehensive Debugging Utility for AI Features
 * Provides detailed logging and error analysis
 */

export interface NetworkRequestInfo {
  url: string;
  method: string;
  headers: Record<string, string>;
  body?: any;
  timestamp: number;
}

export interface NetworkResponseInfo {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  body?: any;
  timestamp: number;
  duration: number;
}

export interface DebugSession {
  id: string;
  startTime: number;
  requests: Array<{
    request: NetworkRequestInfo;
    response?: NetworkResponseInfo;
    error?: Error;
  }>;
}

class DebugLogger {
  private currentSession: DebugSession | null = null;
  private logLevel: 'none' | 'basic' | 'detailed' | 'verbose' = 'detailed';

  constructor() {
    this.logLevel = import.meta.env.DEV ? 'detailed' : 'basic';
  }

  /**
   * Start a new debugging session
   */
  startSession(feature: 'image-generation' | 'video-generation' | 'voice-generation'): void {
    this.currentSession = {
      id: `${feature}-${Date.now()}`,
      startTime: Date.now(),
      requests: [],
    };

    this.log('🔍 Starting debug session', {
      sessionId: this.currentSession.id,
      feature,
      logLevel: this.logLevel,
    });
  }

  /**
   * Log network request
   */
  logRequest(request: NetworkRequestInfo): void {
    if (!this.currentSession) return;

    const requestInfo = {
      url: request.url,
      method: request.method,
      headers: this.sanitizeHeaders(request.headers),
      timestamp: request.timestamp,
    };

    this.currentSession.requests.push({
      request: requestInfo,
    });

    this.log('📤 Network Request', {
      method: request.method,
      url: this.sanitizeUrl(request.url),
      headers: requestInfo.headers,
      hasBody: !!request.body,
    });
  }

  /**
   * Log network response
   */
  logResponse(requestUrl: string, response: NetworkResponseInfo): void {
    if (!this.currentSession) return;

    const requestIndex = this.currentSession.requests.findIndex(
      r => r.request.url === requestUrl
    );

    if (requestIndex !== -1) {
      this.currentSession.requests[requestIndex].response = {
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
        timestamp: response.timestamp,
        duration: response.duration,
      };

      this.log('📥 Network Response', {
        status: response.status,
        statusText: response.statusText,
        duration: `${response.duration}ms`,
        contentType: response.headers['content-type'],
        hasBody: !!response.body,
      });

      // Analyze response for issues
      this.analyzeResponse(response);
    }
  }

  /**
   * Log network error
   */
  logError(requestUrl: string, error: Error): void {
    if (!this.currentSession) return;

    const requestIndex = this.currentSession.requests.findIndex(
      r => r.request.url === requestUrl
    );

    if (requestIndex !== -1) {
      this.currentSession.requests[requestIndex].error = error;
    }

    this.log('❌ Network Error', {
      error: error.message,
      stack: error.stack,
      url: this.sanitizeUrl(requestUrl),
    });

    // Analyze error for common issues
    this.analyzeError(error);
  }

  /**
   * Analyze response for common issues
   */
  private analyzeResponse(response: NetworkResponseInfo): void {
    const { status, statusText } = response;

    if (status >= 400) {
      switch (status) {
        case 400:
          this.log('🚨 Bad Request Error', {
            message: 'Request parameters are invalid',
            suggestion: 'Check prompt format and parameters',
          });
          break;
        case 401:
          this.log('🚨 Authentication Error', {
            message: 'API key is invalid or missing',
            suggestion: 'Check environment variables and API key format',
          });
          break;
        case 403:
          this.log('🚨 Forbidden Error', {
            message: 'API key does not have permission',
            suggestion: 'Check API key permissions and account status',
          });
          break;
        case 404:
          this.log('🚨 Not Found Error', {
            message: 'Model or endpoint not found',
            suggestion: 'Check model availability and endpoint URL',
          });
          break;
        case 429:
          this.log('🚨 Rate Limit Error', {
            message: 'Too many requests',
            suggestion: 'Wait before retrying or check rate limits',
          });
          break;
        case 500:
          this.log('🚨 Server Error', {
            message: 'Internal server error',
            suggestion: 'Try again later or contact support',
          });
          break;
        case 503:
          this.log('🚨 Service Unavailable', {
            message: 'Model is loading or temporarily unavailable',
            suggestion: 'Wait a moment and retry',
          });
          break;
        default:
          this.log('🚨 HTTP Error', {
            message: `HTTP ${status}: ${statusText}`,
            suggestion: 'Check API documentation for this status code',
          });
      }
    }
  }

  /**
   * Analyze error for common issues
   */
  private analyzeError(error: Error): void {
    const message = error.message.toLowerCase();

    if (message.includes('network') || message.includes('fetch')) {
      this.log('🔍 Network Analysis', {
        type: 'Network Error',
        possibleCauses: [
          'No internet connection',
          'CORS issues',
          'Firewall blocking',
          'DNS resolution failure',
        ],
        troubleshooting: [
          'Check internet connection',
          'Verify API endpoints are accessible',
          'Check browser console for CORS errors',
          'Try accessing API URLs directly',
        ],
      });
    }

    if (message.includes('timeout')) {
      this.log('🔍 Timeout Analysis', {
        type: 'Timeout Error',
        possibleCauses: [
          'Slow internet connection',
          'High server load',
          'Large file upload',
          'Model processing time',
        ],
        troubleshooting: [
          'Check internet speed',
          'Reduce image size for video generation',
          'Try again during off-peak hours',
          'Increase timeout settings',
        ],
      });
    }

    if (message.includes('cors')) {
      this.log('🔍 CORS Analysis', {
        type: 'CORS Error',
        possibleCauses: [
          'API server not configured for CORS',
          'Direct API calls from browser',
          'Missing CORS headers',
        ],
        troubleshooting: [
          'Use backend proxy for API calls',
          'Check API CORS configuration',
          'Verify API endpoints support browser access',
        ],
      });
    }
  }

  /**
   * Get current debug session
   */
  getCurrentSession(): DebugSession | null {
    return this.currentSession;
  }

  /**
   * End current session and return summary
   */
  endSession(): DebugSession | null {
    if (!this.currentSession) return null;

    const session = this.currentSession;
    const duration = Date.now() - session.startTime;

    this.log('🏁 Debug Session Summary', {
      sessionId: session.id,
      duration: `${duration}ms`,
      totalRequests: session.requests.length,
      successfulRequests: session.requests.filter(r => r.response && r.response.status < 400).length,
      failedRequests: session.requests.filter(r => r.error || (r.response && r.response.status >= 400)).length,
    });

    const summary = this.currentSession;
    this.currentSession = null;
    return summary;
  }

  /**
   * Generate comprehensive debug report
   */
  generateReport(): string {
    if (!this.currentSession) return 'No active debug session';

    const session = this.currentSession;
    const duration = Date.now() - session.startTime;

    let report = `# AI Features Debug Report\n\n`;
    report += `**Session ID:** ${session.id}\n`;
    report += `**Duration:** ${duration}ms\n`;
    report += `**Total Requests:** ${session.requests.length}\n\n`;

    session.requests.forEach((req, index) => {
      report += `## Request ${index + 1}\n\n`;
      report += `**URL:** ${this.sanitizeUrl(req.request.url)}\n`;
      report += `**Method:** ${req.request.method}\n`;
      report += `**Timestamp:** ${new Date(req.request.timestamp).toISOString()}\n\n`;

      if (req.response) {
        report += `**Response Status:** ${req.response.status} ${req.response.statusText}\n`;
        report += `**Response Time:** ${req.response.duration}ms\n`;
        report += `**Content Type:** ${req.response.headers['content-type'] || 'Unknown'}\n\n`;
      }

      if (req.error) {
        report += `**Error:** ${req.error.message}\n`;
        report += `**Stack:** ${req.error.stack}\n\n`;
      }

      report += `---\n\n`;
    });

    return report;
  }

  /**
   * Log message with current log level
   */
  private log(message: string, data?: any): void {
    if (this.logLevel === 'none') return;

    const timestamp = new Date().toISOString();
    const logMessage = `[${timestamp}] ${message}`;

    switch (this.logLevel) {
      case 'verbose':
        console.log(logMessage, data);
        break;
      case 'detailed':
        console.log(logMessage, data);
        break;
      case 'basic':
        if (message.includes('❌') || message.includes('🚨')) {
          console.error(logMessage, data);
        } else if (message.includes('✅')) {
          console.log(logMessage);
        }
        break;
    }
  }

  /**
   * Sanitize headers for logging (remove sensitive data)
   */
  private sanitizeHeaders(headers: Record<string, string>): Record<string, string> {
    const sanitized = { ...headers };
    
    // Remove or mask sensitive headers
    if (sanitized['authorization']) {
      sanitized['authorization'] = '***';
    }
    if (sanitized['x-api-key']) {
      sanitized['x-api-key'] = '***';
    }
    
    return sanitized;
  }

  /**
   * Sanitize URL for logging (remove sensitive query params)
   */
  private sanitizeUrl(url: string): string {
    try {
      const urlObj = new URL(url);
      // Remove sensitive query parameters
      urlObj.searchParams.delete('api_key');
      urlObj.searchParams.delete('token');
      return urlObj.toString();
    } catch {
      return url;
    }
  }
}

export const debugLogger = new DebugLogger();

/**
 * Utility to intercept fetch for debugging
 */
export function setupFetchInterception(): void {
  if (!import.meta.env.DEV) return;

  const originalFetch = window.fetch;

  window.fetch = async (...args) => {
    const [url, options] = args;
    const startTime = Date.now();

    // Log request
    const requestInfo: NetworkRequestInfo = {
      url: url as string,
      method: options?.method || 'GET',
      headers: options?.headers as Record<string, string> || {},
      body: options?.body,
      timestamp: startTime,
    };

    debugLogger.logRequest(requestInfo);

    try {
      const response = await originalFetch(...args);
      const endTime = Date.now();

      // Clone response to avoid consuming it
      const clonedResponse = response.clone();
      let responseBody: any;

      try {
        const contentType = response.headers.get('content-type');
        if (contentType?.includes('application/json')) {
          responseBody = await clonedResponse.json();
        }
      } catch {
        // Ignore JSON parsing errors
      }

      // Log response
      const responseInfo: NetworkResponseInfo = {
        status: response.status,
        statusText: response.statusText,
        headers: Object.fromEntries(response.headers.entries()),
        body: responseBody,
        timestamp: endTime,
        duration: endTime - startTime,
      };

      debugLogger.logResponse(url as string, responseInfo);

      return response;
    } catch (error) {
      const endTime = Date.now();

      // Log error
      debugLogger.logError(url as string, error as Error);

      throw error;
    }
  };
}

/**
 * Check browser compatibility
 */
export function checkBrowserCompatibility(): {
  isCompatible: boolean;
  issues: string[];
  recommendations: string[];
} {
  const issues: string[] = [];
  const recommendations: string[] = [];

  // Check for required APIs
  if (!window.fetch) {
    issues.push('Fetch API not supported');
    recommendations.push('Update your browser to a modern version');
  }

  if (!window.File) {
    issues.push('File API not supported');
    recommendations.push('Update your browser to support File API');
  }

  if (!window.FileReader) {
    issues.push('FileReader API not supported');
    recommendations.push('Update your browser to support FileReader API');
  }

  if (!window.URL || !window.URL.createObjectURL) {
    issues.push('URL API not fully supported');
    recommendations.push('Update your browser to support URL API');
  }

  // Check for CORS support
  if (!('withCredentials' in new XMLHttpRequest())) {
    issues.push('CORS not supported');
    recommendations.push('Use a modern browser with CORS support');
  }

  return {
    isCompatible: issues.length === 0,
    issues,
    recommendations,
  };
}

/**
 * Test API connectivity
 */
export async function testApiConnectivity(): Promise<{
  huggingFace: boolean;
  replicate: boolean;
  elevenLabs: boolean;
  errors: string[];
}> {
  const errors: string[] = [];
  const results = {
    huggingFace: false,
    replicate: false,
    elevenLabs: false,
  };

  // Test Hugging Face API
  try {
    const response = await fetch('https://api-inference.huggingface.co/models/black-forest-labs/FLUX.1-dev', {
      method: 'HEAD',
      headers: {
        'Authorization': `Bearer ${import.meta.env.VITE_HUGGINGFACE_API_KEY}`,
      },
    });
    results.huggingFace = response.ok || response.status === 405; // 405 means endpoint exists but doesn't support HEAD
  } catch (error) {
    errors.push(`Hugging Face API: ${(error as Error).message}`);
  }

  // Test Replicate API
  try {
    const response = await fetch('https://api.replicate.com/v1/predictions', {
      method: 'HEAD',
      headers: {
        'Authorization': `Token ${import.meta.env.VITE_REPLICATE_API_KEY}`,
      },
    });
    results.replicate = response.ok || response.status === 405;
  } catch (error) {
    errors.push(`Replicate API: ${(error as Error).message}`);
  }

  // Test ElevenLabs API
  try {
    const response = await fetch('https://api.elevenlabs.io/v1/voices', {
      method: 'HEAD',
      headers: {
        'xi-api-key': import.meta.env.VITE_ELEVENLABS_API_KEY,
      },
    });
    results.elevenLabs = response.ok || response.status === 405;
  } catch (error) {
    errors.push(`ElevenLabs API: ${(error as Error).message}`);
  }

  return { ...results, errors };
}
