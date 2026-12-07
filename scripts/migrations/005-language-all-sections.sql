-- Language (la) quiz items are shared across every section.
-- Mark existing language rows so section-scoped queries can include them
-- via universal / is_all_sections as well as the dedicated la query path.

UPDATE "items"
SET
  "universal" = TRUE,
  "is_all_sections" = TRUE
WHERE
  ("type" = 'la' OR "category" = 'la')
  AND (
    "universal" IS DISTINCT FROM TRUE
    OR "is_all_sections" IS DISTINCT FROM TRUE
  );
