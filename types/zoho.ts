// Zoho ERP API Types - based on official Zoho ERP API v3 documentation

export interface ZohoTokenResponse {
  access_token: string;
  refresh_token?: string;
  token_type: string;
  expires_in: number;
}

export interface ZohoOrganization {
  organization_id: string;
  name: string;
  contact_name?: string;
  email?: string;
  is_default_org?: boolean;
  currency_code?: string;
  currency_symbol?: string;
  time_zone?: string;
  date_format?: string;
  fiscal_year_start_month?: number;
  country?: string;
  country_code?: string;
  org_address?: string;
  created_time?: string;
  plan_type?: string;
  plan_name?: string;
  industry_type?: string;
  industry_size?: string;
  phone?: string;
  website?: string;
}

export interface ZohoContact {
  contact_id: string;
  contact_name: string;
  company_name?: string;
  contact_type?: string; // customer | vendor
  status?: string; // active | inactive
  email?: string;
  phone?: string;
  mobile?: string;
  website?: string;
  currency_id?: string;
  currency_code?: string;
  outstanding_receivable_amount?: number;
  outstanding_payable_amount?: number;
  unused_credits_receivable_amount?: number;
  unused_credits_payable_amount?: number;
  created_time?: string;
  last_modified_time?: string;
  billing_address?: ZohoAddress;
  shipping_address?: ZohoAddress;
  contact_persons?: ZohoContactPerson[];
  gst_no?: string;
  pan_no?: string;
  place_of_contact?: string;
  gst_treatment?: string;
  tax_treatment?: string;
  taxable?: boolean;
  tax_name?: string;
  tax_percentage?: number;
  notes?: string;
}

export interface ZohoAddress {
  attention?: string;
  address?: string;
  street2?: string;
  city?: string;
  state?: string;
  zip?: string;
  country?: string;
  phone?: string;
  fax?: string;
}

export interface ZohoContactPerson {
  contact_person_id?: string;
  salutation?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  phone?: string;
  mobile?: string;
  is_primary_contact?: boolean;
}

export interface ZohoItem {
  item_id: string;
  name: string;
  description?: string;
  rate?: number;
  unit?: string;
  sku?: string;
  product_type?: string;
  item_type?: string;
  status?: string; // active | inactive
  purchase_rate?: number;
  purchase_description?: string;
  is_taxable?: boolean;
  tax_name?: string;
  tax_percentage?: number;
  account_name?: string;
  purchase_account_name?: string;
  inventory_account_name?: string;
  stock_on_hand?: number;
  reorder_level?: number;
  minimum_order_quantity?: number;
  maximum_order_quantity?: number;
  created_time?: string;
  last_modified_time?: string;
  image_document_id?: string;
  image_name?: string;
  has_attachment?: boolean;
  tags?: ZohoTag[];
}

export interface ZohoTag {
  tag_id?: string;
  tag_option_id?: string;
  is_tag_mandatory?: boolean;
}

export interface ZohoProduct {
  product_id: string;
  name: string;
  description?: string;
  product_type?: string;
  status?: string; // active | inactive
  rate?: number;
  unit?: string;
  sku?: string;
  created_time?: string;
  last_modified_time?: string;
  image_document_id?: string;
  image_name?: string;
}

export interface ZohoSalesOrder {
  salesorder_id: string;
  salesorder_number?: string;
  date?: string;
  shipment_date?: string;
  expected_shipment_date?: string;
  status?: string; // draft | open | invoiced | partially_invoiced | void | overdue
  customer_id?: string;
  customer_name?: string;
  reference_number?: string;
  currency_code?: string;
  currency_symbol?: string;
  total?: number;
  sub_total?: number;
  discount?: number;
  tax_total?: number;
  shipping_charge?: number;
  adjustment?: number;
  line_items?: ZohoSalesOrderLineItem[];
  billing_address?: ZohoAddress;
  shipping_address?: ZohoAddress;
  notes?: string;
  terms?: string;
  payment_terms?: string;
  created_time?: string;
  last_modified_time?: string;
  salesperson_name?: string;
  delivery_method?: string;
  is_pre_gst?: boolean;
  gst_treatment?: string;
  tax_treatment?: string;
}

export interface ZohoSalesOrderLineItem {
  line_item_id?: string;
  item_id?: string;
  name?: string;
  description?: string;
  quantity?: number;
  unit?: string;
  rate?: number;
  discount?: number;
  sku?: string;
  product_type?: string;
  discount_amount?: number;
  tax_id?: string;
  tax_name?: string;
  tax_percentage?: number;
  item_total?: number;
}

export interface ZohoInvoice {
  invoice_id: string;
  invoice_number?: string;
  date?: string;
  due_date?: string;
  status?: string; // draft | sent | overdue | paid | void | partially_paid | unpaid | pending_approval
  customer_id?: string;
  customer_name?: string;
  reference_number?: string;
  currency_code?: string;
  currency_symbol?: string;
  total?: number;
  balance?: number;
  sub_total?: number;
  tax_total?: number;
  discount?: number;
  line_items?: ZohoInvoiceLineItem[];
  billing_address?: ZohoAddress;
  shipping_address?: ZohoAddress;
  notes?: string;
  terms?: string;
  payment_terms?: string;
  created_time?: string;
  last_modified_time?: string;
  salesorder_id?: string;
  salesorder_number?: string;
}

export interface ZohoInvoiceLineItem {
  line_item_id?: string;
  item_id?: string;
  name?: string;
  description?: string;
  quantity?: number;
  unit?: string;
  rate?: number;
  item_total?: number;
}

export interface ZohoListResponse<T> {
  code: number;
  message: string;
  page_context?: ZohoPageContext;
  data?: T[];
  // Some endpoints return data under specific keys
  organizations?: T[];
  contacts?: T[];
  items?: T[];
  products?: T[];
  salesorders?: T[];
  invoices?: T[];
}

export interface ZohoPageContext {
  page: number;
  per_page: number;
  has_more_page: boolean;
  report_name?: string;
  applied_filter?: string;
  sort_column?: string;
  sort_order?: string;
}

export interface ZohoApiError {
  code: number;
  message: string;
}

export interface CreateContactInput {
  contact_name: string;
  company_name?: string;
  contact_type?: 'customer' | 'vendor';
  email?: string;
  phone?: string;
  mobile?: string;
  billing_address?: Partial<ZohoAddress>;
  shipping_address?: Partial<ZohoAddress>;
  currency_code?: string;
  notes?: string;
  gst_no?: string;
  pan_no?: string;
  gst_treatment?: string;
}

export interface CreateSalesOrderInput {
  customer_id: string;
  date?: string;
  shipment_date?: string;
  expected_shipment_date?: string;
  reference_number?: string;
  line_items: Array<{
    item_id: string;
    quantity: number;
    name?: string;
    rate?: number;
    description?: string;
  }>;
  notes?: string;
  terms?: string;
  delivery_method?: string;
  billing_address?: Partial<ZohoAddress>;
  shipping_address?: Partial<ZohoAddress>;
}

export interface ZohoTokenStore {
  access_token: string;
  refresh_token?: string;
  expires_at: number; // Unix timestamp in ms
  organization_id?: string;
}

export interface ActivityLogEntry {
  id: string;
  timestamp: string;
  operation: string;
  endpoint: string;
  status: 'success' | 'error' | 'warning';
  statusCode?: number;
  message?: string;
  duration?: number;
  retryable?: boolean;
}
