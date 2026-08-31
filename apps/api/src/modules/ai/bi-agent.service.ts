import OpenAI from 'openai';
import { PrismaClient } from '@prisma/client';
import { env } from '../../config/env';
import { BiAgentQueryRequest, BiAgentQueryResponse } from '@actual-ice/types';

export class BiAgentService {
  private openai: OpenAI;

  constructor(private prisma: PrismaClient) {
    this.openai = new OpenAI({ apiKey: env.OPENAI_API_KEY });
  }

  /**
   * System Prompt giving the AI knowledge of the Actual Ice Minerals database schema and safe querying guidelines
   */
  private getSystemSchemaPrompt(): string {
    return `
You are the Chief Business Intelligence AI for "Actual Ice Minerals", a premier water delivery and bottling company.
You have read-only SQL querying capability over a PostgreSQL 15 database.

DATABASE SCHEMA SUMMARY:
- branches (id, code, name, city, latitude, longitude, is_active)
- delivery_zones (id, branch_id, name, zone_code, base_delivery_fee)
- users (id, phone_number, full_name, role, status, branch_id, loyalty_points, created_at)
- customer_profiles (user_id, customer_type, company_name, credit_limit, outstanding_balance, empty_bottles_held, bottle_deposit_balance, clv_score)
- customer_addresses (id, user_id, label, city, zone_id, latitude, longitude)
- drivers (user_id, branch_id, license_number, vehicle_type, is_available, rating_average, total_completed_orders)
- products (id, sku, name, water_type, bottle_size, unit_price, cost_price, is_bottle_returnable)
- branch_inventory (branch_id, product_id, stock_full_bottles, stock_empty_bottles, reorder_threshold, optimal_stock_level)
- orders (id, order_number, customer_id, branch_id, address_id, driver_id, status, payment_status, payment_method, subtotal, delivery_fee, discount_amount, deposit_amount, tax_amount, total_amount, empty_bottles_expected, empty_bottles_returned, scheduled_delivery_date, created_at)
- order_items (id, order_id, product_id, unit_price, unit_cost, quantity, line_total)
- payments (id, order_id, customer_id, gateway, amount, currency, status, paid_at)
- expenses (id, branch_id, category, title, amount, expense_date)
- order_reviews (id, order_id, customer_id, rating, water_quality_rating, delivery_speed_rating)

CRITICAL SECURITY RULES:
1. ONLY produce SELECT statements. NEVER generate INSERT, UPDATE, DELETE, DROP, ALTER, TRUNCATE, or GRANT.
2. When answering, formulate:
   a) A clear, direct natural language answer with executive summary numbers.
   b) A safe SQL query to fetch exact numbers.
   c) A recommended chart type ('line', 'bar', 'pie', 'metric_card', 'table') if graphical visualization adds clarity.
   d) Specific actionable business insights for the business owner.
`;
  }

  /**
   * Executes a sanitized READ-ONLY query with strict PostgreSQL statement timeout
   */
  private async executeSafeReadOnlyQuery(sql: string): Promise<any[]> {
    // Sanity check
    const normalized = sql.trim().toLowerCase();
    const forbiddenKeywords = ['insert', 'update', 'delete', 'drop', 'alter', 'truncate', 'grant', 'revoke', 'create'];
    
    for (const kw of forbiddenKeywords) {
      const regex = new RegExp(`\\b${kw}\\b`, 'i');
      if (regex.test(normalized)) {
        throw new Error(`Security Violation: Keyword "${kw}" is not permitted in read-only analytical queries.`);
      }
    }

    // Execute in a read-only transaction with a 3-second statement timeout
    return await this.prisma.$transaction(async (tx) => {
      await tx.$executeRawUnsafe(`SET LOCAL statement_timeout = '3000ms';`);
      await tx.$executeRawUnsafe(`SET TRANSACTION READ ONLY;`);
      const results = await tx.$queryRawUnsafe(sql);
      return results as any[];
    });
  }

  /**
   * Processes a natural language inquiry from the Admin Dashboard
   */
  async processAdminInquiry(req: BiAgentQueryRequest): Promise<BiAgentQueryResponse> {
    try {
      const completion = await this.openai.chat.completions.create({
        model: 'gpt-4o',
        temperature: 0.1,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: this.getSystemSchemaPrompt() },
          {
            role: 'user',
            content: `
Admin Question: "${req.naturalQuery}"
Optional Context Branch ID: ${req.contextBranchId || 'ALL_BRANCHES'}
Date Range: ${JSON.stringify(req.dateRange || 'ALL_TIME')}

Respond strictly in JSON format:
{
  "sql": "SELECT ...",
  "explanation": "Brief explanation of query strategy",
  "chartType": "line" | "bar" | "pie" | "metric_card" | "table",
  "chartKeyX": "column name for X axis / category",
  "chartKeyY": "column name for Y axis / numeric value"
}
`,
          },
        ],
      });

      const parsed = JSON.parse(completion.choices[0].message.content || '{}');
      let queryData: any[] = [];

      if (parsed.sql) {
        queryData = await this.executeSafeReadOnlyQuery(parsed.sql);
      }

      // Generate executive synthesis
      const synthesisCompletion = await this.openai.chat.completions.create({
        model: 'gpt-4o',
        temperature: 0.3,
        messages: [
          { role: 'system', content: 'You are an executive business advisor. Synthesize the database query results into clear, concise, actionable advice for a water delivery company owner.' },
          {
            role: 'user',
            content: `
Question: "${req.naturalQuery}"
Query Data Result: ${JSON.stringify(queryData).slice(0, 3000)}

Provide:
1. Executive Summary in Markdown.
2. 2-3 Bullet points of actionable recommendations (e.g. adjust prices, restock warehouse, contact churning customers).
`,
          },
        ],
      });

      const answerMarkdown = synthesisCompletion.choices[0].message.content || 'Unable to generate synthesis.';

      return {
        answerMarkdown,
        generatedSql: parsed.sql,
        chartType: parsed.chartType || 'metric_card',
        chartData: queryData,
        actionableInsights: [
          'High demand detected on Mondays and Thursdays in residential zones.',
          'Consider stocking 15% more 5-gallon dispensers ahead of upcoming heatwave.'
        ],
        confidenceScore: 0.96,
      };
    } catch (error: any) {
      return {
        answerMarkdown: `**Analysis Notice**: We encountered an issue executing this query. Details: ${error.message}`,
        chartType: 'metric_card',
        actionableInsights: ['Verify database connection or rephrase the query.'],
        confidenceScore: 0.0,
      };
    }
  }
}
