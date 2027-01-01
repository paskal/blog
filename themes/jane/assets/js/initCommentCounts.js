export default function initCommentCounts() {
  const plural = new Intl.PluralRules(document.documentElement.lang);

  document.querySelectorAll('.post-meta-comments').forEach((comments) => {
    const counter = comments.querySelector('.remark42__counter');
    const update = () => {
      const count = Number(counter.textContent);
      const word = comments.getAttribute(`data-word-${plural.select(count)}`);
      comments.querySelector('.word').textContent = word || comments.getAttribute('data-word-other');
      comments.hidden = !count;
    };

    new MutationObserver(update).observe(counter, { childList: true });
    update();
  });
}
