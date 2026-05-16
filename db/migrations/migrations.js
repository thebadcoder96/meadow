import journal from './meta/_journal.json';

const m0000 = `CREATE TABLE \`cards\` (
	\`id\` text PRIMARY KEY NOT NULL,
	\`deck_id\` text NOT NULL,
	\`type\` text NOT NULL,
	\`front\` text,
	\`back\` text,
	\`cloze_text\` text,
	\`cloze_index\` integer,
	\`cloze_extra\` text,
	\`stem\` text,
	\`options\` text,
	\`correct_index\` integer,
	\`hint\` text,
	\`explanation\` text,
	\`marked_for_review\` integer DEFAULT false,
	\`topic\` text,
	\`tags\` text,
	\`source\` text,
	\`anki_note_id\` integer,
	\`due\` integer NOT NULL,
	\`stability\` real NOT NULL,
	\`difficulty\` real NOT NULL,
	\`elapsed_days\` real NOT NULL,
	\`scheduled_days\` real NOT NULL,
	\`reps\` integer NOT NULL,
	\`lapses\` integer NOT NULL,
	\`state\` integer NOT NULL,
	\`last_review\` integer,
	\`created_at\` integer NOT NULL,
	\`updated_at\` integer NOT NULL,
	FOREIGN KEY (\`deck_id\`) REFERENCES \`decks\`(\`id\`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE \`decks\` (
	\`id\` text PRIMARY KEY NOT NULL,
	\`name\` text NOT NULL,
	\`description\` text,
	\`color\` text NOT NULL,
	\`emoji\` text,
	\`parent_id\` text,
	\`anki_deck_id\` integer,
	\`nbme_timer_seconds\` integer,
	\`created_at\` integer NOT NULL,
	\`updated_at\` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE \`media\` (
	\`id\` text PRIMARY KEY NOT NULL,
	\`filename\` text NOT NULL,
	\`local_path\` text NOT NULL,
	\`mime_type\` text NOT NULL,
	\`bytes\` integer NOT NULL,
	\`created_at\` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE \`reviews\` (
	\`id\` text PRIMARY KEY NOT NULL,
	\`card_id\` text NOT NULL,
	\`rating\` integer NOT NULL,
	\`reviewed_at\` integer NOT NULL,
	\`duration\` integer,
	\`timed_seconds\` integer,
	\`selected_index\` integer,
	\`was_marked\` integer DEFAULT false,
	\`miss_reason\` text,
	\`spoken_answer\` text,
	\`match_score\` real,
	FOREIGN KEY (\`card_id\`) REFERENCES \`cards\`(\`id\`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE \`settings\` (
	\`key\` text PRIMARY KEY NOT NULL,
	\`value\` text NOT NULL
);`;

const m0001 = `ALTER TABLE \`cards\` ADD \`learning_steps\` integer DEFAULT 0 NOT NULL;`;

const m0002 = `ALTER TABLE \`decks\` ADD \`sort_index\` integer DEFAULT 0 NOT NULL;
--> statement-breakpoint
UPDATE \`decks\` SET \`sort_index\` = (
  SELECT COUNT(*) FROM \`decks\` AS d2
  WHERE d2.updated_at > \`decks\`.updated_at
     OR (d2.updated_at = \`decks\`.updated_at AND d2.created_at > \`decks\`.created_at)
     OR (d2.updated_at = \`decks\`.updated_at AND d2.created_at = \`decks\`.created_at AND d2.id > \`decks\`.id)
);`;

const m0003 = `ALTER TABLE \`decks\` ADD \`kind\` text DEFAULT 'deck' NOT NULL;`;

export default {
  journal,
  migrations: { m0000, m0001, m0002, m0003 },
};
