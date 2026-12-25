# Adding a blog post

The blog is plain files — no build step. To publish a new post:

1. **Write the post** as a Markdown file in this `posts/` folder, e.g. `posts/my-new-post.md`.
   You can use headings, lists, code blocks (```` ```python ````), tables, blockquotes,
   and math with `$inline$` or `$$display$$` (KaTeX).
   Posts with two or more `##` headings get a table of contents at the side automatically.

2. **Register it** by adding an entry to `posts/posts.json` (newest anywhere — the site
   sorts by date). Each entry looks like:

   ```json
   {
     "slug": "my-new-post",
     "title": "My new post",
     "date": "2026-09-15",
     "reading": "4 min read",
     "summary": "One or two sentences shown on the blog index.",
     "tags": ["forecasting", "notes"]
   }
   ```

   The `slug` must match the filename without `.md` (so `my-new-post` → `my-new-post.md`).

3. **Publish** by committing and pushing:

   ```bash
   git add posts/
   git commit -m "New post: my new post"
   git push
   ```

   GitHub Pages redeploys automatically in a minute or two. The post appears at
   `https://mouryapolaka.github.io/blog.html#my-new-post`.

That's it. No frameworks, no accounts — just Markdown and a JSON line.
