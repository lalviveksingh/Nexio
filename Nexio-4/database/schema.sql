-- NEXIO website: enquiry storage (MySQL 5.7+ / 8.x or MariaDB 10.3+)
-- Import once into the database created in the hosting panel.
-- Safe to re-run: it never drops or changes an existing table.
-- Field columns mirror src/data/enquiryForm.ts; the mapping lives in src/lib/enquiryStore.ts.

CREATE TABLE IF NOT EXISTS enquiries (
  id               BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  enquiry_ref      VARCHAR(20)     NOT NULL COMMENT 'Reference shown to the customer, e.g. NX-1A2B3C4D',
  idempotency_key  VARCHAR(64) CHARACTER SET ascii COLLATE ascii_bin NOT NULL COMMENT 'One per enquiry; blocks duplicates on retry',

  -- Form fields
  enquiry_type     VARCHAR(40)     NOT NULL COMMENT 'product, classroom, installation, support, business or other',
  name             VARCHAR(300)    NOT NULL,
  organisation     VARCHAR(300)    NULL,
  email            VARCHAR(300)    NOT NULL,
  phone            VARCHAR(300)    NOT NULL,
  city             VARCHAR(300)    NULL,
  product          VARCHAR(300)    NULL,
  room_type        VARCHAR(300)    NULL COMMENT 'classroom enquiries',
  panel_size       VARCHAR(300)    NULL COMMENT 'classroom / interactive panel enquiries',
  quantity         SMALLINT UNSIGNED NULL,
  installation     VARCHAR(300)    NULL COMMENT 'Yes, No or Not sure',
  support_device   VARCHAR(300)    NULL COMMENT 'technical support enquiries',
  message          TEXT            NOT NULL,
  source_page      VARCHAR(300)    NULL COMMENT 'Page the form was sent from',
  extra_fields     LONGTEXT        NULL COMMENT 'JSON: submitted fields that have no column yet',

  -- System fields
  status           VARCHAR(20)     NOT NULL DEFAULT 'received' COMMENT 'Submission status, for follow-up',
  email_status     VARCHAR(20)     NOT NULL DEFAULT 'pending' COMMENT 'pending, sent, failed or not_configured',
  submitted_at     DATETIME        NOT NULL COMMENT 'UTC',
  created_at       TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (id),
  UNIQUE KEY uq_enquiries_ref (enquiry_ref),
  UNIQUE KEY uq_enquiries_key (idempotency_key),
  KEY ix_enquiries_submitted (submitted_at),
  KEY ix_enquiries_type (enquiry_type),
  KEY ix_enquiries_email_status (email_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
