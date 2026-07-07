import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';

export const nodes = sqliteTable('nodes', {
  id: text('id').primaryKey(),
  type: text('type').notNull(), // 'note', 'link', 'image', 'pdf'
  title: text('title').notNull(),
  content: text('content'),
  url: text('url'),
  summary: text('summary'),
  x: real('x').notNull(),
  y: real('y').notNull(),
  created_at: text('created_at').notNull(),
  updated_at: text('updated_at').notNull()
});

export const tags = sqliteTable('tags', {
  id: text('id').primaryKey(),
  node_id: text('node_id').notNull().references(() => nodes.id),
  tag: text('tag').notNull()
});

export const connections = sqliteTable('connections', {
  id: text('id').primaryKey(),
  source_id: text('source_id').notNull().references(() => nodes.id),
  target_id: text('target_id').notNull().references(() => nodes.id),
  strength: real('strength').default(1.0)
});
