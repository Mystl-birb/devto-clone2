import { initContract } from '@ts-rest/core';
import { z } from 'zod';

// What the website is allowed to know about the logged-in user
// (no email, no googleId: only what the UI needs)
export const MeSchema = z.object({
  id: z.string(),
  username: z.string(),
  name: z.string(),
  avatarUrl: z.string().nullable(),
  role: z.enum(['USER', 'ADMIN']),
});


// dev.to's reaction kinds, in drawer order. "readinglist" = the Save button (dev.to stores saves as reactions too)
export const REACTION_CATEGORIES = ['like', 'unicorn', 'exploding_head', 'raised_hands', 'fire', 'readinglist'] as const;
export const ReactionCategorySchema = z.enum(REACTION_CATEGORIES);
export type ReactionCategory = z.infer<typeof ReactionCategorySchema>; // = 'like' | 'unicorn' | ...

// The counts under each button + what YOU picked (like dev.to's /reactions?article_id=...)
export const ReactionsSchema = z.object({
  counts: z.record(ReactionCategorySchema, z.number()), // { like: 46, unicorn: 10, ..., readinglist: 7 }
  mine: z.array(ReactionCategorySchema), // the logged-in user's picks; [] when logged out
});

// One post as shown in the feed (a "card"): no body, just what the card needs
export const PostCardSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  tags: z.array(z.string()),
  tagColors: z.record(z.string()), // { ai: "#17fd1a" }: only the tags that have a colour
  coverImageUrl: z.string().nullable(),
  readingTime: z.number(),
  typeOf: z.enum(['full_post', 'status']), // status = a Quickie post: the card shows its title only
  reactionsCount: z.number(),
  commentsCount: z.number(),
    topReactions: z.array(ReactionCategorySchema), // up to 3 kinds, most used first: the card's little icons
  createdAt: z.string(), // ISO date text
  author: z.object({
    username: z.string(),
    name: z.string(),
    avatarUrl: z.string().nullable(),
  }),
});
export type PostCard = z.infer<typeof PostCardSchema>; // the TypeScript type, made from the schema
export const PostSchema = PostCardSchema.extend({
  bodyHtml: z.string(),
  published: z.boolean(), // false = a draft (the post page shows dev.to's "Unpublished Post" notice)
});

// A user's profile page (/:username): who they are, their numbers, and their posts
export const ProfileSchema = z.object({
  username: z.string(),
  name: z.string(),
  avatarUrl: z.string().nullable(),
  bio: z.string().nullable(),
  location: z.string().nullable(),
  websiteUrl: z.string().nullable(),
  email: z.string().nullable(), // null unless they ticked "Display email on profile"
  joinedAt: z.string(), // ISO date: "Joined on Dec 15, 2026"
  postsCount: z.number(), // published posts (Quickies too)
  commentsCount: z.number(), // their comments still showing on published posts
  tagsCount: z.number(), // tags they follow
  posts: z.array(PostCardSchema), // full posts only, newest first
});

export type Profile = z.infer<typeof ProfileSchema>;
export type Post = z.infer<typeof PostSchema>;
// The 3 feed tabs. One list used by the API (to validate ?sort=) AND the website (to build the tabs)
// A post as a plain link (sidebar lists): just enough to show the title and build the URL
export const PostLinkSchema = z.object({
  id: z.string(),
  title: z.string(),
  slug: z.string(),
  username: z.string(),
});
export type PostLink = z.infer<typeof PostLinkSchema>;

// "Active discussions" (logged-in right sidebar): a link + its comment count
export const DiscussionSchema = PostLinkSchema.extend({ commentsCount: z.number() });
export type Discussion = z.infer<typeof DiscussionSchema>;

// The home page's "What's on your mind?" box. dev.to: maxlength="256", the text becomes the title.
export const QuickieInputSchema = z.object({
  title: z.string().trim().min(1).max(256),
});
// dev.to's image limit (validateFileInputs.js: MAX_FILE_SIZE_MB.image = 25). The API and the editor both use it.
export const MAX_IMAGE_MB = 25;

