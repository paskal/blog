# Yandex comments trial: decide by 26.12.2026

## What is live

Commits `4fdd077` and `f259e69` print the Remark42 comments of one post, `/ru/2011/setting-up-smtp-relay-server-ssmtp/`, as plain HTML at build time (`remark42Static: true` in its front matter, partials `remark42_static.html` and `remark42_static_thread.html`). The question was whether Yandex indexes comment text that the widget's iframe hides from it.

While it is live, every blog build fetches that thread from the Remark42 API and fails if the fetch fails.

## Findings so far (last checked 08.12.2026)

- Yandex fetched the post once after the deploy: the recrawl request sent 21.11.2026 18:25 CET was processed, and Webmaster «Страницы в поиске» shows the last visit as 21.11.2026.
- Three phrases that occur only in the comments, searched in quotes with `site:terrty.net` (region 213), return «Точного совпадения не нашлось»; a phrase from the article text finds the post. Loose searches show the post with the comment words listed under «Не найдено».
- So Yandex has not indexed the comments. One caveat: Yandex may render JS on this page, and the widget removes the static block once it loads, so the result does not prove plain HTML can never work.
- Google indexed the comments, but from the rendered widget, not from the static block.

Phrases used: «хоть GUI для черновиков прикручивай», «из консоли-то письма уходили», «Сначала wordpress, потом своё на Yii»; control «мне не удалось заставить сервер понимать пароль со специальными символами».

## What to do

1. Check Webmaster «Страницы в поиске» for the post's last-visit date, and repeat the four searches.
2. On or after 26.12.2026, unless a visit after 21.11.2026 shows the comments indexed, revert: `git revert --no-edit f259e69 4fdd077`, review, push to master, and confirm the live post no longer has the `remark42-static` section.
3. Delete the local branch `comments-plain-html-trial` and its worktree.

Decided: no further recrawl requests.
