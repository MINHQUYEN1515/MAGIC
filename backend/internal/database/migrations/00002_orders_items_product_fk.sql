-- +goose Up
ALTER TABLE orders_items
    ADD CONSTRAINT fk_orders_items_product
    FOREIGN KEY (product_id) REFERENCES products (id);

-- +goose Down
ALTER TABLE orders_items DROP CONSTRAINT IF EXISTS fk_orders_items_product;