// A cover is one of OUR uploads ("/api/uploads/<random name>.png") or a full https:// link
// (imported dev.to posts have those). Nothing else: no "javascript:...", no plain http.
export const CoverImageUrlSchema = z
  .string()
  .max(2000)
  .regex(/^(\/api\/uploads\/[\w-]+\.(png|jpg|gif|webp)|https:\/\/\S+)$/);

// What the editor sends when you press Publish
export const PostInputSchema = z.object({
  title: z.string().trim().min(1).max(128), // trim first, so "   " counts as empty
  bodyMarkdown: z.string().max(100_000),
  tags: z.array(z.string().regex(/^[a-z0-9]+$/)).max(4), // dev.to: max 4, lowercase letters/digits only
  published: z.boolean(), // Publish = true, Save Draft = false
  coverImageUrl: CoverImageUrlSchema.nullable(), // null = no cover
});

// What the editor needs to open an existing post (the author's own Markdown, not the HTML)
export const PostSourceSchema = z.object({
  id: z.string(),
  title: z.string(),
  bodyMarkdown: z.string(),
  tags: z.array(z.string()),
  published: z.boolean(),
  coverImageUrl: z.string().nullable(),
});
export type PostSource = z.infer<typeof PostSourceSchema>;
export type PostInput = z.infer<typeof PostInputSchema>;


export type Reactions = z.infer<typeof ReactionsSchema>;
export const FeedSortSchema = z.enum(['relevant', 'latest', 'top']);
export type FeedSort = z.infer<typeof FeedSortSchema>; // = 'relevant' | 'latest' | 'top'
// "Top" has 4 time ranges, like dev.to's /top/week, /top/month, /top/year, /top/infinity
export const TopPeriodSchema = z.enum(['week', 'month', 'year', 'infinity']);
export type TopPeriod = z.infer<typeof TopPeriodSchema>;

// One comment. The list comes FLAT, already in display order; parentId says which comment a reply answers
// (null = top level), so the page can rebuild the tree.
export const CommentSchema = z.object({
  id: z.string(),
  code: z.string(), // the #comment-<code> anchor (dev.to's id_code for imported comments)
  parentId: z.string().nullable(),
  deleted: z.boolean(), // true = dev.to's "Comment deleted" box (no author, no text), its replies still show
  bodyHtml: z.string(),
  createdAt: z.string(), // ISO date text
  editedAt: z.string().nullable(), // ISO date of the last edit (null = never edited)
  likesCount: z.number(), // how many people liked it
  liked: z.boolean(), // did YOU like it? (false when logged out)
  author: z
    .object({
      username: z.string(),
      name: z.string(),
      avatarUrl: z.string().nullable(),
    })
    .nullable(), // null for a deleted comment
});
export type Comment = z.infer<typeof CommentSchema>;
// Forem's comment orders (Comment::VALID_SORT_OPTIONS), in the URL as ?comments_sort=
export const CommentSortSchema = z.enum(['top', 'latest', 'oldest']);
export type CommentSort = z.infer<typeof CommentSortSchema>;
// What the edit and delete pages need: the Markdown to put back in the box, and where the comment lives
export const CommentSourceSchema = z.object({
  id: z.string(),
  code: z.string(),
  bodyMarkdown: z.string(),
  bodyHtml: z.string(), // the delete page shows its text
  postPath: z.string(), // "/username/post-slug": where Dismiss/Submit/Delete go back to
});

const c = initContract();

// ---- 18: notifications ----
const NotificationUserSchema = z.object({ username: z.string(), name: z.string(), avatarUrl: z.string().nullable() });

