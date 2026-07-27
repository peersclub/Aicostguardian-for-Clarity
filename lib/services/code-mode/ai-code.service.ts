import Anthropic from '@anthropic-ai/sdk';

interface CodeGenerationRequest {
  prompt: string;
  language: string;
  context?: string;
  existingCode?: string;
  fileName?: string;
}

interface CodeReviewRequest {
  code: string;
  language: string;
  fileName?: string;
}

interface CodeGenerationResponse {
  code: string;
  explanation: string;
  suggestions?: string[];
}

interface CodeReviewResponse {
  summary: string;
  issues: Array<{
    severity: 'critical' | 'warning' | 'info';
    type: string;
    line?: number;
    message: string;
    suggestion?: string;
  }>;
  score: number;
  suggestions: string[];
}

class AICodeService {
  private anthropic: Anthropic | null = null;

  constructor() {
    // Lazy initialization - don't create Anthropic client until it's actually needed
  }

  private getAnthropic(): Anthropic {
    if (!this.anthropic) {
      const apiKey = process.env.ANTHROPIC_API_KEY || process.env.CLAUDE_API_KEY;

      if (!apiKey) {
        throw new Error('Anthropic API key not configured');
      }

      this.anthropic = new Anthropic({
        apiKey,
      });
    }

    return this.anthropic;
  }

  /**
   * Generate code from a natural language prompt
   */
  async generateCode(request: CodeGenerationRequest): Promise<CodeGenerationResponse> {
    const { prompt, language, context, existingCode, fileName } = request;

    const systemPrompt = `You are an expert software engineer specialized in generating high-quality, production-ready code.

Guidelines:
- Write clean, maintainable, and well-documented code
- Follow language-specific best practices and conventions
- Include error handling where appropriate
- Add helpful comments for complex logic
- Ensure code is secure and follows security best practices
- Consider performance and scalability

Return your response in this exact JSON format:
{
  "code": "the generated code",
  "explanation": "brief explanation of what the code does and key design decisions",
  "suggestions": ["optional improvement suggestion 1", "optional suggestion 2"]
}`;

    let userPrompt = `Generate ${language} code for the following requirement:\n\n${prompt}`;

    if (fileName) {
      userPrompt += `\n\nFile name: ${fileName}`;
    }

    if (context) {
      userPrompt += `\n\nContext/Additional Information:\n${context}`;
    }

    if (existingCode) {
      userPrompt += `\n\nExisting code to build upon or modify:\n\`\`\`${language}\n${existingCode}\n\`\`\``;
    }

    userPrompt += '\n\nReturn ONLY valid JSON in the specified format. Do not include markdown code blocks or any other text.';

    try {
      const message = await this.getAnthropic().messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 4096,
        system: systemPrompt,
        messages: [
          {
            role: 'user',
            content: userPrompt,
          },
        ],
      });

      const responseText = message.content[0].type === 'text'
        ? message.content[0].text
        : '';

      // Try to parse JSON response
      let parsedResponse: CodeGenerationResponse;

      try {
        // Remove markdown code blocks if present
        const cleanedResponse = responseText
          .replace(/```json\n?/g, '')
          .replace(/```\n?/g, '')
          .trim();

        parsedResponse = JSON.parse(cleanedResponse);
      } catch (parseError) {
        // Fallback: treat entire response as code
        parsedResponse = {
          code: responseText,
          explanation: 'Generated code based on your requirements.',
          suggestions: [],
        };
      }

