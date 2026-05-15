ALTER TABLE `decks` ADD `sort_index` integer DEFAULT 0 NOT NULL;
--> statement-breakpoint
UPDATE `decks` SET `sort_index` = (
  SELECT COUNT(*) FROM `decks` AS d2
  WHERE d2.updated_at > `decks`.updated_at
     OR (d2.updated_at = `decks`.updated_at AND d2.created_at > `decks`.created_at)
     OR (d2.updated_at = `decks`.updated_at AND d2.created_at = `decks`.created_at AND d2.id > `decks`.id)
);