// "NotificationItem", not "Notification": the browser already has a global type called Notification
export const NotificationItemSchema = z.object({
  id: z.string(),
  type: z.enum(['comment', 'reaction']),
  read: z.boolean(),
  notifiedAt: z.string(),
  post: z.object({ title: z.string(), path: z.string() }),
  comment: z
    .object({
      path: z.string(), // /user/post#comment-abc
      bodyHtml: z.string(),
      createdAt: z.string(),
      author: NotificationUserSchema,
      parent: z.object({ title: z.string(), path: z.string() }).nullable(), // a reply: "Re: <parent text>"
    })
    .nullable(), // null for reaction notifications
  reactors: z.array(NotificationUserSchema), // newest first, each person once
  categories: z.array(ReactionCategorySchema), // which reactions they used
});
export type NotificationItem = z.infer<typeof NotificationItemSchema>;

export const NotificationFilterSchema = z.enum(['all', 'comments', 'posts']);
export type NotificationFilter = z.infer<typeof NotificationFilterSchema>;

// ---- 19: settings ----
// What the settings page shows. Only ever sent to the user themselves (it has the email).
export const SettingsSchema = z.object({
  name: z.string(),
  username: z.string(),
  email: z.string().nullable(),
  avatarUrl: z.string().nullable(),
  displayEmail: z.boolean(),
  websiteUrl: z.string(),
  location: z.string(),
  bio: z.string(),
});
export type Settings = z.infer<typeof SettingsSchema>;


export const SettingsInputSchema = z.object({
  name: z.string().max(100),
  username: z.string().max(30),
  email: z.string().max(254),
  // missing = keep the picture, null = remove it, text = one of OUR uploads
  avatarUrl: z.string().regex(/^\/api\/uploads\/[\w-]+\.(png|jpg|gif|webp)$/).nullable().optional(),
  displayEmail: z.boolean(),
  websiteUrl: z.string().max(100),
  location: z.string().max(100),
  bio: z.string().max(200),
});


// ---- 21: dashboard + follows ----
// The dashboard's settings live in the URL (?filter=draft&q=nest). .catch(x) = "missing or nonsense? use x"
export const DashboardQuerySchema = z.object({
  state: z.enum(['full', 'status']).catch('full'), // status = quickie posts
  filter: z.enum(['all', 'published', 'draft']).catch('all'),
  q: z.string().trim().max(128).catch(''),
  sort: z.enum(['creation-desc', 'reactions-desc', 'comments-desc']).catch('creation-desc'), // Forem's own names
});
export type DashboardQuery = z.infer<typeof DashboardQuerySchema>;

export const DashboardPostSchema = z.object({
  id: z.string(),
  title: z.string(),
  slug: z.string(),
  published: z.boolean(),
  reactionsCount: z.number(),
  commentsCount: z.number(),
  createdAt: z.string(),
  editedAt: z.string().nullable(), // null = never edited since it was published
});
export type DashboardPost = z.infer<typeof DashboardPostSchema>;

export const PersonSchema = z.object({ username: z.string(), name: z.string(), avatarUrl: z.string().nullable() });

// ---- 23: tags ----
export const TagSchema = z.object({
  name: z.string(), // "webdev"
  prettyName: z.string().nullable(), // "Web Development"
  summary: z.string().nullable(),
  color: z.string().nullable(), // "#562765"
  badgeUrl: z.string().nullable(),
  postsCount: z.number(),
  following: z.boolean(), // do YOU follow it? (false when logged out)
});
export type Tag = z.infer<typeof TagSchema>;

// /tags?q=script&sort=popular
export const TagsQuerySchema = z.object({
  q: z.string().trim().max(128).catch(''),
  sort: z.enum(['trending', 'popular', 'alphabetical']).catch('trending'),
});
export type TagsQuery = z.infer<typeof TagsQuerySchema>;

// ---- 25: search ----
export const SearchQuerySchema = z.object({
  q: z.string().trim().max(128).catch(''),
  sort: z.enum(['relevance', 'newest', 'oldest']).catch('relevance'),
});
export type SearchSort = z.infer<typeof SearchQuerySchema>['sort'];

