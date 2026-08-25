import { sqliteTable, text, integer, primaryKey, index } from 'drizzle-orm/sqlite-core';
import { relations, sql } from 'drizzle-orm';
import { nanoid } from 'nanoid';

// ============ Users ============
export const users = sqliteTable('users', {
  id: text('id').primaryKey().$defaultFn(() => nanoid()),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: integer('email_verified', { mode: 'timestamp_ms' }),
  image: text('image'),
  bio: text('bio'),
  githubHandle: text('github_handle'),
  location: text('location'),
  website: text('website'),
  role: text('role', { enum: ['user', 'seller', 'expert', 'admin'] }).default('user').notNull(),
  reputation: integer('reputation').default(0).notNull(),
  createdAt: integer('created_at', { mode: 'timestamp_ms' })
    .default(sql`(unixepoch() * 1000)`).notNull(),
});

// ============ Auth: accounts, sessions, verification tokens (NextAuth) ============
export const accounts = sqliteTable('accounts', {
  userId: text('userId').notNull().references(() => users.id, { onDelete: 'cascade' }),
  type: text('type').notNull(),
  provider: text('provider').notNull(),
  providerAccountId: text('providerAccountId').notNull(),
  refresh_token: text('refresh_token'),
  access_token: text('access_token'),
  expires_at: integer('expires_at'),
  token_type: text('token_type'),
  scope: text('scope'),
  id_token: text('id_token'),
  session_state: text('session_state'),
}, (account) => ({
  pk: primaryKey({ columns: [account.provider, account.providerAccountId] }),
}));

export const sessions = sqliteTable('sessions', {
  sessionToken: text('sessionToken').primaryKey(),
  userId: text('userId').notNull().references(() => users.id, { onDelete: 'cascade' }),
  expires: integer('expires', { mode: 'timestamp_ms' }).notNull(),
});

export const verificationTokens = sqliteTable('verificationToken', {
  identifier: text('identifier').notNull(),
  token: text('token').notNull(),
  expires: integer('expires', { mode: 'timestamp_ms' }).notNull(),
}, (vt) => ({
  pk: primaryKey({ columns: [vt.identifier, vt.token] }),
}));

// ============ Brands & Categories ============
export const brands = sqliteTable('brands', {
  id: text('id').primaryKey().$defaultFn(() => nanoid()),
  name: text('name').notNull().unique(),
  slug: text('slug').notNull().unique(),
  logo: text('logo'),
  website: text('website'),
  country: text('country'),
  description: text('description'),
  founded: integer('founded'),
  productCount: integer('product_count').default(0).notNull(),
});

export const categories = sqliteTable('categories', {
  id: text('id').primaryKey().$defaultFn(() => nanoid()),
  parentId: text('parent_id'),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  icon: text('icon'),
  description: text('description'),
  productCount: integer('product_count').default(0).notNull(),
});

