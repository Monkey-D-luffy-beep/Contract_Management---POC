import Anthropic from '@anthropic-ai/sdk';
import { config } from '../config.js';

const client = config.claude.apiKey 
  ? new Anthropic({ apiKey: config.claude.apiKey })
  : null;

export interface SOWExtraction {
  sowNumber: string;
  client: string;
  effectiveStartDate: string;
  effectiveEndDate: string;
  minimumEngagementMonths: number;
  scope: string[];
  hourlyRates: { profile: string; rate: number }[];
  hourlyMinimum: number;
  workingDaysPerMonth: number;
}

export interface ComparisonResult {
  hasChanges: boolean;
  changes: {
    field: string;
    oldValue: unknown;
    newValue: unknown;
    type: 'added' | 'removed' | 'modified';
  }[];
}

const EXTRACTION_PROMPT = `You are an expert at extracting structured data from Statement of Work (SOW) documents.

Extract the following fields from this SOW document and return ONLY valid JSON (no markdown, no explanation):

{
  "sowNumber": "string - the SOW number/identifier",
  "client": "string - the client/company name",
  "effectiveStartDate": "string - start date in YYYY-MM-DD format",
  "effectiveEndDate": "string - end date in YYYY-MM-DD format (calculate from start + engagement period if not explicit)",
  "minimumEngagementMonths": "number - minimum engagement duration in months",
  "scope": ["array of strings - key scope items/deliverables"],
  "hourlyRates": [{"profile": "string - job title/role", "rate": "number - hourly rate in USD"}],
  "hourlyMinimum": "number - minimum hours per day if specified, otherwise 8",
  "workingDaysPerMonth": "number - working days per month if specified, otherwise 20"
}

IMPORTANT:
- If a field is not found, use null
- Dates must be in YYYY-MM-DD format
- Rates should be numbers only (no $ symbol)
- Return ONLY the JSON object, no other text

SOW TEXT:
`;

const COMPARISON_PROMPT = `You are an expert at comparing Statement of Work (SOW) documents.

Compare these two SOWs and identify MATERIAL CHANGES only. Material changes include:
- Changes to dates (start date, end date)
- Changes to rates (hourly rates)
- Changes to scope of work
- Changes to engagement terms
- Changes to profiles/roles

DO NOT report as changes:
- Formatting differences
- Minor wording/grammar changes
- Whitespace differences

Return ONLY valid JSON (no markdown):
{
  "hasChanges": boolean,
  "changes": [
    {
      "field": "string - field name",
      "oldValue": "value from old SOW",
      "newValue": "value from new SOW",
      "type": "added" | "removed" | "modified"
    }
  ]
}

OLD SOW DATA:
`;

/**
 * Extract SOW fields from PDF text using Claude AI
 */
export async function extractSOWFields(pdfText: string): Promise<SOWExtraction | null> {
  if (!client) {
    console.warn('Claude API not configured - returning mock extraction');
    return mockExtraction(pdfText);
  }
  
  try {
    const message = await client.messages.create({
      model: config.claude.model,
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: EXTRACTION_PROMPT + pdfText,
        },
      ],
    });
    
    // Extract text from response
    const responseText = message.content[0].type === 'text' ? message.content[0].text : '';
    
    // Parse JSON from response
    const extraction = parseJSONResponse<SOWExtraction>(responseText);
    return extraction;
  } catch (error) {
    console.error('Claude API extraction error:', error);
    return mockExtraction(pdfText);
  }
}

/**
 * Compare two SOWs and identify material changes
 */
export async function compareSOWs(oldSOW: SOWExtraction, newSOW: SOWExtraction): Promise<ComparisonResult> {
  if (!client) {
    console.warn('Claude API not configured - using local comparison');
    return localComparison(oldSOW, newSOW);
  }
  
  try {
    const prompt = COMPARISON_PROMPT + 
      JSON.stringify(oldSOW, null, 2) + 
      '\n\nNEW SOW DATA:\n' + 
      JSON.stringify(newSOW, null, 2);
    
    const message = await client.messages.create({
      model: config.claude.model,
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    });
    
    const responseText = message.content[0].type === 'text' ? message.content[0].text : '';
    const result = parseJSONResponse<ComparisonResult>(responseText);
    
    return result || localComparison(oldSOW, newSOW);
  } catch (error) {
    console.error('Claude API comparison error:', error);
    return localComparison(oldSOW, newSOW);
  }
}

/**
 * Parse JSON from Claude response (handles potential markdown wrapping)
 */