export const SearchPersonSchema = PersonSchema.extend({
  following: z.boolean(), // do I follow them?
  followsMe: z.boolean(), // do they follow me? -> "Follow back"
});
export type SearchPerson = z.infer<typeof SearchPersonSchema>;

export const SearchCommentSchema = z.object({
  id: z.string(),
  path: z.string(), // "/ben/my-post#comment-3pl99"
  title: z.string(), // the comment as plain text, max 80 characters
  author: PersonSchema,
});
export type SearchComment = z.infer<typeof SearchCommentSchema>;


// ---- 27: the post page's right sidebar ----
export const SidebarPostSchema = z.object({
  path: z.string(), // "/ben/meme-monday-278h"
  title: z.string(),
  tags: z.array(z.string()),
  author: PersonSchema, // the Trending list shows each author's picture
});
export type SidebarPost = z.infer<typeof SidebarPostSchema>;

export const PostSidebarSchema = z.object({
  author: PersonSchema.extend({
    bio: z.string().nullable(),
    location: z.string().nullable(),
    joinedAt: z.string(), // ISO date text
  }),
  moreFrom: z.array(SidebarPostSchema), // up to 2 of the author's other posts that share a tag
  trending: z.array(SidebarPostSchema), // up to 3 posts by other people, only when moreFrom is empty
});
export type PostSidebar = z.infer<typeof PostSidebarSchema>;

// ---- 28: moderation (admins only) ----
export const ModerationPanelSchema = z.object({
  published: z.boolean(),
  author: z.object({ username: z.string(), name: z.string(), suspended: z.boolean() }),
});

