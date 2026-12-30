export const TABLES = [
  { name: 'customers', rows: 5000, x: 40, y: 40 },
  { name: 'accounts', rows: 6500, x: 355, y: 40 },
  { name: 'merchants', rows: 1000, x: 670, y: 40 },
  { name: 'account_device_map', rows: 16637, x: 40, y: 248 },
  { name: 'transactions', rows: 100057, x: 355, y: 248 },
  { name: 'account_ip_map', rows: 20419, x: 670, y: 248 },
  { name: 'devices', rows: 5800, x: 40, y: 456 },
  { name: 'ip_addresses', rows: 8000, x: 670, y: 456 },
];

export const RELATIONS = [
  ['accounts', 'customer_id', 'customers', 'customer_id'],
  ['transactions', 'sender_account', 'accounts', 'account_id'],
  ['transactions', 'receiver_account', 'accounts', 'account_id'],
  ['transactions', 'merchant_id', 'merchants', 'merchant_id'],
  ['transactions', 'device_id', 'devices', 'device_id'],
  ['transactions', 'ip_id', 'ip_addresses', 'ip_id'],
  ['account_device_map', 'account_id', 'accounts', 'account_id'],
  ['account_device_map', 'device_id', 'devices', 'device_id'],
  ['account_ip_map', 'account_id', 'accounts', 'account_id'],
  ['account_ip_map', 'ip_id', 'ip_addresses', 'ip_id'],
];