      return parsedResponse;
    } catch (error) {
      console.error('AI code generation error:', error);
      throw new Error('Failed to generate code with AI');
    }
  }

  /**
   * Review code and provide feedback
   */
  async reviewCode(request: CodeReviewRequest): Promise<CodeReviewResponse> {
    const { code, language, fileName } = request;

    const systemPrompt = `You are an expert code reviewer specializing in security, performance, and best practices.

Review the code for:
1. Security vulnerabilities (SQL injection, XSS, authentication issues, etc.)
2. Performance issues
3. Code quality and maintainability
4. Best practice violations
5. Potential bugs
6. Style and conventions

Return your response in this exact JSON format:
{
  "summary": "brief overall assessment",
  "issues": [
    {
      "severity": "critical|warning|info",
      "type": "security|performance|quality|bug|style",
      "line": optional line number,
      "message": "description of the issue",
      "suggestion": "optional how to fix it"
    }
  ],
  "score": number from 0-100,
  "suggestions": ["general improvement suggestion 1", "suggestion 2"]
}`;

    let userPrompt = `Review this ${language} code:`;

    if (fileName) {
      userPrompt += `\n\nFile: ${fileName}`;
    }

    userPrompt += `\n\n\`\`\`${language}\n${code}\n\`\`\``;
    userPrompt += '\n\nReturn ONLY valid JSON in the specified format. Do not include markdown code blocks or any other text.';

    try {
      const message = await this.getAnthropic().messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 4096,
        system: systemPrompt,
        messages: [
          {
            role: 'user',
            content: userPrompt,
          },
        ],
      });

      const responseText = message.content[0].type === 'text'
        ? message.content[0].text
        : '';

      // Parse JSON response
      const cleanedResponse = responseText
        .replace(/```json\n?/g, '')
        .replace(/```\n?/g, '')
        .trim();

      const parsedResponse: CodeReviewResponse = JSON.parse(cleanedResponse);

      return parsedResponse;
    } catch (error) {
      console.error('AI code review error:', error);
      throw new Error('Failed to review code with AI');
    }
  }

  /**
   * Generate documentation for code
   */
  async generateDocumentation(code: string, language: string): Promise<string> {
    const systemPrompt = `You are an expert technical writer specialized in code documentation.

Generate clear, comprehensive documentation including:
- Overview/purpose
- Parameters/arguments
- Return values
- Usage examples
- Edge cases or important notes

Use the appropriate documentation format for the language (JSDoc, Python docstrings, etc.)`;

    const userPrompt = `Generate documentation for this ${language} code:\n\n\`\`\`${language}\n${code}\n\`\`\``;

    try {
      const message = await this.getAnthropic().messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 2048,
        system: systemPrompt,
        messages: [
          {
            role: 'user',
            content: userPrompt,
          },
        ],
      });

      const documentation = message.content[0].type === 'text'
        ? message.content[0].text
        : '';

      return documentation;
    } catch (error) {
      console.error('AI documentation generation error:', error);
      throw new Error('Failed to generate documentation with AI');
    }
  }

  /**
   * Suggest refactoring improvements
   */
  async suggestRefactoring(code: string, language: string): Promise<{
    suggestions: Array<{
      title: string;
      description: string;
      before: string;
      after: string;
      benefit: string;
    }>;
  }> {
    const systemPrompt = `You are an expert in code refactoring and software design patterns.

Analyze the code and suggest refactoring improvements for:
- Code readability
- Maintainability
- Performance
- Design patterns
- DRY principle
- SOLID principles

Return your response in this exact JSON format:
{
  "suggestions": [
    {
      "title": "Short title of the refactoring",
      "description": "Detailed explanation",
      "before": "code snippet before refactoring",
      "after": "code snippet after refactoring",
      "benefit": "what improves"
    }
  ]
}`;

    const userPrompt = `Suggest refactoring improvements for this ${language} code:\n\n\`\`\`${language}\n${code}\n\`\`\`\n\nReturn ONLY valid JSON in the specified format.`;

    try {
      const message = await this.getAnthropic().messages.create({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 4096,
        system: systemPrompt,
        messages: [
          {
            role: 'user',
            content: userPrompt,
          },
        ],
      });

      const responseText = message.content[0].type === 'text'
        ? message.content[0].text
        : '';

      const cleanedResponse = responseText
        .replace(/```json\n?/g, '')
        .replace(/```\n?/g, '')
        .trim();

      const parsedResponse = JSON.parse(cleanedResponse);

      return parsedResponse;
    } catch (error) {
      console.error('AI refactoring suggestion error:', error);
      throw new Error('Failed to generate refactoring suggestions with AI');
    }
  }
}

export const aiCodeService = new AICodeService();
export type { CodeGenerationRequest, CodeReviewRequest, CodeGenerationResponse, CodeReviewResponse };
