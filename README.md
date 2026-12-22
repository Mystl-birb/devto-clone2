dev.to clone project thats supposed to be finished within 1 week.

## Working features

### Accounts
- **Log in:** Google login, plus an email login box for test accounts.
- **Log-in page:** dev.to's log-in page at `/login`, and its sign-up page at `/login?state=new-user`.
- **Sign out:** through the "Are you sure you want to sign out?" page.
- **Avatar menu:** opens and closes like dev.to's, with working links to Dashboard, Create Post, Reading list, Settings and Sign Out.
- **Settings (`/settings`):**
  - User details: name, username, email, profile picture.
  - About you: bio, location, website, whether to show your email.
  - Email can be changed without confirmation (dev site).

### Feeds and browsing
- **Home feed** with infinite scroll:
  - Logged out: one feed.
  - Logged in: Discover, Following, Latest and Top (week, month, year, all time).
- **Following feed:** posts by people you follow, sorted by "hot" or newest.
- **Discover ranking:** posts get a boost when you follow the author or the post's tags.
- **Quickies:** "What's on your mind?" short posts.
- **Active discussions** in the right sidebar on the home page.
- **dev.to articles imported every hour**, with their comments. Imports older than 10 days are removed.

### Posts
- **Post page:** cover image, body, tags, reaction drawer (updates instantly), Save button, counts row, "Jump to Comments".
- **Share menu:** Copy link, Share to X/LinkedIn/Facebook/Mastodon, and the browser's own share option.
- **Right sidebar:** author card with Follow / Edit profile, and "More from [author]" or "Trending on DEV Community".
- **Editor (`/new`):**
  - Write and publish, or save a draft.
  - Edit your own posts; Revert unsaved changes.
  - Markdown toolbar and keyboard shortcuts; Preview tab.
  - Image upload into the post, and a cover image.
  - Tag picker: top tags list, search as you type, up to 4 tags, coloured tags.
- **Manage page:** overview and statistics (reactions, comments), section menu, delete post with a confirmation page.

### Comments
- **Reading:** threaded replies, "Comment deleted" placeholders, sorting by Top, Latest or Oldest.
- **Writing:** comments and replies, with a Markdown toolbar, an emoji picker and a preview.
- **Your own comments:** edit and delete from the "..." menu (Copy link, Edit, Delete).
- **Likes** on comments.

### People and following
- **Profile pages (`/username`):** bio, location, website, join date, post and comment counts, posts.
- **Follow and unfollow** people.
- **Tags:** `/tags` list, tag pages (`/t/tag`) with Latest and Top, follow and unfollow tags, `/dashboard/following_tags`.

### Dashboard (`/dashboard`)
- **Posts:** totals; All / Published / Drafts; search, sorting and the quickie toggle; rows link to Manage (published) or Delete (drafts).
- **People:** your followers and the people you follow.

### Reading list and notifications
- **Bookmarks:** Save button on posts and the bookmark icon on feed cards.
- **Reading list (`/readinglist`):** filter by tag and search; a count next to "Reading List" in the left sidebar.
- **Notifications:**
  - Someone comments on your post, or replies to your comment.
  - Someone reacts to your post (grouped per post).
  - The bell shows an unread count; `/notifications` has All / Comments tabs and marks everything read when opened.

### Search
- **Search page (`/search`):** posts, people, comments and tags; sort by most relevant, newest or oldest.
- **Header search box:** shows "Find related posts..." on post pages.

### Admin tools (users with the ADMIN role)
- **Moderation shield** on post pages: Unpublish Post, Suspend / Unsuspend user, Unpublish all of a user's posts.

### Look-only (visible but does nothing, on purpose)
- Apple, Facebook, GitHub, MLH and X login; the email/password form and "Forgot password?".
- Footer links, "View Detailed Stats", Pin to Profile, Lock Discussion.
- The Scheduled tab, Stats and Archive in dashboard rows, and the dashboard's third sidebar group.
- AI Disclosure, Advanced Options and the Assistant button in the editor.
- Most moderation actions besides the three above; Hide tag, Report abuse, Subscribe.
- Organizations (always empty), page views (always "< 25" or "< 500"), series.