// ============ Products (Marketplace) ============
export const products = sqliteTable('products', {
  id: text('id').primaryKey().$defaultFn(() => nanoid()),
  sellerId: text('seller_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  brandId: text('brand_id').references(() => brands.id),
  categoryId: text('category_id').references(() => categories.id),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  model: text('model'),
  tagline: text('tagline'),
  description: text('description').notNull(),
  specsJson: text('specs_json').notNull().default('{}'), // { payload, reach, dof, weight, repeatability, ... }
  price: integer('price'), // cents
  currency: text('currency').default('USD').notNull(),
  priceLabel: text('price_label'), // e.g. "Price on request"
  condition: text('condition', { enum: ['new', 'used', 'refurbished'] }).default('new').notNull(),
  year: integer('year'),
  location: text('location'),
  images: text('images').notNull().default('[]'), // JSON array of URLs
  videoUrl: text('video_url'),
  status: text('status', { enum: ['draft', 'active', 'sold', 'archived'] }).default('active').notNull(),
  viewCount: integer('view_count').default(0).notNull(),
  rfqCount: integer('rfq_count').default(0).notNull(),
  rating: integer('rating').default(0).notNull(), // 0-500 (5.00 = 500)
  reviewCount: integer('review_count').default(0).notNull(),
  tags: text('tags').notNull().default('[]'), // JSON array
  createdAt: integer('created_at', { mode: 'timestamp_ms' })
    .default(sql`(unixepoch() * 1000)`).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' })
    .default(sql`(unixepoch() * 1000)`).notNull(),
}, (t) => ({
  sellerIdx: index('products_seller_idx').on(t.sellerId),
  brandIdx: index('products_brand_idx').on(t.brandId),
  categoryIdx: index('products_category_idx').on(t.categoryId),
}));

// ============ RFQ (Request for Quote) ============
export const rfqs = sqliteTable('rfqs', {
  id: text('id').primaryKey().$defaultFn(() => nanoid()),
  productId: text('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
  buyerId: text('buyer_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  sellerId: text('seller_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  email: text('email').notNull(),
  company: text('company'),
  phone: text('phone'),
  country: text('country'),
  message: text('message').notNull(),
  quantity: integer('quantity').default(1).notNull(),
  status: text('status', { enum: ['new', 'quoted', 'closed'] }).default('new').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp_ms' })
    .default(sql`(unixepoch() * 1000)`).notNull(),
});

// ============ Q&A ============
export const questions = sqliteTable('questions', {
  id: text('id').primaryKey().$defaultFn(() => nanoid()),
  authorId: text('author_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  title: text('title').notNull(),
  body: text('body').notNull(),
  tags: text('tags').notNull().default('[]'), // JSON array
  viewCount: integer('view_count').default(0).notNull(),
  voteCount: integer('vote_count').default(0).notNull(),
  answerCount: integer('answer_count').default(0).notNull(),
  acceptedAnswerId: text('accepted_answer_id'),
  bounty: integer('bounty').default(0).notNull(),
  createdAt: integer('created_at', { mode: 'timestamp_ms' })
    .default(sql`(unixepoch() * 1000)`).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' })
    .default(sql`(unixepoch() * 1000)`).notNull(),
});

export const answers = sqliteTable('answers', {
  id: text('id').primaryKey().$defaultFn(() => nanoid()),
  questionId: text('question_id').notNull().references(() => questions.id, { onDelete: 'cascade' }),
  authorId: text('author_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  body: text('body').notNull(),
  voteCount: integer('vote_count').default(0).notNull(),
  isAccepted: integer('is_accepted', { mode: 'boolean' }).default(false).notNull(),
  createdAt: integer('created_at', { mode: 'timestamp_ms' })
    .default(sql`(unixepoch() * 1000)`).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' })
    .default(sql`(unixepoch() * 1000)`).notNull(),
});

export const tags = sqliteTable('tags', {
  id: text('id').primaryKey().$defaultFn(() => nanoid()),
  name: text('name').notNull().unique(),
  slug: text('slug').notNull().unique(),
  description: text('description'),
  questionCount: integer('question_count').default(0).notNull(),
});

// ============ Wiki ============
export const wikiPages = sqliteTable('wiki_pages', {
  id: text('id').primaryKey().$defaultFn(() => nanoid()),
  slug: text('slug').notNull().unique(),
  title: text('title').notNull(),
  excerpt: text('excerpt'),
  body: text('body').notNull(), // Markdown
  category: text('category', { enum: ['robot', 'brand', 'technology', 'standard', 'tutorial'] }).notNull(),
  relatedIds: text('related_ids').notNull().default('[]'), // JSON array of page IDs
  references: text('references').notNull().default('[]'), // JSON array of {label, url}
  viewCount: integer('view_count').default(0).notNull(),
  revisionCount: integer('revision_count').default(1).notNull(),
  contributorCount: integer('contributor_count').default(1).notNull(),
  createdAt: integer('created_at', { mode: 'timestamp_ms' })
    .default(sql`(unixepoch() * 1000)`).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' })
    .default(sql`(unixepoch() * 1000)`).notNull(),
});

export const wikiRevisions = sqliteTable('wiki_revisions', {
  id: text('id').primaryKey().$defaultFn(() => nanoid()),
  pageId: text('page_id').notNull().references(() => wikiPages.id, { onDelete: 'cascade' }),
  editorId: text('editor_id').references(() => users.id, { onDelete: 'set null' }),
  body: text('body').notNull(),
  summary: text('summary'),
  createdAt: integer('created_at', { mode: 'timestamp_ms' })
    .default(sql`(unixepoch() * 1000)`).notNull(),
});

// ============ Projects (Open Source Hub) ============
export const projects = sqliteTable('projects', {
  id: text('id').primaryKey().$defaultFn(() => nanoid()),
  ownerId: text('owner_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  tagline: text('tagline'),
  description: text('description').notNull(),
  githubUrl: text('github_url'),
  websiteUrl: text('website_url'),
  license: text('license'),
  category: text('category', { enum: ['humanoid', 'quadruped', 'arm', 'gripper', 'mobile', 'drone', 'algorithm', 'simulation', 'sensor', 'other'] }).notNull(),
  tags: text('tags').notNull().default('[]'),
  stars: integer('stars').default(0).notNull(),
  forks: integer('forks').default(0).notNull(),
  watchers: integer('watchers').default(0).notNull(),
  downloadCount: integer('download_count').default(0).notNull(),
  relatedProductIds: text('related_product_ids').notNull().default('[]'),
  relatedWikiIds: text('related_wiki_ids').notNull().default('[]'),
  image: text('image'),
  status: text('status', { enum: ['draft', 'published', 'archived'] }).default('published').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp_ms' })
    .default(sql`(unixepoch() * 1000)`).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' })
    .default(sql`(unixepoch() * 1000)`).notNull(),
});

// ============ Community (Forum-like discussions) ============
export const discussions = sqliteTable('discussions', {
  id: text('id').primaryKey().$defaultFn(() => nanoid()),
  authorId: text('author_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  category: text('category', { enum: ['general', 'showcase', 'help', 'news', 'jobs'] }).notNull(),
  title: text('title').notNull(),
  body: text('body').notNull(),
  tags: text('tags').notNull().default('[]'),
  viewCount: integer('view_count').default(0).notNull(),
  replyCount: integer('reply_count').default(0).notNull(),
  voteCount: integer('vote_count').default(0).notNull(),
  lastReplyAt: integer('last_reply_at', { mode: 'timestamp_ms' }),
  createdAt: integer('created_at', { mode: 'timestamp_ms' })
    .default(sql`(unixepoch() * 1000)`).notNull(),
});

export const discussionReplies = sqliteTable('discussion_replies', {
  id: text('id').primaryKey().$defaultFn(() => nanoid()),
  discussionId: text('discussion_id').notNull().references(() => discussions.id, { onDelete: 'cascade' }),
  authorId: text('author_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  body: text('body').notNull(),
  voteCount: integer('vote_count').default(0).notNull(),
  createdAt: integer('created_at', { mode: 'timestamp_ms' })
    .default(sql`(unixepoch() * 1000)`).notNull(),
});

// ============ Votes (generic) ============
export const votes = sqliteTable('votes', {
  id: text('id').primaryKey().$defaultFn(() => nanoid()),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  targetType: text('target_type', { enum: ['question', 'answer', 'discussion', 'reply', 'project', 'product'] }).notNull(),
  targetId: text('target_id').notNull(),
  value: integer('value').notNull(), // +1 / -1
  createdAt: integer('created_at', { mode: 'timestamp_ms' })
    .default(sql`(unixepoch() * 1000)`).notNull(),
});

// ============ Bookmarks/Favorites ============
export const favorites = sqliteTable('favorites', {
  id: text('id').primaryKey().$defaultFn(() => nanoid()),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  targetType: text('target_type').notNull(),
  targetId: text('target_id').notNull(),
  createdAt: integer('created_at', { mode: 'timestamp_ms' })
    .default(sql`(unixepoch() * 1000)`).notNull(),
});

// ============ Relations ============
export const usersRelations = relations(users, ({ many }) => ({
  products: many(products),
  questions: many(questions),
  answers: many(answers),
  projects: many(projects),
  discussions: many(discussions),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
  seller: one(users, { fields: [products.sellerId], references: [users.id] }),
  brand: one(brands, { fields: [products.brandId], references: [brands.id] }),
  category: one(categories, { fields: [products.categoryId], references: [categories.id] }),
  rfqs: many(rfqs),
}));

export const questionsRelations = relations(questions, ({ one, many }) => ({
  author: one(users, { fields: [questions.authorId], references: [users.id] }),
  answers: many(answers),
}));

export const answersRelations = relations(answers, ({ one }) => ({
  question: one(questions, { fields: [answers.questionId], references: [questions.id] }),
  author: one(users, { fields: [answers.authorId], references: [users.id] }),
}));

export const projectsRelations = relations(projects, ({ one }) => ({
  owner: one(users, { fields: [projects.ownerId], references: [users.id] }),
}));

export const discussionsRelations = relations(discussions, ({ one, many }) => ({
  author: one(users, { fields: [discussions.authorId], references: [users.id] }),
  replies: many(discussionReplies),
}));

// Type exports for app code
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Product = typeof products.$inferSelect;
export type NewProduct = typeof products.$inferInsert;
export type Question = typeof questions.$inferSelect;
export type NewQuestion = typeof questions.$inferInsert;
export type Answer = typeof answers.$inferSelect;
export type NewAnswer = typeof answers.$inferInsert;
export type WikiPage = typeof wikiPages.$inferSelect;
export type NewWikiPage = typeof wikiPages.$inferInsert;
export type Project = typeof projects.$inferSelect;
export type NewProject = typeof projects.$inferInsert;
export type Discussion = typeof discussions.$inferSelect;
export type NewDiscussion = typeof discussions.$inferInsert;
export type Brand = typeof brands.$inferSelect;
export type Category = typeof categories.$inferSelect;
export type Tag = typeof tags.$inferSelect;
