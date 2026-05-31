export const INVENTORY_FIELDS = [
    { name: 'name', label: 'Item Name', type: 'text', placeholder: 'Enter product name' },
    [
        { name: 'sku', label: 'SKU / Barcode', type: 'text', placeholder: 'scan or type' },
        { name: 'stockQty', label: 'Stock Quantity', type: 'number', placeholder: '0' }
    ],
    { name: 'category', label: 'Category', type: 'text', placeholder: 'e.g. Electronics' },
    { name: 'costPrice', label: 'Cost Price', type: 'number', placeholder: '0.00' }
];

export const SALES_FIELDS = [
    { name: 'customerName', label: 'Customer Name', type: 'text', placeholder: 'Client Name' },
    { name: 'product', label: 'Product / Service', type: 'text', placeholder: 'Select Item' },
    [
        { name: 'quantity', label: 'Quantity', type: 'number', placeholder: '1' },
        { name: 'totalAmount', label: 'Total Amount', type: 'number', placeholder: '0.00' }
    ]
];

export const EMPLOYEE_FIELDS = [
    { name: 'fullName', label: 'Full Name', type: 'text', placeholder: 'John Doe' },
    [
        { name: 'role', label: 'Job Title', type: 'text', placeholder: 'Manager' },
        { name: 'salary', label: 'Salary', type: 'number', placeholder: '0.00' }
    ]
];

export const DEFAULT_FIELDS = [
    { name: 'name', label: 'Name', type: 'text', placeholder: 'Enter Name' },
    { name: 'description', label: 'Description', type: 'text', placeholder: 'Enter Details' }
];