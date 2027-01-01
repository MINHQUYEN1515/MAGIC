-- +goose Up
ALTER TABLE orders_items ALTER COLUMN order_id DROP NOT NULL;

-- +goose Down
ALTER TABLE orders_items ALTER COLUMN order_id SET NOT NULL;
