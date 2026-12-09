-- Apply once to existing databases that were initialized before Task 8.
-- Fresh databases receive this column from db/init.sql.
ALTER TABLE ecommerce.products ADD COLUMN imageUrl VARCHAR(2048) NULL;
ALTER TABLE ecommerce_test.products ADD COLUMN imageUrl VARCHAR(2048) NULL;