// Our whole API, described in one place.
export const contract = c.router(
  {
    health: {
      check: {
        method: 'GET',
        path: '/health',
        responses: { 200: z.object({ ok: z.boolean(), time: z.string() }) },
      },
    },
    users: {
      count: {
        method: 'GET',
        path: '/users/count',
        responses: { 200: z.object({ count: z.number() }) },
      },
        // GET /api/users/:username/profile (not /users/:username: "count" would look like a username)
       profile: {
        method: 'GET',
        path: '/users/:username/profile',
        responses: {
          200: ProfileSchema,
          404: z.object({ message: z.string() }),
        },
      },
    },
        posts: {
      list: {
        method: 'GET',
        path: '/posts',
                query: z.object({
          page: z.coerce.number().int().min(1).default(1), // ?page=2 arrives as text; coerce turns it into a number
          sort: FeedSortSchema.default('relevant'), // ?sort=latest ; missing = relevant (like dev.to's home page)
          period: TopPeriodSchema.default('week'), // only used by sort=top: ?sort=top&period=month
          tag: z.string().optional(), // ?tag=webdev ; missing = all posts
          feed: z.enum(['discover', 'following']).default('discover'), // following = only people you follow
        }),
        responses: {
          200: z.object({ posts: z.array(PostCardSchema), hasMore: z.boolean() }),
        },
      },
      get: {
        method: 'GET',
        path: '/posts/:username/:slug', // :username and :slug are filled from the URL
        pathParams: z.object({ username: z.string(), slug: z.string() }),
        responses: {
          200: PostSchema,
          404: z.object({ message: z.string() }),
        },
    },
          trending: {
        method: 'GET',
        path: '/posts/trending',
        query: z.object({ tag: z.string().optional() }),
        responses: {
          200: z.object({ posts: z.array(PostLinkSchema) }),
        },
      },
            // GET /api/posts/discussions: the logged-in sidebar's "Active discussions"
      discussions: {
        method: 'GET',
        path: '/posts/discussions',
        query: z.object({ tag: z.string().optional() }),
        responses: {
          200: z.object({ posts: z.array(DiscussionSchema) }),
        },
      },
      // POST /api/posts/quickie: "What's on your mind?" -> a published status post
      quickie: {
        method: 'POST',
        path: '/posts/quickie',
        body: QuickieInputSchema,
        responses: {
          201: z.object({ username: z.string(), slug: z.string() }),
          401: z.object({ message: z.string() }),
          403: z.object({ message: z.string() }),
        },
      },
            create: {
        method: 'POST',
        path: '/posts',
        body: PostInputSchema,
        responses: {
          201: z.object({ username: z.string(), slug: z.string() }), // where the new post lives
          401: z.object({ message: z.string() }), // not logged in
          403: z.object({ message: z.string() }), // banned
        },
      },
            // 3 parts after /posts, so it can't be mistaken for get's /posts/:username/:slug
      source: {
        method: 'GET',
        path: '/posts/:username/:slug/source',
        pathParams: z.object({ username: z.string(), slug: z.string() }),
        responses: {
          200: PostSourceSchema,
          401: z.object({ message: z.string() }),
          403: z.object({ message: z.string() }),
          404: z.object({ message: z.string() }),
        },
      },
      // GET /api/posts/ben/my-post/sidebar: the author card + "More from" or "Trending"
      sidebar: {
        method: 'GET',
        path: '/posts/:username/:slug/sidebar',
        pathParams: z.object({ username: z.string(), slug: z.string() }),
        responses: {
          200: PostSidebarSchema,
          404: z.object({ message: z.string() }),
        },
      },
      update: {
        method: 'PUT',
        path: '/posts/:id',
        pathParams: z.object({ id: z.string() }),
        body: PostInputSchema,
        responses: {
          200: z.object({ username: z.string(), slug: z.string() }),
          401: z.object({ message: z.string() }),
          403: z.object({ message: z.string() }),
          404: z.object({ message: z.string() }),
        },
      },
            // DELETE /api/posts/:id: gone for good, with its comments and reactions
      remove: {
        method: 'DELETE',
        path: '/posts/:id',
        pathParams: z.object({ id: z.string() }),
        body: c.noBody(),
        responses: {
          200: z.object({ ok: z.boolean() }),
          401: z.object({ message: z.string() }),
          403: z.object({ message: z.string() }),
          404: z.object({ message: z.string() }),
        },
      },
            preview: {
        method: 'POST',
        path: '/posts/preview',
        body: z.object({ bodyMarkdown: z.string().max(100_000) }),
        responses: {
          200: z.object({ bodyHtml: z.string() }),
          401: z.object({ message: z.string() }),
        },
      },
  },
    // /reactions, NOT /posts/:id/reactions: that would look like get's /posts/:username/:slug
    reactions: {
      get: {
        method: 'GET',
        path: '/reactions',
        query: z.object({ postId: z.string() }), // /api/reactions?postId=...
        responses: {
          200: ReactionsSchema,
          404: z.object({ message: z.string() }),
        },
      },
      // Click a reaction: adds it, or removes it if you already gave it (a "toggle")
      toggle: {
        method: 'POST',
        path: '/reactions',
        body: z.object({ postId: z.string(), category: ReactionCategorySchema }),
        responses: {
          200: z.object({ result: z.enum(['create', 'destroy']), category: ReactionCategorySchema }), // dev.to's answer
          401: z.object({ message: z.string() }),
          403: z.object({ message: z.string() }),
          404: z.object({ message: z.string() }),
        },
      },
    },
        images: {
      // dev.to's POST /image_uploads. The body is a form with a file in it, not JSON:
      // ts-rest turns { image: file } into FormData for us.
      upload: {
        method: 'POST',
        path: '/image_uploads',
        contentType: 'multipart/form-data',
        body: c.type<{ image: Blob }>(), // c.type = "trust me, this is the shape" (zod can't check a file)
        responses: {
          200: z.object({ links: z.array(z.string()) }), // [the new image's URL]
          401: z.object({ error: z.string() }),
          403: z.object({ error: z.string() }),
          413: z.object({ message: z.string() }), // bigger than 25 MB (Nest's own error answer)
          422: z.object({ error: z.string() }), // not an image we accept
        },
      },
    },

    auth: {
      me: {
        method: 'GET',
        path: '/auth/me',
        responses: { 200: z.object({ user: MeSchema.nullable() }) }, // null = not logged in
      },
      logout: {
        method: 'POST',
        path: '/auth/logout',
        body: z.object({}),
        responses: { 200: z.object({ ok: z.boolean() }) },
      },
      devLogin: {
        method: 'POST',
        path: '/auth/dev-login',
        body: z.object({ email: z.string().email() }),
        responses: {
          200: z.object({ ok: z.boolean() }),
          403: z.object({ message: z.string() }),
        },
      },
    },
        comments: {
      // GET /api/comments?postId=...&limit=10: the first `limit` top-level comments (best first) + all their replies
      list: {
        method: 'GET',
        path: '/comments',
        query: z.object({
          postId: z.string(),
          limit: z.coerce.number().int().min(1).max(100).default(30), // Forem: 10 logged out, 30 logged in
          sort: CommentSortSchema.default('top'), // Forem: anything else = top
        }),
        responses: {
          200: z.object({ comments: z.array(CommentSchema) }),
          404: z.object({ message: z.string() }),
        },
      },
            // POST /api/comments: write a comment. parentId = the comment you answer (null = a top-level comment)
      create: {
        method: 'POST',
        path: '/comments',
        body: z.object({
          postId: z.string(),
          parentId: z.string().nullable(),
          bodyMarkdown: z.string().min(1).max(25_000), // Forem: 1 to 25,000 characters
        }),
        responses: {
          201: CommentSchema, // 201 = "Created": the new comment, ready to show
          401: z.object({ message: z.string() }),
          403: z.object({ message: z.string() }),
          404: z.object({ message: z.string() }),
          422: z.object({ message: z.string() }), // 422 = "I understood you, but no" (e.g. a duplicate)
        },
      },
            // GET /api/comments/:username/:code/source: your own comment, for the edit and delete pages
      source: {
        method: 'GET',
        path: '/comments/:username/:code/source',
        responses: {
          200: CommentSourceSchema,
          401: z.object({ message: z.string() }),
          403: z.object({ message: z.string() }),
          404: z.object({ message: z.string() }),
        },
      },
      // PATCH /api/comments/:id { bodyMarkdown }: save an edit (PATCH = change part of something)
      update: {
        method: 'PATCH',
        path: '/comments/:id',
        body: z.object({ bodyMarkdown: z.string().min(1).max(25_000) }),
        responses: {
          200: z.object({ postPath: z.string(), code: z.string() }),
          401: z.object({ message: z.string() }),
          403: z.object({ message: z.string() }),
          404: z.object({ message: z.string() }),
          422: z.object({ message: z.string() }),
        },
      },
      // DELETE /api/comments/:id: no replies -> really deleted; with replies -> "Comment deleted"
      remove: {
        method: 'DELETE',
        path: '/comments/:id',
        body: c.noBody(), // a DELETE sends nothing, the URL says it all
        responses: {
          200: z.object({ postPath: z.string() }),
          401: z.object({ message: z.string() }),
          403: z.object({ message: z.string() }),
          404: z.object({ message: z.string() }),
        },
      },
            // POST /api/comments/:id/like: like it, or un-like if you already did (Forem's POST /reactions toggles too)
      like: {
        method: 'POST',
        path: '/comments/:id/like',
        body: c.noBody(),
        responses: {
          200: z.object({ result: z.enum(['create', 'destroy']), likesCount: z.number() }), // create = now liked
          401: z.object({ message: z.string() }),
          403: z.object({ message: z.string() }),
          404: z.object({ message: z.string() }),
        },
      },
    },
        notifications: {
      // GET /api/notifications?filter=comments
      list: {
        method: 'GET',
        path: '/notifications',
        query: z.object({ filter: NotificationFilterSchema.default('all') }),
        responses: {
          200: z.object({ notifications: z.array(NotificationItemSchema) }),
          401: z.object({ message: z.string() }),
        },
      },
      // GET /api/notifications/count: the red number on the bell (0 when logged out)
      count: {
        method: 'GET',
        path: '/notifications/count',
        responses: { 200: z.object({ count: z.number() }) },
      },
      // POST /api/notifications/reads: mark everything read (Forem's own URL)
      read: {
        method: 'POST',
        path: '/notifications/reads',
        body: c.noBody(),
        responses: {
          200: z.object({ ok: z.boolean() }),
          401: z.object({ message: z.string() }),
        },
      },
    },
        settings: {
      // GET /api/settings/profile: my own details
      get: {
        method: 'GET',
        path: '/settings/profile',
        responses: { 200: SettingsSchema, 401: z.object({ message: z.string() }) },
      },
      // PUT /api/settings/profile: save the form
      update: {
        method: 'PUT',
        path: '/settings/profile',
        body: SettingsInputSchema,
        responses: {
          200: SettingsSchema,
          401: z.object({ message: z.string() }),
          422: z.object({ message: z.string() }),
        },
      },
    },
        readingList: {
      // GET /api/readinglist: the posts I saved, newest save first
      list: {
        method: 'GET',
        path: '/readinglist',
        responses: {
          200: z.object({ posts: z.array(PostCardSchema) }),
          401: z.object({ message: z.string() }),
        },
      },
      // GET /api/readinglist/ids: only the ids, so every feed card knows if it's saved
      ids: {
        method: 'GET',
        path: '/readinglist/ids',
        responses: {
          200: z.object({ username: z.string(), postIds: z.array(z.string()) }),
          401: z.object({ message: z.string() }),
        },
      },
    },
        dashboard: {
      // GET /api/dashboard/counts: the numbers in the left menu
      counts: {
        method: 'GET',
        path: '/dashboard/counts',
        responses: {
          200: z.object({
            username: z.string(),
            posts: z.number(),
            followers: z.number(),
            followingUsers: z.number(),
            followingTags: z.number(),
          }),
          401: z.object({ message: z.string() }),
        },
      },
      // GET /api/dashboard/posts?filter=draft&q=nest: my posts + the totals
      posts: {
        method: 'GET',
        path: '/dashboard/posts',
        query: DashboardQuerySchema,
        responses: {
          200: z.object({
            username: z.string(),
            posts: z.array(DashboardPostSchema),
            totals: z.object({ reactions: z.number(), comments: z.number() }),
          }),
          401: z.object({ message: z.string() }),
        },
      },
      // GET /api/dashboard/people/followers or /following
      people: {
        method: 'GET',
        path: '/dashboard/people/:list',
        pathParams: z.object({ list: z.enum(['followers', 'following']) }),
        responses: {
          200: z.object({ people: z.array(PersonSchema) }),
          401: z.object({ message: z.string() }),
        },
      },

      // GET /api/dashboard/tags: the tags I follow
      tags: {
        method: 'GET',
        path: '/dashboard/tags',
        responses: {
          200: z.object({ tags: z.array(TagSchema) }),
          401: z.object({ message: z.string() }),
        },
      },

    },
    follows: {
      // GET /api/follows/:username: what is between me and them?
      status: {
        method: 'GET',
        path: '/follows/:username',
        pathParams: z.object({ username: z.string() }),
        responses: {
          200: z.object({ following: z.boolean(), followsMe: z.boolean() }),
          404: z.object({ message: z.string() }),
        },
      },
      // POST /api/follows { username, verb }
      update: {
        method: 'POST',
        path: '/follows',
        body: z.object({ username: z.string(), verb: z.enum(['follow', 'unfollow']) }),
        responses: {
          200: z.object({ following: z.boolean() }),
          401: z.object({ message: z.string() }),
          403: z.object({ message: z.string() }),
          404: z.object({ message: z.string() }),
          422: z.object({ message: z.string() }),
        },
      },
    },
        tags: {
      // GET /api/tags?q=script&sort=popular
      list: {
        method: 'GET',
        path: '/tags',
        query: TagsQuerySchema,
        responses: { 200: z.object({ tags: z.array(TagSchema), hasMore: z.boolean() }) },
      },
      // GET /api/tags/webdev
      get: {
        method: 'GET',
        path: '/tags/:name',
        pathParams: z.object({ name: z.string() }),
        responses: {
          200: TagSchema.extend({ rulesHtml: z.string().nullable() }),
          404: z.object({ message: z.string() }),
        },
      },
      // POST /api/tags/follow { name, verb }
      follow: {
        method: 'POST',
        path: '/tags/follow',
        body: z.object({ name: z.string(), verb: z.enum(['follow', 'unfollow']) }),
        responses: {
          200: z.object({ following: z.boolean() }),
          401: z.object({ message: z.string() }),
          403: z.object({ message: z.string() }),
          404: z.object({ message: z.string() }),
        },
      },
    },
      search: {
      // GET /api/search/posts?q=react&sort=newest
      posts: {
        method: 'GET',
        path: '/search/posts',
        query: SearchQuerySchema.extend({ mine: z.enum(['true']).optional() }), // mine=true: only my own posts
        responses: { 200: z.object({ posts: z.array(PostCardSchema) }) },
      },
      // GET /api/search/people?q=ben
      people: {
        method: 'GET',
        path: '/search/people',
        query: SearchQuerySchema,
        responses: { 200: z.object({ people: z.array(SearchPersonSchema) }) },
      },
      // GET /api/search/comments?q=react
      comments: {
        method: 'GET',
        path: '/search/comments',
        query: SearchQuerySchema,
        responses: { 200: z.object({ comments: z.array(SearchCommentSchema) }) },
      },
    },
        moderation: {
      // GET /api/moderation/posts/:id: what the panel needs (is it published? is the author suspended?)
      panel: {
        method: 'GET',
        path: '/moderation/posts/:id',
        pathParams: z.object({ id: z.string() }),
        responses: {
          200: ModerationPanelSchema,
          401: z.object({ message: z.string() }),
          403: z.object({ message: z.string() }),
          404: z.object({ message: z.string() }),
        },
      },
      // POST /api/moderation/posts/:id/unpublish: the post becomes a draft
      unpublishPost: {
        method: 'POST',
        path: '/moderation/posts/:id/unpublish',
        pathParams: z.object({ id: z.string() }),
        body: c.noBody(),
        responses: {
          200: z.object({ path: z.string() }),
          401: z.object({ message: z.string() }),
          403: z.object({ message: z.string() }),
          404: z.object({ message: z.string() }),
        },
      },
      // POST /api/moderation/users/:username/status { status, note }: suspend or unsuspend
      userStatus: {
        method: 'POST',
        path: '/moderation/users/:username/status',
        pathParams: z.object({ username: z.string() }),
        body: z.object({
          status: z.enum(['suspended', 'good_standing']), // Forem: "Suspended" / "Good standing"
          note: z.string().trim().min(1), // dev.to: "You must give a reason for this action."
        }),
        responses: {
          200: z.object({ message: z.string() }),
          401: z.object({ message: z.string() }),
          403: z.object({ message: z.string() }),
          404: z.object({ message: z.string() }),
        },
      },
      // POST /api/moderation/users/:username/unpublish_all { note }
      unpublishAll: {
        method: 'POST',
        path: '/moderation/users/:username/unpublish_all',
        pathParams: z.object({ username: z.string() }),
        body: z.object({ note: z.string() }),
        responses: {
          200: z.object({ message: z.string() }),
          401: z.object({ message: z.string() }),
          403: z.object({ message: z.string() }),
          404: z.object({ message: z.string() }),
        },
      },
    },
  },
  { pathPrefix: '/api' }, // every path starts with /api
);

