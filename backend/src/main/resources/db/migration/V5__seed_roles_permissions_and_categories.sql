INSERT INTO roles (name) VALUES
    ('SUPER_ADMIN'),
    ('ADMIN'),
    ('SELLER'),
    ('CUSTOMER'),
    ('DELIVERY_AGENT'),
    ('SUPPORT_AGENT')
ON CONFLICT (name) DO NOTHING;

INSERT INTO permissions (code, description) VALUES
    ('USER_MANAGE', 'Manage platform users and roles'),
    ('BUSINESS_VERIFY', 'Verify and approve business registrations'),
    ('PRODUCT_MODERATE', 'Moderate and approve marketplace listings'),
    ('ORDER_MANAGE', 'Manage orders and fulfillment transitions'),
    ('PAYMENT_VERIFY', 'Verify payments and process refunds'),
    ('DELIVERY_DISPATCH', 'Accept and confirm deliveries via OTP'),
    ('SUPPORT_TRIAGE', 'Manage customer and seller support tickets'),
    ('PLATFORM_CONFIGURE', 'Modify global platform settings and view audit logs')
ON CONFLICT (code) DO NOTHING;

INSERT INTO business_categories (code, name, requires_license_docs, default_commission_rate) VALUES
    ('RESTAURANT', 'Restaurant', TRUE, 12.00),
    ('CAFE', 'Cafe', FALSE, 12.00),
    ('FOOD_VENDOR', 'Food Vendor', FALSE, 10.00),
    ('GROCERY', 'Grocery & Supermarket', FALSE, 8.00),
    ('ELECTRONICS', 'Electronics', TRUE, 8.00),
    ('SHOES', 'Shoes', FALSE, 10.00),
    ('CLOTHING', 'Clothing', FALSE, 10.00),
    ('BEAUTY', 'Beauty & Cosmetics', FALSE, 10.00),
    ('HARDWARE', 'Hardware', FALSE, 8.00),
    ('PHARMACY', 'Pharmacy', TRUE, 6.00),
    ('OTHER', 'Other Retail', FALSE, 10.00)
ON CONFLICT (code) DO NOTHING;

INSERT INTO platform_settings (
    platform_name, currency, default_commission_rate, platform_fee_rate,
    min_platform_fee, vat_rate, max_cod_amount
) VALUES (
    'ALL-IN-ONE MARKETPLACE', 'ETB', 10.00, 5.00, 10.00, 15.00, 15000.00
);
