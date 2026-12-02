-- Sheriff CRM: conservar respuestas completas de Meta Lead Ads y Google Sheets.
-- Ejecutar una sola vez sobre la D1 existente sheriff-crm.
ALTER TABLE leads ADD COLUMN form_answers TEXT DEFAULT '{}';
ALTER TABLE leads ADD COLUMN source TEXT DEFAULT '';
ALTER TABLE leads ADD COLUMN form_id TEXT DEFAULT '';
