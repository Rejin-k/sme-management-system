/**
 * PROJECT: SME Management System & E-commerce Storefront
 * LICENSE: Dual-Licensed (GPL-3.0 for Open Source / Proprietary for Commercial)
 * NOTICE: Commercial use requires a purchased license.
 * COPYRIGHT: (c) 2026 [Your Name/Company]
 */
import { INVENTORY_FIELDS, EMPLOYEE_FIELDS, DEFAULT_FIELDS } from './constants/formFields';

const UPDATED_INVENTORY_FIELDS = [
  { name: 'name', label: 'Item Name', type: 'text', placeholder: 'iPhone 15' },
  { name: 'sku', label: 'SKU', type: 'text', placeholder: 'APPLE-15-BLK' },
  { name: 'category', label: 'Category', type: 'text', placeholder: 'Electronics' },
  { name: 'stockQty', label: 'Stock Quantity', type: 'number', placeholder: '0' },
  { name: 'costPrice', label: 'Cost Price ($)', type: 'number', placeholder: '800.00' },
  { name: 'profit', label: 'Profit Margin ($)', type: 'number', placeholder: '200.00' }
];

const SALES_FIELDS = [
  { name: 'customerName', label: 'Customer Name', type: 'text' },
  { name: 'product', label: 'Product Name', type: 'text' },
  { name: 'quantity', label: 'Quantity', type: 'number' },
  { name: 'unitPrice', label: 'Unit Price', type: 'number' }
];

const PURCHASE_FIELDS = [
  { name: 'supplierName', label: 'Supplier Name', type: 'text' },
  { name: 'product', label: 'Product Name', type: 'text' },
  { name: 'quantity', label: 'Quantity', type: 'number' },
  { name: 'unitCost', label: 'Unit Cost', type: 'number' }
];

const CUSTOMER_FIELDS = [
  { name: 'name', label: 'Customer Name', type: 'text' },
  { name: 'phone', label: 'Phone', type: 'text' },
  { name: 'email', label: 'Email', type: 'email' },
  { name: 'address', label: 'Address', type: 'text' },
  { name: 'reset_login', label: 'Reset Password?', type: 'checkbox' }
];

const SUPPLIER_FIELDS = [
  { name: 'name', label: 'Supplier Name', type: 'text' },
  { name: 'phone', label: 'Phone', type: 'text' },
  { name: 'email', label: 'Email', type: 'email' },
  { name: 'address', label: 'Address', type: 'text' }
];

const PERMISSION_FIELD = {
  name: 'permissions', label: 'Module Access Rights', type: 'permissions_matrix',
  modules: ['inventory', 'sales', 'employee', 'purchase', 'supplier', 'ledger', 'customer']
};

const EMPLOYEE_FIELDS_WITH_AUTH = [
  { name: 'fullName', label: 'Full Name', type: 'text' },
  { name: 'salary', label: 'Salary', type: 'number' },
  { name: 'email', label: 'Email (Login)', type: 'email' },
  { name: 'role', label: 'Role', type: 'select', options: [{ value: 'POC', label: 'POC' }, { value: 'ADMIN', label: 'Admin' }] },
  { name: 'reset_login', label: 'Reset Password?', type: 'checkbox' },
  PERMISSION_FIELD
];

const features = [
  {
    '_id': '1',
    'name': 'Inventory',
    'api_slug': 'inventory',
    'image': '/images/products.jpeg',
    'description': 'Manage your stock levels.',
    'formFields': UPDATED_INVENTORY_FIELDS,
    'tableColumns': [
      { header: 'ID', key: 'id' },
      { header: 'Item Name', key: 'name' },
      { header: 'Stock', key: 'stockQty' },
      { header: 'Cost', key: 'costPrice' },
      { header: 'Profit', key: 'profit' },
      { header: 'Selling Price', key: 'sellingPrice' }
    ]
  },
  {
    '_id': '4',
    'name': 'Sales',
    'api_slug': 'sales',
    'image': '/images/sales.jpeg',
    'description': 'Sell items to customers.',
    'formFields': SALES_FIELDS,
    'tableColumns': [
      { header: 'ID', key: 'id' },
      { header: 'Customer', key: 'customerName' },
      { header: 'Product', key: 'product' },
      { header: 'Qty', key: 'quantity' },
      { header: 'Total', key: 'totalAmount' }
    ]
  },
  {
    '_id': '2',
    'name': 'Purchase',
    'api_slug': 'purchase',
    'image': '/images/purchase.jpeg',
    'description': 'Buy stock from suppliers.',
    'formFields': PURCHASE_FIELDS,
    'tableColumns': [
      { header: 'ID', key: 'id' },
      { header: 'Supplier', key: 'supplierName' },
      { header: 'Product', key: 'product' },
      { header: 'Qty', key: 'quantity' },
      { header: 'Total Cost', key: 'totalCost' }
    ]
  },
  {
    '_id': '3',
    'name': 'Supplier',
    'api_slug': 'supplier',
    'image': '/images/supplier.jpeg',
    'description': 'Manage suppliers.',
    'formFields': SUPPLIER_FIELDS,
    'tableColumns': [
      { header: 'Name', key: 'name' },
      { header: 'Phone', key: 'phone' },
      { header: 'Email', key: 'email' }
    ]
  },
  {
    '_id': '7',
    'name': 'Customer',
    'api_slug': 'customer',
    'image': '/images/employee.jpg',
    'description': 'Manage customers.',
    'formFields': CUSTOMER_FIELDS,
    'tableColumns': [
      { header: 'Name', key: 'name' },
      { header: 'Phone', key: 'phone' },
      { header: 'Email', key: 'email' }
    ]
  },
  {
    '_id': '5',
    'name': 'Ledger',
    'api_slug': 'ledger',
    'image': '/images/accounting.jpeg',
    'description': 'Financial Balance Sheet.',
    'formFields': [],
    'tableColumns': [
      { header: 'Date', key: 'transaction_date' },
      { header: 'Description', key: 'description' },
      { header: 'Entity', key: 'related_entity_name' },
      { header: 'Credit (+)', key: 'credit' },
      { header: 'Debit (-)', key: 'debit' }
    ]
  },
  {
    '_id': '6',
    'name': 'Employee',
    'api_slug': 'employee',
    'image': '/images/employee.jpg',
    'description': 'Manage staff.',
    'formFields': EMPLOYEE_FIELDS_WITH_AUTH,
    'tableColumns': [
      { header: 'Name', key: 'fullName' },
      { header: 'Role', key: 'role' },
      { header: 'Created By', key: 'created_by_username' }
    ]
  }
];

export default features;