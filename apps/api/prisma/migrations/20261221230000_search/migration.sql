-- 26: full-text search. "search" holds each post's / comment's words, prepared for searching.
-- Postgres fills it by itself on every insert and update (GENERATED), so our code never writes to it.

-- HTML -> plain words. left(): one imported post is 2 MB, and a tsvector may not be bigger than 1 MB.
CREATE FUNCTION "search_text"(html text) RETURNS text LANGUAGE sql IMMUTABLE PARALLEL SAFE AS $$
  SELECT left(regexp_replace(html, '<[^>]*>', ' ', 'g'), 300000)
$$;

-- A = title, B = tags, D = body: a word in the title counts more than one in the body
CREATE FUNCTION "post_search"(title text, tags text[], html text) RETURNS tsvector LANGUAGE sql IMMUTABLE PARALLEL SAFE AS $$
  SELECT setweight(to_tsvector('pg_catalog.english', title), 'A')
      || setweight(to_tsvector('pg_catalog.english', array_to_string(tags, ' ')), 'B')
      || setweight(to_tsvector('pg_catalog.english', "search_text"(html)), 'D')
$$;

ALTER TABLE "Post" ADD COLUMN "search" tsvector
  GENERATED ALWAYS AS ("post_search"("title", "tags", "bodyHtml")) STORED;
ALTER TABLE "Comment" ADD COLUMN "search" tsvector
  GENERATED ALWAYS AS (to_tsvector('pg_catalog.english', "search_text"("bodyHtml"))) STORED;

-- GIN index = like the index at the back of a book: word -> the rows that contain it
CREATE INDEX "Post_search_idx" ON "Post" USING GIN ("search");
CREATE INDEX "Comment_search_idx" ON "Comment" USING GIN ("search");
