import { RequestOptions } from '../types';

// Hardcoded AI response generator (deterministic style selection)
export function generateAIResponse(userMessage: string, options: RequestOptions): string {
  const { length, tone, model, fileAttached } = options;

  // Sample responses based on categories
  const responses: Record<string, { short: string; medium: string; long: string }> = {
    greeting: {
      short: 'Hey! Ready to help you out.',
      medium: 'Hello! How can I assist you today?',
      long: "Hi there! What would you like to know? I'd love to help you with anything you need.",
    },
    help: {
      short: 'I can help you with various tasks, just ask.',
      medium: "Feel free to ask me anything! I'm here to assist with information, advice, or casual chat.",
      long: "I'm here to help! You can ask me questions, request explanations, or discuss topics you're interested in. I'll do my best to provide useful and engaging responses.",
    },
    code: {
      short: 'I can help you with coding! What do you need?',
      medium:
        'Programming questions are my specialty! What language or topic are you interested in? Here is a sample snippet:\n\n```javascript\nconsole.log("Hello, World!");\n```',
      long:
        "Code assistance coming right up! Here's a simple Python function that returns the Fibonacci sequence up to n:\n\n```python\ndef fibonacci(n):\n    sequence = [0, 1]\n    while sequence[-1] + sequence[-2] < n:\n        sequence.append(sequence[-1] + sequence[-2])\n    return sequence\n\nprint(fibonacci(100))\n```",
    },
    joke: {
      short: "Why do Java developers wear glasses? Because they don't C#.",
      medium: "Why did the programmer quit his job? Because he didn't get arrays (a raise)! Hope that made you smile.",
      long: "Here's one: Why do programmers prefer dark mode? Because light attracts bugs! Need another one?",
    },
    programming_tip: {
      short: 'Keep functions small and focused for readability.',
      medium: 'Use meaningful variable names and keep functions focused on a single task. Add tests to catch regressions early.',
      long: "Comment where necessary, write unit tests to validate behaviour, and keep functions small and single-responsibility for maintainability.",
    },
    default: {
      short: "Interesting — here's a brief thought on that.",
      medium: "I understand. Here's some information that should help — let me expand a bit.",
      long:
        "Good question. Here's a detailed explanation to give you a better understanding of the topic. If you'd like, I can go deeper or provide examples.",
    },
  };

  // Determine response category by matching keywords in user message
  let category = 'default';
  const lower = (userMessage || '').toLowerCase();
  if (lower.match(/^(hi|hello|hey|greetings)\b/)) category = 'greeting';
  else if (lower.includes('help') || lower.includes('assist') || lower.includes('guide')) category = 'help';
  else if (lower.match(/\b(code|program|function|javascript|python|typescript|react|node|express|algorithm)\b/)) category = 'code';
  else if (lower.includes('joke')) category = 'joke';
  else if (lower.includes('tip') || lower.includes('best practice')) category = 'programming_tip';

  // Determine the response based on control options selected by user
  const base = responses[category];
  let response = base.medium;
  if (length === 'short') response = base.short;
  if (length === 'long') response = base.long;

  if (tone === 'formal') {
    response = response.replace(/\bI'm\b/g, 'I am').replace(/!/g, '.');
    response = 'It is my pleasure to assist you. ' + response;
  } else if (tone === 'sarcastic') {
    if (category !== 'greeting' && category !== 'joke') {
      response = 'Sure, I\'ll answer that. Not like I have anything better to do... Let\'s Go! ' + response;
    } else if (category === 'joke') {
      response = 'Well, well, well... Sounds like you don\'t have any other thing to do! ' + response;
    } else if (category === 'greeting') {
      response = 'Oh you are here again to have another silly conversation. ' + response;
    } 
  } else if (tone === 'friendly') {
    response = response + '😊';
  }

  // Distinct response styles
  const replyStyles: Record<string, (text: string) => string> = {
    summary: (text: string) => {
      if (category === 'code' || category === 'joke') return text; 
    return text.split('\n')[0].trim()
    },
    bullets: (text: string) => {
      if (category === 'code' || category === 'greeting') return text;
      const sentences = text.replace(/\n+/g, ' ').split(/(?<=[.?!])\s+/).filter(Boolean).slice(0, 6);
      return sentences.map((s) => `- ${s.trim()}`).join('\n');
    },
    numbered: (text: string) => {
      const parts = text.replace(/\n+/g, ' ').split(/(?<=[.?!])\s+/).filter(Boolean);
      return parts.map((s, i) => `${i + 1}. ${s.trim()}`).slice(0, 6).join('\n');
    },
    quip: (text: string) => {
      if (category === 'joke' || category === 'code') return text;
      const short = text.split(/[\n.?!]/)[0].trim();
      const quips = ['Short and sweet.', 'There you go — quick answer!', 'Hope that helps!', 'Done and dusted.', 'Serving the answer hot.'];
      const seed = [...text].reduce((acc, ch) => ((acc * 31 + ch.charCodeAt(0)) >>> 0), 0);
      return `${quips[seed % quips.length]} — ${short}`;
    },
    definition: (text: string) => {
      if (category === 'joke' || category === 'default') return text;
      const first = text.split(/[\n.?!]/)[0].trim();
      const example = category === 'code' ? 'Example:\n```javascript\nconsole.log("Example");\n```' : 'Example: Here is a short illustration of the idea in practice.';
      return `Definition: ${first}\n\n${example}`;
    },
    codefocus: (text: string) => {
      if (category === 'joke' || category === 'default') return text;
      return `${text}\n\nExample:\n\`\`\`pseudo\n// small illustrative snippet\nfunction example() { return "demo"; }\n\`\`\``;
    },
    qna: (text: string) => {
      const q = userMessage.trim() || 'Your question';
      return `Q: ${q}\n\nA: ${text.trim()}`;
    },
  };

  // Determine style key
  const styleKeys = Object.keys(replyStyles);
  let chosenStyleKey: string | undefined;

  // build deterministic seed from message chars
  let seed = 0;
  for (let i = 0; i < userMessage.length; i++) seed = (seed * 31 + userMessage.charCodeAt(i)) >>> 0;

  // apply option-based offsets (as requested)
  if (fileAttached) seed += 1;
  if (length === 'long') seed += 2;
  if (tone === 'sarcastic') seed += 3;
  if (model === 'gpt-5') seed += 5;

  // ensure deterministic response style selection
  chosenStyleKey = styleKeys[seed % styleKeys.length];

  if (category === 'greeting') chosenStyleKey = 'summary';

  const styled = replyStyles[chosenStyleKey!](response);

  // visualize model selection
  let final = styled;
  if (model === 'gpt-4') final = '🤖 [GPT-4] ' + final;
  else if (model === 'gpt-5') final = '🧠 [GPT-5] ' + final;

  if (fileAttached) {
    final += `\n\nI see you have attached a file. The information from the file and attachments is related to Historical data analysis. Based on the contents, we can identify patterns, trends, and insights that might help in making informed decisions or drawing meaningful conclusions.`;
  }

  return final;
}