function parseJSONResponse<T>(text: string): T | null {
  try {
    // Try direct parse
    return JSON.parse(text);
  } catch {
    // Try to extract JSON from markdown code blocks
    const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[1].trim());
      } catch {
        console.error('Failed to parse JSON from markdown block');
      }
    }
    
    // Try to find JSON object in text
    const objectMatch = text.match(/\{[\s\S]*\}/);
    if (objectMatch) {
      try {
        return JSON.parse(objectMatch[0]);
      } catch {
        console.error('Failed to parse JSON object from text');
      }
    }
  }
  return null;
}

/**
 * Mock extraction for when Claude is not available
 */
function mockExtraction(pdfText: string): SOWExtraction {
  const text = pdfText.toLowerCase();
  
  // Try to extract SOW number
  const sowMatch = pdfText.match(/statement of work\s*(\d+)/i) || 
                   pdfText.match(/sow[#\s-]*(\d+)/i);
  const sowNumber = sowMatch ? sowMatch[1] : '001';
  
  // Try to extract client name
  const clientMatch = pdfText.match(/(?:client|company)[:\s]+([A-Z][A-Za-z\s]+(?:Corp|Inc|LLC|Ltd)?)/i) ||
                      pdfText.match(/between\s+([A-Z][A-Za-z\s]+(?:Corp|Inc|LLC|Ltd)?)/i);
  const client = clientMatch ? clientMatch[1].trim() : 'Unknown Client';
  
  // Extract dates
  const dateMatches = pdfText.match(/\b(\w+\s+\d{1,2}(?:st|nd|rd|th)?,?\s+\d{4})\b/gi) || [];
  const dates = dateMatches.map(d => parseDate(d)).filter(Boolean);
  
  // Extract engagement period
  const engagementMatch = pdfText.match(/(\d+)\s*(?:months?|mon)/i);
  const months = engagementMatch ? parseInt(engagementMatch[1]) : 6;
  
  // Extract rates
  const rateMatches = pdfText.matchAll(/([A-Za-z\s/]+(?:Engineer|Developer|Designer|Manager|Analyst))[:\s]*\$?(\d+)(?:\/hr|\/hour|per hour)?/gi);
  const hourlyRates = Array.from(rateMatches).map(m => ({
    profile: m[1].trim(),
    rate: parseInt(m[2]),
  }));
  
  const startDate = dates[0] || new Date().toISOString().split('T')[0];
  const endDate = dates[1] || calculateEndDate(startDate, months);
  
  return {
    sowNumber,
    client,
    effectiveStartDate: startDate,
    effectiveEndDate: endDate,
    minimumEngagementMonths: months,
    scope: ['Software development services', 'Technical consulting'],
    hourlyRates: hourlyRates.length > 0 ? hourlyRates : [{ profile: 'Engineer', rate: 75 }],
    hourlyMinimum: 8,
    workingDaysPerMonth: 20,
  };
}

/**
 * Local comparison when Claude is not available
 */
function localComparison(oldSOW: SOWExtraction, newSOW: SOWExtraction): ComparisonResult {
  const changes: ComparisonResult['changes'] = [];
  
  // Compare simple fields
  const simpleFields: (keyof SOWExtraction)[] = [
    'sowNumber', 'client', 'effectiveStartDate', 'effectiveEndDate',
    'minimumEngagementMonths', 'hourlyMinimum', 'workingDaysPerMonth'
  ];
  
  for (const field of simpleFields) {
    if (oldSOW[field] !== newSOW[field]) {
      changes.push({
        field,
        oldValue: oldSOW[field],
        newValue: newSOW[field],
        type: 'modified',
      });
    }
  }
  
  // Compare arrays (scope)
  const oldScope = JSON.stringify(oldSOW.scope);
  const newScope = JSON.stringify(newSOW.scope);
  if (oldScope !== newScope) {
    changes.push({
      field: 'scope',
      oldValue: oldSOW.scope,
      newValue: newSOW.scope,
      type: 'modified',
    });
  }
  
  // Compare rates
  const oldRates = JSON.stringify(oldSOW.hourlyRates);
  const newRates = JSON.stringify(newSOW.hourlyRates);
  if (oldRates !== newRates) {
    changes.push({
      field: 'hourlyRates',
      oldValue: oldSOW.hourlyRates,
      newValue: newSOW.hourlyRates,
      type: 'modified',
    });
  }
  
  return {
    hasChanges: changes.length > 0,
    changes,
  };
}

/**
 * Parse date string to YYYY-MM-DD format
 */
function parseDate(dateStr: string): string | null {
  try {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return null;
    return date.toISOString().split('T')[0];
  } catch {
    return null;
  }
}

/**
 * Calculate end date from start date and months
 */
function calculateEndDate(startDate: string, months: number): string {
  const date = new Date(startDate);
  date.setMonth(date.getMonth() + months);
  return date.toISOString().split('T')[0];
}
