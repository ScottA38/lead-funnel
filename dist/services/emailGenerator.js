import { Ollama } from 'ollama';
import config from 'config';
import fs from 'node:fs/promises';
import path from 'node:path';
const { host, model } = config.get('ollama');
const ollama = new Ollama({ host });
const systemPromptPath = path.join(import.meta.dirname, '..', '..', 'prompts', 'system_prompt.txt');
async function generateEmail(lead) {
    try {
        const systemPrompt = await fs.readFile(systemPromptPath, 'utf8');
        const userPrompt = `
      Website: ${lead.website}
      Lighthouse scores:
      - Performance: ${lead.lighthouse.performance}
      - Accessibility: ${lead.lighthouse.accessibility}
      - Best Practices: ${lead.lighthouse.bestPractices}
      - SEO: ${lead.lighthouse.seo}
      - LCP: ${lead.lighthouse.lcp}
      - FCP: ${lead.lighthouse.fcp}

      Write a personalized email to the business owner of ${lead.name} highlighting the issues found on their website and offering your services to fix them.
    `;
        const response = await ollama.generate({
            model,
            prompt: `${systemPrompt}\n\n${userPrompt}`,
        });
        return response.response;
    }
    catch (error) {
        console.error('Error generating email:', error);
        return null;
    }
}
export { generateEmail };
//# sourceMappingURL=emailGenerator.js.map