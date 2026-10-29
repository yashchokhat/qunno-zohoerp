/**
 * Input validation for API route handlers.
 */

export function validateContactInput(data: unknown): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  const d = data as Record<string, unknown>;

  if (!d.contact_name || typeof d.contact_name !== 'string') {
    errors.push('contact_name is required and must be a string');
  } else if (d.contact_name.trim().length < 2) {
    errors.push('contact_name must be at least 2 characters');
  } else if (d.contact_name.trim().length > 200) {
    errors.push('contact_name must be less than 200 characters');
  }

  if (d.email && typeof d.email === 'string') {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(d.email)) {
      errors.push('email must be a valid email address');
    }
  }

  if (d.contact_type && !['customer', 'vendor'].includes(d.contact_type as string)) {
    errors.push('contact_type must be "customer" or "vendor"');
  }

  return { valid: errors.length === 0, errors };
}

export function validateSalesOrderInput(data: unknown): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  const d = data as Record<string, unknown>;

  if (!d.customer_id || typeof d.customer_id !== 'string') {
    errors.push('customer_id is required');
  }

  if (!Array.isArray(d.line_items) || d.line_items.length === 0) {
    errors.push('line_items must be a non-empty array');
  } else {
    d.line_items.forEach((item: unknown, idx: number) => {
      const li = item as Record<string, unknown>;
      if (!li.item_id || typeof li.item_id !== 'string') {
        errors.push(`line_items[${idx}].item_id is required`);
      }
      if (
        !li.quantity ||
        typeof li.quantity !== 'number' ||
        li.quantity <= 0
      ) {
        errors.push(`line_items[${idx}].quantity must be a positive number`);
      }
    });
  }

  if (d.date && typeof d.date === 'string') {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d.date)) {
      errors.push('date must be in YYYY-MM-DD format');
    }
  }

  return { valid: errors.length === 0, errors };
}

export function sanitizeString(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  return value.trim().slice(0, 500);
}

export function sanitizePage(value: unknown): number {
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1) return 1;
  return Math.min(n, 1000); // prevent abuse
}

export function sanitizePerPage(value: unknown, max = 100): number {
  const n = Number(value);
  if (!Number.isInteger(n) || n < 1) return 25;
  return Math.min(n, max);
}
