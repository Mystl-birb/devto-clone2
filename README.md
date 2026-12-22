dev.to clone project thats supposed to be finished within 1 week.

features:
Here's everything that actually works on the clone today. I built this list from the lesson notes in CLAUDE.md and the code we wrote together; I didn't click through each feature again. Buttons that only look like dev.to's are listed separately at the end.

Accounts

Log in: Google login. There's also a dev-only email login box.
Log-in page: dev.to's log-in page at /login, and its sign-up page at /login?state=new-user.
Sign out: through the "Are you sure you want to sign out?" page.
Avatar menu: opens and closes like dev.to's, with working links to Dashboard, Create Post, Reading list, Settings and Sign Out.
Settings (/settings):
User details: name, username, email, profile picture.
About you: bio, location, website, whether to show your email.
Email can be changed without confirmation, because it's a dev site.
Feeds and browsing

Home feed with infinite scroll:
Logged out: one feed.
Logged in: Discover, Following, Latest and Top (week, month, year, all time).
Following feed: posts by people you follow, sorted by "hot" or newest.
Discover ranking: posts get a boost when you follow the author or the post's tags.
Quickies: "What's on your mind?" short posts.
Active discussions in the right sidebar on the home page.
dev.to articles imported every hour, with their comments. Imports older than 10 days are removed.
Posts

Post page:
Cover image, body, tags.
Reaction drawer; reactions update on screen before the server answers.
Save button and counts row.
"Jump to Comments" button.
Share menu: Copy link, Share to X/LinkedIn/Facebook/Mastodon, and the browser's own share option.
Right sidebar on the post page:
Author card with a Follow / Edit profile button.
"More from [author]", or "Trending on DEV Community".
Editor (/new):
Write and publish, or save a draft.
Edit your own posts; Revert unsaved changes.
Markdown toolbar and keyboard shortcuts; Preview tab.
Image upload into the post, and a cover image.
Tag picker in the editor: top tags list, search as you type, up to 4 tags, coloured tags.
Manage page for your posts:
Overview and statistics (reactions, comments).
Section menu.
Delete post, with a confirmation page.
Comments

Reading: threaded replies, "Comment deleted" placeholders, and sorting by Top, Latest or Oldest.
Writing: comments and replies, with a Markdown toolbar, an emoji picker and a preview.
Your own comments: edit and delete them from their "..." menu (Copy link, Edit, Delete).
Likes on comments.
People and following

Profile pages (/username): bio, location, website, join date, post and comment counts, and the user's posts.
Follow and unfollow people.
Tags:
/tags list.
Tag pages (/t/tag) with Latest and Top.
Follow and unfollow tags; /dashboard/following_tags.
Dashboard (/dashboard)

Posts:
Totals; All / Published / Drafts.
Search, sorting and the quickie toggle.
Each row links to Manage (published posts) or Delete (drafts).
People: your followers and the people you follow.
Reading list and notifications

Bookmarks: the Save button on posts and the bookmark icon on feed cards.
Reading list (/readinglist): filter by tag and search. A count shows next to "Reading List" in the left sidebar.
Notifications:
Someone comments on your post, or replies to your comment.
Someone reacts to your post (grouped per post).
The bell shows an unread count; /notifications has All / Comments tabs and marks everything read when opened.
Search

Search page (/search): posts, people, comments and tags. Sorting by most relevant, newest or oldest.
Header search box: shows "Find related posts..." on post pages.
Admin tools (users with the ADMIN role)

Moderation shield on post pages opens the actions panel, with:
Unpublish Post.
Suspend / Unsuspend user.
Unpublish all of a user's posts.
