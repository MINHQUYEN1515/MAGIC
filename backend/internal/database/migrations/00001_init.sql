-- +goose Up
-- Schema gốc, khớp với những gì AutoMigrate đang sinh ra.
-- Dùng IF NOT EXISTS để chạy được cả trên database trống lẫn database đã có bảng.

CREATE TABLE IF NOT EXISTS users (
    id          bigserial PRIMARY KEY,
    email       varchar(255),
    password    varchar(255),
    name        varchar(255),
    avatar      varchar(1024),
    role        varchar(32),
    permissions text[],
    created_at  timestamptz,
    updated_at  timestamptz
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_email ON users (email);

CREATE TABLE IF NOT EXISTS service_spa_models (
    id           bigserial PRIMARY KEY,
    created_at   timestamptz,
    updated_at   timestamptz,
    deleted_at   timestamptz,
    service_type varchar(255),
    service_name varchar(255),
    url          varchar(250),
    active       boolean DEFAULT true,
    price        numeric(10,2)
);
CREATE INDEX IF NOT EXISTS idx_service_spa_models_deleted_at ON service_spa_models (deleted_at);

CREATE TABLE IF NOT EXISTS categories (
    id         bigserial PRIMARY KEY,
    created_at timestamptz,
    updated_at timestamptz,
    deleted_at timestamptz,
    name       text,
    image_url  jsonb
);
CREATE INDEX IF NOT EXISTS idx_categories_deleted_at ON categories (deleted_at);

CREATE TABLE IF NOT EXISTS products (
    id          bigserial PRIMARY KEY,
    created_at  timestamptz,
    updated_at  timestamptz,
    deleted_at  timestamptz,
    name        text,
    description text,
    price       numeric,
    image_url   jsonb,
    category_id bigint
);
CREATE INDEX IF NOT EXISTS idx_products_deleted_at ON products (deleted_at);

CREATE TABLE IF NOT EXISTS orders (
    id         text PRIMARY KEY,
    created_at timestamptz,
    updated_at timestamptz,
    deleted_at timestamptz
);
CREATE INDEX IF NOT EXISTS idx_orders_deleted_at ON orders (deleted_at);

CREATE TABLE IF NOT EXISTS orders_items (
    id          text PRIMARY KEY,
    created_at  timestamptz,
    updated_at  timestamptz,
    deleted_at  timestamptz,
    order_id    text   NOT NULL,
    product_id  bigint NOT NULL,
    name        text,
    description text,
    price       numeric,
    image_url   jsonb,
    user_id     bigint NOT NULL,
    quantity    bigint DEFAULT 0,
    total       numeric DEFAULT 0,
    CONSTRAINT chk_orders_items_quantity CHECK (quantity > 0),
    CONSTRAINT fk_orders_order_items FOREIGN KEY (order_id) REFERENCES orders (id)
);
CREATE INDEX IF NOT EXISTS idx_orders_items_deleted_at ON orders_items (deleted_at);
CREATE INDEX IF NOT EXISTS idx_orders_items_order_id ON orders_items (order_id);
CREATE INDEX IF NOT EXISTS idx_orders_items_product_id ON orders_items (product_id);
CREATE INDEX IF NOT EXISTS idx_orders_items_user_id ON orders_items (user_id);

-- +goose Down
-- CẢNH BÁO: xóa toàn bộ bảng và dữ liệu. Chỉ dùng trên database thử nghiệm.
DROP TABLE IF EXISTS orders_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS service_spa_models;
DROP TABLE IF EXISTS users;
