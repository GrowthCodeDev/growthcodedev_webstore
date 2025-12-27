CREATE TABLE IF NOT EXISTS growthcodedev_webstore_coins (
  identifier VARCHAR(64) PRIMARY KEY,
  coins INT NOT NULL DEFAULT 0,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS growthcodedev_webstore_transactions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  identifier VARCHAR(64) NOT NULL,
  src INT NOT NULL,
  cart JSON NOT NULL,
  promoCode VARCHAR(32) NULL,
  subtotal INT NOT NULL,
  discount INT NOT NULL,
  total INT NOT NULL,
  payMethod VARCHAR(16) NOT NULL,
  balance_after INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
